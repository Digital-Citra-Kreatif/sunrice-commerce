<?php

declare(strict_types=1);

use Illuminate\Filesystem\Filesystem;
use Illuminate\Support\Facades\Blade;
use Illuminate\Support\Facades\Notification;
use Laravel\Socialite\Facades\Socialite;
use Laravel\Socialite\Two\GoogleProvider;
use Sunrice\Account\Facades\Account;
use Sunrice\Account\Notifications\LoginCodeNotification;
use Sunrice\Account\Notifications\ResetPasswordNotification;
use Sunrice\Account\Notifications\VerifyEmailNotification;
use Sunrice\Account\View\FormErrors;
use Sunrice\Commerce\Customers\Models\Customer;
use Sunrice\Commerce\Orders\Models\Order;
use Sunrice\Commerce\Settings\StoreSettings;
use Sunrice\Commerce\Tests\TestCase;
use Workbench\App\Models\User;

beforeAll(function () {
    $root = TestCase::isolateAppFolder();
    (new Filesystem)->ensureDirectoryExists($root.'/config/commerce');
    copy(__DIR__.'/../../../stubs/config/store-portal.php', $root.'/config/commerce/store-portal.php');
    file_put_contents($root.'/config/sunrice-account.php', '<?php return '.var_export([
        'paths' => ['prefix' => 'members', 'login' => 'sign-in', 'register' => 'join', 'verify' => 'verify', 'forgot_password' => 'forgot-password', 'reset_password' => 'reset-password'],
        'portals' => ['community' => ['registrationForm' => false, 'registrationByCode' => true]],
    ], true).';');
});

afterAll(fn () => TestCase::removeIsolatedAppFolder());

beforeEach(function () {
    Notification::fake();
    config(['honeypot.enabled' => false]);
});

function portalCustomer(bool $verified = true): User
{
    return User::query()->create([
        'name' => 'Existing customer',
        'email' => 'customer@example.com',
        'password' => bcrypt('secret-pass'),
        'email_verified_at' => $verified ? now() : null,
    ]);
}

it('takes a guest cart through localized store signup and verification back to checkout', function () {
    $cart = cartWith([[checkoutStore(), 2]]);
    $login = '/en/members/portal/store/sign-in';
    $register = '/en/members/portal/store/join';

    $this->get('/en/cart')->assertOk()->assertSee('href="'.url('/en/checkout').'"', false)
        ->assertSee($register.'?return=%2Fen%2Fcheckout');
    expect(Blade::render('@include("commerce::storefront.partials.header-links")'))->toContain($login.'?return=%2Fen%2Fcart');
    $this->get('/en/checkout')->assertRedirect($login);
    $this->get($login)->assertOk()
        ->assertSee('href="'.url($register).'"', false)
        ->assertSee('formaction="'.url($login.'/code').'"', false);
    $this->get($register)->assertOk()->assertSee('action="'.url($register).'"', false);
    $this->post($register, [
        'name' => 'New customer', 'email' => 'new-customer@example.com',
        'password' => 'Correct-Horse-Battery-9', 'password_confirmation' => 'Correct-Horse-Battery-9',
    ])->assertRedirect($login)->assertSessionHasNoErrors();

    $user = User::query()->where('email', 'new-customer@example.com')->sole();
    $this->assertGuest('account');
    $link = Notification::sent($user, VerifyEmailNotification::class)->sole()->toMail($user)->actionUrl;
    expect($link)->toContain('portal=store');
    $this->get($link)->assertRedirect('/en/checkout');
    $this->assertAuthenticatedAs($user, 'account');
    $this->assertGuest('web');
    $this->get('/en/checkout')->assertOk()->assertSee($user->email);
    expect($cart->fresh()->customer_id)->toBe(Customer::query()->where('user_id', $user->id)->sole()->id)
        ->and($cart->fresh()->items->sole()->quantity)->toBe(2)
        ->and($user->fresh()->email_verified_at)->not->toBeNull();
    expect(Blade::render('@include("commerce::storefront.partials.header-links")'))->toContain('href="'.url('/en/members').'"')
        ->not->toContain($login);

    $input = checkoutInput(['email' => $user->email]);
    $this->post('/en/checkout', [...$input, 'action' => 'place', 'totals_hash' => seenHash($cart, $input)])
        ->assertRedirect()->assertSessionHasNoErrors();
    $order = Order::query()->sole();
    expect($order->user_id)->toBe($user->id)->and($order->shipping_address['country'])->toBe('ID');
});

it('keeps email-code sign-in for a legacy customer and leaves other entry points alone', function () {
    $user = portalCustomer(verified: false);
    Account::profile($user)->forceFill(['password_set' => false])->save();
    $login = '/en/members/portal/store/sign-in';

    $this->get('/en/checkout')->assertRedirect($login);
    $this->post($login.'/code', ['email' => 'unknown@example.com'])->assertRedirect($login.'/code');
    Notification::assertNothingSent();
    $site = '/en/members/sign-in';
    $community = '/en/members/portal/community/sign-in';
    $this->get($site)->assertOk()->assertSee('formaction="'.url($site.'/code').'"', false);
    $this->get($community)->assertOk()->assertSee('formaction="'.url($community.'/code').'"', false)
        ->assertDontSee('/en/members/portal/community/join');
    foreach ([$site => 'site-signup@example.com', $community => 'community-signup@example.com'] as $entry => $email) {
        $this->post($entry.'/code', ['email' => $email])->assertRedirect($entry.'/code');
        Notification::assertSentOnDemand(LoginCodeNotification::class, fn ($notification, $channels, $recipient) => $recipient->routes['mail'] === $email);
    }

    $this->post($login.'/code', ['email' => $user->email])->assertRedirect($login.'/code');
    $code = Notification::sent($user, LoginCodeNotification::class)->sole()->code;
    $this->post($login.'/code/check', ['code' => $code])->assertRedirect('/en/checkout');
    $this->assertAuthenticatedAs($user, 'account');
    expect(User::query()->count())->toBe(1)->and($user->fresh()->email_verified_at)->not->toBeNull();
});

it('recovers a password through the store portal while global registration is closed', function () {
    $user = portalCustomer();
    Account::settings()->fill(['registration' => false])->save();
    $portal = '/en/members/portal/store';
    $cart = cartWith([[checkoutStore(), 1]]);

    $this->get('/en/cart')->assertOk()->assertDontSee($portal.'/join');
    $this->get('/en/cart/restore/'.str_repeat('A', 40))->assertRedirect($portal.'/sign-in')
        ->assertSessionHas('account.portal_intended.store', url('/en/cart/restore/'.str_repeat('A', 40)));
    $this->get('/en/members/orders')->assertRedirect($portal.'/sign-in');
    $this->get('/en/checkout')->assertRedirect($portal.'/sign-in');
    $this->get($portal.'/sign-in')->assertDontSee($portal.'/join')->assertSee($portal.'/forgot-password');
    $this->get($portal.'/join')->assertRedirect($portal.'/sign-in');
    $this->post($portal.'/join')->assertNotFound();
    $this->post($portal.'/forgot-password', ['email' => $user->email])->assertSessionHas('account.status');
    $notification = Notification::sent($user, ResetPasswordNotification::class)->sole();
    $this->get($notification->toMail($user)->actionUrl)->assertOk()->assertSee($portal.'/reset-password');
    $password = 'Correct-Horse-Battery-9';
    $this->post($portal.'/reset-password', [
        'email' => $user->email, 'token' => $notification->token,
        'password' => $password, 'password_confirmation' => $password,
    ])->assertRedirect($portal.'/sign-in');
    $this->post($portal.'/sign-in', ['email' => $user->email, 'password' => $password])->assertRedirect('/en/checkout');
    $this->assertAuthenticatedAs($user, 'account');
    expect($cart->fresh()->customer_id)->not->toBeNull();
});

it('signs in a known Google customer through checkout and declines a new identity', function () {
    config(['services.google' => ['client_id' => 'client', 'client_secret' => 'secret']]);
    Account::settings()->fill(['googleLogin' => true])->save();
    $user = portalCustomer();
    $googleEmail = 'unknown@example.com';
    Socialite::shouldReceive('driver')->with('google')->andReturnUsing(function () use (&$googleEmail) {
        $provider = Mockery::mock(GoogleProvider::class, [request(), 'client', 'secret', null])->makePartial()->shouldAllowMockingProtectedMethods();
        $provider->shouldReceive('getAccessTokenResponse')->with('google-code')->andReturn(['access_token' => 'token']);
        $provider->shouldReceive('getUserByToken')->with('token')->andReturn([
            'sub' => 'google-user', 'name' => 'Customer', 'email' => $googleEmail, 'email_verified' => true,
        ]);

        return $provider;
    });
    $login = '/en/members/portal/store/sign-in';
    $this->get('/en/checkout')->assertRedirect($login);
    $this->get($login)->assertSee($login.'/google');
    $callback = function () use ($login): string {
        $this->get($login.'/google')->assertRedirectContains('https://accounts.google.com/');

        return '/members/sign-in/google/callback?'.http_build_query(['code' => 'google-code', 'state' => session('state')]);
    };

    // Account 0.3 reports a refused sign-in under `auth` (View\FormErrors::FORM); 0.2 under `email`.
    $formError = class_exists(FormErrors::class) ? FormErrors::FORM : 'email';
    $this->get($callback())->assertRedirect($login)->assertSessionHasErrors($formError);
    $this->assertGuest('account');
    expect(User::query()->count())->toBe(1);

    $googleEmail = $user->email;
    $this->get($callback())->assertRedirect('/en/checkout');
    $this->assertAuthenticatedAs($user, 'account');
});

it('keeps checkout verification and storefront feature gates in force', function () {
    $user = portalCustomer(verified: false);
    $this->actingAs($user, 'account')->get('/en/checkout')->assertRedirect('/en/members/portal/store/verify');
    $this->getJson('/en/checkout')->assertForbidden();
    Notification::assertSentTo($user, VerifyEmailNotification::class);

    app(StoreSettings::class)->saveSection('features', ['checkout' => false]);
    $this->get('/en/checkout')->assertNotFound();
});
