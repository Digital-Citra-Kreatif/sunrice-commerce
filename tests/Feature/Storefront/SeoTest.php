<?php

declare(strict_types=1);

use Illuminate\Support\Str;
use Sunrice\Commerce\Catalog\Actions\ScaffoldStore;
use Sunrice\Commerce\Settings\StoreSettings;

/*
 * SEO (EXECUTION_PLAN.md C12.4): private pages stay out of search
 * engines, product JSON-LD has the schema.org shape, filtered listings
 * point at the unfiltered listing, and the sitemap lists products and
 * terms but no store pages.
 */

/** @return array<string, mixed> the Product node of the page's structured data graph (0.6.22: one graph, the CMS's), or [] */
function productJsonLd(string $html): array
{
    preg_match_all('#<script type="application/ld\+json"[^>]*>(.*?)</script>#s', $html, $all);
    foreach ($all[1] as $json) {
        $data = json_decode($json, true, flags: JSON_THROW_ON_ERROR);
        foreach ($data['@graph'] ?? [$data] as $node) {
            if (($node['@type'] ?? null) === 'Product') {
                return $node;
            }
        }
    }

    return [];
}

function canonicalOf(string $html): ?string
{
    return preg_match('#<link rel="canonical" href="([^"]+)">#', $html, $m) === 1 ? html_entity_decode($m[1]) : null;
}

it('keeps cart, checkout, order, account and payment pages out of search engines', function () {
    $mug = checkoutStore();
    cartWith([[$mug, 1]]);
    $order = makeOrder();
    actAsOwnerOf($order);

    foreach (['/cart', '/checkout', '/confirm-payment?order='.$order->order_key, $order->url(), '/account/orders'] as $url) {
        $response = $this->get($url);
        expect($response->status())->toBeLessThan(400, $url)
            ->and((string) $response->headers->get('X-Robots-Tag'))->toStartWith('noindex', $url);
        if (str_contains((string) $response->headers->get('Content-Type'), 'html')) {
            $response->assertSee('<meta name="robots" content="noindex', false);
        }
    }
    $this->get('/products/mug')->assertOk()->assertHeaderMissing('X-Robots-Tag')->assertDontSee('<meta name="robots" content="noindex', false);
});

it('describes a simple product as a Product with an Offer', function () {
    checkoutStore(['price' => 50000]);
    $data = productJsonLd($this->get('/products/mug')->assertOk()->getContent());

    expect($data)->toMatchArray(['@type' => 'Product', '@id' => url('/products/mug').'#product', 'name' => 'Mug', 'url' => url('/products/mug')])
        ->and($data['sku'])->toBeString()
        ->and($data['offers'])->toMatchArray(['@type' => 'Offer', 'priceCurrency' => 'IDR', 'price' => '50000', 'availability' => 'https://schema.org/InStock']);
});

it('describes a variable product with an AggregateOffer', function () {
    checkoutStore();
    publishProduct(['type' => 'variable', 'options' => [['id' => 'size', 'name' => 'Size', 'values' => [['id' => 's', 'label' => 'S'], ['id' => 'm', 'label' => 'M']]]],
        'variants' => [
            ['id' => 'tee-s', 'sku' => 'TEE-S', 'price' => 80000, 'options' => ['size' => 's']],
            ['id' => 'tee-m', 'sku' => 'TEE-M', 'price' => 85000, 'options' => ['size' => 'm']],
        ]], title: 'Kaos');
    $data = productJsonLd($this->get('/products/kaos')->assertOk()->getContent());

    expect($data)->not->toHaveKey('sku')
        ->and($data['offers'])->toMatchArray(['@type' => 'AggregateOffer', 'priceCurrency' => 'IDR', 'lowPrice' => '80000', 'highPrice' => '85000', 'offerCount' => 2]);
});

it('omits the offer when prices are hidden, and the Product with it when nothing is rated (Google rejects a Product without either)', function () {
    checkoutStore();
    app(StoreSettings::class)->saveSection('catalog', ['price_visibility' => 'signed_in']);
    $data = productJsonLd($this->get('/products/mug')->assertOk()->getContent());

    expect($data)->toBe([]);
});

it('points filtered and sorted listings at the unfiltered listing', function () {
    app(ScaffoldStore::class)->handle();
    $acme = term('brands', 'Acme');
    $entry = publishProduct(['variants' => [['id' => 'a', 'sku' => 'A', 'price' => 1000]]], title: 'Kaos Biru');
    $entry->terms()->attach($acme->id);

    expect(canonicalOf($this->get('/products?brand=acme&min_price=1&sort=price')->assertOk()->getContent()))->toBe(url('/products'))
        // A page past the last is not found (the CMS's rule for every paginated page), so it's never indexed.
        ->and($this->get('/products?page=2&sort=price')->status())->toBe(404)
        ->and(canonicalOf($this->get('/brands/acme?sort=price')->assertOk()->getContent()))->toBe(url('/brands/acme'));

    $brands = $this->get('/brands')->assertOk()->getContent();
    expect(canonicalOf($brands))->toBe(url('/brands'))
        ->and($brands)->toContain('<title>'.e(__('commerce::storefront.listing.brands')));
});

it('lists products and terms in the sitemap but no store pages', function () {
    app(ScaffoldStore::class)->handle();
    $acme = term('brands', 'Acme');
    $entry = publishProduct(['variants' => [['id' => 'a', 'sku' => 'A', 'price' => 1000]]], title: 'Kaos Biru');
    $entry->terms()->attach($acme->id);

    $xml = $this->get('/sitemap.xml')->assertOk()->getContent();
    expect($xml)->toContain(url('/products/kaos-biru'))
        ->toContain(url('/brands/acme'));
    foreach (['/cart', '/checkout', '/account', '/order/', '/wishlist', '/compare', '/confirm-payment'] as $private) {
        expect(Str::contains($xml, url($private)))->toBeFalse($private);
    }
});
