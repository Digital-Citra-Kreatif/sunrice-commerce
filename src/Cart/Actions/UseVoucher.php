<?php

declare(strict_types=1);

namespace Sunrice\Commerce\Cart\Actions;

use Illuminate\Support\Str;
use Sunrice\Commerce\Cart\CartException;
use Sunrice\Commerce\Cart\CartManager;
use Sunrice\Commerce\Promotions\Vouchers\StoreVoucher;
use Sunrice\Commerce\Promotions\Vouchers\StoreVouchers;
use Sunrice\Commerce\Promotions\Vouchers\VoucherLinks;

/**
 * "Use" on a listed store voucher (the product page's Store vouchers): the code goes on the shopper's
 * cart, which is created when there is none yet (as adding to it does). It applies now when the cart
 * qualifies (ApplyVoucher); otherwise it is kept on the cart all the same, like a code that stopped
 * applying, and applies by itself once the order qualifies (a minimum spend reached, items added,
 * signed in): the cart shows it as a pending chip with the reason meanwhile. Only a refusal that no cart
 * change can fix (VoucherLinks::FINAL: used up, not for this account, …) is an error. Pressing Use
 * takes the code off the codes the shopper removed (Cart::$vouchers_declined).
 */
class UseVoucher
{
    public function __construct(protected CartManager $carts, protected ApplyVoucher $apply, protected StoreVouchers $store) {}

    /** @return bool whether the code applies now (false: kept until the order qualifies) */
    public function handle(string $code): bool
    {
        $code = Str::upper(trim($code));
        $listed = array_filter($this->store->listed(), fn (StoreVoucher $voucher): bool => $voucher->code === $code);
        if ($code === '' || $listed === []) {
            // Only the store's listed codes are kept without applying; anything else is typed in the cart.
            throw new CartException(__('commerce::validation.voucher.not_found', ['code' => $code]), 'voucher_invalid');
        }
        $cart = $this->carts->current(create: true);
        if ($cart === null) {
            throw new CartException(__('commerce::validation.voucher.not_found', ['code' => $code]), 'voucher_invalid');
        }
        try {
            $this->apply->handle($code);

            return true;
        } catch (CartException $e) {
            if (in_array($e->reason, VoucherLinks::FINAL, true)) {
                throw $e;
            }
        }
        $cart->vouchers = array_values(array_unique([...(array) $cart->vouchers, $code]));
        $cart->vouchers_declined = array_values(array_diff((array) $cart->vouchers_declined, [$code])) ?: null;
        $cart->save();
        $cart->touchActivity();

        return false;
    }
}
