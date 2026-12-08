<?php

declare(strict_types=1);

namespace Sunrice\Commerce\Customers\Listeners;

use Sunrice\Account\Events\SignedIn;
use Sunrice\Commerce\Customers\Models\Customer;

/**
 * Notes when and how a customer last signed in on the site (`meta.last_sign_in`:
 * `at` ISO 8601, `method` password, code, google, registration or
 * verification), for the admin's customer page. Sign-ins before this
 * listener existed aren't known.
 */
class RecordLastSignIn
{
    /** The customer meta key. */
    public const META = 'last_sign_in';

    public function handle(SignedIn $event): void
    {
        $customer = Customer::query()->where('user_id', (int) $event->user->getAuthIdentifier())->whereNull('anonymized_at')->first();
        if ($customer === null) {
            return;
        }
        $meta = $customer->meta ?? [];
        $meta[self::META] = ['at' => now()->toIso8601String(), 'method' => mb_substr($event->method, 0, 20)];
        // Quietly: a sign-in isn't a change to the customer anyone needs to hear about.
        $customer->forceFill(['meta' => $meta])->saveQuietly();
    }
}
