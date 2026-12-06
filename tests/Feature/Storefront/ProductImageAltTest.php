<?php

declare(strict_types=1);

use Dom\HTMLDocument;
use Sunrice\Admin\Media\Media;
use Sunrice\Cms\Actions\Entries\PublishEntry;
use Sunrice\Cms\Actions\Entries\SaveDraft;
use Sunrice\Cms\Models\EntryTranslation;
use Sunrice\Commerce\Catalog\Actions\ScaffoldStore;
use Sunrice\Commerce\Catalog\ProductImageAlt;

// 0.6.36: a product photo's alt text is its own when it says something, else the product's title and the
// variant it shows ("Senja Sofa — Sage Linen") or its place ("Senja Sofa, image 2 of 3"); the same in the
// lightbox and the share image. Product cards leave the photo's alt empty: the title link names the card.

beforeEach(function () {
    app(ScaffoldStore::class)->handle();
    $media = fn (string $name, ?string $alt) => Media::query()->create(['disk' => 'public', 'path' => $name, 'filename' => $name, 'alt' => $alt, 'mime_type' => 'image/png', 'size' => 10, 'sizes' => []]);
    $oatmeal = $media('sof01-oatmeal.png', 'Sofas');            // a category name: generic
    $detail = $media('sof01-detail.png', 'Senja Sofa, teak base detail');
    $plain = $media('IMG_2041.png', '');
    $sage = $media('sof01-sage.png', 'sof01-sage');             // the file name: generic
    publishProduct([
        'type' => 'variable',
        'options' => [['id' => 'finish', 'name' => 'Finish', 'values' => [['id' => 'oatmeal', 'label' => 'Oatmeal Linen'], ['id' => 'sage', 'label' => 'Sage Linen']]]],
        'variants' => [
            ['id' => 'oat', 'options' => ['finish' => 'oatmeal'], 'sku' => 'SO-O', 'price' => 1000000, 'image' => $oatmeal->id],
            ['id' => 'sage', 'options' => ['finish' => 'sage'], 'sku' => 'SO-S', 'price' => 1000000, 'image' => $sage->id],
        ],
    ], title: 'Senja Sofa');
    $entry = EntryTranslation::query()->where('title', 'Senja Sofa')->sole();
    $data = $entry->data;
    $data['gallery'] = [$oatmeal->id, $detail->id, $plain->id];
    app(SaveDraft::class)->handle($entry, ['data' => $data]);
    app(PublishEntry::class)->handle($entry->fresh());
    $category = term('product_categories', 'Sofas');
    $entry->entry->terms()->sync([$category->id]);
});

it('writes each gallery photo\'s alt text from the product when its own says nothing', function () {
    $doc = HTMLDocument::createFromString($this->get('/products/senja-sofa')->assertOk()->getContent(), LIBXML_NOERROR);

    $alts = fn (string $selector) => array_map(fn ($img) => $img->getAttribute('alt'), iterator_to_array($doc->querySelectorAll($selector)));
    $expected = ['Senja Sofa — Oatmeal Linen', 'Senja Sofa, teak base detail', 'Senja Sofa, foto 3 dari 4', 'Senja Sofa — Sage Linen'];
    expect($alts('[data-commerce-gallery-image] img'))->toBe($expected)
        ->and($alts('[data-commerce-gallery-lightbox-slide] img'))->toBe($expected)
        ->and($doc->querySelector('meta[property="og:image:alt"]')?->getAttribute('content'))->toBe('Senja Sofa — Oatmeal Linen');
});

it('keeps a photo\'s own alt text and spots generic ones', function () {
    app()->setLocale('en');
    expect(ProductImageAlt::isGeneric(''))->toBeTrue()
        ->and(ProductImageAlt::isGeneric('IMG_2041'))->toBeTrue()
        ->and(ProductImageAlt::isGeneric('sofas', null, ['sofas']))->toBeTrue()
        ->and(ProductImageAlt::isGeneric('Senja Sofa in Sage Linen', null, ['sofas']))->toBeFalse()
        ->and(ProductImageAlt::generated('Lamp', 0, 1))->toBe('Lamp')
        ->and(ProductImageAlt::generated('Lamp', 1, 3))->toBe('Lamp, image 2 of 3');
});

it('leaves the product card photo unnamed: the title link names the card', function () {
    $html = $this->get('/products')->assertOk()->getContent();
    $doc = HTMLDocument::createFromString($html, LIBXML_NOERROR);
    $image = $doc->querySelector('.commerce-card__image');

    expect($image)->not->toBeNull()->and($image->getAttribute('alt'))->toBe('');
});
