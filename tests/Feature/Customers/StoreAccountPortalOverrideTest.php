<?php

declare(strict_types=1);

use Illuminate\Filesystem\Filesystem;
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
    expect(config('sunrice-account.portals.store'))->toBe(['registrationForm' => false]);
    $this->get('/en/checkout')->assertRedirect('/en/account/portal/store/login');
    $this->get('/en/account/portal/store/login')->assertOk()
        ->assertSee(__('account::auth.login.with_code'))
        ->assertSee(codeSignupHeading(), false)
        ->assertDontSee('/en/account/portal/store/register');
    $this->get('/en/account/portal/store/register')->assertRedirect('/en/account/portal/store/login');
});
