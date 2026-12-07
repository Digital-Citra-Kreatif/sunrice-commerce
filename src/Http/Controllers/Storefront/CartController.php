<?php

declare(strict_types=1);

namespace Sunrice\Commerce\Http\Controllers\Storefront;

use Illuminate\Contracts\View\View;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Blade;
use Illuminate\Support\Facades\Route;
use Illuminate\Support\Facades\Validator;
use Illuminate\Support\Str;
use Illuminate\Validation\ValidationException;
use Sunrice\Commerce\Cart\Actions\AddToCart;
use Sunrice\Commerce\Cart\Actions\ApplyVoucher;
use Sunrice\Commerce\Cart\Actions\RemoveCartItem;
use Sunrice\Commerce\Cart\Actions\RemoveVoucher;
use Sunrice\Commerce\Cart\Actions\SetCartItemQuantity;
use Sunrice\Commerce\Cart\Actions\UseVoucher;
use Sunrice\Commerce\Cart\AddedMessage;
use Sunrice\Commerce\Cart\CartException;
use Sunrice\Commerce\Cart\CartManager;
use Sunrice\Commerce\Cart\CartView;
use Sunrice\Commerce\Cart\LineFeedback;
use Sunrice\Commerce\Cart\VariantFromOptions;
use Sunrice\Commerce\Catalog\LiveEntries;
use Sunrice\Commerce\Checkout\Actions\ResolveCheckoutSession;
use Sunrice\Commerce\Loyalty\Actions\UsePoints;
use Sunrice\Commerce\Loyalty\GiftCardRecipient;
use Sunrice\Commerce\Promotions\FlashSales\ActiveSales;
use Sunrice\Commerce\Storefront\Layout;
use Sunrice\Commerce\Storefront\ShoppingDestination;
use Sunrice\Commerce\Storefront\StorefrontRoutes;
use Sunrice\Commerce\Tracking\Tracker;
use Sunrice\Commerce\View\Components\Cart as CartComponent;

/** The cart page and its forms (work without JavaScript: redirects with flash messages). */
class CartController
{
    public function show(Request $request, CartManager $carts): View|RedirectResponse
    {
        $cart = $carts->current();
        if ($request->session()->has(ResolveCheckoutSession::SESSION_KEY)
            || ($cart !== null && app(ResolveCheckoutSession::class)->draft($cart) !== null)) {
            return redirect(StorefrontRoutes::url('commerce.checkout'));
        }

        $view = CartView::for($cart);
        app(Tracker::class)->later(['later' => 'cart', 'event' => 'view_cart']);

        return tap(view(Layout::view('cart'), ['cart' => $view, 'seoTitle' => __('commerce::storefront.cart.title')]), fn () => $view->acknowledgePrices());
    }

    public function add(Request $request, AddToCart $add): RedirectResponse
    {
        $data = $request->validate(['variant' => ['required_without:options', 'nullable', 'integer'], 'product' => ['nullable', 'integer'], 'options' => ['nullable', 'array'],
            'quantity' => ['nullable', 'integer', 'min:1', 'max:100000'], 'bundle' => ['nullable', 'array', 'max:20'], 'bundle.*' => ['integer']]);
        $variant = VariantFromOptions::fromRequest($data);
        if ($variant === null) {
            return back()->with('commerce.error', __('commerce::storefront.product.unavailable'));
        }
        try {
            $item = $add->handle($variant, (int) ($data['quantity'] ?? 1), [...GiftCardRecipient::meta($request, $variant), ...array_filter(['bundle' => $data['bundle'] ?? null])]);
        } catch (CartException $e) {
            return back()->with('commerce.error', $e->getMessage());
        }
        $title = (string) ((($e = $item->variant->product->entry()) !== null ? LiveEntries::translation($e)?->title : null) ?? '');
        // 0.6.77: past a flash sale allowance, how the units added are priced.
        $message = app(ActiveSales::class)->for($item->variant) !== null
            ? AddedMessage::for(CartView::for(app(CartManager::class)->current()), $item, (int) ($data['quantity'] ?? 1), $title)
            : __('commerce::storefront.cart.added', ['product' => $title]);

        return ($request->boolean('buy_now') && Route::has('commerce.checkout')
            ? redirect(StorefrontRoutes::url('commerce.checkout'))
            : back())->with('commerce.success', $message);
    }

    /**
     * Without JavaScript: back to the cart at the line (#cart-line-N), its answer under it. Asked for JSON
     * (commerce.js on the cart page, commerce.storefront.cart_in_place), the cart page's lines and summary
     * to swap in place, with the answer in that line's HTML and in `line` (see linesResponse()).
     */
    public function update(Request $request, int $item, SetCartItemQuantity $set): JsonResponse|RedirectResponse
    {
        $cart = $this->cartUrl($request);
        try {
            $data = $request->validate(['quantity' => ['required', 'integer', 'min:1', 'max:100000']], [
                'quantity.min' => __('commerce::storefront.cart.quantity_positive'),
            ]);
        } catch (ValidationException $e) {
            throw $e->redirectTo($cart);
        }

        $quantity = (int) $data['quantity'];
        // The drawer's − and + buttons (partials.mini-cart-line) post the quantity with a step of -1 or 1.
        if (in_array($step = $request->integer('step'), [-1, 1], true)) {
            $line = app(CartManager::class)->current()?->items()->with('variant')->find($item);
            $quantity = max(1, $quantity + $step * max(1, (int) ($line?->variant->qty_step ?? 1)));
        }

        // The answer shows under the line (its stepper's description), not at the top of the page.
        try {
            $feedback = $set->handle($item, $quantity) ?? new LineFeedback($item, __('commerce::storefront.cart.updated'), 'updated');
        } catch (CartException $e) {
            if ($e->reason === 'not_found') {
                return $request->expectsJson()
                    ? $this->linesResponse($request, null, error: $e->getMessage(), status: 404)
                    : redirect($cart)->with('commerce.error', $e->getMessage());
            }
            $feedback = new LineFeedback($item, $e->getMessage(), $e->reason, error: true);
        }

        if ($request->expectsJson()) {
            return $this->linesResponse($request, $feedback, status: $feedback->error ? 422 : 200);
        }

        return redirect($cart.'#cart-line-'.$item)->with(LineFeedback::SESSION_KEY, $feedback->toArray());
    }

    public function remove(Request $request, int $item, RemoveCartItem $remove): JsonResponse|RedirectResponse
    {
        if (! $request->expectsJson()) {
            return $this->attempt(fn () => $remove->handle($item), __('commerce::storefront.cart.removed'), $this->cartUrl($request));
        }
        try {
            $remove->handle($item);
        } catch (CartException $e) {
            return $this->linesResponse($request, null, error: $e->getMessage(), status: $e->reason === 'not_found' ? 404 : 422);
        }

        return $this->linesResponse($request, null, __('commerce::storefront.cart.removed'));
    }

    /**
     * The cart page's line regions as JSON, for commerce.js to swap in without a page load:
     * `lines` (cart.lines, the inside of [data-commerce-cart-lines]), `summary` (cart.summary,
     * [data-commerce-summary]), `items` ("3 items", [data-commerce-cart-items]), `line` (the
     * answer about the changed line, also in its HTML: partials.cart-line-messages), `message` /
     * `error` (said about the cart), and `cart` (CartView, for the header count). Once the last
     * line is gone, `empty` holds the whole cart (<x-commerce::cart>, its empty state) instead of
     * lines and summary.
     */
    protected function linesResponse(Request $request, ?LineFeedback $feedback, ?string $message = null, ?string $error = null, int $status = 200): JsonResponse
    {
        // The line partial reads the answer where it reads it after a redirect: this request's session.
        if ($feedback !== null) {
            $request->session()->now(LineFeedback::SESSION_KEY, $feedback->toArray());
        }
        $cart = CartView::for(app(CartManager::class)->current());
        $component = new CartComponent($cart);
        // Page links point at the cart page, not at this form's address.
        $component->lines->withPath(StorefrontRoutes::url('commerce.cart'));
        $empty = $cart->isEmpty();

        return tap(response()->json([
            'message' => $message ?? $feedback?->message,
            'error' => $error,
            'line' => $feedback?->toArray(),
            'lines' => $empty ? null : view(Layout::view('cart.lines'), ['cart' => $cart, 'lines' => $component->lines,
                'continueShopping' => app(ShoppingDestination::class)->url()])->render(),
            'summary' => $empty ? null : view(Layout::view('cart.summary'), ['cart' => $cart, 'voucherError' => null, 'voucherCode' => null, 'voucherMessage' => null])->render(),
            'empty' => $empty ? Blade::renderComponent($component) : null,
            'items' => $empty ? null : trans_choice('commerce::storefront.cart.items', $cart->count(), ['count' => $cart->count()]),
            'cart' => $cart,
        ], $status)->header('Cache-Control', 'no-store'), fn () => $cart->acknowledgePrices());
    }

    /** Pay with loyalty points, or not (signed-in customers). */
    public function usePoints(Request $request, UsePoints $use): RedirectResponse
    {
        return $this->attempt(fn () => $use->handle($request->boolean('use')), __('commerce::storefront.cart.points_saved'));
    }

    /**
     * Apply a code. The answer shows in the order summary's voucher block, not the page's messages:
     * the code as a chip, or the reason next to the field (session voucherError / voucherMessage).
     * Asked for JSON (commerce.js), it returns the summary to swap in.
     */
    public function applyVoucher(Request $request, ApplyVoucher $apply): JsonResponse|RedirectResponse
    {
        $validator = Validator::make($request->only('code'), ['code' => ['required', 'string', 'max:64']], [], ['code' => __('commerce::checkout.voucher.code')]);
        $code = is_string($request->input('code')) ? $request->input('code') : '';
        if ($request->boolean('use')) {
            return $this->useVoucher($request, $validator->fails() ? '' : $code);
        }
        if ($validator->fails()) {
            return $this->voucherResponse($request, ['voucherError' => $validator->errors()->first('code'), 'voucherCode' => $code], 422);
        }
        try {
            $applied = $apply->handle((string) $validator->validated()['code']);
        } catch (CartException $e) {
            return $this->voucherResponse($request, ['voucherError' => $e->getMessage(), 'voucherCode' => $code], 422);
        }

        return $this->voucherResponse($request, ['voucherMessage' => __('commerce::storefront.cart.voucher_applied', ['code' => $applied])]);
    }

    /**
     * Use on a store voucher (the product page's Store vouchers, `use=1`): the code goes on the cart,
     * applied now or kept until the order qualifies (UseVoucher). Without JavaScript: back to the page
     * with the answer as its message. Asked for JSON (commerce.js): `message` or `error`, and `applied`.
     */
    protected function useVoucher(Request $request, string $code): JsonResponse|RedirectResponse
    {
        try {
            $applied = app(UseVoucher::class)->handle($code);
            $message = __('commerce::storefront.vouchers.used_status', ['code' => Str::upper(trim($code))]);
        } catch (CartException $e) {
            return $request->expectsJson()
                ? response()->json(['message' => null, 'error' => $e->getMessage(), 'applied' => false], 422)->header('Cache-Control', 'no-store')
                : redirect()->back(302, [], StorefrontRoutes::url('commerce.cart'))->with('commerce.error', $e->getMessage());
        }

        return $request->expectsJson()
            ? response()->json(['message' => $message, 'error' => null, 'applied' => $applied], 200)->header('Cache-Control', 'no-store')
            : redirect()->back(302, [], StorefrontRoutes::url('commerce.cart'))->with('commerce.success', $message);
    }

    public function removeVoucher(Request $request, string $code, RemoveVoucher $remove): JsonResponse|RedirectResponse
    {
        $remove->handle($code);

        return $this->voucherResponse($request, ['voucherMessage' => __('commerce::storefront.cart.voucher_removed')]);
    }

    /** @param  array<string, string>  $feedback */
    protected function voucherResponse(Request $request, array $feedback, int $status = 200): JsonResponse|RedirectResponse
    {
        if (! $request->expectsJson()) {
            return redirect($this->cartUrl($request).'#cart-vouchers')->with($feedback);
        }
        $cart = CartView::for(app(CartManager::class)->current());

        return response()->json([
            'message' => $feedback['voucherMessage'] ?? null,
            'error' => $feedback['voucherError'] ?? null,
            // The live region is filled after the swap, so screen readers announce it.
            'summary' => $cart->isEmpty() ? null : view(Layout::view('cart.summary'), ['cart' => $cart, 'voucherError' => $feedback['voucherError'] ?? null,
                'voucherCode' => $feedback['voucherCode'] ?? null, 'voucherMessage' => null])->render(),
            'cart' => $cart,
        ], $status)->header('Cache-Control', 'no-store');
    }

    /** @param  string|\Closure(mixed): string  $success */
    protected function attempt(\Closure $action, string|\Closure $success, ?string $destination = null): RedirectResponse
    {
        $redirect = redirect($destination ?? $this->cartUrl());
        try {
            $result = $action();
        } catch (CartException $e) {
            return $redirect->with('commerce.error', $e->getMessage());
        }

        return $redirect->with('commerce.success', is_string($success) ? $success : $success($result));
    }

    protected function cartUrl(?Request $request = null): string
    {
        $cart = StorefrontRoutes::url('commerce.cart');
        $page = $request?->integer('page') ?? 0;
        $referer = $request?->headers->get('referer', '') ?? '';
        if ($page === 0 && parse_url($referer, PHP_URL_PATH) === parse_url($cart, PHP_URL_PATH)) {
            // Older cart templates carry the page in the referrer rather than a form field.
            parse_str((string) parse_url($referer, PHP_URL_QUERY), $query);
            $page = filter_var($query['page'] ?? 1, FILTER_VALIDATE_INT) ?: 1;
        }

        return $page > 1 ? StorefrontRoutes::url('commerce.cart', ['page' => $page]) : $cart;
    }
}
