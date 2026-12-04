<?php

declare(strict_types=1);

use Illuminate\Filesystem\Filesystem;
use Illuminate\Support\Facades\Notification;
use Sunrice\Account\Notifications\LoginCodeNotification;
use Sunrice\Commerce\Tests\TestCase;

beforeAll(function () {
    $root = TestCase::isolateAppFolder();
    (new Filesystem)->ensureDirectoryExists($root.'/config/commerce');
    copy(__DIR__.'/../../../stubs/config/store-portal.php', $root.'/config/commerce/store-portal.php');
    file_put_contents($root.'/config/sunrice-account.php', '<?php return '.var_export([
        'portals' => ['store' => ['registrationForm' => false]],
    ], true).';');
});

afterAll(fn () => TestCase::removeIsolatedAppFolder());

it('uses the application Accounts policy in place of the published storefront defaults', function () {
    Notification::fake();
    $login = '/en/account/portal/store/login';
    $register = '/en/account/portal/store/register';

    expect(config('sunrice-account.portals.store'))->toBe(['registrationForm' => false]);
    $this->get('/en/checkout')->assertRedirect($login);
    $this->get($login)->assertOk()
        ->assertSee('formaction="'.url($login.'/code').'"', false)
        ->assertDontSee($register);
    $this->get($register)->assertRedirect($login);
    $this->post($login.'/code', ['email' => 'new-customer@example.com'])->assertRedirect($login.'/code');
    Notification::assertSentOnDemandOnce(LoginCodeNotification::class);
});
