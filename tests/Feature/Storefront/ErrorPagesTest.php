<?php

declare(strict_types=1);

use Illuminate\Http\Exceptions\ThrottleRequestsException;
use Illuminate\Session\TokenMismatchException;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Route;
use Sunrice\Commerce\Settings\StoreSettings;
use Sunrice\Commerce\Storefront\ErrorPages;

// The store's error pages (Storefront\ErrorPages, 0.6.29): 403/404/419/429 in the layout, 500/503 self-contained.

beforeEach(function () {
    checkoutStore();
    // Testbench's skeleton ships its own errors/503 view, which (like an app's) would win.
    config(['app.debug' => false, 'view.paths' => []]);
    Route::middleware('web')->group(function (): void {
        Route::get('/_error/403', fn () => abort(403));
        Route::get('/_error/419', fn () => throw new TokenMismatchException('CSRF token mismatch.'));
        Route::get('/_error/429', fn () => throw new ThrottleRequestsException('Too Many Attempts.', null, ['Retry-After' => 42]));
        Route::get('/_error/500', fn () => throw new RuntimeException('Boom'));
        Route::get('/_error/503', fn () => abort(503));
        Route::get('/_error/db', function () {
            // The database goes away mid-request: every query from here on fails.
            $down = fn () => throw new PDOException('SQLSTATE[HY000] [2002] Connection refused');
            DB::connection()->setPdo($down)->setReadPdo($down);
            throw new RuntimeException('Database is down');
        });
    });
});

function errorTitle(int $status): string
{
    return e(__("commerce::storefront.errors.{$status}.title"));
}

it('renders each status with its page, code, noindex and no caching', function (int $status, string $path) {
    $response = $this->get($path);

    $response->assertStatus($status)
        ->assertSee(errorTitle($status), false)
        ->assertSee('data-commerce-error="'.$status.'"', false)
        ->assertHeader('X-Robots-Tag', 'noindex');
    expect($response->headers->get('Cache-Control'))->toContain('no-store');
    expect($response->getContent())->toMatch('/<meta name="robots" content="noindex[^"]*">/');
})->with([
    [403, '/_error/403'],
    [404, '/this-does-not-exist'],
    [419, '/_error/419'],
    [429, '/_error/429'],
    [500, '/_error/500'],
    [503, '/_error/503'],
]);

it('shows the 404 page in the store layout with a product search, the shop and the home page', function () {
    $html = $this->get('/no-such-page')->assertNotFound()->getContent();

    expect($html)
        ->toContain('class="commerce-error commerce-error--404"')
        ->toContain('role="search"')
        ->toContain('action="'.url('/products').'"')
        ->toContain('name="q"')
        ->toContain('href="'.url('/products').'"')
        ->not->toContain('rel="canonical"')
        ->not->toContain('hreflang');
});

it('shows a 404 for a product that does not exist', function () {
    $this->get('/products/not-a-real-product')->assertNotFound()->assertSee(errorTitle(404), false);
});

it('links the menu categories on the 404 page, and none when switched off', function () {
    $sofas = term(config('commerce.catalog.category_taxonomy', 'product_categories'), 'Sofas');
    publishProduct(['price' => 1000, 'sku' => 'SOFA-1', 'categories' => [$sofas->id]], title: 'Sofa');

    expect($this->get('/no-such-page')->getContent())->toContain('commerce-error__categories', '>Sofas<');

    config(['commerce.storefront.error_pages.categories' => 0]);
    expect($this->get('/no-such-page')->getContent())->not->toContain('commerce-error__categories');
});

it('passes Retry-After on with the wait message on 429', function () {
    $this->get('/_error/429')->assertStatus(429)
        ->assertHeader('Retry-After', '42')
        ->assertSee('data-commerce-retry-after="42"', false)
        ->assertSee(e(trans_choice('commerce::storefront.errors.retry_after', 42, ['seconds' => 42])), false);
});

it('turns a form sent with an expired token into the 419 page with a way back', function () {
    $this->withHeader('Referer', url('/cart'))->get('/_error/419')
        ->assertStatus(419)
        ->assertSee(errorTitle(419), false)
        ->assertSee('href="'.url('/cart').'"', false);
});

it('links back to the last page the session saw when the site sends no Referer', function () {
    $this->withSession(['_previous' => ['url' => url('/products')]])->get('/_error/419')
        ->assertStatus(419)
        ->assertSee('href="'.url('/products').'"', false);
});

it('renders 500 and 503 self-contained with the store details from the cache', function () {
    app(StoreSettings::class)->saveSection('general', ['name' => 'Toko Kopi', 'email' => 'halo@toko.test', 'phone' => '0812 3456 7890']);
    $this->get('/no-such-page')->assertNotFound(); // keeps the store's details in the cache

    foreach ([500, 503] as $status) {
        $html = $this->get('/_error/'.$status)->assertStatus($status)->getContent();
        expect($html)
            ->toContain('<title>'.errorTitle($status).' | Toko Kopi</title>', 'mailto:halo@toko.test', 'tel:081234567890', '<style')
            ->not->toContain('commerce.css')
            ->not->toContain('<script');
    }
    expect($this->get('/_error/503')->getContent())->toContain('http-equiv="refresh"');
});

it('still renders the 500 page when the database is down', function () {
    app(StoreSettings::class)->saveSection('general', ['name' => 'Toko Kopi']);
    $this->get('/no-such-page');
    $pdo = DB::connection()->getPdo();

    $this->get('/_error/db')->assertStatus(500)
        ->assertSee(errorTitle(500), false)
        ->assertSee('Toko Kopi');
    DB::connection()->setPdo($pdo)->setReadPdo($pdo);
});

it('falls back to the app name when nothing is cached', function () {
    Cache::forget(ErrorPages::STORE_KEY);
    config(['app.name' => 'Fallback Store']);
    $pdo = DB::connection()->getPdo();

    $this->get('/_error/db')->assertStatus(500)->assertSee('Fallback Store')->assertSee(errorTitle(500), false);
    DB::connection()->setPdo($pdo)->setReadPdo($pdo);
});

it('falls back to the self-contained page when the layout fails', function () {
    config(['commerce.storefront.layout' => 'broken-layout']);
    app('view')->composer('commerce::layouts.store', fn () => throw new RuntimeException('Layout down'));

    $this->get('/no-such-page')->assertNotFound()
        ->assertSee(errorTitle(404), false)
        ->assertSee('<style', false)
        ->assertDontSee('commerce.css');
});

it('leaves JSON requests, the admin panel and the API to their own answers', function () {
    $this->getJson('/no-such-page')->assertNotFound()->assertJsonStructure(['message']);
    $this->getJson('/_error/500')->assertStatus(500)->assertJsonStructure(['message']);
    $this->get('/commerce/api/no-such-endpoint')->assertNotFound()->assertDontSee('data-commerce-error', false);
    $this->get('/admin/no-such-page')->assertDontSee('data-commerce-error', false);
});

it('keeps the framework page with the stack trace for a 500 under APP_DEBUG', function () {
    config(['app.debug' => true]);

    // The framework's exception page (its stack trace shows source lines, so look for the rendered title only).
    expect($this->get('/_error/500')->assertStatus(500)->getContent())->not->toContain(errorTitle(500).' | ');
});

it('lets the app\'s own errors view and the switch win', function () {
    $path = sys_get_temp_dir().'/commerce-error-views-'.getmypid();
    @mkdir($path.'/errors', 0777, true);
    file_put_contents($path.'/errors/404.blade.php', 'APP OWN 404');
    config(['view.paths' => [$path]]);

    $this->get('/no-such-page')->assertNotFound()->assertSee('APP OWN 404')->assertDontSee('data-commerce-error', false);

    @unlink($path.'/errors/404.blade.php');
    config(['commerce.storefront.error_pages.enabled' => false]);
    $this->get('/no-such-page')->assertNotFound()->assertDontSee('data-commerce-error', false);
});

it('renders the 503 page for php artisan down --render with no request', function () {
    $html = view('commerce::storefront.errors.503', ['retryAfter' => 30])->render();

    expect($html)->toContain(errorTitle(503), 'content="30"', __('commerce::storefront.errors.refresh_hint'));
});

it('speaks Indonesian', function () {
    app()->setLocale('id');

    expect(__('commerce::storefront.errors.404.title'))->toBe('Halaman tidak ditemukan')
        ->and(__('commerce::storefront.errors.419.title'))->toBe('Sesi Anda telah berakhir');
});
