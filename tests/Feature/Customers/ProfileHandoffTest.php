<?php

declare(strict_types=1);

use Sunrice\Account\Events\SignedIn;
use Sunrice\Account\Profiles\Models\Profile;
use Sunrice\Commerce\Customers\Models\Customer;
use Workbench\App\Models\User;

it('carries legacy profile data into Accounts without replacing an existing profile', function () {
    $legacy = User::query()->create(['name' => 'Legacy', 'email' => 'legacy@example.com', 'password' => 'secret-pass']);
    $consentAt = now()->subWeek()->startOfSecond();
    $deletionAt = now()->subDay()->startOfSecond();
    $customer = Customer::forUser($legacy);
    $customer->update([
        'phone' => '+628123456789', 'locale' => 'en', 'accepts_marketing' => true,
        'marketing_consent_at' => $consentAt, 'deletion_requested_at' => $deletionAt, 'orders_count' => 3,
    ]);

    $existing = User::query()->create(['name' => 'Existing', 'email' => 'existing@example.com', 'password' => 'secret-pass']);
    Customer::forUser($existing)->update(['phone' => '+628987654321', 'accepts_marketing' => true]);
    $profile = Profile::forUser($existing);
    $profile->update(['phone' => '+628222222222', 'password_set' => false]);
    $unlinked = Customer::query()->create(['email' => 'unlinked@example.com', 'phone' => '+628777777777']);

    $migration = require __DIR__.'/../../../database/migrations/2026_11_27_000001_handoff_commerce_customer_profiles.php';
    $migration->up();
    $migration->up();

    $legacyProfile = Profile::query()->where('user_id', $legacy->id)->sole();
    expect($legacyProfile->phone)->toBe('+628123456789')
        ->and($legacyProfile->locale)->toBe('en')
        ->and($legacyProfile->accepts_marketing)->toBeTrue()
        ->and($legacyProfile->marketing_consent_at->equalTo($consentAt))->toBeTrue()
        ->and($legacyProfile->deletion_requested_at->equalTo($deletionAt))->toBeTrue()
        ->and($profile->fresh()->phone)->toBe('+628222222222')
        ->and($profile->fresh()->accepts_marketing)->toBeFalse()
        ->and($profile->fresh()->password_set)->toBeFalse()
        ->and($unlinked->fresh()->user_id)->toBeNull()
        ->and(Profile::query()->count())->toBe(2);

    event(new SignedIn($legacy, 'password'));
    expect($customer->fresh()->deletion_requested_at->equalTo($deletionAt))->toBeTrue()
        ->and($customer->fresh()->orders_count)->toBe(3);
});

it('honors an unsubscribe recorded after the shared opt-in and preserves a subsequent opt-in', function () {
    $user = User::query()->create(['name' => 'Customer', 'email' => 'customer@example.com', 'password' => 'secret-pass']);
    $profile = Profile::forUser($user);
    $profile->update(['accepts_marketing' => true, 'marketing_consent_at' => now()->subDays(2)]);
    $customer = Customer::forUser($user);
    $customer->update(['accepts_marketing' => true, 'meta' => ['marketing_unsubscribed_at' => now()->subDay()->toIso8601String()]]);

    $migration = require __DIR__.'/../../../database/migrations/2026_11_27_000001_handoff_commerce_customer_profiles.php';
    $migration->up();
    expect($profile->fresh()->accepts_marketing)->toBeFalse()->and($customer->fresh()->accepts_marketing)->toBeFalse();

    $profile->refresh()->update(['accepts_marketing' => true, 'marketing_consent_at' => now()]);
    $migration->up();
    expect($profile->fresh()->accepts_marketing)->toBeTrue();
});
