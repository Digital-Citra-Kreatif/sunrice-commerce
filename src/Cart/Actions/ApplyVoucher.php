<?php

declare(strict_types=1);

namespace Sunrice\Commerce\Cart\Actions;

use Illuminate\Support\Str;
use Sunrice\Commerce\Cart\CartException;
use Sunrice\Commerce\Cart\CartManager;
use Sunrice\Commerce\Cart\CartView;
use Sunrice\Commerce\Cart\Events\VoucherApplied;
use Sunrice\Commerce\Features\Features;

/**
 * Adds a voucher code to the cart when it applies; otherwise says why.
 *
 * With $replace (0.6.142: a store voucher's Use button), a code refused only because it can't be
 * combined with the shopper's other codes takes their place: the other entered codes come off, the
 * latest first, until it applies. Codes picked automatically need nothing: entered codes go first.
 */
class ApplyVoucher
{
    public function __construct(protected CartManager $carts, protected Features $features) {}

    /** @param  array<string, mixed>  $context */
    public function handle(string $code, array $context = [], bool $replace = false): string
    {
        $code = Str::upper(trim($code));
        if ($code === '' || ! $this->features->active('vouchers')) {
            throw new CartException(__('commerce::validation.voucher.not_found', ['code' => $code]), 'voucher_invalid');
        }
        $cart = $this->carts->current();
        if ($cart === null || $cart->items()->doesntExist()) {
            throw new CartException(__('commerce::storefront.cart.empty'), 'empty');
        }
        $previousCodes = (array) $cart->vouchers;
        $previousDeclined = $cart->vouchers_declined;
        $cart->vouchers = array_values(array_unique([...$previousCodes, $code]));
        // Entered again after removing it: it's the shopper's own code now.
        $cart->vouchers_declined = array_values(array_diff((array) $cart->vouchers_declined, [$code])) ?: null;
        $view = CartView::for($cart, $context);
        $others = array_values(array_diff($previousCodes, [$code]));
        while ($replace && $others !== [] && ! in_array($code, $view->state->appliedCodes, true)
            && (collect($view->state->notices)->firstWhere('voucher', $code)['code'] ?? null) === 'voucher_not_combinable') {
            array_pop($others);
            $cart->vouchers = [...$others, $code];
            $view = CartView::for($cart, $context);
        }
        if (! in_array($code, $view->state->appliedCodes, true)) {
            $cart->vouchers = $previousCodes;
            $cart->vouchers_declined = $previousDeclined;
            $notice = collect($view->state->notices)->firstWhere('voucher', $code);
            throw new CartException((string) ($notice['message'] ?? __('commerce::validation.voucher.not_found', ['code' => $code])), (string) ($notice['code'] ?? 'voucher_invalid'));
        }
        $cart->save();
        $cart->touchActivity();
        VoucherApplied::dispatch($cart, $code);

        return $code;
    }
}
