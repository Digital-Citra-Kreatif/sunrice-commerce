<?php

declare(strict_types=1);

use Illuminate\Support\Facades\Notification;
use Illuminate\Support\Str;
use Laravel\Socialite\Contracts\Provider;
use Laravel\Socialite\Facades\Socialite;
use Laravel\Socialite\Two\User as GoogleUser;
use Sunrice\Account\Facades\Account;
use Sunrice\Account\Notifications\LoginCodeNotification;
use Sunrice\Account\Notifications\ResetPasswordNotification;
use Sunrice\Account\Notifications\VerifyEmailNotification;
use Sunrice\Account\Profiles\Models\Profile;
use Sunrice\Commerce\Customers\Models\Customer;
use Symfony\Component\HttpFoundation\RedirectResponse;
use Workbench\App\Models\User;

beforeEach(function () {
    config(['honeypot.enabled' => false]);
    Notification::fake();
});

it('offers one explicit signup and returns a newly verified shopper to checkout with their cart', function () {
    // The storefront-only setup in docs/accounts.md, saved through Accounts.
    Account::settings()->fill(['registration' => true, 'verifyEmail' => true, 'loginCode' => false, 'googleLogin' => false])->save();
    $cart = cartWith([[checkoutStore(), 2]]);

    $this->get('/checkout')->assertRedirect('/account/login');
    $login = $this->get('/account/login')->assertOk()
        ->assertSeeInOrder(['autocomplete="current-password"', 'account-button--primary'], false)
        ->assertSee('/account/forgot-password', false)
        ->assertSee('/account/verify', false)
        ->assertDontSee('/account/login/code', false)
        ->assertDontSee('/account/login/google', false);
    expect(substr_count($login->getContent(), '/account/register"'))->toBe(1);
    $this->get('/account/register')->assertOk()->assertSee('autocomplete="new-password"', false);

    $email = 'new-shopper@example.com';
    $password = 'FreshCoffeeCup!8';
    $this->post('/account/login/code', ['email' => $email])->assertNotFound();
    $this->get('/account/login/google')->assertNotFound();
    $this->assertDatabaseMissing('users', ['email' => $email]);
    $this->post('/account/register', ['name' => 'Rina', 'email' => $email, 'password' => $password, 'password_confirmation' => $password])
        ->assertRedirect('/account/login')->assertSessionHasNoErrors();
    $user = User::query()->where('email', $email)->sole();
    expect($user->email_verified_at)->toBeNull();
    $this->assertGuest('account');
    Notification::assertSentTo($user, VerifyEmailNotification::class);

    $this->travel(61)->seconds();
    Notification::fake();
    $this->get('/account/verify')->assertOk();
    $this->from('/account/verify')->post('/account/verify', ['email' => $email])->assertRedirect('/account/verify');
    $link = Notification::sent($user, VerifyEmailNotification::class)->sole()->toMail($user)->actionUrl;
    $this->get($link)->assertRedirect('/checkout');
    $this->assertAuthenticatedAs($user, 'account');
    $this->assertGuest('web');
    $this->get('/checkout')->assertOk()->assertSee($email);
    expect($user->fresh()->email_verified_at)->not->toBeNull()
        ->and($cart->fresh()->customer_id)->toBe(Customer::forUser($user)->id)
        ->and($cart->fresh()->items->sole()->quantity)->toBe(2);
});

it('allows an existing customer without a password to set one and sign in at checkout', function () {
    Account::settings()->fill(['loginCode' => false, 'googleLogin' => false])->save();
    $user = User::query()->create([
        'name' => 'Rina',
        'email' => 'returning-shopper@example.com',
        'password' => Str::random(64),
        'email_verified_at' => now(),
    ]);
    $profile = Profile::forUser($user);
    $profile->forceFill(['password_set' => false])->save();
    $cart = cartWith([[checkoutStore(), 1]]);

    $this->get('/checkout')->assertRedirect('/account/login');
    $this->get('/account/forgot-password')->assertOk();
    $this->from('/account/forgot-password')->post('/account/forgot-password', ['email' => $user->email])
        ->assertRedirect('/account/forgot-password')->assertSessionHasNoErrors();
    $reset = Notification::sent($user, ResetPasswordNotification::class)->sole();
    $this->get($reset->toMail($user)->actionUrl)->assertOk();
    $password = 'NewCoffeeCup!8';
    $this->post('/account/reset-password', ['token' => $reset->token, 'email' => $user->email, 'password' => $password, 'password_confirmation' => $password])
        ->assertRedirect('/account/login')->assertSessionHasNoErrors();
    expect($profile->fresh()->password_set)->toBeTrue();

    $this->post('/account/login', ['email' => $user->email, 'password' => $password])->assertRedirect('/checkout');
    $this->assertAuthenticatedAs($user, 'account');
    $this->get('/checkout')->assertOk()->assertSee($user->email);
    expect($cart->fresh()->customer_id)->toBe(Customer::forUser($user)->id);
});

it('lets existing shoppers use saved code and Google sign-in settings even with signup closed', function () {
    Account::settings()->fill(['registration' => false, 'loginCode' => true, 'googleLogin' => true])->save();
    config(['sunrice-account.google.client_id' => 'test-client', 'sunrice-account.google.client_secret' => 'test-secret']);
    $user = User::query()->create([
        'name' => 'Rina',
        'email' => 'returning-shopper@example.com',
        'password' => Str::random(64),
        'email_verified_at' => now(),
    ]);

    $this->get('/account/login')->assertOk()
        ->assertSee('/account/login/code', false)
        ->assertSee('/account/login/google', false)
        ->assertDontSee('/account/register', false);
    $this->get('/account/register')->assertRedirect('/account/login');
    $this->post('/account/login/code', ['email' => $user->email])->assertRedirect('/account/login/code');
    $code = Notification::sent($user, LoginCodeNotification::class)->sole()->code;
    $this->post('/account/login/code/check', ['code' => $code])->assertRedirect('/account');
    $this->assertAuthenticatedAs($user, 'account');
    auth('account')->logout();

    $google = (new GoogleUser)->setRaw(['email_verified' => true])->map(['id' => 'google-shopper', 'email' => $user->email]);
    $driver = Mockery::mock(Provider::class);
    $driver->shouldReceive('redirect')->once()->andReturn(new RedirectResponse('https://accounts.google.com/'));
    $driver->shouldReceive('user')->once()->andReturn($google);
    Socialite::shouldReceive('driver')->with('google')->andReturn($driver);
    $this->get('/account/login/google')->assertRedirect('https://accounts.google.com/');
    $this->get('/account/login/google/callback')->assertRedirect('/account');
    $this->assertAuthenticatedAs($user, 'account');
    expect(User::query()->count())->toBe(1);
});
