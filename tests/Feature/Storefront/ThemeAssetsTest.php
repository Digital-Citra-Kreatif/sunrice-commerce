<?php

declare(strict_types=1);

use Illuminate\Foundation\Testing\WithConsoleEvents;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\File;
use Illuminate\Support\Facades\Log;
use Sunrice\Commerce\Catalog\Actions\ScaffoldStore;
use Sunrice\Commerce\Health\HealthRegistry;
use Sunrice\Commerce\Health\HealthResult;
use Sunrice\Commerce\Storefront\ThemeAssets;
use Sunrice\Commerce\Tests\TestCase;

// Artisan's command events, as in a real app (sunrice:assets' CommandFinished refreshes the theme).
uses(WithConsoleEvents::class);

// sunrice:assets, vendor:publish and the theme all write into public/vendor: a folder of this file's own.
beforeAll(fn () => TestCase::isolateAppFolder());
afterAll(fn () => TestCase::removeIsolatedAppFolder());

beforeEach(function () {
    if (is_link(public_path('vendor'))) {
        unlink(public_path('vendor'));
    }
    File::deleteDirectory(public_path('vendor'));
    File::deleteDirectory(public_path('commerce-theme'));
    File::ensureDirectoryExists(public_path('vendor'));
    Cache::forget('commerce:theme-assets-missing');
});

function themeAndAdminPublished(): void
{
    foreach (['vendor/commerce/theme/commerce.css', 'vendor/commerce/theme/commerce.js', 'vendor/commerce/admin/admin.js', 'vendor/commerce/admin/admin.css'] as $file) {
        expect(public_path($file))->toBeFile();
    }
    expect(file_get_contents(public_path('vendor/commerce/theme/commerce.js')))->toBe(file_get_contents(ThemeAssets::source().'/commerce.js'));
}

it('publishes the storefront theme with sunrice:assets', function () {
    $this->artisan('sunrice:assets')->assertSuccessful();

    themeAndAdminPublished();
    expect(public_path('vendor/commerce/theme/commerce.js.gz'))->toBeFile()
        ->and(gzdecode((string) file_get_contents(public_path('vendor/commerce/theme/commerce.js.gz'))))->toBe(file_get_contents(ThemeAssets::source().'/commerce.js'));
});

it('keeps the theme when sunrice:assets runs after vendor:publish', function (string $tag) {
    $this->artisan('vendor:publish', ['--tag' => $tag, '--force' => true])->assertSuccessful();
    themeAndAdminPublished();

    $this->artisan('sunrice:assets')->assertSuccessful();

    themeAndAdminPublished();
})->with(['commerce-assets', 'laravel-assets']);

it('keeps the admin bundle when vendor:publish runs after sunrice:assets', function (string $tag) {
    $this->artisan('sunrice:assets')->assertSuccessful();

    $this->artisan('vendor:publish', ['--tag' => $tag, '--force' => true])->assertSuccessful();
    $this->artisan('commerce:publish-assets')->assertSuccessful();

    themeAndAdminPublished();
    expect(public_path('vendor/commerce/theme/commerce.css.gz'))->toBeFile();
})->with(['commerce-assets', 'laravel-assets']);

it('keeps the theme of an app published by an older Commerce (the admin bundle in public/vendor/commerce itself)', function () {
    File::copyDirectory(dirname(__DIR__, 3).'/dist', public_path('vendor/commerce'));
    File::copyDirectory(ThemeAssets::source(), public_path('vendor/commerce/theme'));

    $this->artisan('sunrice:assets')->assertSuccessful();

    themeAndAdminPublished();
});

it('leaves an unchanged theme file alone, so its ?v= and browser caches stay', function () {
    $this->artisan('sunrice:assets')->assertSuccessful();
    touch(public_path('vendor/commerce/theme/commerce.css'), time() - 3600);
    clearstatcache();
    $before = filemtime(public_path('vendor/commerce/theme/commerce.css'));

    $this->artisan('sunrice:assets')->assertSuccessful();
    clearstatcache();

    expect(filemtime(public_path('vendor/commerce/theme/commerce.css')))->toBe($before);
});

it('replaces an outdated theme file and keeps the theme folder\'s other files', function () {
    File::ensureDirectoryExists(public_path('vendor/commerce/theme'));
    File::put(public_path('vendor/commerce/theme/commerce.js'), '// old');
    File::put(public_path('vendor/commerce/theme/extra.txt'), 'mine');

    $this->artisan('sunrice:assets')->assertSuccessful();

    themeAndAdminPublished();
    expect(public_path('vendor/commerce/theme/extra.txt'))->toBeFile();
});

it('reports missing and outdated theme files on the store health check', function () {
    $check = fn (): HealthResult => app(HealthRegistry::class)->run()['storefront_assets']['result'];

    expect($check()->status)->toBe(HealthResult::ERROR)
        ->and($check()->message)->toContain('public/vendor/commerce/theme/commerce.css');

    ThemeAssets::publish();
    expect($check()->status)->toBe(HealthResult::OK);

    File::put(public_path('vendor/commerce/theme/commerce.css'), '/* old */');
    expect($check()->status)->toBe(HealthResult::WARNING);

    // An edited copy in public/commerce-theme is what the pages link: it's the one that must be there.
    File::ensureDirectoryExists(public_path('commerce-theme'));
    File::put(public_path('commerce-theme/commerce.css'), '/* mine */');
    expect($check()->status)->toBe(HealthResult::ERROR)
        ->and($check()->message)->toContain('public/commerce-theme/commerce.js');
});

it('says so on store pages that are missing their theme, instead of rendering them silently unstyled', function () {
    app(ScaffoldStore::class)->handle();
    Log::spy();
    config(['app.debug' => true]);

    $html = $this->get('/cart')->assertOk()->getContent();

    expect($html)->not->toContain('commerce.js?v=')
        ->and($html)->toContain('commerce-theme-missing')
        ->and($html)->toContain('commerce:publish-assets');
    Log::shouldHaveReceived('warning')->withArgs(fn (string $message): bool => str_contains($message, 'missing their theme'))->once();

    config(['app.debug' => false]);
    expect($this->get('/cart')->assertOk()->getContent())->not->toContain('commerce-theme-missing');

    ThemeAssets::publish();
    config(['app.debug' => true]);
    $html = $this->get('/cart')->assertOk()->getContent();
    expect($html)->toContain('vendor/commerce/theme/commerce.js?v=')
        ->and($html)->toContain('vendor/commerce/theme/commerce.css?v=')
        ->and($html)->not->toContain('commerce-theme-missing');
});

it('warns again once the hour has passed, in the same long-lived process (an Octane worker, a parallel test run)', function () {
    app(ScaffoldStore::class)->handle();
    Log::spy();

    $this->get('/cart')->assertOk();
    $this->get('/cart')->assertOk();   // within the hour: once
    Cache::forget('commerce:theme-assets-missing');
    $this->get('/cart')->assertOk();

    Log::shouldHaveReceived('warning')->withArgs(fn (string $message): bool => str_contains($message, 'missing their theme'))->twice();
});

it('works on PHP builds without GLOB_BRACE', function () {
    // CI's PHP has the constant, so a use of it fails only on a store's server (musl, Alpine). Comments don't count.
    $uses = array_filter(
        File::allFiles(dirname(__DIR__, 3).'/src'),
        fn (SplFileInfo $file): bool => $file->getExtension() === 'php' && str_contains(php_strip_whitespace($file->getPathname()), 'GLOB_BRACE'),
    );

    expect(array_map(fn (SplFileInfo $file): string => $file->getPathname(), array_values($uses)))->toBe([]);
});
