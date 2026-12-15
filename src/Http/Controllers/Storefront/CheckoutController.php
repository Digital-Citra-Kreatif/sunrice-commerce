<?php

declare(strict_types=1);

namespace Sunrice\Commerce\Http\Controllers\Storefront;

use Illuminate\Contracts\View\View;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Validator;
use Illuminate\Validation\ValidationException;
use Sunrice\Admin\Security\Captcha;
use Sunrice\Cms\Support\HtmlSanitizer;
use Sunrice\Commerce\Cart\Actions\ApplyVoucher;
use Sunrice\Commerce\Cart\Actions\RemoveVoucher;
use Sunrice\Commerce\Cart\Actions\UpdateCheckoutData;
use Sunrice\Commerce\Cart\CartException;
use Sunrice\Commerce\Cart\CartManager;
use Sunrice\Commerce\Cart\CartView;
use Sunrice\Commerce\Cart\Models\Cart;
use Sunrice\Commerce\Checkout\Actions\PlaceOrder;
use Sunrice\Commerce\Checkout\Actions\ResolveCheckoutSession;
use Sunrice\Commerce\Checkout\CheckoutChanged;
use Sunrice\Commerce\Checkout\CheckoutData;
use Sunrice\Commerce\Checkout\CheckoutFields;
use Sunrice\Commerce\Checkout\CheckoutMode;
use Sunrice\Commerce\Checkout\CheckoutRefused;
use Sunrice\Commerce\Checkout\CheckoutValidator;
use Sunrice\Commerce\Checkout\Events\CheckoutStarted;
use Sunrice\Commerce\Checkout\TermsPage;
use Sunrice\Commerce\Contracts\ReverseGeocoder;
use Sunrice\Commerce\Customers\Actions\SaveAddress;
use Sunrice\Commerce\Customers\Models\Address;
use Sunrice\Commerce\Customers\Models\Customer;
use Sunrice\Commerce\Orders\Models\Order;
use Sunrice\Commerce\Orders\OrderAccess;
use Sunrice\Commerce\Payments\Contracts\PaymentMethod;
use Sunrice\Commerce\Payments\PaymentContext;
use Sunrice\Commerce\Payments\PaymentManager;
use Sunrice\Commerce\Pricing\CalculationState;
use Sunrice\Commerce\Promotions\Vouchers\AutoVouchers;
use Sunrice\Commerce\Settings\StoreSettings;
use Sunrice\Commerce\Shipping\Models\ShippingMethod;
use Sunrice\Commerce\Shipping\Types\LocalPickup;
use Sunrice\Commerce\Storefront\Layout;
use Sunrice\Commerce\Storefront\StorefrontRoutes;
use Sunrice\Commerce\Support\DialogLinks;
use Sunrice\Commerce\Support\MoneyFormatter;
use Sunrice\Commerce\Tracking\Tracker;

/**
 * The one-page checkout. Works without JavaScript: the form posts with
 * "update" (save and recalculate shipping) or "place"; with JavaScript,
 * address changes refresh rates and totals through refresh().
 */
class CheckoutController
{
    /** Flashed with the placed order's key: the order page then thanks the shopper once (0.6.111). */
    public const JUST_PLACED = 'commerce.just_placed';

    // Per request (the router keeps controller instances).
    protected function carts(): CartManager
    {
        return app(CartManager::class);
    }

    protected function settings(): StoreSettings
    {
        return app(StoreSettings::class);
    }

    protected function mode(): CheckoutMode
    {
        return app(CheckoutMode::class);
    }

    protected function payments(): PaymentManager
    {
        return app(PaymentManager::class);
    }

    public function show(Request $request): View|RedirectResponse
    {
        $cart = $this->carts()->current();
        $sessions = app(ResolveCheckoutSession::class);
        $key = $request->session()->get(ResolveCheckoutSession::SESSION_KEY);
        $previous = is_string($key) ? Order::withTrashed()->where('order_key', $key)->first() : null;
        if ($previous !== null && ! app(OrderAccess::class)->allows($request, $previous)) {
            $previous = null;
        }
        $draft = $previous ?? ($cart !== null ? $sessions->draft($cart) : null);
        if ($draft !== null && ! app(OrderAccess::class)->allows($request, $draft)) {
            $draft = null;
        }
        if ($draft !== null) {
            try {
                $placed = $draft->type === ResolveCheckoutSession::TYPE ? $sessions->handle($draft) : $draft;
            } catch (CheckoutRefused) {
                return view(Layout::view('checkout-payment-check'), ['seoTitle' => __('commerce::checkout.title')]);
            }
            $request->session()->forget(ResolveCheckoutSession::SESSION_KEY);
            if ($placed !== null) {
                if ($cart === null || $cart->id === (int) $placed->meta('checkout_cart_id')) {
                    $this->carts()->forget();
                }

                return redirect($placed->url())->with(self::JUST_PLACED, $placed->order_key);
            }
        } elseif ($key !== null) {
            $request->session()->forget(ResolveCheckoutSession::SESSION_KEY);
        }
        if ($cart === null || $cart->items()->doesntExist()) {
            return redirect(StorefrontRoutes::url('commerce.cart'))->with('commerce.error', __('commerce::checkout.errors.empty'));
        }
        $data = $this->prefill($cart);
        if (! isset($cart->checkout['started_at'])) {
            app(UpdateCheckoutData::class)->handle($cart, ['started_at' => now()->toIso8601String()]);
            CheckoutStarted::dispatch($cart);
        }
        [$data, $view] = $this->resolveSelections($cart, $data);
        $view->acknowledgePrices();
        // begin_checkout once per cart content (a reload or a field refresh doesn't repeat it).
        $seen = 'commerce.tracking.checkout';
        $tracker = app(Tracker::class);
        $lines = $tracker->active() ? $cart->id.':'.collect($view->lines)->map(fn (array $row) => $row['item']->id.'x'.$row['line']->quantity)->implode(',') : null;
        if ($lines !== null && $request->session()->get($seen) !== $lines) {
            $request->session()->put($seen, $lines);
            $tracker->later(['later' => 'cart', 'event' => 'begin_checkout']);
        }
        $terms = TermsPage::entry();
        $values = $terms?->values() ?? [];
        $intro = is_string($values['intro'] ?? null) ? $values['intro'] : '';
        $body = is_string($values['body'] ?? null) ? DialogLinks::newTab(HtmlSanitizer::sanitize($values['body'])) : '';

        return view(Layout::view('checkout'), [
            ...$this->viewData($cart, $data, $view),
            'locationAutofillUrl' => $view->state->shipping['needed'] && $this->mode()->shipping()
                && CheckoutLocationController::secureContext($request) && app(ReverseGeocoder::class)->available()
                    ? StorefrontRoutes::url('commerce.checkout.location', absolute: false)
                    : null,
            'termsUrl' => $terms?->url(),
            'termsContent' => $terms !== null && (filled($intro) || filled($body))
                ? ['title' => $terms->title, 'locale' => $terms->locale, 'intro' => $intro, 'body' => $body]
                : null,
            'seoTitle' => __('commerce::checkout.title'),
            'captcha' => app(Captcha::class)->widget(app()->getLocale()),
        ]);
    }

    public function submit(Request $request, PlaceOrder $place, UpdateCheckoutData $update): RedirectResponse
    {
        $cart = $this->carts()->current();
        if ($cart === null) {
            // A second click on "Place order" (or a resent form) arrives after the first one turned the cart into an
            // order: the browser shows this answer, so it goes to that order rather than to an empty cart.
            $placed = $this->justPlaced();
            if ($placed !== null) {
                $this->carts()->forget();

                return redirect($placed->url())->with(self::JUST_PLACED, $placed->order_key);
            }

            return redirect(StorefrontRoutes::url('commerce.cart'));
        }
        if ($this->checkoutSessionOutstanding($request, $cart)) {
            return redirect(StorefrontRoutes::url('commerce.checkout'));
        }
        $data = $this->postedData($request, $cart, fullForm: true);
        if ($request->input('action') === 'use_saved_address') {
            $user = commerce_customer();
            $customer = $user !== null ? Customer::forUser($user) : null;
            $address = $customer !== null && $customer->exists ? $customer->addresses()->find($request->integer('address_id')) : null;
            if ($address === null) {
                return redirect(StorefrontRoutes::url('commerce.checkout').'#shipping')
                    ->with('commerce.error', __('commerce::checkout.address_picker.choose_saved'));
            }
            $data = $data->merge(['shipping_address' => $address->toAddress(), 'save_address' => false]);
        }
        // 0.6.128: the x on the points tag in the summary (no JS): the same as switching "Use points" off.
        if ($request->input('action') === 'remove_points') {
            $data = $data->merge(['use_points' => false]);
        }
        $update->handle($cart, $data->toArray());

        // "Request a quote" (Online store mode, when offered): the same cart as a quote request. A cart with
        // a price on request can only be one, whichever button sent it.
        $placing = in_array($request->input('action'), ['place', 'request_quote'], true);
        // Offered first: a store without quote requests doesn't calculate the cart here only to ignore the answer
        // (PlaceOrder calculates it again, under its locks).
        $quote = $placing && $this->mode()->quoteOffered()
            && ($request->input('action') === 'request_quote' || CartView::for($cart, $data->context())->state->onRequest())
            && $this->mode()->requestQuote();
        if ($request->input('action') !== 'place' && ! $quote) {
            $section = in_array($request->input('action'), ['update_points', 'remove_points'], true) ? '#checkout-points' : '#shipping';

            return redirect(StorefrontRoutes::url('commerce.checkout').$section);
        }
        $captcha = app(Captcha::class);
        if (! $captcha->passes($request)) {
            return redirect(StorefrontRoutes::url('commerce.checkout').'#checkout-captcha')
                ->withErrors(['captcha' => __('commerce::payments.confirm.captcha')]);
        }
        try {
            // A quote has no payment: no method, fee or points, and staff set the prices, so the totals seen aren't binding.
            $placed = $quote
                ? $place->handle($cart, $data->merge(['payment_method' => null, 'use_points' => false]), null, [],
                    ['ip_address' => $request->ip(), 'user_agent' => $request->userAgent()])
                : $place->handle($cart, $data, (string) $request->input('totals_hash'), [],
                    ['ip_address' => $request->ip(), 'user_agent' => $request->userAgent()]);
        } catch (CheckoutChanged $e) {
            return redirect(StorefrontRoutes::url('commerce.checkout'))->with('commerce.changes', $e->changes)->with('commerce.error', $e->getMessage());
        } catch (CheckoutRefused $e) {
            return redirect(StorefrontRoutes::url('commerce.checkout'))->with('commerce.error', $e->getMessage());
        } catch (ValidationException $e) {
            return redirect(StorefrontRoutes::url('commerce.checkout'))->withErrors($e->errors())
                ->withInput($request->except([$captcha->field()]));
        }
        if ($placed->order->type === ResolveCheckoutSession::TYPE) {
            $request->session()->put(ResolveCheckoutSession::SESSION_KEY, $placed->order->order_key);
        } else {
            $this->carts()->forget();
        }

        return redirect($placed->response->url)->with('commerce.success', $placed->response->message)->with(self::JUST_PLACED, $placed->order->order_key);
    }

    /** JSON: save what was entered and return the rates, payment methods and totals. */
    public function refresh(Request $request, UpdateCheckoutData $update): JsonResponse
    {
        $cart = $this->carts()->current();
        abort_if($cart === null, 404);
        if ($this->checkoutSessionOutstanding($request, $cart)) {
            return response()->json(['message' => __('commerce::checkout.errors.payment_status')], 409);
        }
        $data = $this->postedData($request, $cart);
        $address = null;
        if ($request->input('action') === 'apply_address' && $request->boolean('save_address')) {
            $user = commerce_customer();
            $customer = $user !== null ? Customer::forUser($user) : null;
            abort_if($customer === null || ! $customer->exists, 403);

            // "Edit address" on a saved address updates that entry; a new address is added (or matched).
            $editing = $request->filled('edit_address_id') ? $customer->addresses()->find($request->integer('edit_address_id')) : null;
            $address = app(SaveAddress::class)->fromCheckout($customer, $data, $editing, $request->boolean('shipping_address.pin_confirmed'));
            $data = $data->merge([
                'address_id' => $address->id,
                'shipping_address' => $address->toAddress(),
                'save_address' => false,
            ]);
        }
        $update->handle($cart, $data->toArray());

        return $this->checkoutResponse($cart, $data, savedAddress: $address);
    }

    public function voucher(Request $request, UpdateCheckoutData $update, ApplyVoucher $apply, RemoveVoucher $remove): JsonResponse|RedirectResponse
    {
        $cart = $this->carts()->current();
        if ($cart === null || $cart->items()->doesntExist()) {
            return $request->expectsJson() ? response()->json(['message' => __('commerce::checkout.errors.empty')], 404)
                : redirect(StorefrontRoutes::url('commerce.cart'));
        }

        if ($this->checkoutSessionOutstanding($request, $cart)) {
            return $request->expectsJson() ? response()->json(['message' => __('commerce::checkout.errors.payment_status')], 409)
                : redirect(StorefrontRoutes::url('commerce.checkout'));
        }
        $data = $this->postedData($request, $cart, fullForm: true);
        $update->handle($cart, $data->toArray());
        $removing = $request->has('remove_voucher');
        $field = $removing ? 'remove_voucher' : 'voucher_code';
        $validator = Validator::make($request->only($field), [$field => ['required', 'string', 'max:64']]);
        $feedback = [];
        if ($validator->fails()) {
            $feedback['voucherError'] = $validator->errors()->first($field);
        } else {
            $code = (string) $validator->validated()[$field];
            try {
                if ($removing) {
                    $remove->handle($code);
                    $feedback['voucherMessage'] = __('commerce::storefront.cart.voucher_removed');
                } else {
                    // ?use=1: a store voucher's Use button (formaction), which takes the place of codes it can't be combined with.
                    $applied = $apply->handle($code, $data->context(), $request->boolean('use'));
                    $feedback['voucherMessage'] = __('commerce::storefront.cart.voucher_applied', ['code' => $applied]);
                }
            } catch (CartException $e) {
                $feedback = ['voucherError' => $e->getMessage(), 'voucherCode' => $code];
            }
        }

        return $request->expectsJson() ? $this->checkoutResponse($cart, $data, $feedback)
            : redirect(StorefrontRoutes::url('commerce.checkout').'#checkout-vouchers')->with($feedback);
    }

    /** The order this account placed from a cart in the last few minutes, when there's no active cart left. */
    private function justPlaced(): ?Order
    {
        $user = commerce_customer();
        $customer = $this->carts()->customer();
        if ($user === null || $customer === null) {
            return null;
        }
        $converted = Cart::query()->where('customer_id', $customer->id)->where('status', 'converted')->whereNotNull('order_id')
            ->where('updated_at', '>=', now()->subMinutes(10))->latest('updated_at')->latest('id')->first();
        $order = $converted !== null ? Order::query()->find($converted->order_id) : null;

        return $order !== null && (string) $order->user_id === (string) $user->getAuthIdentifier() ? $order : null;
    }

    private function checkoutSessionOutstanding(Request $request, Cart $cart): bool
    {
        return $request->session()->has(ResolveCheckoutSession::SESSION_KEY)
            || app(ResolveCheckoutSession::class)->draft($cart) !== null;
    }

    /** @param  array<string, string>  $voucherFeedback */
    private function checkoutResponse(Cart $cart, CheckoutData $data, array $voucherFeedback = [], ?Address $savedAddress = null): JsonResponse
    {
        [$data, $view] = $this->resolveSelections($cart, $data);
        $props = $this->viewData($cart, $data, $view);
        $money = app(MoneyFormatter::class);

        return response()->json([
            'saved_address' => $savedAddress === null ? null : [
                'id' => $savedAddress->id,
                'title' => ($savedAddress->label ?: $savedAddress->line1).' · '.$savedAddress->name,
                'address' => $savedAddress->toAddress(),
            ],
            'rates' => array_map(fn (array $r) => [...$r, 'cost_formatted' => $money->format((int) $r['cost'])], $view->state->shipping['rates']),
            'selected_rate' => $view->state->shipping['rate']['id'] ?? null,
            'payment_methods' => $props['paymentMethods'],
            'selected_payment_method' => $data->paymentMethod(),
            // A price on request: no totals for this customer (0, so no payment step either).
            'totals' => array_map(fn (int $a) => $view->state->onRequest() ? ['amount' => 0, 'formatted' => __('commerce::storefront.cta.price_on_request')]
                : ['amount' => $a, 'formatted' => $money->format($a)], $view->state->totals),
            'hash' => $view->state->hash(),
            'notices' => $view->state->notices,
            'rates_html' => view(Layout::view('partials.shipping-methods'), $props)->render(),
            'payments_html' => view(Layout::view('partials.payment-methods'), $props)->render(),
            // With codes applied automatically, a refresh (address, shipping, payment) can change the codes too.
            'vouchers_html' => $voucherFeedback === [] && ! app(AutoVouchers::class)->enabled() ? null
                : view(Layout::view('partials.checkout-vouchers'), [...$props, ...$voucherFeedback])->render(),
            'summary' => view(Layout::view('checkout.summary'), $props)->render(),
            // Paying with points: the amount allowed and the limits follow the totals.
            'points_html' => ($props['loyaltyPoints'] ?? 0) > 0 && $this->mode()->payment() ? view(Layout::view('checkout.points'), $props)->render() : null,
        ]);
    }

    private function postedData(Request $request, Cart $cart, bool $fullForm = false): CheckoutData
    {
        $input = $request->except(['totals_hash', 'action', 'edit_address_id']);
        if ($fullForm) {
            $input['_form'] = 'checkout';
        }
        $account = commerce_customer();
        if ($account !== null) {
            $input['email'] = mb_strtolower(trim((string) $account->getAttribute('email')));
        }
        if ($account === null || ! commerce_feature('loyalty')) {
            $input['use_points'] = false;
        }

        return CheckoutData::fromCart($cart)->merge($input);
    }

    /** Signed-in customers start with their profile and default address. */
    protected function prefill(Cart $cart): CheckoutData
    {
        $data = CheckoutData::fromCart($cart);
        $user = commerce_customer();
        if ($user === null) {
            return $data;
        }
        $customer = Customer::forUser($user);
        if (! $customer->exists) {
            return $data->merge(['email' => mb_strtolower(trim((string) $user->getAttribute('email')))]);
        }
        $defaults = $data->get('name') === null ? ['name' => $customer->realName(), 'phone' => $customer->phone] : [];
        // No address entered yet (the cart may hold only the form's country, name and phone from an earlier visit):
        // the default saved address, or the first, is chosen and its rates are listed.
        if (! $data->hasShippingAddress()) {
            $address = $customer->addresses()->orderByDesc('default_shipping')->orderBy('id')->first();
            if ($address !== null) {
                $defaults['shipping_address'] = $address->toAddress();
                $defaults['address_id'] = $address->id;
            }
        }
        // The order goes to the account's address, whatever an earlier visit left in the cart.
        $defaults['email'] = $customer->email;

        return $data->merge(array_filter($defaults));
    }

    /** @return array{CheckoutData, CartView} */
    private function resolveSelections(Cart $cart, CheckoutData $data): array
    {
        $view = CartView::for($cart, $data->context());
        // A price on request: this checkout can only be a quote request (the catalog let the line in for one).
        if ($view->state->onRequest()) {
            $this->mode()->requestQuote();
        }
        if ($this->mode()->requiresRate() && $view->state->shipping['needed'] && $view->state->shipping['rate'] === null) {
            // Pickup changes the required contact and address fields. Leave it as an explicit choice.
            $delivery = array_find($view->state->shipping['rates'], fn (array $rate): bool => ! str_starts_with($rate['id'], 'pickup:'));
            $rate = $delivery['id'] ?? null;
            if ($rate !== $data->shippingRate()) {
                $data = $data->merge(['shipping_rate' => $rate]);
                $view = CartView::for($cart, $data->context());
            }
        }
        $available = $this->availablePayments($view->state);
        $selected = $data->paymentMethod();
        if ($selected === null || ! isset($available[$selected])) {
            $default = array_key_first($available);
            if ($selected !== $default) {
                $data = $data->merge(['payment_method' => $default]);
                $view = CartView::for($cart, $data->context());
            }
        }

        return [$data, $view];
    }

    /** @return array<string, PaymentMethod> */
    private function availablePayments(CalculationState $state): array
    {
        $context = PaymentContext::fromState($state);

        return $this->mode()->payment() && $context->amount > 0 ? $this->payments()->available($context) : [];
    }

    /** @return array<string, mixed> */
    protected function viewData(Cart $cart, CheckoutData $data, CartView $view): array
    {
        $state = $view->state;
        $user = commerce_customer();
        $customer = $user !== null ? Customer::forUser($user) : null;
        if ($customer !== null && ! $customer->exists) {
            $customer = null;
        }
        $validator = app(CheckoutValidator::class);

        return [
            'cart' => $view,
            'state' => $state,
            'data' => $data,
            'mode' => $this->mode(),
            'settings' => $this->settings(),
            'needsAddress' => $state->shipping['needed'] && $this->mode()->shipping(),
            // A courier method exists: while only pickup is listed (no address yet), checkout offers "Delivery to an address".
            'deliveryOffered' => $state->shipping['needed'] && $this->mode()->shipping()
                && ShippingMethod::query()->where('active', true)->where('type', '!=', LocalPickup::key())->exists(),
            'paymentMethods' => $this->payments()->displayOptions($this->availablePayments($state)),
            'savedAddresses' => $customer?->addresses()->orderByDesc('default_shipping')->orderBy('id')->get() ?? collect(),
            'loyaltyPoints' => commerce_feature('loyalty') ? (int) ($customer->loyalty_points ?? 0) : 0,
            'extraFields' => app(CheckoutFields::class)->for($data, $state),
            'submitLabel' => __('commerce::checkout.submit.'.$this->mode()->completion()),
            // Already a quote request (a price on request): no second button.
            'quoteOffered' => $this->mode()->quoteOffered() && ! $this->mode()->quoteRequested(),
        ];
    }
}
