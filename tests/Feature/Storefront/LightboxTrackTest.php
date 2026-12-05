<?php

declare(strict_types=1);

use Dom\HTMLDocument;
use Illuminate\Support\Facades\Blade;
use Sunrice\Admin\Media\Media;
use Sunrice\Cms\Actions\Entries\CreateEntry;
use Sunrice\Cms\Actions\Entries\PublishEntry;
use Sunrice\Commerce\Catalog\Actions\ScaffoldStore;
use Sunrice\Commerce\Storefront\Layout;

/*
 * 0.6.3: the lightbox is a native scroll-snap track with one slide per photo, and the compare icon
 * reads as two arrows.
 */

beforeEach(fn () => app(ScaffoldStore::class)->handle());

function trackLamp(int $photos = 3): void
{
    $gallery = [];
    foreach (range(1, $photos) as $i) {
        $gallery[] = Media::query()->create(['disk' => 'public', 'path' => "track-{$i}.png", 'filename' => "track-{$i}.png", 'mime_type' => 'image/png', 'size' => 10, 'sizes' => []])->id;
    }
    $translation = app(CreateEntry::class)->handle(productCollection(), ['title' => 'Lamp', 'slug' => 'lamp', 'data' => [
        'gallery' => $gallery, 'product' => ['type' => 'simple', 'variants' => [['id' => 'lamp', 'sku' => 'LAMP', 'price' => 99000]]],
    ]]);
    app(PublishEntry::class)->handle($translation->fresh());
}

function trackPage(): HTMLDocument
{
    return HTMLDocument::createFromString(test()->get('/products/lamp')->assertOk()->getContent(), LIBXML_NOERROR);
}

it('renders one lazy full-size slide per photo in the lightbox track', function () {
    trackLamp();
    $page = trackPage();

    $track = $page->querySelector('[data-commerce-gallery-lightbox] [data-commerce-gallery-track]');
    expect($track)->not->toBeNull()
        ->and($track->getAttribute('class'))->toBe('commerce-gallery__lightbox-track');

    $slides = $track->querySelectorAll('[data-commerce-gallery-lightbox-slide]');
    $links = $page->querySelectorAll('[data-commerce-gallery-image]');
    expect($slides->length)->toBe(3)->and($links->length)->toBe(3);

    foreach ($slides as $i => $slide) {
        $image = $slide->querySelector('img');
        expect($image->getAttribute('src'))->toBe($links->item($i)->getAttribute('href'))
            ->and($image->getAttribute('loading'))->toBe('lazy')
            ->and($image->getAttribute('decoding'))->toBe('async')
            ->and($image->getAttribute('alt'))->not->toBe('')
            // The first slide's image keeps the pre-0.6.3 hook (commerce.js moves it to the current one).
            ->and($image->hasAttribute('data-commerce-gallery-zoom'))->toBe($i === 0);
    }

    // One zoom image only, the dialog keeps its label, close button, arrows and counter.
    $lightbox = $page->querySelector('[data-commerce-gallery-lightbox]');
    expect($lightbox->querySelectorAll('[data-commerce-gallery-zoom]')->length)->toBe(1)
        ->and($lightbox->getAttribute('aria-label'))->not->toBe('')
        ->and($lightbox->querySelector('[data-commerce-gallery-close]'))->not->toBeNull()
        ->and($lightbox->querySelectorAll('[data-commerce-gallery-step]')->length)->toBe(2)
        ->and($lightbox->querySelector('.commerce-gallery__counter--lightbox')?->getAttribute('aria-hidden'))->toBe('true');
});

it('renders no track when the lightbox is switched off', function () {
    trackLamp(2);
    config(['commerce.storefront.gallery_lightbox' => false]);
    $page = trackPage();

    expect($page->querySelector('[data-commerce-gallery-track]'))->toBeNull()
        ->and($page->querySelector('[data-commerce-gallery-lightbox-slide]'))->toBeNull()
        ->and($page->querySelector('[data-commerce-gallery-zoom]'))->toBeNull()
        ->and($page->querySelectorAll('[data-commerce-gallery-image]')->length)->toBe(2);
});

it('draws the compare icon as two opposite arrows', function () {
    $html = Blade::render('@include($view, ["name" => "compare"])', ['view' => Layout::view('partials.icon')]);

    expect($html)->toContain('<path d="M8 3 4 7l4 4M4 7h16M16 21l4-4-4-4M20 17H4" stroke-linecap="round" stroke-linejoin="round"/>')
        ->not->toContain('M7 4v16M17 4v16');
});
