<?php

declare(strict_types=1);

namespace Sunrice\Commerce\Marketing;

use Sunrice\Commerce\Customers\Models\Customer;

/**
 * An unsubscribe link for a customer's promotional store emails that
 * aren't campaigns (points expiring soon): signed with the app key, so it
 * works without a session and can't be guessed for someone else.
 * Unsubscribing withdraws the marketing consent (Consent::withdraw).
 */
final class CustomerUnsubscribe
{
    public static function url(Customer $customer): string
    {
        return route('commerce.marketing.unsubscribe.customer', ['customer' => $customer->id, 'token' => self::token($customer->id)]);
    }

    public static function token(int $customerId): string
    {
        return substr(hash_hmac('sha256', 'unsubscribe-customer:'.$customerId, (string) config('app.key')), 0, 40);
    }

    public static function find(int $customerId, string $token): ?Customer
    {
        return hash_equals(self::token($customerId), $token) ? Customer::query()->find($customerId) : null;
    }
}
