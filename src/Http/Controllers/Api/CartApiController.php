<?php

declare(strict_types=1);

namespace Sunrice\Commerce\Http\Controllers\Api;

use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Sunrice\Commerce\Cart\Actions\AddToCart;
use Sunrice\Commerce\Cart\Actions\ApplyVoucher;
use Sunrice\Commerce\Cart\Actions\RemoveCartItem;
use Sunrice\Commerce\Cart\Actions\RemoveVoucher;
use Sunrice\Commerce\Cart\Actions\SetCartItemQuantity;
use Sunrice\Commerce\Cart\AddedMessage;
use Sunrice\Commerce\Cart\CartException;
use Sunrice\Commerce\Cart\CartManager;
use Sunrice\Commerce\Cart\CartView;
use Sunrice\Commerce\Cart\LineFeedback;
use Sunrice\Commerce\Cart\VariantFromOptions;
use Sunrice\Commerce\Catalog\LiveEntries;
use Sunrice\Commerce\Loyalty\GiftCardRecipient;
use Sunrice\Commerce\Storefront\Layout;

/**
 * {api}/cart — the cart as JSON for themes (mini cart, AJAX add to cart):
 * GET (?lines=10 lists only the first lines); POST items; PATCH/DELETE
 * items/{id}; POST vouchers; DELETE vouchers/{code}.
 * Errors are 422 with {message, reason}.
 */
class CartApiController
{
    // Per request (the router keeps controller instances).
    protected function carts(): CartManager
    {
        return app(CartManager::class);
    }

    public function show(Request $request): JsonResponse
    {
        $lines = $request->filled('lines') ? max(0, $request->integer('lines')) : null;

        $cart = CartView::for($this->carts()->current());

        return response()->json(array_filter(['cart' => $cart->toArray($lines), 'drawer' => $this->drawer($request, $cart)]))->header('Cache-Control', 'no-store');
    }

    public function add(Request $request, AddToCart $add): JsonResponse
    {
        $data = $request->validate(['variant' => ['required_without:options', 'nullable', 'integer'], 'product' => ['nullable', 'integer'], 'options' => ['nullable', 'array'],
            'quantity' => ['nullable', 'integer', 'min:1', 'max:100000'], 'bundle' => ['nullable', 'array', 'max:20'], 'bundle.*' => ['integer']]);

        $view = null;

        return $this->attempt(function () use ($add, $data, $request, &$view) {
            $variant = VariantFromOptions::fromRequest($data) ?? throw new CartException(__('commerce::storefront.product.unavailable'));
            $quantity = (int) ($data['quantity'] ?? 1);
            $item = $add->handle($variant, $quantity, [...GiftCardRecipient::meta($request, $variant), ...array_filter(['bundle' => $data['bundle'] ?? null])]);
            // 0.6.77: the cart as it is now (also the answer's cart), so the message can say how the units are priced.
            $view = CartView::for($this->carts()->current());

            return AddedMessage::for($view, $item, $quantity, (string) ((($e = $item->variant->product->entry()) !== null ? LiveEntries::translation($e)?->title : null) ?? ''));
        }, fn () => $view);
    }

    public function update(Request $request, int $item, SetCartItemQuantity $set): JsonResponse
    {
        $data = $request->validate(['quantity' => ['required', 'integer', 'min:1', 'max:100000']], [
            'quantity.min' => __('commerce::storefront.cart.quantity_positive'),
        ]);

        // `line`: what to say under that line (the drawer shows it there): fewer than asked for, or why not.
        try {
            $feedback = $set->handle($item, (int) $data['quantity']);
        } catch (CartException $e) {
            $feedback = new LineFeedback($item, $e->getMessage(), $e->reason, error: true);
            $cart = CartView::for($this->carts()->current());

            return response()->json(array_filter(['message' => $e->getMessage(), 'reason' => $e->reason, 'line' => $feedback->toArray(), 'cart' => $cart,
                'drawer' => $this->drawer($request, $cart, $feedback)]), 422);
        }

        // 0.6.102: `toast` ("Cart updated") when the quantity is as asked; a line that got fewer says why under it.
        return $this->cart($feedback->message ?? __('commerce::storefront.cart.updated'), $feedback, toast: $feedback === null ? __('commerce::storefront.cart.toast_updated') : null);
    }

    public function remove(int $item, RemoveCartItem $remove): JsonResponse
    {
        return $this->attempt(fn () => tap(__('commerce::storefront.cart.removed'), fn () => $remove->handle($item)), toast: __('commerce::storefront.cart.toast_removed'));
    }

    public function applyVoucher(Request $request, ApplyVoucher $apply): JsonResponse
    {
        $data = $request->validate(['code' => ['required', 'string', 'max:64']]);

        return $this->attempt(fn () => __('commerce::storefront.cart.voucher_applied', ['code' => $apply->handle($data['code'])]));
    }

    public function removeVoucher(string $code, RemoveVoucher $remove): JsonResponse
    {
        $remove->handle($code);

        return $this->cart(__('commerce::storefront.cart.voucher_removed'));
    }

    /**
     * @param  \Closure(): string  $action
     * @param  (\Closure(): ?CartView)|null  $view  the cart the action already calculated
     */
    protected function attempt(\Closure $action, ?\Closure $view = null, ?string $toast = null): JsonResponse
    {
        try {
            $message = $action();
        } catch (CartException $e) {
            $cart = CartView::for($this->carts()->current());

            return response()->json(array_filter(['message' => $e->getMessage(), 'reason' => $e->reason, 'cart' => $cart, 'drawer' => $this->drawer(request(), $cart)]), 422);
        }

        return $this->cart($message, view: $view !== null ? $view() : null, toast: $toast);
    }

    protected function cart(?string $message = null, ?LineFeedback $line = null, ?CartView $view = null, ?string $toast = null): JsonResponse
    {
        $cart = $view ?? CartView::for($this->carts()->current());

        return response()->json(array_filter(['message' => $message, 'toast' => $toast, 'line' => $line?->toArray(), 'cart' => $cart, 'drawer' => $this->drawer(request(), $cart, $line)]))->header('Cache-Control', 'no-store');
    }

    /**
     * The mini-cart drawer as HTML (`?drawer=1`): its body (partials.mini-cart-lines, a
     * partials.mini-cart-line per line) and its totals (partials.mini-cart-summary), for
     * commerce.js to swap in. `lines` limits the lines listed (commerce.cart.preview_lines).
     *
     * @return array{body: string, summary: string}|null
     */
    protected function drawer(Request $request, CartView $cart, ?LineFeedback $line = null): ?array
    {
        if (! $request->boolean('drawer')) {
            return null;
        }
        $shown = $request->filled('lines') ? max(1, $request->integer('lines')) : max(1, (int) config('commerce.cart.preview_lines', 10));

        return [
            'body' => view(Layout::view('partials.mini-cart-lines'), ['cart' => $cart, 'shown' => $shown, 'feedback' => $line])->render(),
            'summary' => view(Layout::view('partials.mini-cart-summary'), ['cart' => $cart])->render(),
        ];
    }
}
