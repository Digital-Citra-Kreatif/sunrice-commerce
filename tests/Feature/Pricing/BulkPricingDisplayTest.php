<?php

declare(strict_types=1);

use Dom\HTMLDocument;
use Illuminate\Support\Facades\DB;
use Spatie\Permission\Models\Role;
use Sunrice\Cms\Models\EntryTranslation;
use Sunrice\Commerce\Catalog\Actions\ScaffoldStore;
use Sunrice\Commerce\Catalog\Models\Variant;
use Sunrice\Commerce\Catalog\ProductViewFactory;
use Sunrice\Commerce\Features\Actions\ToggleFeature;
use Sunrice\Commerce\Promotions\Actions\SavePricingRule;
use Sunrice\Commerce\Promotions\FlashSales\FlashSale;
use Sunrice\Commerce\Promotions\PriceRules\PriceRule;
use Sunrice\Commerce\Promotions\TierLadder;
use Sunrice\Commerce\Settings\StoreSettings;
use Sunrice\Commerce\Storefront\Layout;
use Sunrice\Commerce\Taxes\TaxRate;

/*
| 0.6.37: bulk prices shown as they apply — the product page's quantity ladder (and the data its
| script follows), the card hint, the cart line's saving and nudge, the order snapshot.
*/

beforeEach(fn () => app(ScaffoldStore::class)->handle());

/** A dining chair in two finishes, Rp1.950.000: 4+ 5% off, 6+ 10% off (counted per product). */
function bulkChair(array $overrides = []): array
{
    return array_replace([
        'type' => 'variable',
        'options' => [['id' => 'f', 'name' => 'Finish', 'values' => [['id' => 'n', 'label' => 'Natural Teak'], ['id' => 's', 'label' => 'Smoked Teak']]]],
        'variants' => [
            ['id' => 'cn', 'options' => ['f' => 'n'], 'sku' => 'CHAIR-N', 'price' => 1950000, 'track_stock' => true, 'initial_stock' => 11],
            ['id' => 'cs', 'options' => ['f' => 's'], 'sku' => 'CHAIR-S', 'price' => 1950000, 'track_stock' => true, 'initial_stock' => 8],
        ],
        'tiers' => [['min_qty' => 4, 'type' => 'percent_off', 'value' => 500], ['min_qty' => 6, 'type' => 'percent_off', 'value' => 1000]],
    ], $overrides);
}

function bulkVariant(string $sku): Variant
{
    return Variant::query()->with('product')->where('sku', $sku)->firstOrFail();
}

function bulkTable(string $html): array
{
    $doc = HTMLDocument::createFromString($html, LIBXML_NOERROR);
    $rows = [];
    foreach ($doc->querySelectorAll('[data-commerce-tier-rows] tr') as $row) {
        $rows[] = [trim($row->querySelector('th')->textContent), trim($row->querySelector('[data-commerce-tier-price]')->textContent),
            trim($row->querySelector('[data-commerce-tier-saving]')->textContent), $row->getAttribute('aria-current') === 'true'];
    }

    return $rows;
}

it('shows the whole quantity ladder on the product page, with the data the script follows', function () {
    publishProduct(bulkChair(), title: 'Aruna Dining Chair');

    $html = $this->get('/products/aruna-dining-chair')->assertOk()->getContent();

    expect(bulkTable($html))->toBe([
        ['1–3 pcs', 'Rp1.950.000', '', true],
        ['4–5 pcs', 'Rp1.852.500', '-5%', false],
        ['6+ pcs', 'Rp1.755.000', '-10%', false],
    ]);
    $doc = HTMLDocument::createFromString($html, LIBXML_NOERROR);
    $data = json_decode($doc->querySelector('[data-commerce-tiers]')->getAttribute('data-commerce-tiers'), true);
    expect($data['basis'])->toBe('product')
        ->and($data['variants'])->toHaveCount(2)
        ->and(array_column($data['steps'], 'amount'))->toBe([1950000, 1852500, 1755000])
        ->and($data['steps'][1]['was'])->toBe('Rp1.950.000')
        ->and($doc->querySelector('[data-commerce-tier-next]'))->not->toBeNull()
        ->and($doc->querySelector('template[data-commerce-tier-row]'))->not->toBeNull();
    // Each variant's picker row carries its own ladder, for another finish.
    $picker = json_decode($doc->querySelector('[data-commerce-picker]')->getAttribute('data-commerce-picker'), true);
    expect(array_map(fn ($v) => array_column($v['tiers'], 'min_qty'), $picker['variants']))->toBe([[1, 4, 6], [1, 4, 6]]);
});

it('labels percentages in the store\'s language and never rounds a saving up', function () {
    expect(TierLadder::percent(1950000, 1852500))->toBe(5.0)
        ->and(TierLadder::percent(1300000, 1200000))->toBe(7.6) // 7.69%: shoppers are promised 7.6%, not 7.7%
        ->and(TierLadder::percent(100000, 99999))->toBeNull()
        ->and(TierLadder::formatPercent(7.5))->toBe('7.5%');
    app()->setLocale('id');
    app('translator')->setLocale('id');
    expect(TierLadder::formatPercent(7.5))->toBe('7,5%')->and(TierLadder::formatPercent(10.0))->toBe('10%');
});

it('shows a variant\'s own ladder, and the table for a product whose first variant has none', function () {
    publishProduct(bulkChair(['tiers' => [['min_qty' => 2, 'type' => 'fixed_price', 'value' => 1800000, 'variant' => 'cs']]]), title: 'Aruna Dining Chair');

    $html = $this->get('/products/aruna-dining-chair')->assertOk()->getContent();
    $doc = HTMLDocument::createFromString($html, LIBXML_NOERROR);
    $block = $doc->querySelector('[data-commerce-bulk]');
    expect($block)->not->toBeNull()->and($block->hasAttribute('hidden'))->toBeTrue();
    $picker = json_decode($doc->querySelector('[data-commerce-picker]')->getAttribute('data-commerce-picker'), true);
    expect($picker['variants'][0]['tiers'])->toBe([])
        ->and(array_column($picker['variants'][1]['tiers'], 'price'))->toBe(['Rp1.950.000', 'Rp1.800.000'])
        ->and($picker['variants'][1]['tiers'][1]['basis'])->toBe('variant');

    $this->get('/products/aruna-dining-chair?variant=cs')->assertOk()->assertSeeInOrder(['1 pcs', 'Rp1.950.000', '2+ pcs', 'Rp1.800.000', '-7,6%']);
});

it('starts the ladder at the variant\'s minimum order quantity', function () {
    publishProduct(bulkChair(['variants' => [['id' => 'cn', 'options' => ['f' => 'n'], 'sku' => 'CHAIR-N', 'price' => 1950000, 'min_qty' => 2]],
        'options' => [['id' => 'f', 'name' => 'Finish', 'values' => [['id' => 'n', 'label' => 'Natural Teak']]]]]), title: 'Aruna Dining Chair');

    expect(bulkTable($this->get('/products/aruna-dining-chair')->getContent())[0])->toBe(['2–3 pcs', 'Rp1.950.000', '', true]);
});

it('converts the ladder like every other price when prices are shown without tax', function () {
    app(ToggleFeature::class)->handle('taxes', true);
    app(StoreSettings::class)->saveSection('taxes', ['prices_include_tax' => true, 'display_prices' => 'excl']);
    TaxRate::query()->create(['name' => 'PPN', 'rate' => 1100, 'tax_class' => 'standard']);
    publishProduct(bulkChair(), title: 'Aruna Dining Chair');

    // Rp1.950.000 including 11% is Rp1.756.757 without it; 5% off: Rp1.852.500 → Rp1.668.919.
    expect(array_column(bulkTable($this->get('/products/aruna-dining-chair')->getContent()), 1))->toBe(['Rp1.756.757', 'Rp1.668.919', 'Rp1.581.081']);
});

it('leaves out steps a running flash sale already beats', function () {
    publishProduct(bulkChair(), title: 'Aruna Dining Chair');
    $sale = FlashSale::query()->create(['name' => '12.12', 'slug' => 'twelve', 'starts_at' => now()->subHour(), 'ends_at' => now()->addHour()]);
    $sale->items()->create(['product_id' => bulkVariant('CHAIR-N')->product_id, 'discount_type' => 'percent_off', 'discount_value' => 700]);

    expect(bulkTable($this->get('/products/aruna-dining-chair')->getContent()))->toBe([
        ['1–5 pcs', 'Rp1.813.500', '-7%', true],
        ['6+ pcs', 'Rp1.755.000', '-10%', false],
    ]);
});

it('shows a role\'s wholesale price on the product page and cards, only to that role', function () {
    publishProduct(bulkChair(['tiers' => []]), title: 'Aruna Dining Chair');
    PriceRule::query()->create(['name' => 'Trade', 'audience' => 'roles', 'roles' => ['Trade'], 'tiers' => [['min_qty' => 1, 'type' => 'percent_off', 'value' => 2000]]]);

    $this->get('/products/aruna-dining-chair')->assertOk()->assertSee('Rp1.950.000')->assertDontSee('Rp1.560.000');

    buyer('trade@example.com')->assignRole(Role::findOrCreate('Trade', 'web'));
    app()->forgetScopedInstances();
    $this->get('/products/aruna-dining-chair')->assertOk()->assertSeeInOrder(['Rp1.560.000', 'Rp1.950.000'])
        // Their price, not a sale: no Sale badge (the cart doesn't count it as on sale either).
        ->assertDontSee('commerce-badge--sale', false);
    $this->get('/products')->assertOk()->assertSee('Rp1.560.000');
});

it('hints at bulk prices on product cards, unless switched off', function () {
    publishProduct(bulkChair(), title: 'Aruna Dining Chair');

    $this->get('/products')->assertOk()->assertSee('data-commerce-bulk-hint', false)->assertSeeText('Beli banyak hemat s.d. 10%');

    config(['commerce.storefront.bulk_hint' => false]);
    app()->forgetScopedInstances();
    $this->get('/products?x=1')->assertOk()->assertDontSee('data-commerce-bulk-hint', false);
});

it('keeps a plain table without the bulk-pricing pattern', function () {
    config(['commerce.storefront.bulk_pricing' => false]);
    publishProduct(bulkChair(), title: 'Aruna Dining Chair');

    $html = $this->get('/products/aruna-dining-chair')->assertOk()->getContent();
    expect(bulkTable($html))->toHaveCount(3)
        ->and($html)->not->toContain('data-commerce-tiers=')->not->toContain('data-commerce-tier-next');
});

it('shows a cart line\'s bulk saving and what the next step needs, counting every finish', function () {
    publishProduct(bulkChair(), title: 'Aruna Dining Chair');
    cartWith([[bulkVariant('CHAIR-N'), 2], [bulkVariant('CHAIR-S'), 2]]);

    $this->get('/cart')->assertOk()
        // 4 chairs: 5% off on both lines (Rp97.500 × 2 each), 2 more in any finish reach 10%.
        ->assertSeeText('Harga grosir -5% · hemat Rp195.000')
        ->assertSeeText('Tambah 2 lagi (pilihan apa saja), jadi Rp1.755.000 per pcs (hemat 10%)');

    $json = $this->withCredentials()->getJson(route('commerce.api.cart'))->assertOk()->json('cart.lines.0.tier');
    expect($json['saving']['amount'])->toBe(195000)->and($json['next'])->toMatchArray(['count' => 2, 'any' => true, 'percent' => 10])
        ->and($json['next']['price']['amount'])->toBe(1755000);
});

it('nudges a line still at the regular price, but never past the stock left', function () {
    publishProduct(bulkChair(['variants' => [['id' => 'cn', 'options' => ['f' => 'n'], 'sku' => 'CHAIR-N', 'price' => 1950000, 'track_stock' => true, 'initial_stock' => 3]],
        'options' => [['id' => 'f', 'name' => 'Finish', 'values' => [['id' => 'n', 'label' => 'Natural Teak']]]]]), title: 'Aruna Dining Chair');
    cartWith([[bulkVariant('CHAIR-N'), 1]]);

    // Only 3 in stock: the 4-chair price can't be reached, so nothing is promised.
    $this->get('/cart')->assertOk()->assertDontSee('data-commerce-line-tier', false);

    Variant::query()->where('sku', 'CHAIR-N')->update(['stock_quantity' => 10]);
    app()->forgetScopedInstances();
    $this->get('/cart')->assertOk()->assertSeeText('Tambah 3 lagi, jadi Rp1.852.500 per pcs (hemat 5%)');
});

it('doesn\'t warn that a price changed when the quantity moved it along the ladder', function () {
    publishProduct(bulkChair(), title: 'Aruna Dining Chair');
    $cart = cartWith([[bulkVariant('CHAIR-N'), 2], [bulkVariant('CHAIR-S'), 2]]);
    // Seen at 2 + 1 chairs (the regular price), now 2 + 2: the 4-chair price, the shopper's own doing.
    $cart->items()->update(['unit_price_seen' => 1950000]);

    $this->get('/cart')->assertOk()->assertSee('Rp1.852.500')->assertDontSee('commerce-line-notice__message--price_changed', false);

    // A price that isn't on the ladder (the store changed it) is still said.
    $cart->items()->update(['unit_price_seen' => 1900000]);
    app()->forgetScopedInstances();
    $this->get('/cart')->assertOk()->assertSee('commerce-line-notice__message--price_changed', false);
});

it('says nothing on cart lines without the bulk-pricing pattern', function () {
    config(['commerce.storefront.bulk_pricing' => false]);
    publishProduct(bulkChair(), title: 'Aruna Dining Chair');
    cartWith([[bulkVariant('CHAIR-N'), 4]]);

    $this->get('/cart')->assertOk()->assertSee('Rp1.852.500')->assertDontSee('data-commerce-line-tier', false);
});

it('keeps the bulk price on the order: the regular price struck through, the source for staff', function () {
    $order = makeOrder();
    $order->items()->create(['name' => 'Aruna Dining Chair', 'quantity' => 4, 'unit_price' => 1852500,
        'regular_unit_price' => 1950000, 'subtotal' => 7410000, 'total' => 7410000, 'price_source' => ['type' => 'tier', 'id' => 1, 'label' => '4']]);

    $html = view(Layout::view('partials.order-items'), ['order' => $order->fresh(['items.children', 'adjustments'])])->render();
    expect(preg_replace('/\s+/', ' ', strip_tags($html)))->toContain('4 × Rp1.950.000 Rp1.852.500');
});

it('saves a rule\'s dates as the moment given, whatever its offset', function () {
    actingAsSuperAdmin();
    $rule = app(SavePricingRule::class)->handle(app(SavePricingRule::class)->blank(), [
        'name' => 'Weekend', 'active' => true, 'audience' => 'everyone', 'scope' => 'all', 'quantity_basis' => 'variant', 'priority' => 0,
        'dates' => ['start' => '2026-12-12T00:00:00+07:00', 'end' => '2026-12-13T23:59:00+07:00'],
        'tiers' => [['min_qty' => 2, 'type' => 'percent_off', 'percent' => 5]],
    ]);

    expect($rule->fresh()->starts_at->getTimestamp())->toBe(strtotime('2026-12-11T17:00:00Z'))
        ->and($rule->fresh()->ends_at->getTimestamp())->toBe(strtotime('2026-12-13T16:59:00Z'));
});

it('builds the cards of a page with bulk prices in a fixed number of queries', function () {
    for ($i = 1; $i <= 3; $i++) {
        publishProduct(bulkChair(['variants' => [['id' => "a{$i}", 'options' => ['f' => 'n'], 'sku' => "C{$i}", 'price' => 1950000]],
            'options' => [['id' => 'f', 'name' => 'Finish', 'values' => [['id' => 'n', 'label' => 'Natural']]]]]), title: "Chair {$i}");
    }
    PriceRule::query()->create(['name' => 'All', 'tiers' => [['min_qty' => 10, 'type' => 'percent_off', 'value' => 1500]]]);
    $count = function (int $take): int {
        app()->forgetScopedInstances();
        $entries = EntryTranslation::query()->orderBy('id')->take($take)->get();
        DB::enableQueryLog();
        DB::flushQueryLog();
        $views = app(ProductViewFactory::class)->forEntries($entries);
        foreach ($views as $view) {
            $view->bulkSaving();
        }
        $queries = count(DB::getQueryLog());
        DB::disableQueryLog();

        return $queries;
    };

    expect($count(3))->toBe($count(1));
});
