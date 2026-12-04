<?php

declare(strict_types=1);

use Illuminate\Support\Facades\Artisan;
use Illuminate\Support\Facades\File;
use Sunrice\Commerce\Storefront\Overrides;
use Sunrice\Commerce\Tests\TestCase;

// Publishes templates into resources/ and public/: in a folder of its own (AGENTS.md).
beforeAll(fn () => TestCase::isolateAppFolder());
afterAll(fn () => TestCase::removeIsolatedAppFolder());

afterEach(function () {
    File::deleteDirectory(resource_path('views/commerce'));
    File::deleteDirectory(resource_path('views/vendor'));
    File::deleteDirectory(resource_path('views/cms'));
    File::deleteDirectory(public_path('commerce-theme'));
    File::delete(resource_path(Overrides::MANIFEST));
});

/** @return array<string, array{path: string, package: ?string, status: string, recorded_version: ?string}> */
function overridesReport(): array
{
    Artisan::call('commerce:overrides', ['--json' => true]);

    return collect(json_decode(Artisan::output(), true)['overrides'])->keyBy('path')->all();
}

/** Pretend the package changed the file after it was copied: its recorded hash is an older one. */
function packageChangedSince(string $path): void
{
    $manifest = json_decode(File::get(resource_path(Overrides::MANIFEST)), true);
    $manifest['files'][$path]['hash'] = hash('sha256', 'an older version');
    File::put(resource_path(Overrides::MANIFEST), json_encode($manifest));
}

it('says so when the app overrides nothing', function () {
    $this->artisan('commerce:overrides')->expectsOutputToContain('The app overrides no Commerce templates.')->assertSuccessful();

    Artisan::call('commerce:overrides', ['--json' => true]);
    expect(json_decode(Artisan::output(), true))->toMatchArray(['overrides' => [], 'manifest' => 'resources/commerce-overrides.json']);
});

it('records published templates and tells identical, customized, outdated, untracked and custom copies apart', function () {
    $this->artisan('vendor:publish', ['--tag' => 'commerce-templates', '--force' => true])->assertSuccessful();

    $manifest = json_decode(File::get(resource_path(Overrides::MANIFEST)), true);
    expect($manifest['files'])->toHaveKeys([
        'resources/views/commerce/cart.blade.php',
        'resources/views/cms/collections/products/show.blade.php',
        'public/commerce-theme/commerce.css',
    ])->and($manifest['files']['resources/views/commerce/cart.blade.php']['package'])->toBe('resources/views/storefront/cart.blade.php')
        ->and($manifest['files']['resources/views/commerce/cart.blade.php']['hash'])
        ->toBe(hash('sha256', str_replace("\r\n", "\n", File::get(Overrides::packageRoot().'/resources/views/storefront/cart.blade.php'))));

    $report = overridesReport();
    expect(collect($report)->pluck('status')->unique()->values()->all())->toBe([Overrides::IDENTICAL])
        ->and($report['public/commerce-theme/commerce.js']['package'])->toBe('stubs/theme/commerce.js');

    // Edited copies: still customized while the package keeps its file.
    File::append(resource_path('views/commerce/cart.blade.php'), "\n{{-- ours --}}\n");
    File::append(resource_path('views/commerce/partials/product-card.blade.php'), "\n{{-- ours --}}\n");
    packageChangedSince('resources/views/commerce/partials/product-card.blade.php');
    // Copied by hand (no record), and a view of the app's own.
    $manifest = json_decode(File::get(resource_path(Overrides::MANIFEST)), true);
    unset($manifest['files']['resources/views/commerce/checkout.blade.php']);
    File::put(resource_path(Overrides::MANIFEST), json_encode($manifest));
    File::append(resource_path('views/commerce/checkout.blade.php'), "\n{{-- ours --}}\n");
    File::put(resource_path('views/commerce/partials/store-hours.blade.php'), '<p>9–5</p>');

    $report = overridesReport();
    expect($report['resources/views/commerce/cart.blade.php']['status'])->toBe(Overrides::CUSTOMIZED)
        ->and($report['resources/views/commerce/partials/product-card.blade.php']['status'])->toBe(Overrides::OUTDATED)
        ->and($report['resources/views/commerce/checkout.blade.php']['status'])->toBe(Overrides::UNTRACKED)
        ->and($report['resources/views/commerce/partials/store-hours.blade.php'])->toMatchArray(['status' => Overrides::CUSTOM, 'package' => null])
        ->and($report['resources/views/commerce/shop.blade.php'] ?? null)->toBeNull()   // published as a CMS template instead
        ->and($report['resources/views/commerce/wishlist.blade.php']['status'])->toBe(Overrides::IDENTICAL);

    $this->artisan('commerce:overrides')
        ->expectsOutputToContain('Outdated: Commerce changed the template since you copied it')
        ->expectsOutputToContain('Untracked:')
        ->assertSuccessful();
    $this->artisan('commerce:overrides', ['--strict' => true])->assertFailed();

    // Publishing again without --force skips the edited copies and keeps what they were copied from.
    $this->artisan('vendor:publish', ['--tag' => 'commerce-templates'])->assertSuccessful();
    expect(overridesReport()['resources/views/commerce/partials/product-card.blade.php']['status'])->toBe(Overrides::OUTDATED);

    // After merging the package's change, --mark records the package file as it is now.
    $this->artisan('commerce:overrides', ['--mark' => true, 'paths' => ['resources/views/commerce/partials/product-card.blade.php']])
        ->expectsOutputToContain('Marked 1 override(s)')->assertSuccessful();
    expect(overridesReport()['resources/views/commerce/partials/product-card.blade.php']['status'])->toBe(Overrides::CUSTOMIZED)
        ->and(overridesReport()['resources/views/commerce/checkout.blade.php']['status'])->toBe(Overrides::UNTRACKED);

    // Without paths it marks every outdated and untracked override.
    $this->artisan('commerce:overrides', ['--mark' => true])->assertSuccessful();
    expect(collect(overridesReport())->whereIn('status', [Overrides::OUTDATED, Overrides::UNTRACKED]))->toBeEmpty();
    $this->artisan('commerce:overrides', ['--strict' => true])->assertSuccessful();
});

it('covers views published under resources/views/vendor/commerce', function () {
    $this->artisan('vendor:publish', ['--tag' => 'commerce-documents', '--force' => true])->assertSuccessful();
    File::append(resource_path('views/vendor/commerce/documents/invoice.blade.php'), "\n{{-- ours --}}\n");
    packageChangedSince('resources/views/vendor/commerce/documents/invoice.blade.php');

    $report = overridesReport();
    expect($report['resources/views/vendor/commerce/documents/invoice.blade.php'])
        ->toMatchArray(['status' => Overrides::OUTDATED, 'package' => 'resources/views/documents/invoice.blade.php'])
        ->and($report['resources/views/vendor/commerce/documents/layout.blade.php']['status'])->toBe(Overrides::IDENTICAL);
});

it('refuses to mark a file that is not a Commerce override, and paths without --mark', function () {
    File::ensureDirectoryExists(resource_path('views/commerce'));
    File::put(resource_path('views/commerce/mine.blade.php'), 'x');

    $this->artisan('commerce:overrides', ['--mark' => true, 'paths' => ['resources/views/commerce/mine.blade.php']])
        ->expectsOutputToContain('is not a Commerce template override')->assertFailed();
    $this->artisan('commerce:overrides', ['paths' => ['resources/views/commerce/mine.blade.php']])->assertExitCode(2);
    expect(File::exists(resource_path(Overrides::MANIFEST)))->toBeFalse();
});
