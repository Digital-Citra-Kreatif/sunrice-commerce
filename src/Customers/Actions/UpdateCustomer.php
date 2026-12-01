<?php

declare(strict_types=1);

namespace Sunrice\Commerce\Customers\Actions;

use Illuminate\Support\Facades\DB;
use Sunrice\Account\Admin\Accounts;
use Sunrice\Account\Profiles\Models\Profile;
use Sunrice\Commerce\Customers\Models\Customer;
use Sunrice\Commerce\Support\Phone;

class UpdateCustomer
{
    /** @param array{name?: string|null, phone?: string|null, note?: string|null, accepts_marketing?: bool|int|string} $data */
    public function handle(Customer $customer, array $data): void
    {
        $details = array_intersect_key($data, array_flip(['name', 'phone', 'accepts_marketing']));
        if (($details['name'] ?? null) === null) {
            unset($details['name']);
        }
        if (array_key_exists('phone', $details)) {
            $details['phone'] = Phone::normalize($details['phone']);
        }

        DB::transaction(function () use ($customer, $data, $details): void {
            $user = $customer->user();
            if ($details !== [] && $customer->anonymized_at === null && $user !== null && ! Accounts::isStaff($user)) {
                $profile = Profile::forUser($user);
                if (isset($details['name'])) {
                    $user->forceFill(['name' => $details['name']])->save();
                }
                $profile->forceFill(array_intersect_key($details, array_flip(['phone', 'accepts_marketing'])));
                $consentAt = $profile->marketing_consent_at;
            } else {
                $profile = null;
                $consentAt = $customer->marketing_consent_at;
            }

            if (isset($details['accepts_marketing'])) {
                $details['marketing_consent_at'] = $details['accepts_marketing'] ? ($consentAt ?? now()) : null;
                $profile?->forceFill(['marketing_consent_at' => $details['marketing_consent_at']]);
            }
            $profile?->save();
            $customer->forceFill([...$details, ...array_intersect_key($data, ['note' => true])])->save();
        });
    }
}
