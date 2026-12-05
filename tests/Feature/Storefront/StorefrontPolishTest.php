<?php

declare(strict_types=1);

use Dom\HTMLDocument;
use Illuminate\Support\Facades\Blade;
use Sunrice\Admin\Media\Media;
use Sunrice\Cms\Actions\Entries\CreateEntry;
use Sunrice\Cms\Actions\Entries\PublishEntry;
use Sunrice\Commerce\Catalog\Actions\ScaffoldStore;
use Sunrice\Commerce\Catalog\Models\Product;
use Sunrice\Commerce\Catalog\Models\Variant;
use Sunrice\Commerce\Catalog\ProductViewFactory;
use Sunrice\Commerce\Settings\StoreSettings;
use Sunrice\Commerce\Storefront\Layout;

/*
 * 0.6.1: a variant's low-stock count and the quantity's max follow the stock, the lightbox has a
 * photo counter, toasts can sit at the bottom, and a cart line's message can take focus.
 */

beforeEach(fn () => app(ScaffoldStore::class)->handle());

/** A sofa in three colours: 2 left of grey (max 10 per order), 50 of blue, 1 of green on backorder. */
function polishSofa(array $grey = []): void
{
    publishProduct([
        'type' => 'variable',
        'options' => [['id' => 'colour', 'name' => 'Warna', 'values' => [['id' => 'grey', 'label' => 'Abu'], ['id' => 'blue', 'label' => 'Biru'], ['id' => 'green', 'label' => 'Hijau']]]],
        'variants' => [
            ['id' => 'grey', 'options' => ['colour' => 'grey'], 'sku' => 'SOFA-GREY', 'price' => 5000000, 'track_stock' => true, 'initial_stock' => 2, 'max_qty' => 10, ...$grey],
            ['id' => 'blue', 'options' => ['colour' => 'blue'], 'sku' => 'SOFA-BLUE', 'price' => 5000000, 'track_stock' => true, 'initial_stock' => 50, 'max_qty' => 10],
            ['id' => 'green', 'options' => ['colour' => 'green'], 'sku' => 'SOFA-GREEN', 'price' => 5000000, 'track_stock' => true, 'initial_stock' => 1, 'backorders' => 'notify'],
        ],
    ], title: 'Sofa');
}

function polishPage(string $url): HTMLDocument
{
    return HTMLDocument::createFromString(test()->get($url)->assertOk()->getContent(), LIBXML_NOERROR);
}

/** @return array<string, array<string, mixed>> sku => picker row */
function polishRows(HTMLDocument $page): array
{
    $data = json_decode((string) $page->querySelector('[data-commerce-picker]')?->getAttribute('data-commerce-picker'), true);

    return collect($data['variants'])->keyBy('sku')->all();
}

it('shows the selected variant\'s low count and gives every variant its own stock line', function () {
    polishSofa();

    $page = polishPage('/products/sofa');
    $stock = $page->querySelector('[data-commerce-stock]');
    $rows = polishRows($page);

    expect(trim($stock->textContent))->toBe('Tinggal 2 lagi')
        ->and($stock->getAttribute('class'))->toContain('commerce-stock--in_stock')->toContain('commerce-stock--low')
        ->and($stock->getAttribute('aria-live'))->toBe('polite')
        ->and($rows['SOFA-GREY'])->toMatchArray(['stock' => 'in_stock', 'stock_message' => 'Tinggal 2 lagi', 'low_stock' => true])
        ->and($rows['SOFA-BLUE'])->toMatchArray(['stock' => 'in_stock', 'stock_message' => 'Tersedia', 'low_stock' => false]);

    // A link to the blue sofa starts on its line.
    $blue = polishPage('/products/sofa?variant=blue')->querySelector('[data-commerce-stock]');
    expect(trim($blue->textContent))->toBe('Tersedia')
        ->and($blue->getAttribute('class'))->not->toContain('commerce-stock--low');
});

it('keeps counts out of the page when the store never shows stock, and honours a variant\'s own threshold', function () {
    app(StoreSettings::class)->saveSection('catalog', [...app(StoreSettings::class)->section('catalog'), 'show_stock' => 'never']);
    polishSofa();

    $html = test()->get('/products/sofa')->assertOk()->getContent();
    $rows = polishRows(HTMLDocument::createFromString($html, LIBXML_NOERROR));
    expect($html)->not->toContain('Tinggal')
        ->and($rows['SOFA-GREY'])->toMatchArray(['stock_message' => 'Tersedia', 'low_stock' => false]);

    app(StoreSettings::class)->saveSection('catalog', [...app(StoreSettings::class)->section('catalog'), 'show_stock' => 'low']);
    Variant::query()->where('sku', 'SOFA-GREY')->update(['low_stock_threshold' => 1]);
    app(ProductViewFactory::class)->flush();

    expect(polishRows(polishPage('/products/sofa'))['SOFA-GREY'])->toMatchArray(['stock_message' => 'Tersedia', 'low_stock' => false]);
});

it('caps the quantity at the stock left when backorders are off, else at the per-order maximum', function () {
    polishSofa();

    $page = polishPage('/products/sofa');
    $rows = polishRows($page);

    expect($page->querySelector('[data-commerce-buy-controls] input[name="quantity"]')?->getAttribute('max'))->toBe('2')
        ->and($rows['SOFA-GREY'])->toMatchArray(['max_qty' => 10, 'max' => 2])
        ->and($rows['SOFA-BLUE'])->toMatchArray(['max_qty' => 10, 'max' => 10])
        ->and($rows['SOFA-GREEN'])->toMatchArray(['max_qty' => null, 'max' => null]);

    $limit = $page->querySelector('[data-commerce-buy-controls] + [data-commerce-quantity-limit]');
    expect($limit)->not->toBeNull()
        ->and($limit->hasAttribute('hidden'))->toBeTrue()
        ->and($limit->getAttribute('aria-live'))->toBe('polite')
        ->and($limit->getAttribute('data-message'))->toContain(':count');
});

it('caps a bundle at what its components make', function () {
    publishProduct(['variants' => [['id' => 'tea', 'sku' => 'TEA', 'price' => 25000, 'track_stock' => true, 'initial_stock' => 3]]], title: 'Tea');
    $tea = Variant::query()->where('sku', 'TEA')->firstOrFail();
    $entry = publishProduct(['type' => 'bundle', 'variants' => [['id' => 'gift', 'sku' => 'GIFT', 'price' => 70000]],
        'bundle' => ['pricing' => 'fixed', 'value' => 0, 'items' => [['variant_id' => $tea->id, 'quantity' => 2]]]], title: 'Gift set');
    $bundle = Product::query()->where('entry_id', $entry->id)->firstOrFail();

    expect(app(ProductViewFactory::class)->orderMax($bundle, $bundle->variants->first()))->toBe(1)
        ->and(polishPage('/products/gift-set')->querySelector('[data-commerce-buy-controls] input[name="quantity"]')?->getAttribute('max'))->toBe('1');
});

it('counts the photos in the lightbox too, unless the counter is switched off', function () {
    $gallery = [];
    foreach ([1, 2, 3] as $i) {
        $gallery[] = Media::query()->create(['disk' => 'public', 'path' => "polish-{$i}.png", 'filename' => "polish-{$i}.png", 'mime_type' => 'image/png', 'size' => 10, 'sizes' => []])->id;
    }
    $translation = app(CreateEntry::class)->handle(productCollection(), ['title' => 'Lamp', 'slug' => 'lamp', 'data' => [
        'gallery' => $gallery, 'product' => ['type' => 'simple', 'variants' => [['id' => 'lamp', 'sku' => 'LAMP', 'price' => 99000]]],
    ]]);
    app(PublishEntry::class)->handle($translation->fresh());

    $counter = polishPage('/products/lamp')->querySelector('[data-commerce-gallery-lightbox] .commerce-gallery__counter--lightbox');
    expect($counter)->not->toBeNull()
        ->and($counter->querySelector('[data-commerce-gallery-current]')?->textContent)->toBe('1')
        ->and($counter->querySelector('[data-commerce-gallery-total]')?->textContent)->toBe('3');

    config(['commerce.storefront.gallery_counter' => false]);
    $off = polishPage('/products/lamp');
    expect($off->querySelector('[data-commerce-gallery-lightbox]'))->not->toBeNull()
        ->and($off->querySelector('[data-commerce-gallery-counter]'))->toBeNull();
});

it('puts the add-to-cart and wishlist toasts at the bottom when the store asks', function () {
    $render = fn () => HTMLDocument::createFromString('<!doctype html><body>'.view(Layout::view('partials.toast'))->render(), LIBXML_NOERROR)
        ->querySelector('template[data-commerce-toast]')?->innerHTML;

    expect(config('commerce.storefront.toast_position'))->toBe('top')
        ->and($render())->toContain('class="commerce-toast"')->not->toContain('commerce-toast--bottom');

    config(['commerce.storefront.toast_position' => 'bottom']);
    expect($render())->toContain('class="commerce-toast commerce-toast--bottom"');
});

it('lets a cart line message take focus, so a phone can read it without opening the keyboard', function () {
    $html = Blade::render('@include($view, ["messages" => [["code" => "updated", "message" => "Diperbarui", "error" => false]], "id" => "cart-line-3-message"])', ['view' => Layout::view('partials.cart-line-messages')]);
    $notice = HTMLDocument::createFromString('<!doctype html><body>'.$html, LIBXML_NOERROR)->querySelector('#cart-line-3-message');

    expect($notice?->getAttribute('tabindex'))->toBe('-1')
        ->and($notice?->getAttribute('role'))->toBe('status')
        ->and($notice?->querySelector('.commerce-line-notice__message--done'))->not->toBeNull();
});
