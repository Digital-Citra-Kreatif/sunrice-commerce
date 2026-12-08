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
use Sunrice\Commerce\Support\MoneyFormatter;

// 0.6.86: the listing's list view (?view=table) shows shopping information on each row, from data
// the product already has. 0.6.92 made the row calmer: name with the rating beside it, one line of
// description, swatches + stock (or lead time), price with the sale badge, action and heart; no
// category, key specifications, option counts, vouchers or bulk hint. 0.6.94: the action moved under
// the text, the heart left the row, and a price range reads "From …" as on product cards.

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
        ->and($row->querySelector('.commerce-product-row__body > .commerce-product-row__actions a.commerce-product-row__action')->getAttribute('href'))->toEndWith('/products/aruna-chair')
        // 0.6.97: a quiet text link with an arrow (decorative), no button classes.
        ->and($row->querySelector('.commerce-product-row__action .commerce-icon--arrow')->getAttribute('aria-hidden'))->toBe('true')
        ->and($row->querySelector('.commerce-product-row__actions .commerce-button'))->toBeNull()
        // No heart on rows since 0.6.94 (grid cards keep theirs).
        ->and($row->querySelector('[data-commerce-wishlist]'))->toBeNull()
        ->and($row->querySelector('.commerce-wishlist-button'))->toBeNull();
    // Gone since 0.6.92: the category above the name, the specs line, the option counts and the badge line.
    foreach (['__category', '__specs', '__options', '__tags'] as $part) {
        expect($row->querySelector(".commerce-product-row{$part}"))->toBeNull();
    }
    expect($row->textContent)->not->toContain('Kursi Makan')->not->toContain('50 × 52 × 78 cm')->not->toContain('finishing');

    $lamp = listViewRow('Senja Lamp');
    expect($lamp->querySelector('.commerce-product-row__stock--low')->textContent)->toBe(__('commerce::storefront.stock.low', ['count' => 2]))
        // The sale badge sits beside the price (the right column from 48rem), never on its own line.
        ->and($lamp->querySelector('.commerce-product-row__aside .commerce-product-row__price .commerce-badge--sale')->textContent)->toBe('-25%')
        ->and($lamp->querySelector('.commerce-product-row__price .commerce-price__compare'))->not->toBeNull()
        // 0.6.101: badge, struck price, then the price paid, last (on screen and for screen readers), so it lines
        // up on the right with the other rows' prices.
        ->and(array_map(fn ($el) => $el->getAttribute('class'), iterator_to_array($lamp->querySelectorAll('.commerce-product-row__price :is(.commerce-badge, .commerce-price__compare, .commerce-price__amount)'))))
        ->toBe(['commerce-badge commerce-badge--sale', 'commerce-price__compare', 'commerce-price__amount'])
        ->and(trim($lamp->querySelector('.commerce-product-row__price .commerce-price__compare')->textContent))->toBe(app(MoneyFormatter::class)->format(1200000))
        ->and(trim($lamp->querySelector('.commerce-product-row__price .commerce-price__amount')->textContent))->toBe(app(MoneyFormatter::class)->format(900000))
        ->and($lamp->querySelectorAll('.commerce-product-row .commerce-badge')->length)->toBe(1)
        ->and($lamp->querySelector('form[data-commerce-add] button.commerce-product-row__action')->textContent)->toContain(__('commerce::storefront.cta.cart'))
        ->and($lamp->querySelector('form[data-commerce-add] button .commerce-icon--plus'))->not->toBeNull();

    $this->get('/products')->assertOk()->assertDontSee('commerce-product-row', false)->assertSee('class="commerce-grid"', false);
});

it('shows a price range as "From", like product cards, whatever the store setting', function () {
    $sofa = listViewProduct('Senja Sofa', ['type' => 'variable',
        'options' => [['id' => 'size', 'name' => 'Size', 'values' => [['id' => 's', 'label' => '2-seat'], ['id' => 'l', 'label' => '3-seat']]]],
        'variants' => [
            ['id' => 'sofa-s', 'options' => ['size' => 's'], 'sku' => 'SOFA-S', 'price' => 10950000],
            ['id' => 'sofa-l', 'options' => ['size' => 'l'], 'sku' => 'SOFA-L', 'price' => 12450000],
        ],
    ]);
    $row = listViewRow('Senja Sofa');
    // The same label as product cards: ProductView::priceLabel('from'), lang key storefront.price.from.
    $view = commerce_product($sofa);
    $from = $view->priceLabel('from');
    expect($from)->toBe(__('commerce::storefront.price.from', ['price' => app(MoneyFormatter::class)->format(10950000)]));
    expect(trim($row->querySelector('.commerce-product-row__price .commerce-price__amount')->textContent))->toBe($from)
        ->and($row->textContent)->not->toContain('–');

    // 'range' (or null to follow card_price) brings the range back.
    config(['commerce.storefront.list_view.price' => 'range']);
    expect(trim(listViewRow('Senja Sofa')->querySelector('.commerce-price__amount')->textContent))->toBe($view->priceLabel('range'));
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
