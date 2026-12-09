<?php

declare(strict_types=1);

namespace Sunrice\Commerce\Loyalty;

use Illuminate\Contracts\Auth\Authenticatable;
use Sunrice\Account\Auth\Verification;
use Sunrice\Account\Settings\AccountSettings;
use Sunrice\Commerce\Customers\Models\Customer;
use Sunrice\Commerce\Features\Features;
use Sunrice\Commerce\Loyalty\Models\LoyaltyTransaction;
use Sunrice\Commerce\Orders\Models\Order;
use Sunrice\Commerce\Reviews\Models\Review;
use Sunrice\Commerce\Settings\StoreSettings;

/**
 * Bonus points for actions (Settings → Loyalty → Bonus points), each
 * given once per customer (the ledger's reference):
 *
 * - **Signing up** (`bonus_signup`, reference `signup`): when the account's email is verified (its link,
 *   a sign-in code, Google, a password reset link, staff marking it), so the points arrive when they can be
 *   spent; at registration only on a store that doesn't ask new accounts to verify their email.
 * - **First order** (`bonus_first_order`, `first_order`): when the customer's first order is
 *   completed; refunding that order in full takes it back.
 * - **A review** (`bonus_review`, `review:{product id}`): when a review is approved, once per product;
 *   with `bonus_review_verified` (default on) only for reviews of something they bought.
 *
 * Bonuses expire like earned points (Points expire after). Kind `bonus` in the ledger.
 */
class Bonuses
{
    public function __construct(protected Features $features, protected StoreSettings $settings, protected Wallet $wallet) {}

    public function amount(string $bonus): int
    {
        return max(0, (int) $this->settings->get('loyalty.bonus_'.$bonus, 0));
    }

    /**
     * Called on Account's `Registered` and `Verified`: credits once the email is verified (or at once
     * where accounts aren't asked to verify it). An account verified as it is made (sign-in code,
     * Google) hears both events; the ledger reference keeps it to one credit, ever.
     */
    public function signup(Authenticatable $user): int
    {
        $points = $this->amount('signup');
        if ($points <= 0 || ! $this->features->active('loyalty')) {
            return 0;
        }
        if (! Verification::verified($user) && app(AccountSettings::class)->verifyEmail) {
            return 0;
        }
        $customer = Customer::forUser($user);
        if (! $customer->exists || $customer->anonymized_at !== null) {
            return 0;
        }

        return $this->wallet->credit($customer, $points, 'bonus', reference: 'signup');
    }

    /** The customer's first completed order (called by Loyalty::earn, inside its transaction). */
    public function firstOrder(Order $order): int
    {
        $points = $this->amount('first_order');
        if ($points <= 0 || $order->customer_id === null) {
            return 0;
        }
        // Only the first order: another one completed before leaves this one out.
        $earlier = Order::withTrashed()->where('customer_id', $order->customer_id)->whereKeyNot($order->id)->whereNotNull('completed_at')
            ->where('completed_at', '<', $order->completed_at ?? now())->exists();
        if ($earlier) {
            return 0;
        }

        return $this->wallet->credit($order->customer_id, $points, 'bonus', $order, reference: 'first_order');
    }

    public function review(Review $review): int
    {
        $points = $this->amount('review');
        if ($points <= 0 || $review->status !== 'approved' || $review->customer_id === null || ! $this->features->active('loyalty')) {
            return 0;
        }
        if ((bool) $this->settings->get('loyalty.bonus_review_verified', true) && $review->order_id === null) {
            return 0;
        }
        $customer = Customer::query()->find($review->customer_id);
        if ($customer === null || $customer->user_id === null || $customer->anonymized_at !== null) {
            return 0;
        }

        return $this->wallet->credit($customer, $points, 'bonus', reference: 'review:'.$review->product_id);
    }

    /** "Sign-up bonus", "First order bonus", "Review bonus": what a bonus line of the history says. */
    public static function label(LoyaltyTransaction $row): string
    {
        $kind = str_starts_with((string) $row->reference, 'review:') ? 'review' : (string) $row->reference;

        return __('commerce::account.points.bonuses.'.(in_array($kind, ['signup', 'first_order', 'review'], true) ? $kind : 'other'));
    }
}
