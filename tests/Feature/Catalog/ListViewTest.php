<?php

declare(strict_types=1);

use Dom\Element;
use Dom\HTMLDocument;
use Illuminate\Support\Facades\DB;
use Sunrice\Cms\Actions\Entries\PublishEntry;
use Sunrice\Cms\Actions\Entries\SaveDraft;
use Sunrice\Cms\Models\Entry;
use Sunrice\Cms\Models\EntryTranslation;
use Sunrice\Commerce\Catalog\Actions\ScaffoldStore;
use Sunrice\Commerce\Catalog\Models\Product;
use Sunrice\Commerce\Catalog\ProductQuery;
use Sunrice\Commerce\Catalog\ProductRow;
use Sunrice\Commerce\Catalog\ProductViewFactory;

// 0.6.86: the listing's list view (?view=table) shows real shopping information on each row,
// from data the product already has: category, rating, short description, key specifications,
// swatches with option counts, stock or lead time, badges, price, action and wishlist heart.

/** @param array<string, mixed> $data extra entry fields (excerpt, specifications…) */
function listViewProduct(string $title, array $product, array $data = [], array $terms = []): Entry
{
    $entry = publishProduct($product, title: $title);
    $entry->terms()->attach(array_map(fn ($t) => $t->id, $terms));
    if ($data !== []) {
        $translation = EntryTranslation::query()->where('entry_id', $entry->id)->sole();
        app(SaveDraft::class)->handle($translation, ['data' => [...$translation->data, ...$data]]);
        app(PublishEntry::class)->handle($translation->fresh());
    }

    return $entry->fresh();
}

function listViewRow(string $title): HTMLDocument|Element
{
    $doc = HTMLDocument::createFromString(test()->get('/products?view=table')->assertOk()->getContent(), LIBXML_NOERROR);
    foreach ($doc->querySelectorAll('.commerce-product-row') as $row) {
        if (trim((string) $row->querySelector('.commerce-product-row__title')?->textContent) === $title) {
            return $row;
        }
    }
    throw new RuntimeException("No row for {$title}");
}

beforeEach(function () {
    app(ScaffoldStore::class)->handle();
    $this->dining = term('product_categories', 'Ruang Makan');
    $this->chairs = term('product_categories', 'Kursi Makan', $this->dining);
    $teak = term('colors', 'Natural Teak');
    $smoked = term('colors', 'Smoked Teak');
    foreach ([[$teak, '#c8a27a'], [$smoked, '#5a4632']] as [$term, $hex]) {
        $term->translations()->update(['data' => ['swatch' => $hex]]);
    }
    $this->chair = listViewProduct('Aruna Chair', [
        'type' => 'variable',
        'options' => [
            ['id' => 'color', 'name' => 'Finish', 'taxonomy' => 'colors', 'values' => [['id' => 'natural', 'term_id' => $teak->id], ['id' => 'smoked', 'term_id' => $smoked->id]]],
            ['id' => 'size', 'name' => 'Size', 'values' => [['id' => 's', 'label' => 'S'], ['id' => 'm', 'label' => 'M'], ['id' => 'l', 'label' => 'L']]],
        ],
        'variants' => collect(['natural', 'smoked'])->crossJoin(['s', 'm', 'l'])->map(fn ($pair) => [
            'id' => "chair-{$pair[0]}-{$pair[1]}", 'options' => ['color' => $pair[0], 'size' => $pair[1]], 'sku' => strtoupper("CH-{$pair[0]}-{$pair[1]}"), 'price' => 1950000,
        ])->all(),
    ], [
        'excerpt' => 'A light teak dining chair with a curved back rail.',
        'specifications' => [
            ['label' => 'Weight', 'value' => '6 kg'],
            ['label' => 'Frame', 'value' => 'Solid teak, hardwax oil'],
            ['label' => 'Dimensions (W × D × H)', 'value' => '50 × 52 × 78 cm'],
            ['label' => 'Lead time', 'value' => '2–3 weeks'],
        ],
    ], [$this->chairs]);
    Product::query()->where('entry_id', $this->chair->id)->update(['rating_count' => 4, 'rating_average' => 4.75]);
    $this->lamp = listViewProduct('Senja Lamp', ['variants' => [['id' => 'lamp', 'sku' => 'LAMP', 'price' => 900000, 'compare_at_price' => 1200000, 'track_stock' => true, 'initial_stock' => 2]]], [
        'description' => '<p>A rattan <strong>table lamp</strong> with a warm glow.</p>',
    ]);
});

it('builds a row from what the product already has', function () {
    $row = ProductRow::for(commerce_product($this->chair));

    expect($row->category)->toBe(['label' => 'Kursi Makan', 'url' => $this->chairs->url()])
        ->and($row->excerpt)->toBe('A light teak dining chair with a curved back rail.')
        // Dimensions first, then what it is made of; weight is not a key spec.
        ->and(array_column($row->specs, 'value'))->toBe(['50 × 52 × 78 cm', 'Solid teak, hardwax oil'])
        ->and($row->leadTime)->toBe('Lead time: 2–3 weeks')
        ->and(array_column($row->swatches, 'hex'))->toBe(['#c8a27a', '#5a4632'])
        ->and($row->optionSummary())->toBe('2 finishes · 3 sizes')
        ->and($row->rating)->toBe(['average' => 4.8, 'count' => 4])
        ->and($row->stock['status'])->toBe('in_stock');

    app()->setLocale('id');
    expect($row->optionSummary())->toBe('2 finishing · 3 ukuran');

    $lamp = ProductRow::for(commerce_product($this->lamp));
    expect($lamp->excerpt)->toBe('A rattan table lamp with a warm glow.')
        ->and($lamp->specs)->toBe([])->and($lamp->swatches)->toBe([])->and($lamp->options)->toBe([])
        ->and($lamp->leadTime)->toBeNull()->and($lamp->rating)->toBeNull()->and($lamp->category)->toBeNull()
        ->and($lamp->stock)->toMatchArray(['status' => 'in_stock', 'low' => true]);
});

it('names an option it has no word for by its own name', function () {
    $entry = listViewProduct('Rak Buku', [
        'type' => 'variable',
        'options' => [['id' => 'shelves', 'name' => 'Shelves', 'values' => [['id' => 'three', 'label' => '3'], ['id' => 'five', 'label' => '5']]]],
        'variants' => [
            ['id' => 'rak-3', 'options' => ['shelves' => 'three'], 'sku' => 'RAK-3', 'price' => 100000],
            ['id' => 'rak-5', 'options' => ['shelves' => 'five'], 'sku' => 'RAK-5', 'price' => 120000],
        ],
    ]);

    expect(ProductRow::for(commerce_product($entry))->optionSummary())->toBe('Shelves: 2');
});

it('renders the rich row in the list view and keeps the grid unchanged', function () {
    $row = listViewRow('Aruna Chair');

    expect($row->querySelector('.commerce-product-row__category')->textContent)->toBe('Kursi Makan')
        ->and($row->querySelector('.commerce-product-row__excerpt')->textContent)->toContain('curved back rail')
        ->and($row->querySelector('.commerce-product-row__specs')->textContent)->toContain('50 × 52 × 78 cm')
        ->and($row->querySelectorAll('.commerce-product-row__swatches li')->length)->toBe(2)
        ->and($row->querySelector('.commerce-product-row__options')->textContent)->toBe('2 finishing · 3 ukuran')
        ->and($row->querySelector('.commerce-product-row__stock--lead')->textContent)->toBe('Lead time: 2–3 weeks')
        ->and($row->querySelector('.commerce-product-row__rating')->textContent)->toContain('★ 4.8 (4)')
        ->and($row->querySelector('.commerce-product-row__actions a.commerce-button')->getAttribute('href'))->toEndWith('/products/aruna-chair')
        ->and($row->querySelector('[data-commerce-wishlist]'))->not->toBeNull();

    $lamp = listViewRow('Senja Lamp');
    expect($lamp->querySelector('.commerce-product-row__stock--low')->textContent)->toBe(__('commerce::storefront.stock.low', ['count' => 2]))
        ->and($lamp->querySelector('.commerce-badge--sale'))->not->toBeNull()
        ->and($lamp->querySelector('.commerce-price__compare'))->not->toBeNull()
        ->and($lamp->querySelector('form[data-commerce-add] button')->textContent)->toContain(__('commerce::storefront.cta.cart'));

    $this->get('/products')->assertOk()->assertDontSee('commerce-product-row', false)->assertSee('class="commerce-grid"', false);
});

it('adds no queries per row', function () {
    foreach (range(1, 8) as $i) {
        listViewProduct("Kursi {$i}", ['variants' => [['id' => "k{$i}", 'sku' => "K{$i}", 'price' => 1000 * $i]]], [
            'excerpt' => "Kursi nomor {$i}", 'specifications' => [['label' => 'Dimensions', 'value' => "{$i}0 cm"]],
        ], [$this->chairs]);
    }
    $count = function (int $perPage): int {
        $page = ProductQuery::make()->paginate($perPage);
        DB::flushQueryLog();
        DB::enableQueryLog();
        $page->getCollection()->each(fn (EntryTranslation $e) => ProductRow::for(commerce_product($e))->optionSummary());
        $queries = count(DB::getQueryLog());
        DB::disableQueryLog();
        app(ProductViewFactory::class)->flush();

        return $queries;
    };

    $count(3); // routes, taxonomies and blueprints are read once per request

    // Categories come with the page's terms in one query (plus one per distinct category), never per row.
    expect($count(10))->toBe($count(3));
});
