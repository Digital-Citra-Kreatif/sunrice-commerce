<?php

declare(strict_types=1);

use Illuminate\Support\Facades\DB;
use Inertia\Testing\AssertableInertia;
use Sunrice\Admin\Actions\Preferences\SetPanelLanguage;
use Sunrice\Admin\Panel;
use Sunrice\Commerce\Admin\Dashboard\DashboardCards;
use Sunrice\Commerce\Admin\Dashboard\StoreCard;
use Sunrice\Commerce\Analytics\StatsRecorder;
use Sunrice\Commerce\Features\Actions\ToggleFeature;
use Sunrice\Commerce\Features\Features;
use Sunrice\Commerce\Settings\StoreSettings;

beforeEach(function () {
    $this->travelTo('2026-03-10 12:00:00');
    $this->mug = checkoutStore();
});

function widgetPaidOrder(int $productId, int $total, string $placedAt, int $quantity = 1): void
{
    $order = makeOrder([
        'status' => 'processing',
        'payment_status' => 'paid',
        'subtotal' => $total,
        'total' => $total,
        'paid_total' => $total,
        'placed_at' => $placedAt,
        'created_at' => $placedAt,
    ]);
    $order->items()->create([
        'product_id' => $productId,
        'name' => 'Mug',
        'quantity' => $quantity,
        'unit_price' => intdiv($total, $quantity),
        'subtotal' => $total,
        'total' => $total,
    ]);
}

it('shows honest sales context on quiet days, zero-base days, and busy days', function () {
    $product = (int) $this->mug->product_id;
    $manager = actingAsUserWith(['commerce.dashboard.view']);

    // Quiet stretch: 0 today, 0 yesterday, 0 last 7 days.
    expect(StoreCard::data($manager))->toBe([
        'value' => 'Rp0',
        'delta' => null,
        'trend' => null,
        'description' => '0 orders today · No sales in the last 7 days',
    ]);

    // Quiet day after sales yesterday and earlier in the week: no misleading -100%.
    widgetPaidOrder($product, 250000, '2026-03-09 10:00:00');
    widgetPaidOrder($product, 1200000, '2026-03-06 10:00:00');
    app(StatsRecorder::class)->rebuild('2026-03-04', '2026-03-10');

    expect(StoreCard::data($manager))->toBe([
        'value' => 'Rp0',
        'delta' => 'Yesterday: Rp250.000',
        'trend' => null,
        'description' => '0 orders today · Rp1.450.000 last 7 days',
    ]);

    // Busy day: up vs yesterday.
    widgetPaidOrder($product, 375000, '2026-03-10 09:00:00');
    app(StatsRecorder::class)->recompute('2026-03-10');

    expect(StoreCard::data($manager))->toBe([
        'value' => 'Rp375.000',
        'delta' => '+50% vs yesterday',
        'trend' => 'up',
        'description' => '1 order today · Rp1.825.000 last 7 days',
    ]);

    // Same as yesterday.
    DB::table('commerce_stats_daily')->where('date', '2026-03-09')->update(['total_sales' => 375000]);
    expect(StoreCard::data($manager)['delta'])->toBe('Same as yesterday')
        ->and(StoreCard::data($manager)['trend'])->toBeNull();

    // Still below yesterday (in-progress day): show neutral yesterday amount, no red negative percentage.
    DB::table('commerce_stats_daily')->where('date', '2026-03-09')->update(['total_sales' => 500000]);
    expect(StoreCard::data($manager)['delta'])->toBe('Yesterday: Rp500.000')
        ->and(StoreCard::data($manager)['trend'])->toBeNull();

    // First sales after Rp0 yesterday: no percentage when base is zero.
    DB::table('commerce_stats_daily')->where('date', '2026-03-09')->update(['total_sales' => 0]);
    expect(StoreCard::data($manager)['delta'])->toBe('Up from Rp0 yesterday')
        ->and(StoreCard::data($manager)['trend'])->toBe('up');

    // Refunds exceeding sales over the last 7 days: preserve negative total instead of showing "No sales".
    DB::table('commerce_stats_daily')->delete();
    DB::table('commerce_stats_daily')->insert([
        'date' => '2026-03-10',
        'orders' => 0,
        'total_sales' => -150000,
        'created_at' => now(),
        'updated_at' => now(),
    ]);
    expect(StoreCard::data($manager))->toBe([
        'value' => '-Rp150.000',
        'delta' => 'Yesterday: Rp0',
        'trend' => 'down',
        'description' => '0 orders today · -Rp150.000 last 7 days',
    ]);
});

it('uses the store timezone for today and yesterday', function () {
    config(['commerce.timezone' => 'Asia/Jakarta']);
    // 2026-03-09 18:00:00 UTC is 2026-03-10 01:00:00 WIB (today in Jakarta).
    $this->travelTo('2026-03-09 18:00:00');
    widgetPaidOrder((int) $this->mug->product_id, 150000, '2026-03-09 17:30:00'); // 00:30 WIB on Mar 10
    app(StatsRecorder::class)->rebuild('2026-03-08', '2026-03-10');
    $manager = actingAsUserWith(['commerce.dashboard.view']);

    expect(StoreCard::data($manager)['value'])->toBe('Rp150.000')
        ->and(StoreCard::data($manager)['description'])->toBe('1 order today · Rp150.000 last 7 days');
});

it('lists non-zero to-dos most urgent first with low stock less prominent and hides zero-count items', function () {
    app(ToggleFeature::class)->handle('manual_payments', true);
    app(ToggleFeature::class)->handle('marketing', true);
    app(Features::class)->flush();

    // 1 payment confirmation to verify
    $orderForPayment = makeOrder(['status' => 'pending', 'payment_status' => 'unpaid', 'total' => 100000]);
    DB::table('commerce_payment_confirmations')->insert([
        'order_id' => $orderForPayment->id,
        'status' => 'submitted',
        'sender_name' => 'Budi',
        'amount' => 100000,
        'transferred_at' => now(),
        'created_at' => now(),
        'updated_at' => now(),
    ]);

    // 2 orders to ship
    makeOrder(['status' => 'processing', 'fulfillment_status' => 'unfulfilled', 'total' => 50000]);
    makeOrder(['status' => 'processing', 'fulfillment_status' => 'partially_shipped', 'total' => 75000]);

    // 1 low-stock variant (leave quotes and missed campaigns at 0)
    $this->mug->update(['track_stock' => true, 'stock_quantity' => 2, 'low_stock_threshold' => 5]);

    $manager = actingAsUserWith([
        'commerce.dashboard.view',
        'commerce.payments.verify',
        'commerce.orders.view',
        'commerce.quotes.respond',
        'commerce.marketing.manage',
        'commerce.inventory.view',
    ]);

    $todo = StoreCard::todoData($manager);

    expect($todo['count'])->toBe(4)
        ->and($todo['rows'])->toHaveCount(3)
        ->and($todo['rows'][0])->toMatchArray([
            'title' => 'Payment confirmations to verify',
            'meta' => 'Urgent · Verify bank transfers',
            'url' => 'commerce/confirmations',
            'badge' => '1',
            'tone' => 'danger',
        ])
        ->and($todo['rows'][1])->toMatchArray([
            'title' => 'Orders to ship',
            'meta' => 'Action needed · Ready to pack and ship',
            'url' => 'commerce/orders?filters[type]=order&filters[status]=processing&filters[fulfillment]=unfulfilled,partially_shipped',
            'badge' => '2',
            'tone' => 'warning',
        ])
        ->and($todo['rows'][2])->toMatchArray([
            'title' => 'Variants low on stock',
            'meta' => 'Inventory · Restock when ready',
            'url' => 'commerce/inventory?filters[stock]=low',
            'badge' => '1',
            'tone' => 'neutral',
        ]);
});

it('shows a calm empty state when nothing needs doing and respects permissions', function () {
    makeOrder(['status' => 'processing', 'fulfillment_status' => 'unfulfilled', 'total' => 50000]);
    $this->mug->update(['track_stock' => true, 'stock_quantity' => 1, 'low_stock_threshold' => 5]);

    // User with dashboard access only sees no to-do rows.
    $viewer = actingAsUserWith(['commerce.dashboard.view']);
    expect(StoreCard::todoData($viewer))->toBe(['count' => 0, 'rows' => []]);

    // User with only inventory permission sees only low stock.
    $stockClerk = actingAsUserWith(['commerce.dashboard.view', 'commerce.inventory.view'], 'stock@example.com');
    expect(StoreCard::todoData($stockClerk)['rows'])->toHaveCount(1)
        ->and(StoreCard::todoData($stockClerk)['rows'][0]['title'])->toBe('Variants low on stock');

    // Editor without commerce.dashboard.view sees neither widget.
    $editor = actingAsUserWith(['sunrice.access'], 'editor@example.com');
    $widgets = collect(app(Panel::class)->getWidgets())->keyBy('key');
    expect($widgets['commerce.store']->isVisibleTo($editor))->toBeFalse()
        ->and($widgets['commerce.store-todo']->isVisibleTo($editor))->toBeFalse();
});

it('hides the sales stat widget when analytics is off while keeping the to-do list', function () {
    app(ToggleFeature::class)->handle('analytics', false);
    app(Features::class)->flush();
    $manager = actingAsUserWith(['commerce.dashboard.view', 'commerce.orders.view']);

    $widgets = collect(app(Panel::class)->getWidgets())->keyBy('key');
    expect($widgets['commerce.store']->isVisibleTo($manager))->toBeFalse()
        ->and($widgets['commerce.store-todo']->isVisibleTo($manager))->toBeTrue();
});

it('keeps extension to-dos working via DashboardCards::addTodo', function () {
    $this->mug->update(['track_stock' => true, 'stock_quantity' => 1, 'low_stock_threshold' => 5]);
    app(DashboardCards::class)->addTodo('rentals_overdue', fn () => [
        'label' => 'Overdue rentals',
        'count' => 3,
        'href' => 'commerce/rentals?status=overdue',
    ]);
    $manager = actingAsUserWith(['commerce.dashboard.view', 'commerce.inventory.view']);

    $rows = StoreCard::todoData($manager)['rows'];
    // Default extension priority (50) sits above low_stock (90).
    expect($rows)->toHaveCount(2)
        ->and($rows[0])->toMatchArray([
            'title' => 'Overdue rentals',
            'url' => 'commerce/rentals?status=overdue',
            'badge' => '3',
            'tone' => 'warning',
        ])
        ->and($rows[1]['title'])->toBe('Variants low on stock');
});

it('translates every widget label into Indonesian without mixing languages', function () {
    config(['sunrice-admin.locales' => ['en' => 'English', 'id' => 'Bahasa Indonesia']]);
    app(ToggleFeature::class)->handle('manual_payments', true);
    app(Features::class)->flush();

    widgetPaidOrder((int) $this->mug->product_id, 250000, '2026-03-09 10:00:00');
    app(StatsRecorder::class)->rebuild('2026-03-04', '2026-03-10');

    $pending = makeOrder(['status' => 'pending', 'payment_status' => 'unpaid', 'total' => 100000]);
    DB::table('commerce_payment_confirmations')->insert([
        'order_id' => $pending->id,
        'status' => 'submitted',
        'sender_name' => 'Budi',
        'amount' => 100000,
        'transferred_at' => now(),
        'created_at' => now(),
        'updated_at' => now(),
    ]);
    $this->mug->update(['track_stock' => true, 'stock_quantity' => 1, 'low_stock_threshold' => 5]);

    $user = actingAsSuperAdmin();
    app(SetPanelLanguage::class)->handle($user, 'id');

    $this->get('/admin')->assertOk()->assertInertia(fn (AssertableInertia $page) => $page
        ->where('widgets', fn ($widgets) => collect($widgets)->firstWhere('key', 'commerce.store')['title'] === 'Penjualan hari ini'
            && collect($widgets)->firstWhere('key', 'commerce.store')['link']['label'] === 'Dasbor toko'
            && collect($widgets)->firstWhere('key', 'commerce.store-todo')['title'] === 'Tugas toko'
            && collect($widgets)->firstWhere('key', 'commerce.store-todo')['empty'] === 'Semua beres — tidak ada yang perlu ditangani.')
        ->loadDeferredProps('widgets-commerce', fn (AssertableInertia $page) => $page
            ->where('widget_commerce_store.ok', true)
            ->where('widget_commerce_store.data.value', 'Rp0')
            ->where('widget_commerce_store.data.delta', 'Kemarin: Rp250.000')
            ->where('widget_commerce_store.data.description', '0 pesanan hari ini · Rp250.000 7 hari terakhir')
            ->where('widget_commerce_store__todo.ok', true)
            ->where('widget_commerce_store__todo.data.rows.0.title', 'Konfirmasi pembayaran yang perlu dicek')
            ->where('widget_commerce_store__todo.data.rows.0.meta', 'Mendesak · Cek transfer masuk')
            ->where('widget_commerce_store__todo.data.rows.1.title', 'Pesanan untuk dikirim')
            ->where('widget_commerce_store__todo.data.rows.1.meta', 'Perlu tindakan · Siap dikemas dan dikirim')
            ->where('widget_commerce_store__todo.data.rows.2.title', 'Varian dengan stok menipis')
            ->where('widget_commerce_store__todo.data.rows.2.meta', 'Stok · Isi ulang saat siap')));
});

it('keeps dashboard widget queries cheap (1 for sales, at most 5 for built-in to-dos)', function () {
    app(ToggleFeature::class)->handle('manual_payments', true);
    app(ToggleFeature::class)->handle('marketing', true);
    app(Features::class)->flush();

    $manager = actingAsUserWith([
        'commerce.dashboard.view',
        'commerce.payments.verify',
        'commerce.orders.view',
        'commerce.quotes.respond',
        'commerce.marketing.manage',
        'commerce.inventory.view',
    ]);

    // Warm settings/features/permissions caches as a normal dashboard request already has them loaded.
    app(Features::class)->active('analytics');
    app(StoreSettings::class)->get('general.currency', []);
    $manager->can('commerce.dashboard.view');

    DB::enableQueryLog();
    DB::flushQueryLog();
    StoreCard::data($manager);
    $salesQueries = count(DB::getQueryLog());

    DB::flushQueryLog();
    StoreCard::todoData($manager);
    $todoQueries = count(DB::getQueryLog());
    DB::disableQueryLog();

    expect($salesQueries)->toBe(1)
        ->and($todoQueries)->toBeLessThanOrEqual(5);
});

it('opens the exact counted orders from the Orders to ship link including partially shipped orders', function () {
    $unfulfilled = makeOrder(['status' => 'processing', 'fulfillment_status' => 'unfulfilled', 'total' => 50000]);
    $partial = makeOrder(['status' => 'processing', 'fulfillment_status' => 'partially_shipped', 'total' => 75000]);
    makeOrder(['status' => 'processing', 'fulfillment_status' => 'shipped', 'total' => 90000]);
    makeOrder(['status' => 'pending', 'fulfillment_status' => 'unfulfilled', 'total' => 40000]);

    $manager = actingAsUserWith(['commerce.dashboard.view', 'commerce.orders.view']);
    $row = collect(StoreCard::todoData($manager)['rows'])->firstWhere('title', 'Orders to ship');

    expect($row)->not->toBeNull()
        ->and($row['badge'])->toBe('2');

    // Following the row's link lists both the unfulfilled and partially shipped orders.
    $this->get('/admin/'.$row['url'])->assertOk()->assertInertia(fn (AssertableInertia $page) => $page
        ->where('rows.total', 2)
        ->has('rows.data', 2)
        ->where('rows.data', fn ($rows) => collect($rows)->pluck('id')->sort()->values()->all() === collect([$unfulfilled->id, $partial->id])->sort()->values()->all()));

    // Single-value Shipping filter links keep working as before.
    $this->get('/admin/commerce/orders?filters[status]=processing&filters[fulfillment]=unfulfilled')
        ->assertOk()
        ->assertInertia(fn (AssertableInertia $page) => $page->where('rows.total', 1)->where('rows.data.0.id', $unfulfilled->id));

    $this->get('/admin/commerce/orders?filters[status]=processing&filters[fulfillment]=partially_shipped')
        ->assertOk()
        ->assertInertia(fn (AssertableInertia $page) => $page->where('rows.total', 1)->where('rows.data.0.id', $partial->id));
});
