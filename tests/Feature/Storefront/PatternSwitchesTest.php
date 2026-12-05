<?php

declare(strict_types=1);

use Dom\HTMLDocument;
use Illuminate\Support\Facades\Blade;
use Illuminate\Support\Facades\File;
use Sunrice\Admin\Media\Media;
use Sunrice\Cms\Actions\Entries\CreateEntry;
use Sunrice\Cms\Actions\Entries\PublishEntry;
use Sunrice\Commerce\Catalog\Actions\ScaffoldStore;
use Sunrice\Commerce\Storefront\Patterns;
use Sunrice\Commerce\Tests\TestCase;

// The page's script tag is rendered only when commerce.js is published: these tests write one into
// public/, in a folder of their own so parallel workers never see it.
beforeAll(fn () => TestCase::isolateAppFolder());
afterAll(fn () => TestCase::removeIsolatedAppFolder());

beforeEach(function () {
    app(ScaffoldStore::class)->handle();
    File::ensureDirectoryExists(public_path('vendor/commerce/theme'));
    File::put(public_path('vendor/commerce/theme/commerce.js'), '');
});

function patternShirt(int $photos = 0): void
{
    $gallery = [];
    for ($i = 1; $i <= $photos; $i++) {
        $gallery[] = Media::query()->create([
            'disk' => 'public', 'path' => "pattern-{$i}.png", 'filename' => "pattern-{$i}.png", 'mime_type' => 'image/png', 'size' => 10, 'sizes' => [],
        ])->id;
    }
    $translation = app(CreateEntry::class)->handle(productCollection(), ['title' => 'Pattern Shirt', 'slug' => 'pattern-shirt', 'data' => [
        'gallery' => $gallery,
        'product' => ['type' => 'simple', 'variants' => [['id' => 'v-1', 'sku' => 'PAT-1', 'price' => 99000]]],
    ]]);
    app(PublishEntry::class)->handle($translation->fresh());
}

function patternPage(string $html): HTMLDocument
{
    return HTMLDocument::createFromString($html, LIBXML_NOERROR);
}

it('is on by default, and lists the patterns switched off in config', function () {
    expect(Patterns::disabled())->toBe('');
    foreach (array_keys(Patterns::SWITCHES) as $pattern) {
        expect(Patterns::enabled($pattern))->toBeTrue();
    }

    config(['commerce.storefront.buy_bar' => false, 'commerce.storefront.add_toast' => false, 'commerce.storefront.bottom_nav.enabled' => false]);

    expect(Patterns::disabled())->toBe('buy-bar bottom-nav add-toast')
        ->and(Patterns::enabled('buy-bar'))->toBeFalse()
        ->and(Patterns::enabled('mini-cart-drawer'))->toBeTrue();
});

it('refuses a pattern it does not know', function () {
    Patterns::enabled('confetti');
})->throws(InvalidArgumentException::class);

it('tells commerce.js which patterns are off on the storefront script tag', function () {
    patternShirt();

    $script = patternPage($this->get('/products/pattern-shirt')->assertOk()->getContent())->querySelector('script[src*="commerce.js"]');
    expect($script)->not->toBeNull()->and($script?->hasAttribute('data-commerce-disable'))->toBeFalse();

    config(['commerce.storefront.buy_bar' => false, 'commerce.storefront.live_filters' => false, 'commerce.storefront.filter_drawer' => false]);
    $script = patternPage($this->get('/products/pattern-shirt')->assertOk()->getContent())->querySelector('script[src*="commerce.js"]');

    expect($script?->getAttribute('data-commerce-disable'))->toBe('buy-bar filter-drawer live-filters');
});

it('renders the toast markup commerce.js clones once per page', function () {
    patternShirt();

    $page = patternPage($this->get('/products/pattern-shirt')->assertOk()->getContent());
    $templates = $page->querySelectorAll('template[data-commerce-toast]');

    expect($templates)->toHaveCount(1)
        ->and($templates->item(0)?->innerHTML)->toContain('class="commerce-toast"', 'data-commerce-toast-message');
});

it('sends the bag link straight to the cart page without the drawer', function () {
    $drawer = patternPage(Blade::render('<x-commerce::mini-cart />'));
    expect($drawer->querySelector('dialog[data-commerce-drawer]'))->not->toBeNull()
        ->and($drawer->querySelector('[data-commerce-mini-cart]')?->getAttribute('aria-haspopup'))->toBe('dialog');

    // Per component, while the drawer stays on elsewhere.
    $link = patternPage(Blade::render('<x-commerce::mini-cart :drawer="false" />'));
    expect($link->querySelector('[data-commerce-mini-cart]')?->getAttribute('data-commerce-disable'))->toBe('mini-cart-drawer')
        ->and($link->querySelector('[data-commerce-mini-cart]')?->hasAttribute('aria-haspopup'))->toBeFalse();

    config(['commerce.storefront.mini_cart_drawer' => false]);
    $off = patternPage(Blade::render('<x-commerce::mini-cart />'));
    $cart = $off->querySelector('[data-commerce-mini-cart]');

    expect($off->querySelector('dialog'))->toBeNull()
        ->and($cart?->getAttribute('href'))->toEndWith('/cart')
        ->and($cart?->querySelector('[data-commerce-cart-count]'))->not->toBeNull()
        ->and($cart?->hasAttribute('aria-haspopup'))->toBeFalse();
});

it('renders no bottom navigation anywhere once it is switched off', function () {
    expect(trim(Blade::render('<x-commerce::bottom-nav />')))->toContain('data-commerce-bottom-nav');

    config(['commerce.storefront.bottom_nav.enabled' => false]);

    expect(trim(Blade::render('<x-commerce::bottom-nav />')))->toBe('');
});

it('leaves out the gallery lightbox and counter, keeping each photo a link to its full size', function () {
    patternShirt(photos: 2);

    $on = patternPage($this->get('/products/pattern-shirt')->assertOk()->getContent());
    expect($on->querySelector('[data-commerce-gallery-lightbox]'))->not->toBeNull()
        ->and($on->querySelector('[data-commerce-gallery-counter]'))->not->toBeNull();

    config(['commerce.storefront.gallery_lightbox' => false, 'commerce.storefront.gallery_counter' => false]);
    $off = patternPage($this->get('/products/pattern-shirt')->assertOk()->getContent());

    expect($off->querySelector('[data-commerce-gallery-lightbox]'))->toBeNull()
        ->and($off->querySelector('[data-commerce-gallery-counter]'))->toBeNull()
        ->and($off->querySelectorAll('a[data-commerce-gallery-image]'))->toHaveCount(2);
});

it('renders the quantity stepper buttons in Blade, hidden until commerce.js wires them, or not at all', function () {
    patternShirt();

    $on = patternPage($this->get('/products/pattern-shirt')->assertOk()->getContent());
    $buttons = $on->querySelectorAll('[data-commerce-buy-controls] [data-commerce-stepper] button[data-commerce-step]');

    expect($buttons)->toHaveCount(2)
        ->and($buttons->item(0)?->getAttribute('data-commerce-step'))->toBe('-1')
        ->and($buttons->item(0)?->hasAttribute('hidden'))->toBeTrue()
        ->and($buttons->item(1)?->getAttribute('data-commerce-step'))->toBe('1')
        ->and((string) $buttons->item(1)?->getAttribute('aria-label'))->toStartWith('+ ');

    config(['commerce.storefront.quantity_stepper' => false]);
    $off = patternPage($this->get('/products/pattern-shirt')->assertOk()->getContent());

    expect($off->querySelectorAll('[data-commerce-stepper] button'))->toHaveCount(0)
        ->and($off->querySelector('[data-commerce-stepper] input[name=quantity]'))->not->toBeNull();
});

it('slides the cart drawer in from the configured side', function () {
    expect(patternPage(Blade::render('<x-commerce::mini-cart />'))->querySelector('dialog[data-commerce-drawer]')?->getAttribute('data-commerce-drawer-side'))->toBe('right');

    config(['commerce.storefront.mini_cart_drawer_side' => 'left']);

    expect(patternPage(Blade::render('<x-commerce::mini-cart />'))->querySelector('dialog[data-commerce-drawer]')?->getAttribute('data-commerce-drawer-side'))->toBe('left');
});

it('marks the listing for the filter drawer only while it is on', function () {
    patternShirt();
    $root = patternPage($this->get('/products')->assertOk()->getContent())->querySelector('[data-commerce-listing]');
    expect($root?->classList->contains('commerce-listing--drawer'))->toBeTrue();

    config(['commerce.storefront.filter_drawer' => false]);
    $root = patternPage($this->get('/products')->assertOk()->getContent())->querySelector('[data-commerce-listing]');

    expect($root?->classList->contains('commerce-listing--drawer'))->toBeFalse()
        ->and($root?->classList->contains('commerce-listing'))->toBeTrue();
});

it('tells commerce.js to leave the cart page’s line forms as normal posts once cart-in-place is off', function () {
    $script = fn () => patternPage($this->get('/cart')->assertOk()->getContent())->querySelector('script[src*="commerce.js"]');
    expect($script()?->hasAttribute('data-commerce-disable'))->toBeFalse();

    config(['commerce.storefront.cart_in_place' => false]);

    expect(Patterns::enabled('cart-in-place'))->toBeFalse()
        ->and($script()?->getAttribute('data-commerce-disable'))->toBe('cart-in-place');
});
