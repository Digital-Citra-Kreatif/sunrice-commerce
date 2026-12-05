<?php

declare(strict_types=1);

use Dom\HTMLDocument;
use Sunrice\Admin\Media\Media;
use Sunrice\Cms\Actions\Entries\PublishEntry;
use Sunrice\Cms\Actions\Entries\SaveDraft;
use Sunrice\Cms\Models\Entry;
use Sunrice\Cms\Settings\SiteSettings;
use Sunrice\Cms\Site\Sitemap;
use Sunrice\Cms\Support\SiteCache;
use Sunrice\Commerce\Catalog\Models\Product;
use Sunrice\Commerce\Catalog\Models\Variant;
use Sunrice\Commerce\Features\Actions\ToggleFeature;
use Sunrice\Commerce\Reviews\Models\Review;
use Sunrice\Commerce\Reviews\ProductRating;
use Sunrice\Commerce\Settings\StoreSettings;

// The store's SEO (Seo\StoreSeo, 0.6.23) on top of the CMS's: titles, descriptions, robots, share cards,
// structured data (checked against what Google requires) and the sitemap, per kind of page.

beforeEach(function () {
    checkoutStore(['price' => 1250000]);
    $this->mug = Entry::query()->findOrFail(Product::query()->sole()->entry_id);
    $this->store = app(SiteSettings::class)->name();
});

/** @return array{html: string, head: array<string, list<string>>, graph: list<array<string, mixed>>, title: string, scripts: int} */
function storeSeoPage(string $html): array
{
    $document = HTMLDocument::createFromString($html, LIBXML_NOERROR);
    $head = [];
    foreach ($document->querySelectorAll('head meta[property], head meta[name]') as $meta) {
        $head[$meta->getAttribute('property') ?? $meta->getAttribute('name')][] = (string) $meta->getAttribute('content');
    }
    foreach ($document->querySelectorAll('head link[rel="canonical"]') as $link) {
        $head['canonical'][] = (string) $link->getAttribute('href');
    }
    $graph = [];
    $scripts = $document->querySelectorAll('script[type="application/ld+json"]');
    foreach ($scripts as $script) {
        $json = json_decode((string) $script->textContent, true, flags: JSON_THROW_ON_ERROR);
        $graph = [...$graph, ...($json['@graph'] ?? [$json])];
    }

    return ['html' => $html, 'head' => $head, 'graph' => $graph, 'title' => trim((string) $document->querySelector('title')?->textContent), 'scripts' => count($scripts)];
}

/** The graph's one node of a type. */
function storeSeoNode(array $page, string $type): array
{
    $nodes = array_values(array_filter($page['graph'], fn (array $node): bool => ($node['@type'] ?? null) === $type));
    expect($nodes)->toHaveCount(1);

    return $nodes[0];
}

/** What Google requires of a Product snippet: a name and offers, a rating or a review, each well formed. */
function assertGoogleProduct(array $product): void
{
    expect($product['name'] ?? null)->toBeString()->not->toBe('')
        ->and(isset($product['offers']) || isset($product['aggregateRating']) || isset($product['review']))->toBeTrue();
    if (isset($product['offers'])) {
        $offer = $product['offers'];
        expect($offer['@type'])->toBeIn(['Offer', 'AggregateOffer'])
            ->and($offer['priceCurrency'])->toMatch('/^[A-Z]{3}$/')
            ->and($offer['availability'])->toStartWith('https://schema.org/');
        if ($offer['@type'] === 'Offer') {
            expect($offer['price'])->toMatch('/^\d+(\.\d+)?$/');
        } else {
            expect($offer['lowPrice'])->toMatch('/^\d+(\.\d+)?$/')->and($offer['highPrice'])->toMatch('/^\d+(\.\d+)?$/')
                ->and((float) $offer['lowPrice'])->toBeLessThan((float) $offer['highPrice']);
        }
    }
    if (isset($product['aggregateRating'])) {
        expect((float) $product['aggregateRating']['ratingValue'])->toBeGreaterThanOrEqual(1)->toBeLessThanOrEqual(5)
            ->and($product['aggregateRating']['reviewCount'])->toBeGreaterThan(0);
    }
    foreach ($product['review'] ?? [] as $review) {
        expect($review['author']['name'])->toBeString()->not->toBe('')->and($review['reviewRating']['ratingValue'])->toBeString();
    }
    foreach ((array) ($product['image'] ?? []) as $image) {
        expect($image)->toStartWith('http');
    }
}

function storeSeoImage(int $width = 1600, int $height = 1200): Media
{
    return Media::query()->create(['disk' => 'public', 'path' => 'p/'.uniqid().'.jpg', 'filename' => 'mug.jpg', 'mime_type' => 'image/jpeg', 'size' => 10,
        'width' => $width, 'height' => $height, 'alt' => 'A stoneware mug']);
}

/** Publish the mug with these fields changed (`seo`: its Search and sharing card). */
function storeSeoMug(Entry $mug, array $data): void
{
    $translation = $mug->translations()->firstOrFail();
    $seo = array_key_exists('seo', $data) ? ['seo' => $data['seo']] : [];
    unset($data['seo']);
    app(PublishEntry::class)->handle(app(SaveDraft::class)->handle($translation, ['data' => [...$translation->data, ...$data], ...$seo]));
    app()->forgetScopedInstances();
}

it('gives a product page a store title, a short description, product share tags and one valid Product', function () {
    $this->mug->terms()->attach([term('product_categories', 'Dapur')->id, term('brands', 'Kriya')->id]);
    $image = storeSeoImage();
    Variant::query()->where('sku', 'MUG')->update(['barcode' => '8991234567897']);
    storeSeoMug($this->mug, ['gallery' => [$image->id],
        'excerpt' => '<p>A heavy stoneware mug, thrown by hand in Bandung and glazed in deep sea green. Holds 350 ml and keeps coffee warm for longer than a thin cup does, every single morning.</p>']);

    $page = storeSeoPage($this->get('/products/mug?variant=mug&utm_source=x')->assertOk()->getContent());

    expect($page['title'])->toBe('Mug — Dapur | '.$this->store)
        ->and($page['head']['description'][0])->toStartWith('A heavy stoneware mug, thrown by hand')->toEndWith('…')
        ->and(mb_strlen($page['head']['description'][0]))->toBeLessThanOrEqual(155)
        // Variant and tracking parameters canonicalize to the product.
        ->and($page['head']['canonical'])->toBe([url('/products/mug')])
        ->and($page['head']['og:url'])->toBe([url('/products/mug')])
        ->and($page['head']['og:type'])->toBe(['product'])
        ->and($page['head']['og:image'][0])->toEndWith($image->path.'?v=1')
        ->and($page['head']['og:image:width'])->toBe(['1600'])
        ->and($page['head']['og:image:height'])->toBe(['1200'])
        ->and($page['head']['og:image:alt'])->toBe(['A stoneware mug'])
        ->and($page['head']['twitter:card'])->toBe(['summary_large_image'])
        ->and($page['head']['product:price:amount'])->toBe(['1250000'])
        ->and($page['head']['product:price:currency'])->toBe(['IDR'])
        ->and($page['head']['product:availability'])->toBe(['in stock'])
        ->and($page['head']['product:brand'])->toBe(['Kriya'])
        ->and($page['head'])->not->toHaveKey('robots')
        // One JSON-LD graph: no standalone Product script beside the CMS's.
        ->and($page['scripts'])->toBe(1);

    $product = storeSeoNode($page, 'Product');
    assertGoogleProduct($product);
    expect($product['@id'])->toBe(url('/products/mug').'#product')
        ->and($product['sku'])->toBe('MUG')
        ->and($product['gtin13'])->toBe('8991234567897')
        ->and($product['brand'])->toBe(['@type' => 'Brand', 'name' => 'Kriya'])
        ->and($product['category'])->toBe('Dapur')
        ->and($product['description'])->toBe($page['head']['description'][0])
        ->and($product['image'])->toHaveCount(1)
        ->and($product['offers'])->toMatchArray(['@type' => 'Offer', 'price' => '1250000', 'priceCurrency' => 'IDR', 'availability' => 'https://schema.org/InStock',
            'url' => url('/products/mug'), 'itemCondition' => 'https://schema.org/NewCondition'])
        ->and($product['offers']['seller']['@id'])->toEndWith('#publisher')
        ->and($product)->not->toHaveKey('aggregateRating')->not->toHaveKey('review');
    // The page is an ItemPage about the product, with the category in its breadcrumbs.
    $crumbs = storeSeoNode($page, 'BreadcrumbList')['itemListElement'];
    expect(storeSeoNode($page, 'ItemPage')['mainEntity'])->toBe(['@id' => url('/products/mug').'#product'])
        ->and(array_column($crumbs, 'name'))->toBe([__('sunrice-cms::site.home'), 'Products', 'Dapur', 'Mug'])
        ->and(array_column($crumbs, 'position'))->toBe([1, 2, 3, 4])
        // The category's own page, not its page within the products collection.
        ->and($crumbs[2]['item'])->toBe(url('/products/category/dapur'))
        ->and(collect($page['graph'])->where('@type', 'WebSite'))->toHaveCount(1);
});

it('keeps the product\'s own SEO card, and follows the store\'s title and description settings', function () {
    storeSeoMug($this->mug, ['seo' => ['title' => 'The mug', 'description' => 'Written by hand.']]);
    $page = storeSeoPage($this->get('/products/mug')->assertOk()->getContent());
    expect($page['title'])->toBe('The mug | '.$this->store)
        ->and($page['head']['description'])->toBe(['Written by hand.']);

    // No summary: the price and category in a sentence; titles without the category.
    app(StoreSettings::class)->saveSection('catalog', ['seo_product_title' => 'product']);
    $this->mug->terms()->attach(term('product_categories', 'Dapur')->id);
    storeSeoMug($this->mug, ['seo' => null]);
    $page = storeSeoPage($this->get('/products/mug')->assertOk()->getContent());
    expect($page['title'])->toBe('Mug | '.$this->store)
        ->and($page['head']['description'][0])->toContain('Mug.')->toContain('1.250.000')->toContain('Dapur');

    // Off: the site's description.
    app(StoreSettings::class)->saveSection('catalog', ['seo_descriptions' => false]);
    app()->forgetScopedInstances();
    expect((string) (storeSeoPage($this->get('/products/mug')->assertOk()->getContent())['head']['description'][0] ?? ''))->not->toContain('1.250.000');
});

it('describes variants as an AggregateOffer, with the rating and reviews only when there are approved ones', function () {
    publishProduct(['type' => 'variable', 'options' => [['id' => 'size', 'name' => 'Size', 'values' => [['id' => 's', 'label' => 'S'], ['id' => 'l', 'label' => 'L']]]],
        'variants' => [['id' => 'ks', 'options' => ['size' => 's'], 'sku' => 'K-S', 'price' => 99000], ['id' => 'kl', 'options' => ['size' => 'l'], 'sku' => 'K-L', 'price' => 129000]]], title: 'Kaos');
    $kaos = Product::query()->latest('id')->firstOrFail();
    Review::query()->create(['product_id' => $kaos->id, 'name' => 'Rina', 'rating' => 5, 'title' => 'Pas', 'body' => 'Bahannya adem.', 'status' => 'approved']);
    Review::query()->create(['product_id' => $kaos->id, 'name' => 'Budi', 'rating' => 1, 'body' => 'Belum disetujui.', 'status' => 'pending']);
    ProductRating::refresh($kaos->id);

    $product = storeSeoNode(storeSeoPage($this->get('/products/kaos')->assertOk()->getContent()), 'Product');
    assertGoogleProduct($product);
    expect($product['offers'])->toMatchArray(['@type' => 'AggregateOffer', 'lowPrice' => '99000', 'highPrice' => '129000', 'offerCount' => 2])
        ->and($product)->not->toHaveKey('sku')
        ->and($product['aggregateRating'])->toMatchArray(['ratingValue' => '5.0', 'reviewCount' => 1])
        ->and($product['review'])->toHaveCount(1)
        ->and($product['review'][0])->toMatchArray(['author' => ['@type' => 'Person', 'name' => 'Rina'], 'reviewBody' => 'Bahannya adem.']);
});

it('marks sold-out products OutOfStock, and noindex only when the store asks for it', function () {
    publishProduct(['variants' => [['id' => 'gelas', 'sku' => 'GELAS', 'price' => 30000, 'track_stock' => true, 'initial_stock' => 0]]], title: 'Gelas');

    $page = storeSeoPage($this->get('/products/gelas')->assertOk()->getContent());
    expect(storeSeoNode($page, 'Product')['offers']['availability'])->toBe('https://schema.org/OutOfStock')
        ->and($page['head']['product:availability'])->toBe(['out of stock'])
        ->and($page['head'])->not->toHaveKey('robots');

    app(StoreSettings::class)->saveSection('catalog', ['seo_noindex_out_of_stock' => true]);
    app()->forgetScopedInstances();
    expect(storeSeoPage($this->get('/products/gelas')->assertOk()->getContent())['head']['robots'])->toBe(['noindex, follow'])
        ->and(storeSeoPage($this->get('/products/mug')->assertOk()->getContent())['head'])->not->toHaveKey('robots');
});

it('leaves the Product out when prices are hidden and nothing is rated', function () {
    app(StoreSettings::class)->saveSection('catalog', ['price_visibility' => 'nobody']);
    app()->forgetScopedInstances();
    $page = storeSeoPage($this->get('/products/mug')->assertOk()->getContent());

    expect(collect($page['graph'])->where('@type', 'Product'))->toBeEmpty()
        ->and($page['head'])->not->toHaveKey('product:price:amount')
        ->and($page['head']['og:type'])->toBe(['product']);
});

it('describes listings with their products as an ItemList, and keeps sorting and filters straight', function () {
    $category = term('product_categories', 'Dapur');
    $this->mug->terms()->attach($category->id);
    foreach (range(1, 3) as $i) {
        publishProduct(['variants' => [['id' => "p{$i}", 'sku' => "P{$i}", 'price' => 10000 * $i]]], title: "Piring {$i}")->terms()->attach($category->id);
    }

    $shop = storeSeoPage($this->get('/products')->assertOk()->getContent());
    $list = storeSeoNode($shop, 'ItemList');
    expect($list['numberOfItems'])->toBe(4)
        ->and($list['itemListElement'])->toHaveCount(4)
        ->and($list['itemListElement'][0])->toMatchArray(['@type' => 'ListItem', 'position' => 1])
        ->and($list['itemListElement'][0]['url'])->toStartWith(url('/products/'))
        ->and(storeSeoNode($shop, 'CollectionPage')['mainEntity'])->toBe(['@id' => url('/products').'#products'])
        ->and($shop['head']['description'][0])->toContain('4')->toContain($this->store)
        ->and($shop['head'])->not->toHaveKey('robots');

    $page = storeSeoPage($this->get('/products/category/dapur')->assertOk()->getContent());
    expect($page['title'])->toStartWith('Dapur')
        ->and($page['head']['description'][0])->toContain('Dapur')->toContain('4')
        ->and($page['head']['canonical'])->toBe([url('/products/category/dapur')])
        ->and(array_column(storeSeoNode($page, 'BreadcrumbList')['itemListElement'], 'name'))->toBe([__('sunrice-cms::site.home'), 'Products', 'Dapur'])
        ->and(storeSeoNode($page, 'ItemList')['itemListElement'])->toHaveCount(4);

    // A filtered shop says how many match, not "all".
    expect(storeSeoPage($this->get('/products?category=dapur')->assertOk()->getContent())['head']['description'][0])->not->toContain(__('commerce::seo.shop', ['count' => 4, 'store' => $this->store]));

    // Sorting canonicalizes to the listing; combined filters stay out of the index, their links followed.
    expect(storeSeoPage($this->get('/products?sort=price')->assertOk()->getContent())['head']['canonical'])->toBe([url('/products')])
        ->and(storeSeoPage($this->get('/products?category=dapur&in_stock=1')->assertOk()->getContent())['head']['robots'])->toBe(['noindex, follow']);
});

it('keeps private pages and search results out of search engines, links not followed', function () {
    foreach (['/cart', '/wishlist', '/compare'] as $path) {
        $response = $this->get($path)->assertOk();
        expect(storeSeoPage($response->getContent())['head']['robots'] ?? null)->toBe(['noindex, nofollow'], $path)
            ->and($response->headers->get('X-Robots-Tag'))->toBe('noindex, nofollow');
    }
    expect(storeSeoPage($this->get('/search?q=mug')->getContent())['head']['robots'][0] ?? '')->toStartWith('noindex')
        ->and(storeSeoPage($this->get('/products?q=mug')->assertOk()->getContent())['head']['robots'] ?? null)->toBe(['noindex, follow']);
});

it('gives the brands page a description and lists it, with product photos, in the sitemap', function () {
    $this->mug->terms()->attach(term('brands', 'Kriya')->id);
    $image = storeSeoImage();
    storeSeoMug($this->mug, ['gallery' => [$image->id]]);
    app(ToggleFeature::class)->handle('brands', true);
    app()->forgetScopedInstances();

    expect(storeSeoPage($this->get('/brands')->assertOk()->getContent())['head']['description'][0])->toContain('Kriya');

    $xml = (string) (new Sitemap(app(SiteCache::class)))->part(1);
    expect(simplexml_load_string($xml))->not->toBeFalse()
        ->and($xml)->toContain('<loc>'.url('/products/mug').'</loc>')
        ->and($xml)->toContain('<image:image><image:loc>'.url($image->url()).'</image:loc></image:image>')
        ->and($xml)->toContain('<loc>'.url('/brands').'</loc>')
        ->and($xml)->not->toContain('/cart')->not->toContain('/checkout');
});

it('can be switched off', function () {
    config(['commerce.seo.enabled' => false]);
    $page = storeSeoPage($this->get('/products/mug')->assertOk()->getContent());

    expect($page['head']['og:type'])->toBe(['website'])
        ->and($page['title'])->toBe('Mug | '.$this->store)
        ->and(collect($page['graph'])->where('@type', 'Product'))->toHaveCount(1);
});
