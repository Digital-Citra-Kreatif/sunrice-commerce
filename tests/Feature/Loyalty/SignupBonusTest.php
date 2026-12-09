<?php

declare(strict_types=1);

use Illuminate\Foundation\Http\Middleware\ValidateCsrfToken;
use Illuminate\Support\Facades\Notification;
use Illuminate\Support\Facades\Password;
use Sunrice\Account\Auth\Actions\CreateProvenAccount;
use Sunrice\Account\Auth\Actions\VerifyEmail;
use Sunrice\Account\Events\Registered;
use Sunrice\Account\Events\Verified;
use Sunrice\Account\Facades\Account;
use Sunrice\Account\Profiles\Models\Profile;
use Sunrice\Commerce\Customers\Models\Customer;
use Sunrice\Commerce\Features\Actions\ToggleFeature;
use Sunrice\Commerce\Loyalty\Models\LoyaltyTransaction;
use Sunrice\Commerce\Loyalty\Wallet;
use Sunrice\Commerce\Settings\StoreSettings;
use Workbench\App\Models\User;

/** The sign-up bonus arrives when the email is verified (so it can be spent), once per customer. */
beforeEach(function () {
    $this->withoutMiddleware(ValidateCsrfToken::class);
    Notification::fake();
    app(ToggleFeature::class)->handle('loyalty', true);
    app(StoreSettings::class)->saveSection('loyalty', ['earn_percent' => 2, 'bonus_signup' => 10000]);
    app()->forgetScopedInstances();
});

function signupBonusRows(int $userId): int
{
    $customer = Customer::query()->where('user_id', $userId)->first();

    return $customer === null ? 0 : LoyaltyTransaction::query()->where('customer_id', $customer->id)->where('reference', 'signup')->count();
}

function signupPoints(int $userId): int
{
    return (int) Customer::query()->where('user_id', $userId)->value('loyalty_points');
}

function registerUnverified(string $email): User
{
    $user = User::query()->create(['name' => 'Ana', 'email' => $email, 'password' => 'secret-pass']);
    event(new Registered($user, Profile::forUser($user), [], 'id'));

    return $user;
}

it('gives no bonus at registration, then once when the email is verified', function () {
    $user = registerUnverified('ana@example.com');
    expect(Customer::query()->where('user_id', $user->id)->exists())->toBeTrue()
        ->and(signupPoints($user->id))->toBe(0);

    expect(app(VerifyEmail::class)->handle($user, 'id'))->toBeTrue();
    expect(signupPoints($user->id))->toBe(10000)->and(signupBonusRows($user->id))->toBe(1);

    // Verified again (a second click on the link), or Registered/Verified heard again: still one credit.
    app(VerifyEmail::class)->handle($user->fresh(), 'id');
    event(new Registered($user->fresh(), Profile::forUser($user), [], 'id'));
    event(new Verified($user->fresh(), 'id'));
    expect(signupPoints($user->id))->toBe(10000)->and(signupBonusRows($user->id))->toBe(1);
});

it('gives the bonus once to an account verified as it is made (sign-in code, Google)', function () {
    $user = app(CreateProvenAccount::class)->handle('budi@example.com', null, 'id');

    expect(signupPoints((int) $user->getKey()))->toBe(10000)->and(signupBonusRows((int) $user->getKey()))->toBe(1);
});

it('gives the bonus when a password reset link verifies the address', function () {
    $user = registerUnverified('cici@example.com');
    $token = Password::broker()->createToken($user);
    $this->post('/account/reset-password', ['token' => $token, 'email' => 'cici@example.com', 'password' => 'kursijatiku-baru', 'password_confirmation' => 'kursijatiku-baru']);

    expect($user->fresh()->email_verified_at)->not->toBeNull()
        ->and(signupPoints($user->id))->toBe(10000)->and(signupBonusRows($user->id))->toBe(1);
});

it('does not credit twice a customer who got the bonus at registration before this change', function () {
    $user = registerUnverified('dedi@example.com');
    $customer = Customer::query()->where('user_id', $user->id)->sole();
    app(Wallet::class)->credit($customer, 10000, 'bonus', reference: 'signup');

    app(VerifyEmail::class)->handle($user, 'id');
    expect(signupPoints($user->id))->toBe(10000)->and(signupBonusRows($user->id))->toBe(1);
});

it('credits at registration where accounts are not asked to verify their email', function () {
    Account::settings()->fill(['verifyEmail' => false])->save();
    app()->forgetScopedInstances();
    $user = registerUnverified('eka@example.com');

    expect(signupPoints($user->id))->toBe(10000);
    app(VerifyEmail::class)->handle($user, 'id');
    expect(signupBonusRows($user->id))->toBe(1);
});

it('gives nothing with the bonus empty or loyalty off', function () {
    app(StoreSettings::class)->saveSection('loyalty', ['earn_percent' => 2, 'bonus_signup' => 0]);
    app()->forgetScopedInstances();
    $user = registerUnverified('fani@example.com');
    app(VerifyEmail::class)->handle($user, 'id');
    expect(signupBonusRows($user->id))->toBe(0);
});
