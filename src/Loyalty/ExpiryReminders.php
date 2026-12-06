<?php

declare(strict_types=1);

namespace Sunrice\Commerce\Loyalty;

use Sunrice\Commerce\Customers\Models\Customer;
use Sunrice\Commerce\Loyalty\Models\LoyaltyTransaction;
use Sunrice\Commerce\Marketing\Consent;
use Sunrice\Commerce\Marketing\CustomerUnsubscribe;
use Sunrice\Commerce\Notifications\EmailSettings;
use Sunrice\Commerce\Notifications\Notifier;
use Sunrice\Commerce\Settings\StoreSettings;

/**
 * "Your points expire soon" (`points_expiring`), from commerce:tick:
 * points expiring within `loyalty.expiry_reminder_days` (14) are told
 * once per lot, in one email per customer with the total and the first
 * date. It is a promotional email: only customers who accept marketing
 * get it (consent checked when it is sent), with an unsubscribe link and
 * one-click unsubscribe headers. Lots of customers without consent are
 * marked too, so they aren't looked at again.
 */
class ExpiryReminders
{
    /** Customers per run: the rest follow on the next tick. */
    public const BATCH = 200;

    public function __construct(protected StoreSettings $settings, protected EmailSettings $emails, protected Notifier $notifier) {}

    /** @return int emails sent */
    public function __invoke(): int
    {
        $days = (int) $this->settings->get('loyalty.expiry_reminder_days', 14);
        if ($days <= 0 || ! $this->emails->enabled('points_expiring')) {
            return 0;
        }
        $due = fn () => LoyaltyTransaction::query()->where('remaining', '>', 0)->whereNull('reminded_at')
            ->whereNotNull('expires_at')->where('expires_at', '>', now())->where('expires_at', '<=', now()->addDays($days));
        $sent = 0;
        foreach ($due()->distinct()->limit(self::BATCH)->pluck('customer_id') as $customerId) {
            $lots = $due()->where('customer_id', $customerId)->get(['id', 'remaining', 'expires_at']);
            // Claimed with a conditional update: two ticks running at once don't both send it.
            $claimed = LoyaltyTransaction::query()->whereIn('id', $lots->pluck('id'))->whereNull('reminded_at')->update(['reminded_at' => now()]);
            $customer = Customer::query()->find($customerId);
            if ($claimed === 0 || $customer === null || $customer->user_id === null || ! Consent::allows($customer)) {
                continue;
            }
            $sent += $this->notifier->send('points_expiring', $customer, [
                'points' => (int) $lots->sum('remaining'),
                'date' => $lots->min('expires_at')?->toIso8601String(),
                // Not after they expired (a queue worker that was down sends it late).
                'send_before' => $lots->min('expires_at')?->toIso8601String(),
                'balance' => (int) $customer->loyalty_points,
                'unsubscribe_url' => CustomerUnsubscribe::url($customer),
            ]);
        }

        return $sent;
    }
}
