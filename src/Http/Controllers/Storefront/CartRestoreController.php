<?php

declare(strict_types=1);

namespace Sunrice\Commerce\Http\Controllers\Storefront;

use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Routing\Controller;
use Sunrice\Account\Account;
use Sunrice\Commerce\Cart\Actions\ApplyVoucher;
use Sunrice\Commerce\Cart\CartException;
use Sunrice\Commerce\Cart\CartManager;
use Sunrice\Commerce\Customers\CurrentCustomer;
use Sunrice\Commerce\Marketing\Models\CampaignSend;
use Sunrice\Commerce\Storefront\StoreAccount;
use Sunrice\Commerce\Storefront\StorefrontRoutes;

/**
 * {cart_url} in an abandoned-cart email: opens the cart page of the account
 * the email went to. A cart is its account's, found again by signing in:
 * the link never hands one to whoever holds it, so a visitor is sent to
 * sign in first and comes back here. When the automation has a voucher
 * code, it is applied to the cart on the way (when it applies), so the
 * shopper sees the saving at once ("Code X applied.").
 */
class CartRestoreController extends Controller
{
    public function __invoke(Request $request, string $token, CartManager $carts, ApplyVoucher $apply): RedirectResponse
    {
        $cart = StorefrontRoutes::url('commerce.cart');
        if (commerce_customer() === null) {
            return app(Account::class)->redirectToSignIn($request->url(), portal: StoreAccount::portal());
        }
        $customer = app(CurrentCustomer::class)->get();
        $send = CampaignSend::query()->with('campaign')->where('token', $token)->where('status', 'sent')->first();
        $code = mb_strtoupper(trim((string) (($send?->campaign->trigger_config ?? [])['voucher_code'] ?? '')));
        $current = $carts->current();
        if ($send !== null && $customer !== null && (int) $send->customer_id === $customer->id && $code !== '' && $current !== null
            && ! in_array($code, array_map('mb_strtoupper', (array) $current->vouchers), true)) {
            try {
                $applied = $apply->handle($code);

                return redirect()->to($cart.'#cart-vouchers')->with('voucherMessage', __('commerce::storefront.cart.voucher_applied', ['code' => $applied]));
            } catch (CartException) {
                // Not for this cart (expired, its minimum not reached…): the cart opens without it.
            }
        }

        return redirect()->to($cart);
    }
}
