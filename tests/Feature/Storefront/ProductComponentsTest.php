<?php

declare(strict_types=1);

use Dom\HTMLDocument;
use Illuminate\Support\Facades\Blade;
use Sunrice\Admin\Media\Media;
use Sunrice\Cms\Actions\Entries\CreateEntry;
use Sunrice\Cms\Actions\Entries\PublishEntry;
use Sunrice\Cms\Models\Collection;
use Sunrice\Cms\Models\Entry;
use Sunrice\Commerce\Catalog\Actions\ScaffoldStore;
use Sunrice\Commerce\Catalog\ProductGallery;

beforeEach(fn () => app(ScaffoldStore::class)->handle());

function componentShirt(): Entry
{
    $media = fn (string $name) => Media::query()->create([
        'disk' => 'public', 'path' => $name, 'filename' => $name, 'mime_type' => 'image/png', 'size' => 10, 'sizes' => [],
    ]);
    $one = $media('card-one.png');
    $red = $media('card-red.png');
    $translation = app(CreateEntry::class)->handle(productCollection(), ['title' => 'Card Shirt', 'slug' => 'card-shirt', 'data' => [
        'gallery' => [$one->id],
        'product' => [
            'type' => 'variable',
            'options' => [['id' => 'colour', 'name' => 'Colour', 'values' => [['id' => 'blue', 'label' => 'Blue'], ['id' => 'red', 'label' => 'Red']]]],
            'variants' => [
                ['id' => 'v-blue', 'options' => ['colour' => 'blue'], 'sku' => 'CARD-B', 'price' => 99000],
                ['id' => 'v-red', 'options' => ['colour' => 'red'], 'sku' => 'CARD-R', 'price' => 99000, 'image' => $red->id],
            ],
        ],
    ]]);
    app(PublishEntry::class)->handle($translation->fresh());

    return Entry::query()->where('id', $translation->entry_id)->firstOrFail();
}

it('puts the product gallery anywhere with <x-commerce::product-gallery>', function () {
    $entry = componentShirt();
    $translation = $entry->translations()->firstOrFail();

    $product = commerce_product($translation);
    $red = collect($product->variants)->firstWhere('sku', 'CARD-R')['id'];
    ['gallery' => $gallery, 'variantImages' => $variantImages] = ProductGallery::forEntry($translation, $product);
    expect($gallery->pluck('filename')->all())->toBe(['card-one.png', 'card-red.png'])
        ->and($variantImages)->toBe([$red => 1]);

    $html = Blade::render('<x-commerce::product-gallery :entry="$entry" />', ['entry' => $translation]);
    $document = HTMLDocument::createFromString('<!doctype html><body>'.$html, LIBXML_NOERROR);
    $root = $document->querySelector('[data-commerce-gallery]');

    expect($root)->not->toBeNull()
        ->and(json_decode((string) $root?->getAttribute('data-commerce-gallery'), true))->toBe([$red => 1])
        ->and($document->querySelectorAll('[data-commerce-gallery-image]')->length)->toBe(2)
        ->and($document->querySelector('[data-commerce-gallery-counter]'))->not->toBeNull();

    // The product page renders the same gallery.
    $this->get('/products/card-shirt')->assertOk()->assertSee('data-commerce-gallery="{&quot;'.$red.'&quot;:1}"', false);
});

it('renders one product card with <x-commerce::product-card>, and nothing for an entry that is not a product', function () {
    $entry = componentShirt();

    $html = Blade::render('<x-commerce::product-card :entry="$entry" />', ['entry' => $entry->translations()->firstOrFail()]);
    expect($html)->toContain('Card Shirt')->toContain('commerce-card');

    $page = app(CreateEntry::class)->handle(Collection::query()->create(['handle' => 'pages', 'title' => 'Pages', 'blueprint' => 'product', 'route' => '/pages/{slug}']), ['title' => 'About', 'slug' => 'about-card']);
    expect(trim(Blade::render('<x-commerce::product-card :entry="$entry" />', ['entry' => $page])))->toBe('');
});
