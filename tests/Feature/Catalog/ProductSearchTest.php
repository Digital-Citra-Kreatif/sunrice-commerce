<?php

declare(strict_types=1);

use Sunrice\Cms\Models\Collection;
use Sunrice\Cms\Models\Entry;
use Sunrice\Cms\Models\Taxonomy;
use Sunrice\Commerce\Catalog\Actions\ScaffoldStore;
use Sunrice\Commerce\Catalog\ProductQuery;
use Sunrice\Commerce\Catalog\ProductSearch;
use Sunrice\Commerce\Settings\StoreSettings;

beforeEach(function () {
    app(ScaffoldStore::class)->handle();
});

/** The titles a search finds, in listing order. */
function searchTitles(string $q): array
{
    return ProductQuery::make()->search($q)->get(50)->pluck('title')->all();
}

it('splits a search into words with their plain forms and synonyms, skipping small words', function () {
    config(['commerce.catalog.search_synonyms' => [['Kursi', 'chair', 'seat'], ['meja', 'table'], ['lonely']]]);
    $search = app(ProductSearch::class);

    expect($search->words('  The Teak, SOFAS for “living” room  '))->toBe(['teak', 'sofas', 'living', 'room'])
        ->and($search->words('the'))->toBe(['the'])
        ->and($search->groups('kursi tables'))->toBe([['kursi', 'chair', 'seat'], ['tables', 'table', 'meja']])
        ->and($search->synonyms())->toBe([['kursi', 'chair', 'seat'], ['meja', 'table']])
        ->and(ProductSearch::stems('benches'))->toBe(['benche', 'bench'])
        ->and(ProductSearch::stems('accessories'))->toBe(['accessorie', 'accessory'])
        ->and(ProductSearch::stems('shelves'))->toBe(['shelve', 'shelf'])
        ->and(ProductSearch::stems('glass'))->toBe([])
        ->and(ProductSearch::stems('120s'))->toBe([]);
});

it('finds products by every word in any order, plurals, synonyms, terms and options', function () {
    config(['commerce.catalog.search_synonyms' => [['kursi', 'chair']]]);
    $products = Collection::query()->where('handle', 'products')->firstOrFail();
    $colors = Taxonomy::query()->firstOrCreate(['handle' => 'colors'], ['title' => 'Colors']);
    $products->taxonomies()->syncWithoutDetaching([$colors->id]);
    app(StoreSettings::class)->saveSection('catalog', [...app(StoreSettings::class)->section('catalog'), 'attribute_taxonomies' => ['colors']]);
    $smoked = term('colors', 'Smoked Teak');
    $lounge = term('product_categories', 'Living Room');
    $seating = term('product_categories', 'Seating', $lounge);

    $sofa = publishProduct(['type' => 'variable',
        'options' => [['id' => 'size', 'name' => 'Size', 'values' => [['id' => 's3', 'label' => '3-Seater']]]],
        'variants' => [['id' => 'a', 'sku' => 'FS-SOF01-3S', 'price' => 1000, 'options' => ['size' => 's3']]]], title: 'Senja Teak Sofa');
    $chair = publishProduct(['type' => 'variable',
        'options' => [['id' => 'color', 'name' => 'Colour', 'taxonomy' => 'colors', 'values' => [['id' => 'c', 'term_id' => $smoked->id]]]],
        'variants' => [['id' => 'b', 'sku' => 'FS-CHR02', 'price' => 1000, 'options' => ['color' => 'c']]]], title: 'Aruna Dining Chair');
    publishProduct(['variants' => [['id' => 'c', 'sku' => 'FS-LMP03', 'price' => 1000]]], title: 'Cahaya Pendant');
    Entry::query()->findOrFail($chair->id)->terms()->attach($seating->id);

    expect(searchTitles('sofa teak'))->toBe(['Senja Teak Sofa'])
        ->and(searchTitles('teak sofa'))->toBe(['Senja Teak Sofa'])
        ->and(searchTitles('Sofas'))->toBe(['Senja Teak Sofa'])
        ->and(searchTitles('kursi'))->toBe(['Aruna Dining Chair'])
        ->and(searchTitles('chairs'))->toBe(['Aruna Dining Chair'])
        // A category's name, its parent's too, and a colour term on a variant.
        ->and(searchTitles('seating'))->toBe(['Aruna Dining Chair'])
        ->and(searchTitles('living room'))->toBe(['Aruna Dining Chair'])
        ->and(searchTitles('smoked teak'))->toBe(['Aruna Dining Chair'])
        // A plain option label and a SKU.
        ->and(searchTitles('3-seater'))->toBe(['Senja Teak Sofa'])
        ->and(searchTitles('fs-lmp'))->toBe(['Cahaya Pendant'])
        // Every word must match somewhere, and % is literal.
        ->and(searchTitles('teak pendant'))->toBe([])
        ->and(searchTitles('100%'))->toBe([])
        ->and(searchTitles('the'))->toBe([]);
});

it('lists products whose title holds the search first in the default order', function () {
    // The sofa first: newest first alone would list the table (found by its SKU) before it.
    publishProduct(['variants' => [['id' => 'b', 'sku' => 'B1', 'price' => 1000]]], title: 'Dago Corner Sofa');
    $this->travel(1)->minutes();
    publishProduct(['variants' => [['id' => 'a', 'sku' => 'SOFA-SIDE-1', 'price' => 1000]]], title: 'Lembah Coffee Table');

    expect(ProductQuery::make()->sort('newest')->get()->pluck('title')->all())->toBe(['Lembah Coffee Table', 'Dago Corner Sofa'])
        ->and(searchTitles('sofa'))->toBe(['Dago Corner Sofa', 'Lembah Coffee Table'])
        ->and(ProductQuery::make()->search('sofa')->sort('newest')->get()->pluck('title')->all())->toBe(['Lembah Coffee Table', 'Dago Corner Sofa']);
});

it('lists products whose title holds more of the words, in any of their forms, first', function () {
    config(['commerce.catalog.search_synonyms' => [['kursi', 'chair']]]);
    // Newest first alone would list the table (whose text mentions chairs) before the chair.
    publishProduct(['variants' => [['id' => 'a', 'sku' => 'A1', 'price' => 1000]]], title: 'Aruna Dining Chair');
    $this->travel(1)->minutes();
    publishProduct(['variants' => [['id' => 'b', 'sku' => 'CHAIR-SET-1', 'price' => 1000]]], title: 'Surya Dining Table');

    expect(searchTitles('kursi'))->toBe(['Aruna Dining Chair', 'Surya Dining Table'])
        ->and(searchTitles('dining chairs'))->toBe(['Aruna Dining Chair', 'Surya Dining Table']);
});

it('suggests the closest catalogue word when a search finds nothing', function () {
    config(['commerce.catalog.search_synonyms' => [['kursi', 'chair']]]);
    publishProduct(['variants' => [['id' => 'a', 'sku' => 'A1', 'price' => 1000]]], title: 'Senja Sofa');
    publishProduct(['variants' => [['id' => 'b', 'sku' => 'B1', 'price' => 1000]]], title: 'Aruna Dining Chair');
    $search = app(ProductSearch::class);

    expect($search->suggest('sofaa'))->toBe('sofa')
        ->and($search->suggest('dinning chiar'))->toBe('dining chair')
        ->and($search->suggest('kurrsi'))->toBe('kursi')
        ->and($search->suggest('sofa'))->toBeNull()
        ->and($search->suggest('zzqx'))->toBeNull()
        // A correction that would still find nothing isn't offered.
        ->and($search->suggest('sofaa chiar'))->toBeNull();
});

it('answers the live search with the first products and a suggestion, and the listing says what to try', function () {
    publishProduct(['variants' => [['id' => 'a', 'sku' => 'A1', 'price' => 1250000]]], title: 'Senja Sofa');
    publishProduct(['variants' => [['id' => 'b', 'sku' => 'B1', 'price' => 990000]]], title: 'Dago Corner Sofa');

    $found = $this->getJson('/en/commerce/api/product-search/count?q=sofas')->assertOk()
        ->assertJsonPath('count', 2)->assertJsonPath('message', '2 products found')->assertJsonPath('suggestion', null);
    expect(substr_count($found->json('html'), 'commerce-search__product-link'))->toBe(2)
        ->and($found->json('html'))->toContain('Senja Sofa')->toContain('/products/senja-sofa');

    $this->getJson('/en/commerce/api/product-search/count?q=sofaa')->assertOk()
        ->assertJsonPath('count', 0)->assertJsonPath('html', '')
        ->assertJsonPath('suggestion', 'sofa')->assertJsonPath('suggestion_message', 'Did you mean “sofa”?');
    $this->getJson('/commerce/api/product-search/count?q=sofaa')->assertJsonPath('suggestion_message', 'Maksud Anda “sofa”?');

    config(['commerce.storefront.live_search_products' => 0]);
    $this->getJson('/en/commerce/api/product-search/count?q=sofa')->assertJsonPath('count', 2)->assertJsonPath('html', '');

    $this->get('/en/products?q=sofaa')->assertOk()
        ->assertSee('No products match “sofaa”.', false)
        ->assertSee('Check the spelling, or try a more general word.')
        ->assertSee('Did you mean “sofa”?', false)
        ->assertSee('/en/products?q=sofa', false)
        ->assertSee('Clear search')
        ->assertDontSee('Try removing a filter');
    $this->get('/en/products?q=zzqx&in_stock=1')->assertOk()
        ->assertSee('No products match “zzqx”.', false)->assertSee('Try removing a filter')->assertDontSee('Did you mean');
});
