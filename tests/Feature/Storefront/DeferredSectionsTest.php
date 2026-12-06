<?php

declare(strict_types=1);

use Dom\HTMLDocument;
use Illuminate\Support\Facades\Blade;
use Sunrice\Commerce\Catalog\Actions\ScaffoldStore;
use Sunrice\Commerce\Storefront\PageCache;

// 0.6.36: parts far below the fold (<x-commerce::deferred>: the product page's reviews and recommendations)
// leave the first HTML as empty placeholders; ?deferred=1 answers with only those parts, between marks.

beforeEach(function () {
    app(ScaffoldStore::class)->handle();
    publishProduct(['variants' => [['id' => 'mug', 'sku' => 'MUG', 'price' => 50000]]], title: 'Mug');
});

function deferredPage(string $html): HTMLDocument
{
    return HTMLDocument::createFromString($html, LIBXML_NOERROR);
}

it('leaves the reviews out of the product page and points a placeholder at them', function () {
    $doc = deferredPage($this->get('/products/mug')->assertOk()->getContent());

    $holder = $doc->querySelector('[data-commerce-deferred="reviews"]');
    expect($holder)->not->toBeNull()
        ->and($holder->getAttribute('id'))->toBe('reviews')
        ->and($holder->getAttribute('data-commerce-deferred-url'))->toBe(url('/products/mug').'?deferred=1')
        ->and($doc->querySelector('section.commerce-reviews'))->toBeNull()
        // Nothing to defer: no placeholder for empty recommendations.
        ->and($doc->querySelector('[data-commerce-deferred="recommendations"]'))->toBeNull();
});

it('answers ?deferred=1 with the deferred parts only, between marks, never indexed', function () {
    $response = $this->get('/products/mug?deferred=1')->assertOk();
    $html = $response->getContent();

    expect($html)->toStartWith('<!--commerce:deferred:reviews-->')
        ->toEndWith('<!--/commerce:deferred-->')
        ->toContain('commerce-reviews')
        ->not->toContain('<html')
        ->and($response->headers->get('X-Robots-Tag'))->toBe('noindex, nofollow')
        ->and($response->headers->get('X-Commerce-Fragment'))->toBe('deferred');
});

it('renders the parts in place when the pattern is off or the visitor just sent a form', function () {
    config(['commerce.storefront.deferred_sections' => false]);
    $doc = deferredPage($this->get('/products/mug')->getContent());
    expect($doc->querySelector('[data-commerce-deferred]'))->toBeNull()
        ->and($doc->querySelector('section.commerce-reviews'))->not->toBeNull();

    config(['commerce.storefront.deferred_sections' => true]);
    $doc = deferredPage($this->withSession(['_flash' => ['old' => ['commerce.success'], 'new' => []], 'commerce.success' => 'Thanks'])->get('/products/mug')->getContent());
    expect($doc->querySelector('[data-commerce-deferred]'))->toBeNull()
        ->and($doc->querySelector('section.commerce-reviews'))->not->toBeNull();
});

it('honours data-commerce-disable and renders nothing for an empty slot', function () {
    $this->get('/products/mug');
    expect(Blade::render('<x-commerce::deferred name="x" data-commerce-disable="deferred-sections"><p>Here</p></x-commerce::deferred>'))->toContain('<p>Here</p>')
        ->and(trim(Blade::render('<x-commerce::deferred name="x">   </x-commerce::deferred>')))->toBe('');
});

it('keeps the deferred answer apart in the whole-page cache', function () {
    PageCache::keyFilters();

    expect(config('sunrice-cms.cache.query'))->toContain('deferred');
});
