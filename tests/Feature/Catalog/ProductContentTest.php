<?php

declare(strict_types=1);

use Dom\HTMLDocument;
use Sunrice\Admin\Media\Media;
use Sunrice\Cms\Models\Blueprint;
use Sunrice\Cms\Models\Collection;
use Sunrice\Cms\Models\Entry;
use Sunrice\Commerce\Catalog\Actions\ScaffoldStore;
use Sunrice\Commerce\Catalog\Models\Product;
use Sunrice\Commerce\Catalog\ProductContent;
use Sunrice\Commerce\Catalog\ProductContentFields;
use Sunrice\Commerce\Catalog\ProductGallery;

beforeEach(function () {
    app(ScaffoldStore::class)->handle();
    actingAsSuperAdmin();
});

function saveCatalogContentProduct(string $name, array $data = [], array $terms = []): Entry
{
    $thisTest = test();
    $thisTest->post('/admin/cms/collections/products/entries', [
        'title' => $name, 'slug' => str($name)->slug()->value(),
        'data' => ['product' => ['variants' => [['price' => 60000]]], ...$data],
    ])->assertSessionHasNoErrors();
    $entry = Entry::query()->latest('id')->firstOrFail();
    $thisTest->post("/admin/cms/entries/{$entry->id}/publish", ['locale' => 'id'])->assertSessionHasNoErrors();
    $entry->terms()->sync($terms);

    return $entry;
}

it('inherits product content per field and makes size guide visibility opt-in', function () {
    $category = term('product_categories', 'Shirts');
    $brand = term('brands', 'Label');
    $shirts = saveCatalogContentProduct('Shirt', terms: [$category->id]);
    $branded = saveCatalogContentProduct('Branded shirt', terms: [$category->id, $brand->id]);
    $custom = saveCatalogContentProduct('Custom shirt', [
        'specifications' => [['label' => 'Material', 'value' => 'Custom wool']],
        'faq' => [['question' => 'Sleeves?', 'answer' => 'Custom answer']],
        'size_guide' => '<p>Individual measurements</p>',
        'commerce_presentation' => ['size_guide_visibility' => 'show'],
    ], [$category->id, $brand->id]);

    $this->put('/admin/commerce/settings/catalog', ['values' => [
        'specifications' => [['label' => 'Material', 'value' => 'Store linen']],
        'faq' => [['question' => 'Washing?', 'answer' => 'Store washing instructions']],
        'size_guide' => '<p>Store measurements</p>',
        'category_defaults' => [[
            'term' => (string) $category->id, 'specifications' => [['label' => 'Material', 'value' => 'Category cotton']],
            'size_guide_visibility' => 'show', 'size_guide' => '<p>Category measurements</p>',
        ]],
        'brand_defaults' => [[
            'term' => (string) $brand->id, 'specifications' => [['label' => 'Material', 'value' => 'Brand silk']],
            'size_guide_visibility' => 'hide',
        ]],
    ]])->assertSessionHasNoErrors();

    $plain = saveCatalogContentProduct('Plain item', ['size_guide' => '<p>Hidden product measurements</p>']);
    $this->get('/products/plain-item')->assertOk()->assertSee('Store linen')
        ->assertDontSee('Hidden product measurements')->assertDontSee('Store measurements');
    $this->get('/products/shirt')->assertOk()->assertSee('Category cotton')->assertSee('Store washing instructions')->assertSee('Category measurements');
    $this->get('/products/branded-shirt')->assertOk()->assertSee('Brand silk')->assertDontSee('Category measurements');
    $this->get('/products/custom-shirt')->assertOk()->assertSee('Custom wool')->assertSee('Custom answer')->assertSee('Individual measurements')
        ->assertDontSee('Store washing instructions');
    $this->post('/compare/items', ['product' => Product::query()->where('entry_id', $plain->id)->value('id')]);
    $this->post('/compare/items', ['product' => Product::query()->where('entry_id', $branded->id)->value('id')]);
    $this->get('/compare')->assertOk()->assertSee('Store linen')->assertSee('Brand silk');
});

it('persists edits, ordering and removal of product information through the CMS editor', function () {
    $entry = saveCatalogContentProduct('Linen shirt', [
        'commerce_information' => [
            ['title' => 'Care', 'content' => '<p>Hand wash.</p>', 'presentation' => 'accordion'],
            ['title' => 'Material', 'content' => '<p>Pure linen.</p>', 'presentation' => 'popup'],
            ['title' => 'Packaging', 'content' => '<p>Paper bag.</p>'],
        ],
    ]);
    $translation = $entry->translation('id');
    $rows = $translation->data['commerce_information'];
    expect(array_column($rows, 'title'))->toBe(['Care', 'Material', 'Packaging']);

    $this->put("/admin/cms/entries/{$entry->id}", [
        'locale' => 'id', 'title' => 'Linen shirt', 'slug' => 'linen-shirt', 'data' => [
            'product' => $translation->data['product'],
            'commerce_information' => [
                [...$rows[1], 'title' => 'Fabric & weave', 'content' => '<p onclick="alert(1)">Linen blend.</p><script>alert(1)</script>'],
                $rows[0],
            ],
        ],
    ])->assertSessionHasNoErrors();
    $this->post("/admin/cms/entries/{$entry->id}/publish", ['locale' => 'id'])->assertSessionHasNoErrors();

    $page = $this->get('/products/linen-shirt')->assertOk()
        ->assertSeeInOrder(['Fabric & weave', 'Care'])->assertDontSee('Packaging')->assertDontSee('alert(1)', false);
    $document = HTMLDocument::createFromString($page->getContent(), LIBXML_NOERROR);
    expect($document->querySelector('#commerce-information-1 button[data-commerce-dialog-open="commerce-information-1-dialog"][hidden]'))->not->toBeNull()
        ->and($document->querySelector('#commerce-information-1 details p')?->textContent)->toBe('Linen blend.')
        ->and($document->querySelector('#commerce-information-1-dialog[aria-labelledby="commerce-information-1-dialog-title"] [data-commerce-dialog-close][autofocus]'))->not->toBeNull()
        ->and($document->querySelector('#commerce-information-1-dialog .commerce-dialog__header > button.commerce-dialog__close[aria-label="Tutup"] svg.commerce-icon--close[aria-hidden="true"]'))->not->toBeNull()
        ->and(trim((string) $document->querySelector('#commerce-information-1-dialog [data-commerce-dialog-close]')?->textContent))->toBe('')
        ->and($document->querySelector('#commerce-information-1-dialog [data-commerce-dialog-close].commerce-button'))->toBeNull()
        ->and($document->querySelector('details#commerce-information-2 > summary')?->textContent)->toBe('Care')
        ->and($document->querySelector('[data-commerce-add] [data-commerce-variant]'))->not->toBeNull();
    expect(substr_count($page->getContent(), 'Linen blend.'))->toBe(1);
});

it('adds information fields to existing blueprints and preserves published catalog content', function () {
    $blueprint = Blueprint::query()->where('handle', 'product')->firstOrFail();
    $legacy = array_values(array_filter($blueprint->fields, fn (array $field) => $field['handle'] !== 'commerce_information'));
    $presentation = array_search('commerce_presentation', array_column($legacy, 'handle'), true);
    $legacy[$presentation]['fields'] = array_values(array_filter(
        $legacy[$presentation]['fields'], fn (array $field) => $field['handle'] !== 'size_guide_presentation',
    ));
    $blueprint->update(['fields' => $legacy]);
    $alternateFields = array_values(array_filter($legacy, fn (array $field) => $field['handle'] !== 'commerce_presentation'));
    $alternate = Blueprint::query()->create(['handle' => 'seasonal_product', 'title' => 'Seasonal product', 'fields' => $alternateFields]);
    Collection::query()->where('handle', 'products')->firstOrFail()->update(['blueprints' => [$alternate->handle]]);
    saveCatalogContentProduct('Original shirt', [
        'description' => '<p>Original description</p>',
        'specifications' => [['label' => 'Material', 'value' => 'Original cotton']],
        'size_guide' => '<p>Original measurements</p>',
        'commerce_presentation' => ['size_guide_visibility' => 'show'],
    ]);

    $migration = require __DIR__.'/../../../database/migrations/2026_11_28_000001_add_product_information_fields.php';
    $migration->up();
    $migration->up();
    $expected = $legacy;
    $expected[$presentation]['fields'][] = ProductContentFields::sizeGuidePresentation();
    $expected[] = ProductContentFields::information();
    expect($blueprint->refresh()->fields)->toEqual($expected)
        ->and($alternate->refresh()->fields)->toEqual([...$alternateFields, ProductContentFields::presentation(), ProductContentFields::information()]);

    $page = $this->get('/products/original-shirt')->assertOk()->assertSee('Original description')->assertSee('Original cotton');
    expect(HTMLDocument::createFromString($page->getContent(), LIBXML_NOERROR)
        ->querySelector('details#size-guide.commerce-size-guide p')?->textContent)->toBe('Original measurements');

    config(['commerce.catalog.size_guide_presentation' => 'popup']);
    $page = $this->get('/products/original-shirt')->assertOk();
    $document = HTMLDocument::createFromString($page->getContent(), LIBXML_NOERROR);
    expect($document->querySelector('#size-guide details p')?->textContent)->toBe('Original measurements')
        ->and($document->querySelector('#size-guide-dialog'))->not->toBeNull()
        // 0.6.36: a compact card sized to the table on phones too, not a full screen.
        ->and($document->querySelector('#size-guide-dialog')?->getAttribute('class'))->toContain('commerce-dialog--compact');

    saveCatalogContentProduct('Accordion override', [
        'size_guide' => '<p>Inline measurements</p>',
        'commerce_presentation' => ['size_guide_visibility' => 'show', 'size_guide_presentation' => 'accordion'],
    ]);
    $this->get('/products/accordion-override')->assertOk()->assertSee('<details id="size-guide"', false)
        ->assertDontSee('size-guide-dialog');

    config(['commerce.catalog.size_guide_presentation' => 'accordion']);
    saveCatalogContentProduct('Popup override', [
        'size_guide' => '<p>Popup measurements</p>',
        'commerce_presentation' => ['size_guide_visibility' => 'show', 'size_guide_presentation' => 'popup'],
    ]);
    $this->get('/products/popup-override')->assertOk()->assertSee('size-guide-dialog');
});

it('preserves gallery order and shows local or YouTube videos as selected', function () {
    $media = fn (string $name, string $mime) => Media::query()->create([
        'disk' => 'public', 'path' => $name, 'filename' => $name, 'mime_type' => $mime, 'size' => 10, 'sizes' => [],
    ]);
    $first = $media('first.png', 'image/png');
    $second = $media('second.png', 'image/png');
    $video = $media('product.mp4', 'video/mp4');

    saveCatalogContentProduct('Local video', ['gallery' => [$second->id, $first->id],
        'commerce_presentation' => ['video_source' => 'local', 'video_file' => $video->id]]);
    $this->get('/products/local-video')->assertOk()->assertSeeInOrder(['second.png', 'first.png'])
        ->assertSee('href="'.$video->url().'"', false);
    saveCatalogContentProduct('YouTube video', [
        'commerce_presentation' => ['video_source' => 'external', 'video_url' => 'https://youtu.be/dQw4w9WgXcQ'],
    ]);
    $this->get('/products/youtube-video')->assertOk()->assertSee('https://www.youtube-nocookie.com/embed/dQw4w9WgXcQ');
});

/** The product page's gallery as a DOM: its stage slides, thumbnails, lightbox slides and the old video section. */
function videoGallery(string $html): array
{
    $dom = HTMLDocument::createFromString($html, LIBXML_NOERROR);
    $all = fn (string $selector) => iterator_to_array($dom->querySelectorAll($selector));

    return [
        'dom' => $dom,
        'slides' => $all('.commerce-gallery__main > [data-commerce-gallery-image]'),
        'thumbs' => $all('[data-commerce-thumb]'),
        'views' => $all('[data-commerce-gallery-lightbox-slide]'),
        'video' => $dom->querySelector('[data-commerce-video]'),
        'total' => $dom->querySelector('[data-commerce-gallery-total]')?->textContent,
        'section' => $dom->querySelector('.commerce-product-video'),
        'iframes' => count($all('iframe')) + count($all('video')),
    ];
}

it('puts the product video in the gallery after the cover photo, as a poster that plays on a tap', function (string $source, array $presentation, string $type, string $href, ?string $poster) {
    $media = fn (string $name, string $mime) => Media::query()->create([
        'disk' => 'public', 'path' => $name, 'filename' => $name, 'mime_type' => $mime, 'size' => 10, 'sizes' => [],
    ]);
    $first = $media('first.png', 'image/png');
    $second = $media('second.png', 'image/png');
    $file = $media('clip.mp4', 'video/mp4');
    $presentation = ['video_source' => $source, ...$presentation];
    if ($source === 'local') {
        $presentation['video_file'] = $file->id;
    }

    saveCatalogContentProduct('Video '.$type, ['gallery' => [$first->id, $second->id], 'commerce_presentation' => $presentation]);
    $g = videoGallery($this->get('/products/video-'.$type)->assertOk()->getContent());

    expect($g['slides'])->toHaveCount(3)
        ->and($g['slides'][1])->toBe($g['video'])
        ->and($g['video']->getAttribute('data-commerce-video'))->toBe($type)
        ->and($g['video']->getAttribute('id'))->toBe('commerce-image-1')
        ->and($g['video']->getAttribute('aria-label'))->toBe(__('commerce::storefront.product.play_video'))
        ->and($g['video']->getAttribute('data-commerce-video-title'))->toBe(__('commerce::storefront.product.video'))
        ->and($g['video']->getAttribute('href'))->toBe(str_replace('{file}', $file->url(), $href))
        ->and($g['video']->querySelector('img')?->getAttribute('src'))->toBe(str_replace('{first}', $first->url(), (string) $poster))
        ->and($g['video']->querySelector('img')?->getAttribute('loading'))->toBe('lazy')
        ->and($g['video']->querySelector('.commerce-gallery__play'))->not->toBeNull()
        // Thumbnails follow the slides; the video's has the play badge.
        ->and(array_map(fn ($a) => $a->getAttribute('data-commerce-thumb'), $g['thumbs']))->toBe(['0', '1', '2'])
        ->and($g['thumbs'][1]->getAttribute('class'))->toBe('commerce-gallery__thumb-video')
        ->and($g['thumbs'][1]->querySelector('img')?->getAttribute('alt'))->toBe(__('commerce::storefront.product.video'))
        ->and($g['total'])->toBe('3')
        // The lightbox has the photos; commerce.js adds the video's slide.
        ->and($g['views'])->toHaveCount(2)
        // No player, no separate section: nothing from YouTube before the tap.
        ->and($g['iframes'])->toBe(0)
        ->and($g['section'])->toBeNull()
        ->and($g['dom']->saveHtml())->not->toContain('youtube-nocookie.com/embed/dQw4w9WgXcQ?');
    if ($type === 'youtube') {
        expect($g['video']->getAttribute('data-src'))->toBe('https://www.youtube-nocookie.com/embed/dQw4w9WgXcQ')
            ->and($g['video']->getAttribute('class'))->toContain('commerce-gallery__video--wide')
            ->and($g['thumbs'][1]->querySelector('img')->getAttribute('src'))->toBe('https://i.ytimg.com/vi/dQw4w9WgXcQ/mqdefault.jpg');
    } else {
        expect($g['video']->hasAttribute('data-src'))->toBeFalse()
            ->and($g['video']->getAttribute('class'))->not->toContain('--wide');
    }
    expect($g['video']->getAttribute('target'))->toBe($type === 'external' ? '_blank' : null);
})->with([
    'youtube' => ['external', ['video_url' => 'https://www.youtube.com/watch?v=dQw4w9WgXcQ'], 'youtube', 'https://www.youtube.com/watch?v=dQw4w9WgXcQ', 'https://i.ytimg.com/vi/dQw4w9WgXcQ/hqdefault.jpg'],
    'local' => ['local', [], 'local', '{file}', '{first}'],
    'external' => ['external', ['video_url' => 'https://vimeo.com/76979871'], 'external', 'https://vimeo.com/76979871', '{first}'],
]);

it('renders the gallery unchanged without a video, and uses the chosen cover image and position', function () {
    $media = fn (string $name, string $mime) => Media::query()->create([
        'disk' => 'public', 'path' => $name, 'filename' => $name, 'mime_type' => $mime, 'size' => 10, 'sizes' => [],
    ]);
    $first = $media('first.png', 'image/png');
    $second = $media('second.png', 'image/png');
    $cover = $media('cover.jpg', 'image/jpeg');

    saveCatalogContentProduct('No video', ['gallery' => [$first->id, $second->id], 'commerce_presentation' => ['video_source' => 'none', 'video_url' => 'https://youtu.be/dQw4w9WgXcQ']]);
    $html = $this->get('/products/no-video')->assertOk()->getContent();
    $g = videoGallery($html);
    expect($g['slides'])->toHaveCount(2)->and($g['video'])->toBeNull()->and($g['total'])->toBe('2')
        ->and($html)->not->toContain('commerce-gallery__video')->not->toContain('commerce-gallery__thumb-video')->not->toContain('ytimg');

    saveCatalogContentProduct('Covered', ['gallery' => [$first->id, $second->id], 'commerce_presentation' => [
        'video_source' => 'external', 'video_url' => 'https://youtu.be/dQw4w9WgXcQ', 'video_cover' => $cover->id,
    ]]);
    config(['commerce.storefront.gallery_video_position' => -1]);
    $g = videoGallery($this->get('/products/covered')->assertOk()->getContent());
    expect($g['slides'][2])->toBe($g['video'])
        ->and($g['video']->querySelector('img')->getAttribute('src'))->toBe($cover->url())
        ->and($g['video']->getAttribute('class'))->not->toContain('--wide')
        ->and($g['thumbs'][2]->querySelector('img')->getAttribute('src'))->toBe($cover->url('thumb'));

    config(['commerce.storefront.gallery_video_position' => 0]);
    $g = videoGallery($this->get('/products/covered')->assertOk()->getContent());
    expect($g['slides'][0])->toBe($g['video'])
        // The page still opens on the first item, with the video's poster as the eager image.
        ->and($g['video']->querySelector('img')->getAttribute('loading'))->toBe('eager');
});

it('moves variant photos past the video so a variant still opens on its photo', function () {
    expect(ProductGallery::items(collect([1, 2, 3]), [10 => 0, 11 => 2], true))
        ->toBe(['items' => [1, null, 2, 3], 'variantImages' => [10 => 0, 11 => 3], 'video' => 1])
        ->and(ProductGallery::items(collect([1, 2]), [10 => 1], false))
        ->toBe(['items' => [1, 2], 'variantImages' => [10 => 1], 'video' => null])
        ->and(ProductGallery::items(collect([]), [], true)['items'])->toBe([null]);
    config(['commerce.storefront.gallery_video_position' => 9]);
    expect(ProductGallery::videoPosition(3))->toBe(3);
});

it('adds the video cover field to existing product blueprints once', function () {
    $blueprint = Blueprint::query()->where('handle', 'product')->firstOrFail();
    $fields = collect($blueprint->fields)->map(function (array $field) {
        if ($field['handle'] === 'commerce_presentation') {
            $field['fields'] = collect($field['fields'])->reject(fn ($child) => $child['handle'] === 'video_cover')->values()->all();
        }

        return $field;
    })->all();
    $blueprint->update(['fields' => $fields]);
    $migration = require __DIR__.'/../../../database/migrations/2026_12_15_000007_add_video_cover_to_product_presentation.php';
    $migration->up();
    $migration->up();

    $group = collect($blueprint->fresh()->fields)->firstWhere('handle', 'commerce_presentation');
    expect(array_column($group['fields'], 'handle'))->toContain('video_cover')
        ->and(array_count_values(array_column($group['fields'], 'handle'))['video_cover'])->toBe(1)
        ->and(array_search('video_cover', array_column($group['fields'], 'handle'), true))
        ->toBe(array_search('video_url', array_column($group['fields'], 'handle'), true) + 1);
});

it('reads YouTube ids from watch, short, embed and shorts links only', function (string $url, ?string $id) {
    expect(ProductContent::youtubeId($url))->toBe($id);
})->with([
    ['https://www.youtube.com/watch?v=dQw4w9WgXcQ&t=10', 'dQw4w9WgXcQ'],
    ['https://youtu.be/dQw4w9WgXcQ', 'dQw4w9WgXcQ'],
    ['https://www.youtube-nocookie.com/embed/dQw4w9WgXcQ', 'dQw4w9WgXcQ'],
    ['https://m.youtube.com/shorts/dQw4w9WgXcQ', 'dQw4w9WgXcQ'],
    ['https://www.youtube.com/watch?v=short', null],
    ['https://example.com/watch?v=dQw4w9WgXcQ', null],
]);

it('upgrades existing product blueprints without moving content or overwriting custom fields', function () {
    $blueprint = Blueprint::query()->where('handle', 'product')->firstOrFail();
    $fields = [
        ['handle' => 'product', 'type' => 'commerce_product', 'label' => 'Catalog data'],
        ['handle' => 'gallery', 'type' => 'media', 'label' => 'Custom photos', 'config' => ['multiple' => true, 'types' => ['image']]],
        ['handle' => 'custom', 'type' => 'text', 'label' => 'Custom'],
    ];
    $blueprint->update(['fields' => $fields]);
    $migration = require __DIR__.'/../../../database/migrations/2026_01_19_000001_add_product_presentation_fields.php';
    $migration->up();
    $migration->up();

    $saved = $blueprint->fresh()->fields;
    expect(array_column($saved, 'handle'))->toBe(['product', 'commerce_presentation', 'gallery', 'custom'])
        // JSON object keys can come back in a different order on MySQL.
        ->and($saved[0])->toEqual($fields[0])
        ->and($saved[2]['type'])->toBe('commerce_gallery')
        ->and($saved[2]['label'])->toBe('Custom photos')
        ->and($saved[3])->toEqual($fields[2]);
});

it('appends variant-only photos once and maps each variant to its gallery slide', function () {
    $media = fn (string $name) => Media::query()->create([
        'disk' => 'public', 'path' => $name, 'filename' => $name, 'mime_type' => 'image/png', 'size' => 10, 'sizes' => [],
    ]);
    $cover = $media('gallery-cover.png');
    $other = $media('gallery-second.png');
    $variantPhoto = $media('gallery-variant.png');
    $entry = saveCatalogContentProduct('Catalogue gallery', [
        'gallery' => [$cover->id, $other->id],
        'product' => [
            'type' => 'variable', 'options' => [['id' => 'colour', 'name' => 'Colour', 'values' => [
                ['id' => 'blue', 'label' => 'Blue'], ['id' => 'black', 'label' => 'Black'], ['id' => 'grey', 'label' => 'Grey'],
                ['id' => 'red', 'label' => 'Red'],
            ]]],
            'variants' => [
                ['id' => 'one', 'price' => 20000, 'image' => $cover->id, 'options' => ['colour' => 'blue']],
                ['id' => 'two', 'price' => 20000, 'image' => $variantPhoto->id, 'options' => ['colour' => 'black']],
                ['id' => 'three', 'price' => 20000, 'image' => $variantPhoto->id, 'options' => ['colour' => 'grey']],
                ['id' => 'four', 'price' => 20000, 'options' => ['colour' => 'red']],
            ],
        ],
    ]);
    $variants = Product::query()->where('entry_id', $entry->id)->firstOrFail()->variants->keyBy('uid');
    $response = $this->get('/products/catalogue-gallery')->assertOk()
        ->assertSeeInOrder(['gallery-cover.png', 'gallery-second.png', 'gallery-variant.png'])
        ->assertSee('data-commerce-gallery-lightbox', false);

    expect(substr_count($response->getContent(), 'data-commerce-gallery-image'))->toBe(3);
    $response->assertSee(json_encode((object) [$variants['one']->id => 0, $variants['two']->id => 2, $variants['three']->id => 2]));

    cartWith([[$variants['two'], 1], [$variants['four'], 1]]);
    $cartPage = $this->get('/cart')->assertOk();
    $document = HTMLDocument::createFromString($cartPage->getContent(), LIBXML_NOERROR);
    $thumbnails = iterator_to_array($document->querySelectorAll('.commerce-cart__thumb img'));
    expect($thumbnails)->toHaveCount(2)
        ->and($thumbnails[0]->getAttribute('src'))->toContain('gallery-variant.png')
        ->and($thumbnails[1]->getAttribute('src'))->toContain('gallery-cover.png');
});

it('hides size guide table columns that no row fills in', function () {
    saveCatalogContentProduct('Sofa', [
        'size_guide' => '<table><thead><tr><th>Size</th><th>Weight</th><th>Notes</th></tr></thead>'
            .'<tbody><tr><td>2-Seater</td><td>41 kg</td><td></td></tr><tr><td>3-Seater</td><td>48 kg</td><td></td></tr></tbody></table>',
        'commerce_presentation' => ['size_guide_visibility' => 'show', 'size_guide_presentation' => 'popup'],
    ]);

    $page = $this->get('/products/sofa')->assertOk()->assertSee('48 kg')->assertDontSee('Notes');
    $document = HTMLDocument::createFromString($page->getContent(), LIBXML_NOERROR);
    expect($document->querySelectorAll('#size-guide th'))->toHaveCount(2)
        ->and($document->querySelector('#size-guide-dialog [data-commerce-dialog-close][aria-label="Tutup"]'))->not->toBeNull();
});
