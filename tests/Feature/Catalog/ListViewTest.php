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
use Sunrice\Commerce\Storefront\Layout;

// 0.6.86: the listing's list view (?view=table) shows shopping information on each row, from data
// the product already has. 0.6.92 made the row calmer: name with the rating beside it, one line of
// description, swatches + stock (or lead time), price with the sale badge, action and heart; no
// category, key specifications, option counts, vouchers or bulk hint.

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
        if (trim((string) $row->querySelector('.commerce-product-row__title a')?->textContent) === $title) {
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

    expect($row->excerpt)->toBe('A light teak dining chair with a curved back rail.')
        ->and($row->leadTime)->toBe('Lead time: 2–3 weeks')
        ->and(array_column($row->swatches, 'hex'))->toBe(['#c8a27a', '#5a4632'])
        ->and($row->rating)->toBe(['average' => 4.8, 'count' => 4])
        ->and($row->stock['status'])->toBe('in_stock');

    $lamp = ProductRow::for(commerce_product($this->lamp));
    expect($lamp->excerpt)->toBe('A rattan table lamp with a warm glow.')
        ->and($lamp->swatches)->toBe([])
        ->and($lamp->leadTime)->toBeNull()->and($lamp->rating)->toBeNull()
        ->and($lamp->stock)->toMatchArray(['status' => 'in_stock', 'low' => true]);
});

it('renders a calm row in the list view and keeps the grid unchanged', function () {
    $row = listViewRow('Aruna Chair');

    expect($row->querySelector('.commerce-product-row__title .commerce-product-row__rating')->textContent)->toBe('★ 4.8 (4)')
        ->and($row->querySelector('.commerce-product-row__excerpt')->textContent)->toContain('curved back rail')
        ->and($row->querySelectorAll('.commerce-product-row__swatches li')->length)->toBe(2)
        ->and($row->querySelector('.commerce-product-row__stock--lead')->textContent)->toBe('Lead time: 2–3 weeks')
        ->and($row->querySelector('.commerce-product-row__actions a.commerce-button')->getAttribute('href'))->toEndWith('/products/aruna-chair')
        ->and($row->querySelector('[data-commerce-wishlist]'))->not->toBeNull();
    // Gone since 0.6.92: the category above the name, the specs line, the option counts and the badge line.
    foreach (['__category', '__specs', '__options', '__tags'] as $part) {
        expect($row->querySelector(".commerce-product-row{$part}"))->toBeNull();
    }
    expect($row->textContent)->not->toContain('Kursi Makan')->not->toContain('50 × 52 × 78 cm')->not->toContain('finishing');

    $lamp = listViewRow('Senja Lamp');
    expect($lamp->querySelector('.commerce-product-row__stock--low')->textContent)->toBe(__('commerce::storefront.stock.low', ['count' => 2]))
        // The sale badge sits beside the price, in the right column.
        ->and($lamp->querySelector('.commerce-product-row__aside .commerce-product-row__price .commerce-badge--sale')->textContent)->toBe('-25%')
        ->and($lamp->querySelector('.commerce-product-row__price .commerce-price__compare'))->not->toBeNull()
        ->and($lamp->querySelector('.commerce-product-row__body .commerce-badge'))->toBeNull()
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
        // The whole row partial (price, badges, flash line, wishlist heart), not only the row data.
        view(Layout::view('partials.product-table'), ['products' => $page->getCollection()])->render();
        $queries = count(DB::getQueryLog());
        DB::disableQueryLog();
        app(ProductViewFactory::class)->flush();

        return $queries;
    };

    $count(3); // routes, taxonomies and blueprints are read once per request

    expect($count(10))->toBe($count(3));
});
