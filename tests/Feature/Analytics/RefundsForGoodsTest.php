<?php

declare(strict_types=1);

use Illuminate\Support\Facades\DB;
use Sunrice\Commerce\Analytics\StatsRecorder;
use Sunrice\Commerce\Customers\Models\Customer;
use Sunrice\Commerce\Orders\Listeners\UpdateCustomerStats;
use Sunrice\Commerce\Orders\Models\Refund;

beforeEach(function () {
    buyer();
    $this->travelTo('2026-03-10 12:00:00');
});

function goodsDay(string $date): ?object
{
    return DB::table('commerce_stats_daily')->where('date', $date)->first();
}

it('takes a whole refunded order to zero net sales, not below: shipping and the unique code given back are not sales', function () {
    // 100.000 of goods, 10.000 shipping and a 123 unique code: the shopper paid 110.123.
    $order = makeOrder(['status' => 'processing', 'payment_status' => 'paid', 'subtotal' => 100000, 'shipping_total' => 10000, 'total' => 110123, 'paid_total' => 110123]);
    $this->travelTo('2026-03-12 09:00:00');
    Refund::query()->create(['order_id' => $order->id, 'amount' => 110123, 'status' => 'completed']);
    app(StatsRecorder::class)->rebuild('2026-03-10', '2026-03-12');

    expect(goodsDay('2026-03-10'))->net_sales->toBe(100000)
        ->and(goodsDay('2026-03-12'))->refunds->toBe(100000)->net_sales->toBe(-100000)->total_sales->toBe(-110123);
});

it('counts an order\'s refunds for goods first, then the rest', function () {
    $order = makeOrder(['status' => 'processing', 'payment_status' => 'paid', 'subtotal' => 100000, 'discount_total' => 10000, 'shipping_total' => 10000, 'total' => 100000, 'paid_total' => 100000]);
    $this->travelTo('2026-03-11 09:00:00');
    Refund::query()->create(['order_id' => $order->id, 'amount' => 60000, 'status' => 'completed']);
    $this->travelTo('2026-03-12 09:00:00');
    Refund::query()->create(['order_id' => $order->id, 'amount' => 40000, 'status' => 'completed']);
    app(StatsRecorder::class)->rebuild('2026-03-10', '2026-03-12');

    // Goods sold for 90.000 (100.000 less the 10.000 discount): 60.000 + 30.000 of the refunds.
    expect(goodsDay('2026-03-11'))->refunds->toBe(60000)
        ->and(goodsDay('2026-03-12'))->refunds->toBe(30000)->total_sales->toBe(-40000);
});

it('counts cash on delivery orders in the Customers list as the reports do', function () {
    $customer = Customer::query()->create(['email' => 'cod@example.com', 'name' => 'Cod']);
    // Cash on delivery, not paid yet but Processing: a sale for the reports.
    makeOrder(['customer_id' => $customer->id, 'status' => 'processing', 'payment_status' => 'unpaid', 'subtotal' => 80000, 'total' => 80000]);
    $paid = makeOrder(['customer_id' => $customer->id, 'status' => 'processing', 'payment_status' => 'paid', 'subtotal' => 50000, 'total' => 50000, 'paid_total' => 50000, 'paid_at' => now()]);
    // Not sales: a pending transfer and a cancelled order.
    makeOrder(['customer_id' => $customer->id, 'status' => 'pending', 'payment_status' => 'unpaid', 'subtotal' => 70000, 'total' => 70000]);
    makeOrder(['customer_id' => $customer->id, 'status' => 'cancelled', 'payment_status' => 'unpaid', 'subtotal' => 90000, 'total' => 90000]);
    Refund::query()->create(['order_id' => $paid->id, 'amount' => 20000, 'status' => 'completed']);

    app(UpdateCustomerStats::class)->refresh($customer->id);

    expect($customer->fresh())->orders_count->toBe(2)->total_spent->toBe(110000);
});

it('recounts every customer on commerce:stats --rebuild', function () {
    $customer = Customer::query()->create(['email' => 'old@example.com', 'name' => 'Old']);
    makeOrder(['customer_id' => $customer->id, 'status' => 'completed', 'payment_status' => 'unpaid', 'subtotal' => 30000, 'total' => 30000]);
    $customer->forceFill(['orders_count' => 0, 'total_spent' => 0])->save();

    $this->artisan('commerce:stats', ['--rebuild' => true])->assertSuccessful();

    expect($customer->fresh())->orders_count->toBe(1)->total_spent->toBe(30000);
});
