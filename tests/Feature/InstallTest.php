<?php

declare(strict_types=1);

use Illuminate\Foundation\Http\Middleware\ValidateCsrfToken;
use Illuminate\Support\Facades\Artisan;
use Inertia\Testing\AssertableInertia;
use Spatie\Permission\Models\Role;
use Sunrice\Account\Facades\Account;
use Sunrice\Admin\Panel;
use Sunrice\Cms\Models\Collection;
use Sunrice\Commerce\Catalog\Models\Variant;
use Sunrice\Commerce\Database\Seeders\CommerceRolesSeeder;
use Sunrice\Commerce\Orders\Models\Order;
use Sunrice\Commerce\Promotions\FlashSales\FlashSale;
use Sunrice\Commerce\Promotions\Vouchers\Voucher;
use Sunrice\Commerce\Regions\RegionImporter;
use Sunrice\Commerce\Settings\StoreSettings;
use Sunrice\Commerce\Shipping\Models\ShippingMethod;
use Sunrice\Commerce\Starters\StarterRegistry;
use Sunrice\Commerce\Tests\TestCase;
use Workbench\App\Models\User;

beforeAll(fn () => TestCase::isolateAppFolder());
afterAll(fn () => TestCase::removeIsolatedAppFolder());

afterEach(fn () => app('files')->delete(config_path('commerce.php'), config_path('commerce/store-portal.php')));

it('installs non-interactively, twice, with a demo store whose checkout works', function () {
    (new RegionImporter(__DIR__.'/../Fixtures/regions'))->import(4); // the fixture instead of the full dataset

    $this->artisan('commerce:install', ['--demo' => true, '--no-regions' => true, '--no-interaction' => true])
        ->expectsOutputToContain('Sunrice Commerce is installed')->assertSuccessful();
    $this->artisan('commerce:install', ['--demo' => true, '--no-regions' => true, '--no-interaction' => true])->assertSuccessful();

    expect(require config_path('commerce/store-portal.php'))->toBe([
        'registrationForm' => true,
        'registrationByCode' => false,
        'registrationByGoogle' => false,
    ]);

    expect(Role::query()->where('name', CommerceRolesSeeder::SHOP_MANAGER)->exists())->toBeTrue()
        ->and(Variant::query()->where('sku', 'like', 'DEMO-%')->count())->toBe(7)   // run twice, seeded once
        ->and(Voucher::query()->where('code', 'KOPI10')->count())->toBe(1)
        ->and(FlashSale::query()->count())->toBe(1)
        ->and(Order::query()->count())->toBe(1)
        ->and(app(StoreSettings::class)->get('general.name'))->toBe('Toko Kopi Contoh');

    // A shop manager sees the Shop group.
    $manager = User::query()->create(['name' => 'Manager', 'email' => 'manager@example.com', 'password' => bcrypt('password')]);
    $manager->assignRole(CommerceRolesSeeder::SHOP_MANAGER);
    $this->actingAs($manager)->get('/admin/commerce')->assertOk()->assertInertia(fn (AssertableInertia $page) => $page
        ->where('navigation', fn ($groups) => collect($groups)->firstWhere('group', 'Shop') !== null));
    auth()->logout();

    // A customer buys the demo mug with a bank transfer.
    $this->withoutMiddleware(ValidateCsrfToken::class);
    config(['honeypot.enabled' => false]);
    $mug = Variant::query()->where('sku', 'DEMO-MUG')->firstOrFail();
    $this->get('/products/gelas-kopi')->assertOk()->assertSee('Gelas Kopi');
    $cart = cartWith([[$mug, 1]]);
    $method = ShippingMethod::query()->where('type', 'weight')->value('id');
    $input = checkoutInput(['shipping_rate' => "weight:{$method}:default", 'payment_method' => 'bank_transfer']);
    $this->post('/checkout', [...$input, 'action' => 'place', 'totals_hash' => seenHash($cart, $input)])->assertRedirect();

    $order = Order::query()->latest('id')->firstOrFail();
    expect($order->channel)->toBe('storefront')->and($order->payment_method)->toBe('bank_transfer')
        ->and($order->shipping_total)->toBe(12000)
        ->and($order->total)->toBeGreaterThan(40000 + 12000);          // flash sale 20% off, plus the unique code
    $this->get($order->url())->assertOk()->assertSee('1234567890');
});

it('stops with instructions when the app has no Sunrice panel', function () {
    // As after `composer require` on an app that hasn't run sunrice:install.
    $this->app->offsetUnset(Panel::class);

    expect(Artisan::call('commerce:install', ['--no-regions' => true, '--no-interaction' => true]))->toBe(1)
        ->and(Artisan::output())->toContain('no Sunrice panel', 'sunrice:install --plugins', 'AccountPlugin', 'account:install');

    expect(Collection::query()->where('handle', 'products')->exists())->toBeFalse();
});

it('keeps an installed storefront and its saved Account settings on the existing sign-in flow', function () {
    productCollection();
    Account::settings()->fill(['registration' => false, 'loginCode' => true, 'googleLogin' => true, 'verifyEmail' => false])->save();

    $this->artisan('commerce:install', ['--no-regions' => true, '--force' => true, '--no-interaction' => true])->assertSuccessful();

    expect(is_file(config_path('commerce/store-portal.php')))->toBeFalse()
        ->and(Account::settings()->registration)->toBeFalse()
        ->and(Account::settings()->loginCode)->toBeTrue()
        ->and(Account::settings()->googleLogin)->toBeTrue()
        ->and(Account::settings()->verifyEmail)->toBeFalse();
    $this->get('/checkout')->assertRedirect('/account/login');
});

it('preserves an explicit storefront portal configuration on install', function () {
    $policy = ['registrationForm' => false, 'registrationByCode' => true];
    config(['sunrice-account.portals.store' => $policy]);

    $this->artisan('commerce:install', ['--no-regions' => true, '--force' => true, '--no-interaction' => true])->assertSuccessful();

    expect(is_file(config_path('commerce/store-portal.php')))->toBeFalse()
        ->and(config('sunrice-account.portals.store'))->toBe($policy);
});

it('installs the basic demo when the region import is skipped on a fresh store', function () {
    $this->artisan('commerce:install', ['--demo' => true, '--no-regions' => true, '--no-interaction' => true])
        ->assertSuccessful();

    expect(app(StoreSettings::class)->get('general.address.region.country'))->toBe('ID')
        ->and(app(StoreSettings::class)->get('general.address.region.city_code'))->toBeNull()
        ->and(Order::query()->sole()->shipping_address['country'] ?? null)->toBe('ID');
});

it('explains where the starter theme went instead of installing with --starter', function () {
    $this->artisan('commerce:install', ['--starter' => true, '--demo' => true, '--no-interaction' => true])
        ->expectsOutputToContain('commerce:install --starter was removed')
        ->expectsOutputToContain('sunrice-commerce-starter')
        ->expectsOutputToContain('Install a version of it that supports Commerce 0.6')
        ->expectsOutputToContain('php artisan commerce:starter kain')
        ->assertFailed();

    expect(Variant::query()->exists())->toBeFalse();
});

it('does not ask for the starter package when it already registered kain', function () {
    app(StarterRegistry::class)->register('kain', 'kain:import');

    $this->artisan('commerce:install', ['--starter' => true, '--no-interaction' => true])
        ->expectsOutputToContain('php artisan commerce:starter kain')
        ->doesntExpectOutputToContain('Install a version of it')
        ->assertFailed();
});
