<?php

declare(strict_types=1);

use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Carbon;
use Sunrice\Account\Profiles\Models\Profile;
use Sunrice\Commerce\Customers\Models\Customer;

return new class extends Migration
{
    public function up(): void
    {
        Customer::query()->whereNotNull('user_id')->whereNull('anonymized_at')
            ->where(fn (Builder $query) => $query
                ->whereNotIn('user_id', Profile::query()->select('user_id'))
                ->orWhereNotNull('meta->marketing_unsubscribed_at'))
            ->eachById(function (Customer $customer): void {
                if ($customer->user() === null) {
                    return;
                }

                $profile = Profile::query()->firstOrCreate(['user_id' => $customer->user_id], [
                    'phone' => $customer->phone,
                    'locale' => $customer->locale,
                    'accepts_marketing' => $customer->accepts_marketing,
                    'marketing_consent_at' => $customer->marketing_consent_at,
                    'deletion_requested_at' => $customer->deletion_requested_at,
                ]);

                // Unsubscribes recorded by Commerce before the handoff take precedence over an older opt-in.
                $withdrawnAt = $customer->meta['marketing_unsubscribed_at'] ?? null;
                if ($profile->anonymized_at !== null || ! is_string($withdrawnAt) || ! Carbon::hasFormat($withdrawnAt, DATE_ATOM)
                    || $profile->marketing_consent_at?->greaterThan(Carbon::parse($withdrawnAt))) {
                    return;
                }

                $consent = ['accepts_marketing' => false, 'marketing_consent_at' => null];
                $profile->forceFill($consent)->save();
                $customer->forceFill($consent)->save();
            });
    }

    public function down(): void
    {
        // The Account profiles can have been used or updated since the handoff.
    }
};
