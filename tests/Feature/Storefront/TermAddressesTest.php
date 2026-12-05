<?php

declare(strict_types=1);

use Sunrice\Cms\Actions\Menus\SaveMenu;
use Sunrice\Cms\Menus;
use Sunrice\Cms\Models\Collection;
use Sunrice\Cms\Models\Entry;
use Sunrice\Cms\Models\Menu;
use Sunrice\Cms\Models\Taxonomy;
use Sunrice\Cms\Site\Sitemap;
use Sunrice\Cms\Support\SiteCache;
use Sunrice\Commerce\Catalog\Models\Product;
use Sunrice\Commerce\Catalog\Models\Variant;
use Sunrice\Commerce\Features\Actions\ToggleFeature;
use Sunrice\Commerce\Inventory\Actions\AdjustStock;
use Sunrice\Commerce\Settings\StoreSettings;

// One address per category, brand and tag page (Seo\TermAddresses): the CMS's copies of them in the
// products collection (/products/product-categories/…) and its index pages redirect there.

beforeEach(function () {
    checkoutStore(['price' => 1250000]);
    $this->mug = Entry::query()->findOrFail(Product::query()->sole()->entry_id);
    $this->category = term('product_categories', 'Dapur');
    $this->brand = term('brands', 'Kriya');
    $this->tag = term('product_tags', 'Baru');
    $this->mug->terms()->attach([$this->category->id, $this->brand->id, $this->tag->id]);
    app(ToggleFeature::class)->handle('brands', true);
    app()->forgetScopedInstances();
});

/** The sitemap's addresses, built again. */
function termAddressesSitemap(): array
{
    app(SiteCache::class)->changed('test');
    preg_match_all('#<loc>(.*?)</loc>#', (string) (new Sitemap(app(SiteCache::class)))->part(1), $m);

    return $m[1];
}

it('redirects the collection\'s copies of category, brand and tag pages to the store\'s listing', function () {
    // The CMS gives the products collection pages of its own for the store's taxonomies.
    expect(Taxonomy::query()->where('handle', 'product_categories')->sole()->collections()->wherePivot('term_pages', true)->exists())->toBeTrue();

    $this->get('/products/product-categories/dapur')->assertStatus(301)->assertRedirect(url('/products/category/dapur'));
    $this->get('/products/product-categories/dapur?utm_source=ig&page=3')->assertStatus(301)->assertRedirect(url('/products/category/dapur?utm_source=ig'));
    $this->get('/products/product-tags/baru')->assertStatus(301)->assertRedirect(url('/products/tag/baru'));
    $this->get('/products/brands/kriya')->assertStatus(301)->assertRedirect(url('/brands/kriya'));
    // Index pages: the brands page, else the shop.
    $this->get('/products/brands')->assertStatus(301)->assertRedirect(url('/brands'));
    $this->get('/products/product-categories')->assertStatus(301)->assertRedirect(url('/products'));

    // The listings themselves, canonical to themselves.
    $this->get('/products/category/dapur')->assertOk()->assertSee('<link rel="canonical" href="'.url('/products/category/dapur').'">', false);
    $this->get('/brands/kriya')->assertOk();
});

it('links terms everywhere to the store\'s listing, menus too', function () {
    $products = Collection::query()->where('handle', 'products')->sole();
    expect($this->category->url('id', $products))->toBe(url('/products/category/dapur'))
        ->and($this->brand->url('id', 'products'))->toBe(url('/brands/kriya'));

    // On a product page (where the CMS used to link the collection's copy).
    $this->get('/products/mug')->assertOk()
        ->assertDontSee('/products/product-categories/', false)->assertDontSee('/products/brands/', false);

    $menu = Menu::query()->create(['handle' => 'main', 'title' => 'Main']);
    app(SaveMenu::class)->handle($menu, [['term_id' => $this->category->id, 'collection_id' => $products->id], ['taxonomy_id' => $this->brand->taxonomy_id, 'collection_id' => $products->id]]);
    expect(array_column(app(Menus::class)->get('main'), 'url'))->toBe([url('/products/category/dapur'), url('/brands')]);
});

it('lists each category, brand and tag page in the sitemap once', function () {
    $locs = termAddressesSitemap();

    expect(array_count_values($locs))->each->toBe(1)
        ->and($locs)->toContain(url('/products/category/dapur'), url('/brands/kriya'), url('/products/tag/baru'), url('/brands'))
        ->and(implode(' ', $locs))->not->toContain('/products/product-categories')->not->toContain('/products/brands')->not->toContain('/products/product-tags');
});

it('keeps the CMS\'s pages when switched off', function () {
    config(['commerce.seo.canonical_term_urls' => false]);

    $this->get('/products/product-categories/dapur')->assertOk();
    expect(termAddressesSitemap())->toContain(url('/products/product-categories/dapur'));
});

it('leaves sold-out products out of the sitemap while they are hidden from search engines', function () {
    publishProduct(['variants' => [['id' => 'gelas', 'sku' => 'GELAS', 'price' => 30000, 'track_stock' => true, 'initial_stock' => 0]]], title: 'Gelas');

    expect(termAddressesSitemap())->toContain(url('/products/gelas'), url('/products/mug'));

    app(StoreSettings::class)->saveSection('catalog', ['seo_noindex_out_of_stock' => true]);
    app()->forgetScopedInstances();
    $locs = termAddressesSitemap();
    expect($locs)->toContain(url('/products/mug'))->not->toContain(url('/products/gelas'));
    $this->get('/products/gelas')->assertOk();

    // Kept sitemap built again when a product sells out or comes back.
    $kept = fn (): string => (string) (new Sitemap(app(SiteCache::class)))->part(1);
    expect($kept())->not->toContain(url('/products/gelas'));
    app(AdjustStock::class)->handle(Variant::query()->where('sku', 'GELAS')->sole(), 4, set: true);
    expect($kept())->toContain(url('/products/gelas'));
    app(AdjustStock::class)->handle(Variant::query()->where('sku', 'GELAS')->sole(), 0, set: true);
    expect($kept())->not->toContain(url('/products/gelas'));
});
