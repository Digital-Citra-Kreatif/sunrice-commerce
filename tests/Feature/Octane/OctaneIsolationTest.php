<?php

declare(strict_types=1);

use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Route;
use Sunrice\Commerce\Promotions\FlashSales\FlashSale;
use Sunrice\Commerce\Settings\StoreSettings;
use Sunrice\Commerce\Tests\Octane\OctaneHarness;

/*
 * Octane / Swoole safety: these requests run through Octane's real worker in one
 * booted app (tests/Octane/OctaneHarness.php), as a long-running server serves
 * them. Whatever one visitor's request leaves behind (a cart, a signed-in
 * customer, a locale, settings read once) must not reach the next visitor.
 */

beforeEach(function (): void {
    config(['session.driver' => 'file', 'session.files' => sys_get_temp_dir().'/commerce-octane-sessions-'.getmypid()]);
    @mkdir((string) config('session.files'), 0777, true);
});

it('does not show one visitor\'s cart or account to the next visitor', function (): void {
    $mug = checkoutStore();
    $cart = cartWith([[$mug, 2]]);
    $rina = buyer('rina@example.com', 'Rina Octane');
    auth('account')->logout();
    app()->forgetScopedInstances();

    [$hers, $next] = OctaneHarness::run(app(), [
        OctaneHarness::get('/cart', ['commerce_cart' => $cart->token, ...OctaneHarness::signedIn($rina)]),
        OctaneHarness::get('/cart'),
    ]);

    expect($hers->getStatusCode())->toBe(200)
        ->and($hers->getContent())->toContain('Mug')
        ->and($next->getStatusCode())->toBe(200)
        ->and($next->getContent())->not->toContain('Mug')
        ->and($next->getContent())->not->toContain('rina@example.com')
        ->and($next->getContent())->not->toContain('Rina Octane');
});

it('serves the same page twice the same way (no counters or caches carried between requests)', function (): void {
    checkoutStore();
    app()->forgetScopedInstances();

    [$first, $second] = OctaneHarness::run(app(), [OctaneHarness::get('/products'), OctaneHarness::get('/products')]);

    $strip = fn (string $html): string => preg_replace('/(name="_token" value="|csrf-token" content=")[^"]+/', '$1', $html) ?? $html;
    expect($first->getStatusCode())->toBe(200)
        ->and($strip((string) $second->getContent()))->toBe($strip((string) $first->getContent()));
});

it('reads store settings saved between two requests', function (): void {
    checkoutStore();
    app(StoreSettings::class)->saveSection('general', ['store_name' => 'Toko Pertama']);
    app()->forgetScopedInstances();
    // Staff save the store's name in between (another request in this same worker).
    Route::get('/_octane/rename', function (): string {
        app(StoreSettings::class)->saveSection('general', ['store_name' => 'Toko Kedua']);

        return 'ok';
    });

    Route::get('/_octane/name', fn (): string => (string) app(StoreSettings::class)->get('general.store_name'));

    [$before, $saved, $after] = OctaneHarness::run(app(), [OctaneHarness::get('/_octane/name'), OctaneHarness::get('/_octane/rename'), OctaneHarness::get('/_octane/name')]);

    expect($before->getContent())->toBe('Toko Pertama')
        ->and($saved->getContent())->toBe('ok')
        ->and($after->getContent())->toBe('Toko Kedua');
});

it('does not keep one request\'s language for the next', function (): void {
    checkoutStore();
    app()->forgetScopedInstances();

    [$id, $en] = OctaneHarness::run(app(), [OctaneHarness::get('/cart'), OctaneHarness::get('/en/cart')]);

    expect($id->getStatusCode())->toBe(200)->and($en->getStatusCode())->toBe(200)
        ->and($id->getContent())->toContain('lang="id"')
        ->and($en->getContent())->toContain('lang="en"');
});

it('records a product view seen under Octane (after-response work runs in the request\'s container)', function (): void {
    checkoutStore();
    app()->forgetScopedInstances();
    $before = DB::table('commerce_product_stats_daily')->sum('views');

    OctaneHarness::run(app(), [OctaneHarness::get('/products/mug', headers: ['User-Agent' => 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) Mobile/15E148'])]);

    expect((int) DB::table('commerce_product_stats_daily')->sum('views'))->toBe((int) $before + 1);
});

it('prices a flash sale that started after the worker\'s first request', function (): void {
    $mug = checkoutStore();
    app()->forgetScopedInstances();
    Route::get('/_octane/sale', function () use ($mug): string {
        $sale = FlashSale::query()->create(['name' => 'Payday', 'slug' => 'payday', 'starts_at' => now()->subMinute(), 'ends_at' => now()->addDay()]);
        $sale->items()->create(['product_id' => $mug->product_id, 'discount_type' => 'percent_off', 'discount_value' => 2000]);

        return 'ok';
    });

    [$before, , $after] = OctaneHarness::run(app(), [OctaneHarness::get('/products/mug'), OctaneHarness::get('/_octane/sale'), OctaneHarness::get('/products/mug')]);

    expect($before->getContent())->toContain('Rp50.000')->not->toContain('Rp40.000')
        ->and($after->getContent())->toContain('Rp40.000');
});

it('leaves no per-request service in the worker\'s long-lived container after the store\'s key pages', function (): void {
    $mug = checkoutStore();
    $cart = cartWith([[$mug, 1]]);
    $rina = buyer('rina@example.com', 'Rina');
    auth('account')->logout();
    $session = OctaneHarness::signedIn($rina);
    app()->forgetScopedInstances();

    $responses = OctaneHarness::run(app(), [
        OctaneHarness::get('/'), OctaneHarness::get('/products'), OctaneHarness::get('/products/mug'), OctaneHarness::get('/search?q=mug'),
        OctaneHarness::get('/cart', ['commerce_cart' => $cart->token, ...$session]), OctaneHarness::get('/checkout', ['commerce_cart' => $cart->token, ...$session]),
        OctaneHarness::get('/account', $session), OctaneHarness::get('/account/orders', $session), OctaneHarness::get('/wishlist'),
        OctaneHarness::request('POST', '/cart/items', ['variant' => $mug->id, 'quantity' => 1], $session),
        OctaneHarness::request('POST', '/cart/items', ['variant' => $mug->id, 'quantity' => 1]),
    ]);

    expect(array_map(fn ($r) => $r->getStatusCode() < 500, $responses))->each->toBeTrue()
        ->and(OctaneHarness::$leakedScoped)->toBe([]);
});

it('leaves no per-request service in the worker\'s long-lived container after admin pages', function (): void {
    checkoutStore();
    makeOrder();
    $staff = actingAsSuperAdmin();
    auth()->logout();
    $session = OctaneHarness::signedIn($staff, 'web');
    app()->forgetScopedInstances();

    $responses = OctaneHarness::run(app(), array_map(fn (string $path) => OctaneHarness::get($path, $session, ['X-Inertia' => 'true']),
        ['/admin', '/admin/commerce/orders', '/admin/commerce/products', '/admin/commerce/customers', '/admin/commerce/settings', '/admin/commerce/reports']));

    expect(array_map(fn ($r) => $r->getStatusCode(), $responses))->each->toBeLessThan(500)
        ->and(OctaneHarness::$leakedScoped)->toBe([]);
});
