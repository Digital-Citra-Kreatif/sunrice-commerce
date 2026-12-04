<?php

declare(strict_types=1);

use Dom\HTMLDocument;
use Illuminate\Support\Facades\Blade;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\View;
use Sunrice\Admin\Media\Media;
use Sunrice\Cms\Actions\Entries\CreateEntry;
use Sunrice\Cms\Actions\Entries\PublishEntry;
use Sunrice\Cms\Models\Entry;
use Sunrice\Commerce\Cart\CartCount;
use Sunrice\Commerce\Cart\CartView;
use Sunrice\Commerce\Catalog\Actions\ScaffoldStore;
use Sunrice\Commerce\Catalog\Models\Variant;
use Sunrice\Commerce\Facades\Commerce;
use Sunrice\Commerce\Settings\StoreSettings;
use Sunrice\Commerce\Storefront\Slots;

beforeEach(fn () => app(ScaffoldStore::class)->handle());

function shoppingBarsShirt(array $data = []): void
{
    $input = ['title' => 'Bar Shirt', 'slug' => 'bar-shirt', 'data' => [...$data, 'product' => [
        'type' => 'variable',
        'options' => [['id' => 'size', 'name' => 'Size', 'values' => [['id' => 's', 'label' => 'S'], ['id' => 'm', 'label' => 'M']]]],
        'variants' => [
            ['id' => 'v-s', 'options' => ['size' => 's'], 'sku' => 'BAR-S', 'price' => 99000],
            ['id' => 'v-m', 'options' => ['size' => 'm'], 'sku' => 'BAR-M', 'price' => 109000],
        ],
    ]]];
    $translation = app(CreateEntry::class)->handle(productCollection(), $input);
    app(PublishEntry::class)->handle($translation->fresh());
}

/** @return list<array{text: string, href: string, current: string|null, classes: string}> */
function bottomNavLinks(string $html): array
{
    $document = HTMLDocument::createFromString($html, LIBXML_NOERROR);
    $links = [];
    foreach ($document->querySelectorAll('[data-commerce-bottom-nav] a') as $link) {
        $links[] = [
            'text' => trim((string) $link->querySelector('.commerce-bottom-nav__label')?->textContent),
            'href' => (string) $link->getAttribute('href'),
            'current' => $link->getAttribute('aria-current'),
            'classes' => (string) $link->parentElement?->getAttribute('class'),
        ];
    }

    return $links;
}

it('renders the bottom navigation in the store layout with the live cart count', function () {
    $mug = checkoutStore();
    cartWith([[$mug, 2]]);

    $response = $this->get('/cart')->assertOk()->assertSee('aria-label="'.__('commerce::storefront.bottom_nav.label').'"', false);
    $links = bottomNavLinks($response->getContent());

    expect(array_column($links, 'text'))->toBe([
        __('commerce::storefront.bottom_nav.home'), __('commerce::storefront.bottom_nav.shop'), __('commerce::storefront.bottom_nav.wishlist'),
        __('commerce::storefront.bottom_nav.cart'), __('commerce::storefront.bottom_nav.account'),
    ])
        ->and($links[3]['href'])->toBe(commerce_url('commerce.cart'))
        ->and($links[3]['current'])->toBe('page')
        ->and($links[0]['current'])->toBeNull()
        ->and($links[3]['classes'])->toContain('commerce-bottom-nav__item--cart');

    $document = HTMLDocument::createFromString($response->getContent(), LIBXML_NOERROR);
    $count = $document->querySelector('.commerce-bottom-nav__count');
    expect($count?->hasAttribute('data-commerce-cart-count'))->toBeTrue()
        ->and(trim((string) $count?->textContent))->toBe('2')
        ->and($count?->hasAttribute('hidden'))->toBeFalse();
});

it('marks the shop as the current area on a product page and hides an empty cart count', function () {
    shoppingBarsShirt();

    $html = $this->get('/products/bar-shirt')->assertOk()->getContent();
    $links = collect(bottomNavLinks($html))->keyBy(fn ($link) => str($link['classes'])->afterLast('--')->value());

    expect($links['shop']['href'])->toEndWith('/products')
        ->and($links['shop']['current'])->toBe('true');
    $document = HTMLDocument::createFromString($html, LIBXML_NOERROR);
    expect($document->querySelector('.commerce-bottom-nav__count')?->hasAttribute('hidden'))->toBeTrue();
});

it('leaves out items whose feature is off and takes custom items in the configured order', function () {
    app(StoreSettings::class)->saveSection('features', ['wishlist' => false, 'cart' => false]);
    config(['commerce.storefront.bottom_nav.items' => ['account', ['label' => 'Stores', 'url' => '/stores', 'icon' => 'store', 'key' => 'Stores'], 'wishlist', 'cart', 'unknown', ['label' => '']]]);
    app()->forgetScopedInstances();

    $links = bottomNavLinks(Blade::render('<x-commerce::bottom-nav />'));

    expect(array_column($links, 'text'))->toBe([__('commerce::storefront.bottom_nav.account'), 'Stores'])
        ->and($links[1]['href'])->toBe('/stores')
        ->and($links[1]['classes'])->toContain('commerce-bottom-nav__item--stores');
});

it('renders nothing when no item is available, and can be left out of the store layout', function () {
    expect(trim(Blade::render('<x-commerce::bottom-nav :items="[]" />')))->toBe('');

    config(['commerce.storefront.bottom_nav.enabled' => false]);
    shoppingBarsShirt();
    $this->get('/products/bar-shirt')->assertOk()->assertDontSee('data-commerce-bottom-nav', false);
});

it('shows "From" the lowest price on product cards when configured, keeping the range on the product page', function () {
    shoppingBarsShirt();

    $this->get('/products')->assertOk()->assertSee('Rp99.000 – Rp109.000');

    config(['commerce.storefront.card_price' => 'from']);
    $this->get('/products')->assertOk()->assertSee('Mulai dari Rp99.000')->assertDontSee('Rp99.000 – Rp109.000');
    $this->get('/products/bar-shirt')->assertOk()->assertSee('Rp99.000 – Rp109.000');

    app()->setLocale('en');
    expect(Blade::render('<x-commerce::price :product="$product" price-display="from" />', ['product' => commerce_product(Entry::query()->firstOrFail())]))
        ->toContain('From Rp99.000');
});

it('lets the card show the range while the store setting says "From"', function () {
    app(StoreSettings::class)->saveSection('catalog', ['price_range' => 'from']);
    shoppingBarsShirt();

    $this->get('/products')->assertOk()->assertSee('Mulai dari Rp99.000');
    config(['commerce.storefront.card_price' => 'range']);
    $this->get('/products')->assertOk()->assertSee('Rp99.000 – Rp109.000');
});

it('shows the photo counter and the gallery stage slot on a product with several photos', function () {
    $media = fn (string $name) => Media::query()->create([
        'disk' => 'public', 'path' => $name, 'filename' => $name, 'mime_type' => 'image/png', 'size' => 10, 'sizes' => [],
    ]);
    shoppingBarsShirt(['gallery' => [$media('bar-one.png')->id, $media('bar-two.png')->id, $media('bar-three.png')->id]]);
    View::addNamespace('bars-test', __DIR__.'/../../Fixtures/shopping-bars');
    Commerce::registerStorefrontSlot('product.gallery_stage', 'bars-test::stage');

    $html = $this->get('/products/bar-shirt')->assertOk()->assertSee('data-gallery-stage-extra="3"', false)->getContent();
    $document = HTMLDocument::createFromString($html, LIBXML_NOERROR);
    $counter = $document->querySelector('[data-commerce-gallery-counter]');

    expect($counter?->getAttribute('aria-hidden'))->toBe('true')
        ->and(preg_replace('/\s+/', ' ', trim((string) $counter?->textContent)))->toBe('1 / 3')
        ->and($counter?->closest('.commerce-gallery__stage'))->not->toBeNull();

    config(['commerce.storefront.gallery_counter' => false]);
    $this->get('/products/bar-shirt')->assertOk()->assertDontSee('data-commerce-gallery-counter', false);
});

it('adds the product.buy_bar slot to the buy form as a template for the sticky buy bar', function () {
    shoppingBarsShirt();
    $this->get('/products/bar-shirt')->assertOk()->assertDontSee('data-commerce-buy-bar-extra', false);

    View::addNamespace('bars-test', __DIR__.'/../../Fixtures/shopping-bars');
    app(Slots::class)->register('product.buy_bar', 'bars-test::buy-bar');
    $html = $this->get('/products/bar-shirt')->assertOk()->getContent();
    $document = HTMLDocument::createFromString($html, LIBXML_NOERROR);
    $template = $document->querySelector('form[data-commerce-add] template[data-commerce-buy-bar-extra]');

    expect($template)->not->toBeNull()
        ->and($template?->innerHTML)->toContain('data-buy-bar-link="Bar Shirt"');
});

it('reuses the cart view built in the request for the badge count, and recounts once a line changes', function () {
    $mug = checkoutStore();
    $cart = cartWith([[$mug, 2]]);
    $counts = app(CartCount::class);

    CartView::for($cart);
    DB::flushQueryLog();
    DB::enableQueryLog();
    expect($counts->of($cart))->toBe(2)
        ->and(DB::getQueryLog())->toBe([]);

    $cart->items->first()->update(['quantity' => 3]);
    expect($counts->of($cart->fresh()))->toBe(3)
        ->and($counts->of(null))->toBe(0);
});

it('applies an explicit price display when the store shows only the lowest price', function () {
    app(StoreSettings::class)->saveSection('catalog', ['price_range' => 'min']);
    shoppingBarsShirt();

    $this->get('/products')->assertOk()->assertSee('Rp99.000')->assertDontSee('Mulai dari');
    config(['commerce.storefront.card_price' => 'from']);
    $this->get('/products')->assertOk()->assertSee('Mulai dari Rp99.000');
    config(['commerce.storefront.card_price' => 'range']);
    $this->get('/products')->assertOk()->assertSee('Rp99.000 – Rp109.000');
});

it('puts the product summary for the sticky buy bar in the buy form, with each variant\'s own photo', function () {
    $media = fn (string $name) => Media::query()->create([
        'disk' => 'public', 'path' => $name, 'filename' => $name, 'mime_type' => 'image/png', 'size' => 10, 'sizes' => [],
    ]);
    $front = $media('bar-front.png');
    $linen = $media('bar-oat-linen.png');
    $input = ['title' => 'Bar Sofa', 'slug' => 'bar-sofa', 'data' => ['gallery' => [$front->id], 'product' => [
        'type' => 'variable',
        'options' => [
            ['id' => 'size', 'name' => 'Size', 'values' => [['id' => 'three', 'label' => '3-Seater'], ['id' => 'two', 'label' => '2-Seater']]],
            ['id' => 'cover', 'name' => 'Cover', 'values' => [['id' => 'oat', 'label' => 'Oat linen'], ['id' => 'grey', 'label' => 'Grey wool']]],
        ],
        'variants' => [
            ['id' => 'v-oat', 'options' => ['size' => 'three', 'cover' => 'oat'], 'sku' => 'SOFA-OAT', 'price' => 9900000, 'image' => $linen->id],
            ['id' => 'v-grey', 'options' => ['size' => 'two', 'cover' => 'grey'], 'sku' => 'SOFA-GREY', 'price' => 8900000],
        ],
    ]]];
    app(PublishEntry::class)->handle(app(CreateEntry::class)->handle(productCollection(), $input)->fresh());

    $html = $this->get('/products/bar-sofa')->assertOk()->getContent();
    $document = HTMLDocument::createFromString($html, LIBXML_NOERROR);
    $template = $document->querySelector('form[data-commerce-add] template[data-commerce-buy-bar-summary]');
    expect($template)->not->toBeNull();

    $summary = HTMLDocument::createFromString('<body>'.$template->innerHTML.'</body>', LIBXML_NOERROR);
    $images = json_decode((string) $template->getAttribute('data-commerce-buy-bar-images'), true);
    $variants = Variant::query()->pluck('id', 'sku');

    expect(trim((string) $summary->querySelector('.commerce-buy-bar__title')?->textContent))->toBe('Bar Sofa')
        ->and(trim((string) $summary->querySelector('[data-commerce-buy-bar-variant]')?->textContent))->toBe('3-Seater · Oat linen')
        ->and($summary->querySelector('[data-commerce-buy-bar-image]')?->getAttribute('src'))->toContain('bar-oat-linen.png')
        ->and($summary->querySelector('[data-commerce-buy-bar-image]')?->getAttribute('alt'))->toBe('')
        ->and($summary->querySelector('[data-commerce-buy-bar-price]'))->not->toBeNull()
        ->and($template->getAttribute('data-choose-label'))->toBe('Pilih opsi')
        ->and($images['default'])->toContain('bar-front.png')
        ->and(array_keys($images['variants']))->toBe([$variants['SOFA-OAT']])
        ->and($images['variants'][$variants['SOFA-OAT']])->toContain('bar-oat-linen.png');
    expect(trans('commerce::storefront.product.choose_options', [], 'en'))->toBe('Choose options');
});

it('leaves the variant line out of a simple product\'s buy bar summary, and the photo hidden without one', function () {
    checkoutStore();

    $html = $this->get('/products/mug')->assertOk()->getContent();
    $document = HTMLDocument::createFromString($html, LIBXML_NOERROR);
    $template = $document->querySelector('template[data-commerce-buy-bar-summary]');
    $summary = HTMLDocument::createFromString('<body>'.$template?->innerHTML.'</body>', LIBXML_NOERROR);

    expect($template)->not->toBeNull()
        ->and($summary->querySelector('[data-commerce-buy-bar-variant]'))->toBeNull()
        ->and($summary->querySelector('[data-commerce-buy-bar-image]')?->hasAttribute('hidden'))->toBeTrue()
        ->and($summary->querySelector('[data-commerce-buy-bar-image]')?->hasAttribute('src'))->toBeFalse()
        ->and(json_decode((string) $template?->getAttribute('data-commerce-buy-bar-images'), true))->toBe(['default' => null, 'variants' => []]);
});
