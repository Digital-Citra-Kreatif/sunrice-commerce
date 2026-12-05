<?php

declare(strict_types=1);

use Dom\HTMLDocument;
use Sunrice\Admin\Media\Media;
use Sunrice\Cms\Actions\Entries\PublishEntry;
use Sunrice\Cms\Actions\Entries\SaveDraft;
use Sunrice\Cms\Models\EntryTranslation;
use Sunrice\Cms\Site\PageCache as SitePageCache;
use Sunrice\Cms\Site\PageCacheQuery;
use Sunrice\Commerce\Catalog\Actions\ScaffoldStore;
use Sunrice\Commerce\Catalog\Models\Variant;
use Sunrice\Commerce\Storefront\PageCache;

// 0.6.21: a link naming a variant (listing swatches, the feed: ?variant=<uid>, or its id) opens the
// product page on that variant: its option checked and its photo shown, and the whole-page cache
// keeps such pages apart from the plain one.

beforeEach(function () {
    app(ScaffoldStore::class)->handle();
    $media = fn (string $name) => Media::query()->create(['disk' => 'public', 'path' => $name, 'filename' => $name, 'mime_type' => 'image/png', 'size' => 10, 'sizes' => []]);
    $natural = $media('chair-natural.png');
    $detail = $media('chair-detail.png');
    $smoked = $media('chair-smoked.png');
    publishProduct([
        'type' => 'variable',
        'options' => [['id' => 'finish', 'name' => 'Finish', 'values' => [['id' => 'natural', 'label' => 'Natural Teak'], ['id' => 'smoked', 'label' => 'Smoked Teak']]]],
        'variants' => [
            ['id' => 'chair-natural', 'options' => ['finish' => 'natural'], 'sku' => 'CH-N', 'price' => 1950000, 'image' => $natural->id],
            ['id' => 'chair-smoked', 'options' => ['finish' => 'smoked'], 'sku' => 'CH-S', 'price' => 1950000, 'image' => $smoked->id],
        ],
    ], title: 'Aruna Chair');
    // The gallery field: natural and a detail photo; the smoked photo is appended as the variant's (index 2).
    $entry = EntryTranslation::query()->where('title', 'Aruna Chair')->sole();
    $data = $entry->data;
    $data['gallery'] = [$natural->id, $detail->id];
    app(SaveDraft::class)->handle($entry, ['data' => $data]);
    app(PublishEntry::class)->handle($entry->fresh());
});

function variantLinkPage(string $url): HTMLDocument
{
    return HTMLDocument::createFromString(test()->get($url)->assertOk()->getContent(), LIBXML_NOERROR);
}

it('opens on the linked variant: its option checked and its photo first in view', function (string $query) {
    $query = str_replace('{id}', (string) Variant::query()->where('sku', 'CH-S')->value('id'), $query);
    $doc = variantLinkPage('/products/aruna-chair'.$query);

    expect($doc->querySelector('input[value="smoked"]')->hasAttribute('checked'))->toBeTrue()
        ->and($doc->querySelector('input[value="natural"]')->hasAttribute('checked'))->toBeFalse()
        ->and($doc->querySelector('[data-commerce-variant]')->getAttribute('value'))->toBe((string) Variant::query()->where('sku', 'CH-S')->value('id'));

    $gallery = $doc->querySelector('[data-commerce-gallery]');
    expect($gallery->getAttribute('data-commerce-gallery-start'))->toBe('2');
    $slides = $gallery->querySelectorAll('[data-commerce-gallery-image]');
    expect($slides->length)->toBe(3)
        ->and($slides->item(2)->hasAttribute('data-commerce-gallery-initial'))->toBeTrue()
        ->and($slides->item(2)->querySelector('img')->getAttribute('loading'))->toBe('eager')
        ->and($slides->item(2)->querySelector('img')->getAttribute('fetchpriority'))->toBe('high')
        ->and($slides->item(0)->querySelector('img')->getAttribute('loading'))->toBe('lazy')
        ->and($gallery->querySelector('[data-commerce-gallery-current]')->textContent)->toBe('3')
        ->and($gallery->querySelector('[data-commerce-thumb="2"]')->getAttribute('aria-current'))->toBe('true')
        ->and($gallery->querySelector('[data-commerce-thumb="0"]')->hasAttribute('aria-current'))->toBeFalse()
        // The track starts on it before the page is painted (where scroll-initial-target isn't supported).
        ->and($gallery->querySelector('.commerce-gallery__main + script')?->textContent)->toContain('m.scrollLeft = 2 * m.clientWidth');
})->with(['uid' => '?variant=chair-smoked', 'id' => '?variant={id}']);

it('opens on the first photo without a variant in the link, or with one it does not know', function (string $query) {
    $gallery = variantLinkPage('/products/aruna-chair'.$query)->querySelector('[data-commerce-gallery]');

    expect($gallery->hasAttribute('data-commerce-gallery-start'))->toBeFalse()
        ->and($gallery->querySelector('[data-commerce-gallery-current]')->textContent)->toBe('1')
        ->and($gallery->querySelectorAll('[data-commerce-gallery-image]')->item(0)->querySelector('img')->getAttribute('loading'))->toBe('eager')
        ->and($gallery->querySelector('.commerce-gallery__main + script'))->toBeNull();
})->with(['plain' => '', 'unknown' => '?variant=nope']);

it('keeps a variant link apart in the whole-page cache, and never keeps a made-up one', function () {
    PageCache::keyFilters(); // as the cache does before making a page's key
    $this->get('/products/aruna-chair?variant=chair-smoked')->assertOk();
    expect(PageCacheQuery::query())->toContain('variant')
        ->and(app(SitePageCache::class)->unread(request()))->toBe([]);

    $this->get('/products/aruna-chair?variant=nope')->assertOk();
    expect(app(SitePageCache::class)->unread(request()))->toBe(['variant']);
});
