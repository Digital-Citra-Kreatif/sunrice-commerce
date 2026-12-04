<?php

declare(strict_types=1);

namespace Sunrice\Commerce\Http\Controllers\Storefront;

use Illuminate\Contracts\View\View;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;
use Illuminate\Support\Facades\Validator;
use Illuminate\Validation\ValidationException;
use Sunrice\Commerce\Cart\Actions\AddToCart;
use Sunrice\Commerce\Cart\Actions\ApplyVoucher;
use Sunrice\Commerce\Cart\Actions\RemoveCartItem;
use Sunrice\Commerce\Cart\Actions\RemoveVoucher;
use Sunrice\Commerce\Cart\Actions\SetCartItemQuantity;
use Sunrice\Commerce\Cart\CartException;
use Sunrice\Commerce\Cart\CartManager;
use Sunrice\Commerce\Cart\CartView;
use Sunrice\Commerce\Cart\LineFeedback;
use Sunrice\Commerce\Cart\VariantFromOptions;
use Sunrice\Commerce\Catalog\LiveEntries;
use Sunrice\Commerce\Checkout\Actions\ResolveCheckoutSession;
use Sunrice\Commerce\Loyalty\Actions\UsePoints;
use Sunrice\Commerce\Loyalty\GiftCardRecipient;
use Sunrice\Commerce\Storefront\Layout;
use Sunrice\Commerce\Storefront\StorefrontRoutes;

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

        return tap(view(Layout::view('cart'), ['cart' => $view, 'seoTitle' => __('commerce::storefront.cart.title')]), fn () => $view->acknowledgePrices());
    }

    public function add(Request $request, AddToCart $add): RedirectResponse
    {
        $data = $request->validate(['variant' => ['required_without:options', 'nullable', 'integer'], 'product' => ['nullable', 'integer'], 'options' => ['nullable', 'array'],
            'quantity' => ['nullable', 'integer', 'min:1', 'max:100000']]);
        $variant = VariantFromOptions::fromRequest($data);
        if ($variant === null) {
            return back()->with('commerce.error', __('commerce::storefront.product.unavailable'));
        }
        try {
            $item = $add->handle($variant, (int) ($data['quantity'] ?? 1), GiftCardRecipient::meta($request, $variant));
        } catch (CartException $e) {
            return back()->with('commerce.error', $e->getMessage());
        }
        $title = (string) ((($e = $item->variant->product->entry()) !== null ? LiveEntries::translation($e)?->title : null) ?? '');

        return ($request->boolean('buy_now') && Route::has('commerce.checkout')
            ? redirect(StorefrontRoutes::url('commerce.checkout'))
            : back())->with('commerce.success', __('commerce::storefront.cart.added', ['product' => $title]));
    }

    public function update(Request $request, int $item, SetCartItemQuantity $set): RedirectResponse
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
                return redirect($cart)->with('commerce.error', $e->getMessage());
            }
            $feedback = new LineFeedback($item, $e->getMessage(), $e->reason, error: true);
        }

        return redirect($cart.'#cart-line-'.$item)->with(LineFeedback::SESSION_KEY, $feedback->toArray());
    }

    public function remove(Request $request, int $item, RemoveCartItem $remove): RedirectResponse
    {
        return $this->attempt(fn () => $remove->handle($item), __('commerce::storefront.cart.removed'), $this->cartUrl($request));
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
