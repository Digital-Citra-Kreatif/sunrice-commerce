<?php

declare(strict_types=1);

use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\Artisan;
use Illuminate\Support\Facades\DB;
use Sunrice\Commerce\Analytics\Day;
use Sunrice\Commerce\Analytics\Period;
use Sunrice\Commerce\Analytics\Reports\Reports;
use Sunrice\Commerce\Analytics\Stats;
use Sunrice\Commerce\Analytics\StatsRecorder;
use Sunrice\Commerce\Catalog\Actions\ScaffoldStore;
use Sunrice\Commerce\Catalog\Models\Product;
use Sunrice\Commerce\Customers\Models\Customer;
use Sunrice\Commerce\Orders\Models\Order;
use Sunrice\Commerce\Orders\Models\Refund;

/*
 * The figures an owner reads (dashboard, reports) checked against
 * hand-computed fixtures: refunds, bundles, promotions, customers, stock,
 * day boundaries in the store's timezone and the date presets.
 */

/** A counted (paid) order with lines [[product, qty, unit, extra attributes], …]. */
function insightOrder(array $lines, string $placedAt = '2026-03-10 10:00:00', array $attributes = []): Order
{
    $subtotal = array_sum(array_map(fn (array $l) => $l[1] * $l[2], $lines));
    $order = makeOrder(['status' => 'processing', 'payment_status' => 'paid', 'subtotal' => $subtotal, 'total' => $subtotal, 'paid_total' => $subtotal,
        'placed_at' => $placedAt, 'created_at' => $placedAt, ...$attributes]);
    foreach ($lines as [$product, $qty, $unit, $extra]) {
        $order->items()->create(['product_id' => $product->id, 'name' => 'Item', 'quantity' => $qty, 'unit_price' => $unit, 'regular_unit_price' => $unit,
            'subtotal' => $qty * $unit, 'total' => $qty * $unit, ...$extra]);
    }

    return $order;
}

function insightReport(string $key, string $from = '2026-03-01', string $to = '2026-03-10'): array
{
    return app(Reports::class)->find($key)->run((new Period($from, $to))->compared('previous'))->toArray();
}

function productDay(int $productId, string $date = '2026-03-10'): ?object
{
    return DB::table('commerce_product_stats_daily')->where('date', $date)->where('product_id', $productId)->first();
}

beforeEach(function () {
    $this->travelTo('2026-03-10 12:00:00');
    app(ScaffoldStore::class)->handle();
    $make = fn (string $title, string $sku, int $price, int $stock) => Product::query()
        ->where('entry_id', publishProduct(['variants' => [['id' => strtolower($sku), 'sku' => $sku, 'price' => $price, 'track_stock' => true, 'initial_stock' => $stock]]], title: $title)->id)->first();
    $this->sofa = $make('Sofa', 'SOFA', 10_950_000, 2);
    $this->chair = $make('Chair', 'CHAIR', 1_950_000, 3);
    $this->table = $make('Table', 'TABLE', 8_000_000, 0);
    $this->set = $make('Dining Set', 'SET', 18_128_000, 10);
    $this->set->forceFill(['type' => 'bundle'])->save();
});

it('leaves refunded items out of product sales, prorating partial refunds', function () {
    $order = insightOrder([[$this->sofa, 1, 10_950_000, ['refunded_quantity' => 1]], [$this->chair, 4, 1_950_000, ['refunded_quantity' => 1, 'discount_total' => 780_000, 'total' => 7_020_000]]]);
    Refund::query()->create(['order_id' => $order->id, 'amount' => 10_950_000 + 1_755_000, 'status' => 'completed']);
    app(StatsRecorder::class)->recompute('2026-03-10');

    expect(productDay($this->sofa->id))->units_sold->toBe(0)->revenue->toBe(0)
        // 3 of 4 chairs kept: 7.020.000 × 3/4, in whole rupiah
        ->and(productDay($this->chair->id))->units_sold->toBe(3)->revenue->toBe(5_265_000)
        ->and(app(Stats::class)->topProducts('2026-03-10', '2026-03-10'))->toHaveCount(1)
        ->and(app(Stats::class)->topProducts('2026-03-10', '2026-03-10')[0])->toMatchArray(['title' => 'Chair', 'units' => 3, 'revenue' => 'Rp5.265.000'])
        // The sales figures keep the order as placed and take the refund on its own day.
        ->and(DB::table('commerce_stats_daily')->where('date', '2026-03-10')->first())
        ->orders->toBe(1)->items_sold->toBe(5)->gross_sales->toBe(18_750_000)->refunds->toBe(12_705_000);
});

it('counts a bundle per set and its pieces per piece', function () {
    $order = insightOrder([[$this->set, 2, 18_128_000, []]]);
    $line = $order->items()->first();
    $order->items()->create(['parent_id' => $line->id, 'product_id' => $this->table->id, 'name' => 'Table', 'quantity' => 2, 'unit_price' => 0, 'subtotal' => 0, 'total' => 0]);
    $order->items()->create(['parent_id' => $line->id, 'product_id' => $this->chair->id, 'name' => 'Chair', 'quantity' => 12, 'unit_price' => 0, 'subtotal' => 0, 'total' => 0]);
    insightOrder([[$this->chair, 1, 1_950_000, []]], '2026-03-10 11:00:00');
    app(StatsRecorder::class)->recompute('2026-03-10');

    expect(productDay($this->set->id))->units_sold->toBe(2)->revenue->toBe(36_256_000)->bundle_units->toBe(0)
        ->and(productDay($this->chair->id))->units_sold->toBe(1)->revenue->toBe(1_950_000)->bundle_units->toBe(12)
        ->and(productDay($this->table->id))->units_sold->toBe(0)->revenue->toBe(0)->bundle_units->toBe(2)
        ->and(DB::table('commerce_stats_daily')->where('date', '2026-03-10')->value('items_sold'))->toBe(3);   // 2 sets + 1 chair

    $products = insightReport('products');
    expect(array_column($products['columns'], 'key'))->toContain('bundle_units')
        ->and(collect($products['rows'])->firstWhere('product', 'Chair'))->toMatchArray(['units' => 1, 'bundle_units' => 12])
        ->and(collect($products['summary'])->firstWhere('key', 'bundle_units')['value'])->toBe(14);

    // One set comes back: half the pieces stay sold.
    $line->forceFill(['refunded_quantity' => 1])->save();
    app(StatsRecorder::class)->recompute('2026-03-10');
    expect(productDay($this->chair->id))->bundle_units->toBe(6)->units_sold->toBe(1)
        ->and(productDay($this->table->id)->bundle_units)->toBe(1)
        ->and(productDay($this->set->id)->units_sold)->toBe(1);
});

it('hides the bundle column for stores without bundle sales', function () {
    insightOrder([[$this->chair, 1, 1_950_000, []]]);
    app(StatsRecorder::class)->recompute('2026-03-10');
    $products = insightReport('products');

    expect(array_column($products['columns'], 'key'))->not->toContain('bundle_units')
        ->and(array_column($products['summary'], 'key'))->not->toContain('bundle_units');
});

it('counts only paid, processing and completed orders, with discounts, shipping, tax and the unique code', function () {
    // Paid: 2 chairs, 10% voucher, shipping, tax included in prices, a unique transfer code of 119.
    insightOrder([[$this->chair, 2, 1_950_000, []]], attributes: ['discount_total' => 390_000, 'shipping_total' => 150_000, 'tax_total' => 357_748,
        'prices_include_tax' => true, 'total' => 3_900_000 - 390_000 + 150_000 + 119]);
    insightOrder([[$this->sofa, 1, 10_950_000, []]], attributes: ['status' => 'pending', 'payment_status' => 'unpaid']);                       // not paid yet
    insightOrder([[$this->sofa, 1, 10_950_000, []]], attributes: ['status' => 'pending', 'payment_status' => 'awaiting_confirmation']);        // transfer to check
    insightOrder([[$this->sofa, 1, 10_950_000, []]], attributes: ['status' => 'cancelled', 'payment_status' => 'unpaid']);
    insightOrder([[$this->sofa, 1, 10_950_000, []]], attributes: ['status' => 'failed', 'payment_status' => 'failed']);
    insightOrder([[$this->chair, 1, 1_950_000, []]], attributes: ['status' => 'completed', 'payment_status' => 'unpaid']);                     // cash on delivery
    $refunded = insightOrder([[$this->sofa, 1, 10_950_000, ['refunded_quantity' => 1]]], attributes: ['status' => 'refunded', 'payment_status' => 'refunded', 'total' => 10_950_454]);
    Refund::query()->create(['order_id' => $refunded->id, 'amount' => 10_950_454, 'status' => 'completed']);
    app(StatsRecorder::class)->recompute('2026-03-10');

    $totals = app(Stats::class)->totals('2026-03-10', '2026-03-10');
    expect($totals)->toMatchArray([
        'orders' => 3, 'items_sold' => 4,
        'gross_sales' => 3_900_000 + 1_950_000 + 10_950_000,
        // Refunds for goods: the sofa's 10.950.000; its unique code (454) given back wasn't a sale (0.6.67).
        'discounts' => 390_000, 'shipping' => 150_000, 'taxes' => 357_748, 'refunds' => 10_950_000,
        'net_sales' => 3_900_000 + 1_950_000 + 10_950_000 - 390_000 - 10_950_000,
        // What customers paid, less refunds: the included tax isn't added again.
        'total_sales' => (3_660_119 + 1_950_000 + 10_950_454) - 10_950_454,
    ])->and($totals['aov'])->toBe(intdiv($totals['net_sales'], 3))
        ->and(collect(app(Stats::class)->kpis(Period::preset('today')))->firstWhere('key', 'total_sales')['value'])->toBe('Rp5.610.119');
});

it('splits days at midnight in the store timezone', function () {
    config(['app.timezone' => 'Asia/Jakarta']);
    date_default_timezone_set('Asia/Jakarta');
    try {
        // Stored times are the store's local times.
        insightOrder([[$this->chair, 1, 1_950_000, []]], '2026-03-09 23:59:59');
        insightOrder([[$this->chair, 2, 1_950_000, []]], '2026-03-10 00:00:00');
        app(StatsRecorder::class)->rebuild('2026-03-09', '2026-03-10');

        expect(Day::bounds('2026-03-10'))->toBe(['2026-03-10 00:00:00', '2026-03-11 00:00:00'])
            ->and(Day::of(Carbon::parse('2026-03-09 17:30:00', 'UTC')))->toBe('2026-03-10')   // 00:30 in Jakarta
            ->and(DB::table('commerce_stats_daily')->where('date', '2026-03-09')->value('items_sold'))->toBe(1)
            ->and(DB::table('commerce_stats_daily')->where('date', '2026-03-10')->value('items_sold'))->toBe(2);
    } finally {
        date_default_timezone_set('UTC');
    }
});

it('compares calendar presets with the calendar period before', function (string $preset, array $range, array $compare) {
    $this->travelTo('2026-03-11 15:00:00');   // a Wednesday
    $period = Period::preset($preset);

    expect([$period->from, $period->to])->toBe($range)->and([$period->compareFrom, $period->compareTo])->toBe($compare);
})->with([
    'today' => ['today', ['2026-03-11', '2026-03-11'], ['2026-03-10', '2026-03-10']],
    'this week (Monday first)' => ['week', ['2026-03-09', '2026-03-11'], ['2026-03-02', '2026-03-04']],
    'last week' => ['last_week', ['2026-03-02', '2026-03-08'], ['2026-02-23', '2026-03-01']],
    'last 7 days' => ['7d', ['2026-03-05', '2026-03-11'], ['2026-02-26', '2026-03-04']],
    'this month so far' => ['month', ['2026-03-01', '2026-03-11'], ['2026-02-01', '2026-02-11']],
    'last month' => ['last_month', ['2026-02-01', '2026-02-28'], ['2026-01-01', '2026-01-31']],
    'this year so far' => ['year', ['2026-01-01', '2026-03-11'], ['2025-01-01', '2025-03-11']],
]);

it('keeps month comparisons inside short months', function () {
    $this->travelTo('2026-03-31 09:00:00');
    expect([Period::preset('month')->compareFrom, Period::preset('month')->compareTo])->toBe(['2026-02-01', '2026-02-28'])
        ->and(Period::preset('week')->bucket('2026-03-29'))->toBe('2026-03-29')
        ->and((new Period('2026-03-01', '2026-03-31', interval: 'week'))->bucket('2026-03-29'))->toBe('2026-03-23');   // a Sunday belongs to Monday's week
});

it('shows empty ranges as zeros without errors', function () {
    foreach (['sales', 'products', 'categories', 'promotions', 'vouchers', 'customers', 'ctas'] as $key) {
        $result = insightReport($key, '2025-01-01', '2025-01-07');
        expect(collect($result['summary'])->every(fn (array $s) => $s['value'] === 0 || $s['value'] === 0.0))->toBeTrue("{$key} summary")
            ->and(collect($result['summary'])->every(fn (array $s) => $s['change'] === null))->toBeTrue("{$key} change");
    }
    expect(insightReport('sales', '2025-01-01', '2025-01-07')['rows'])->toHaveCount(7)
        ->and(insightReport('promotions', '2025-01-01', '2025-01-07')['rows'])->toBe([])
        ->and(app(Stats::class)->kpis(new Period('2025-01-01', '2025-01-07', '2024-12-25', '2024-12-31'))[2])->toMatchArray(['key' => 'aov', 'raw' => 0, 'change' => null]);
});

it('puts every kind of promotion side by side', function () {
    $welcome = DB::table('commerce_vouchers')->insertGetId(['code' => 'WELCOME10', 'name' => 'Welcome 10%', 'automatic' => false, 'type' => 'percent', 'value' => 10, 'created_at' => now(), 'updated_at' => now()]);
    $auto = DB::table('commerce_vouchers')->insertGetId(['code' => null, 'name' => 'Spend 20jt save 5%', 'automatic' => true, 'type' => 'percent', 'value' => 5, 'created_at' => now(), 'updated_at' => now()]);
    $sale = DB::table('commerce_flash_sales')->insertGetId(['name' => 'Year-End Flash Sale', 'slug' => 'year-end', 'starts_at' => now()->subDay(), 'ends_at' => now()->addDay(), 'created_at' => now(), 'updated_at' => now()]);
    $saleItem = DB::table('commerce_flash_sale_items')->insertGetId(['flash_sale_id' => $sale, 'product_id' => $this->sofa->id, 'discount_type' => 'percent', 'discount_value' => 25, 'created_at' => now(), 'updated_at' => now()]);

    $a = insightOrder([[$this->chair, 2, 1_950_000, []]], attributes: ['discount_total' => 390_000, 'total' => 3_510_000]);
    $a->adjustments()->create(['kind' => 'discount', 'source_type' => 'voucher', 'source_id' => (string) $welcome, 'code' => 'WELCOME10', 'label' => 'x', 'amount' => -390_000]);
    $b = insightOrder([[$this->sofa, 2, 8_212_500, ['flash_sale_item_id' => $saleItem, 'regular_unit_price' => 10_950_000, 'price_source' => ['type' => 'flash_sale', 'id' => $saleItem, 'label' => 'Year-End Flash Sale']]]],
        attributes: ['discount_total' => 821_250, 'total' => 16_425_000 - 821_250]);
    $b->adjustments()->create(['kind' => 'discount', 'source_type' => 'voucher', 'source_id' => (string) $auto, 'code' => null, 'label' => 'x', 'amount' => -821_250]);
    $b->adjustments()->create(['kind' => 'points', 'source_type' => 'points', 'source_id' => '1', 'label' => 'Points', 'amount' => -100_000]);
    insightOrder([[$this->chair, 4, 1_852_500, ['regular_unit_price' => 1_950_000, 'price_source' => ['type' => 'tier', 'id' => $this->chair->id, 'label' => '4']]]]);
    insightOrder([[$this->set, 1, 18_128_000, []]]);
    // Cancelled: none of it counts.
    $c = insightOrder([[$this->chair, 1, 1_950_000, []]], attributes: ['status' => 'cancelled', 'payment_status' => 'unpaid', 'total' => 1_755_000]);
    $c->adjustments()->create(['kind' => 'discount', 'source_type' => 'voucher', 'source_id' => (string) $welcome, 'code' => 'WELCOME10', 'label' => 'x', 'amount' => -195_000]);

    $report = insightReport('promotions');
    $rows = collect($report['rows'])->keyBy('promotion');
    expect($rows->keys()->all())->toBe(['Dining Set', 'Year-End Flash Sale', 'Loyalty points', 'Spend 20jt save 5%', 'Product bulk prices', 'WELCOME10 · Welcome 10%'])
        ->and($rows['Year-End Flash Sale'])->toMatchArray(['type' => 'Flash sale', 'orders' => 1, 'units' => 2, 'discount' => 5_475_000, 'sales' => 16_425_000])
        ->and($rows['Spend 20jt save 5%'])->toMatchArray(['type' => 'Automatic discount', 'orders' => 1, 'units' => null, 'discount' => 821_250, 'sales' => 15_603_750])
        ->and($rows['WELCOME10 · Welcome 10%'])->toMatchArray(['type' => 'Voucher', 'orders' => 1, 'discount' => 390_000, 'sales' => 3_510_000, 'href' => "commerce/vouchers/{$welcome}/edit"])
        ->and($rows['Product bulk prices'])->toMatchArray(['type' => 'Bulk price', 'units' => 4, 'discount' => 390_000, 'sales' => 7_410_000])
        ->and($rows['Loyalty points'])->toMatchArray(['type' => 'Points', 'discount' => 100_000])
        ->and($rows['Dining Set'])->toMatchArray(['type' => 'Bundle', 'units' => 1, 'discount' => null, 'sales' => 18_128_000])
        ->and(collect($report['summary'])->pluck('value', 'key')->all())->toBe(['orders' => 4, 'share' => 100.0, 'discount' => 390_000 + 5_475_000 + 821_250 + 100_000 + 390_000]);

    // The Vouchers report has the automatic discount too (it has no code).
    expect(collect(insightReport('vouchers')['rows'])->pluck('uses', 'code')->all())->toBe(['Automatic' => 1, 'WELCOME10' => 1]);
});

it('counts each customer once, spends after refunds and shows the repeat rate', function () {
    $ani = Customer::query()->create(['email' => 'ani@example.com', 'name' => 'Ani']);
    $budi = Customer::query()->create(['email' => 'budi@example.com', 'name' => 'Budi']);
    $citra = Customer::query()->create(['email' => 'citra@example.com', 'name' => 'Citra']);
    insightOrder([[$this->chair, 1, 1_950_000, []]], '2026-02-01 10:00:00', ['customer_id' => $ani->id]);                     // ordered before
    insightOrder([[$this->chair, 1, 1_950_000, []]], '2026-03-02 10:00:00', ['customer_id' => $ani->id]);
    insightOrder([[$this->chair, 1, 1_950_000, []]], '2026-03-05 10:00:00', ['customer_id' => $ani->id]);
    insightOrder([[$this->chair, 1, 1_950_000, []]], '2026-03-03 10:00:00', ['customer_id' => $budi->id]);
    $returned = insightOrder([[$this->sofa, 1, 10_950_000, []]], '2026-03-04 10:00:00', ['customer_id' => $citra->id, 'status' => 'refunded', 'payment_status' => 'refunded']);
    Refund::query()->create(['order_id' => $returned->id, 'amount' => 10_950_000, 'status' => 'completed']);
    app(StatsRecorder::class)->rebuild('2026-02-01', '2026-03-10');

    $report = insightReport('customers');
    expect(collect($report['summary'])->pluck('value', 'key')->all())->toBe(['customers' => 3, 'new_customers' => 2, 'returning_customers' => 1, 'repeat_rate' => 33.3])
        ->and(collect($report['rows'])->pluck('spent', 'customer')->all())->toBe(['Ani' => 3_900_000, 'Budi' => 1_950_000, 'Citra' => 0]);
});

it('lists what to restock first with recent sales and waiting shoppers', function () {
    $chairVariant = DB::table('commerce_variants')->where('sku', 'CHAIR')->value('id');
    $tableVariant = DB::table('commerce_variants')->where('sku', 'TABLE')->value('id');
    $sofaVariant = DB::table('commerce_variants')->where('sku', 'SOFA')->value('id');
    insightOrder([[$this->chair, 2, 1_950_000, ['variant_id' => $chairVariant]]], '2026-03-01 10:00:00');
    insightOrder([[$this->chair, 9, 1_950_000, ['variant_id' => $chairVariant]]], '2026-01-05 10:00:00');                // older than 30 days
    $set = insightOrder([[$this->set, 1, 18_128_000, []]], '2026-03-02 10:00:00');
    $set->items()->create(['parent_id' => $set->items()->first()->id, 'product_id' => $this->chair->id, 'variant_id' => $chairVariant, 'name' => 'Chair', 'quantity' => 6, 'unit_price' => 0, 'subtotal' => 0, 'total' => 0]);
    foreach (['a@example.com', 'b@example.com'] as $email) {
        DB::table('commerce_stock_alerts')->insert(['product_id' => $this->table->id, 'variant_id' => $tableVariant, 'email' => $email, 'created_at' => now(), 'updated_at' => now()]);
    }
    DB::table('commerce_stock_alerts')->insert(['product_id' => $this->table->id, 'variant_id' => $tableVariant, 'email' => 'old@example.com', 'notified_at' => now(), 'created_at' => now(), 'updated_at' => now()]);

    $report = insightReport('stock');
    expect(array_column($report['rows'], 'sku'))->toBe(['TABLE', 'SOFA', 'CHAIR'])
        ->and($report['rows'][0])->toMatchArray(['stock' => 0, 'status' => 'Out of stock', 'waiting' => 2, 'sold' => 0])
        ->and($report['rows'][2])->toMatchArray(['stock' => 3, 'sold' => 8, 'waiting' => 0])
        ->and(array_column($report['columns'], 'key'))->not->toContain('value')          // no costs entered: no Rp0 stock value
        ->and(collect($report['summary'])->pluck('value', 'key')->all())->toBe(['low' => 2, 'out' => 1, 'waiting' => 2])
        ->and($sofaVariant)->not->toBeNull();
});

it('heals older days whose orders changed without an event, and rebuilds from imported orders', function () {
    $order = insightOrder([[$this->chair, 1, 1_950_000, []]], '2026-02-20 10:00:00', ['created_at' => '2026-03-10 09:00:00']);
    expect(DB::table('commerce_stats_daily')->where('date', '2026-02-20')->exists())->toBeFalse();

    Artisan::call('commerce:stats');
    expect(DB::table('commerce_stats_daily')->where('date', '2026-02-20')->value('orders'))->toBe(1);

    DB::table('commerce_stats_daily')->delete();
    Artisan::call('commerce:stats', ['--rebuild' => true]);
    expect(DB::table('commerce_stats_daily')->min('date'))->toBe('2026-02-20')
        ->and($order->fresh()->placed_at->toDateString())->toBe('2026-02-20');
});
