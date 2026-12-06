<?php

declare(strict_types=1);

namespace Sunrice\Commerce\Orders\Listeners;

use Illuminate\Support\Facades\DB;
use Sunrice\Commerce\Analytics\CountedOrders;
use Sunrice\Commerce\Customers\Models\Customer;
use Sunrice\Commerce\Orders\Events\OrderCancelled;
use Sunrice\Commerce\Orders\Events\OrderPaid;
use Sunrice\Commerce\Orders\Events\OrderPlaced;
use Sunrice\Commerce\Orders\Events\OrderRefunded;
use Sunrice\Commerce\Orders\Events\OrderStatusChanged;

/**
 * The customer's order count and spend, recomputed from their orders that count as sales (so repeats don't
 * double count). Since 0.6.67 these are the reports' orders (Analytics\CountedOrders: paid, or Processing or
 * Completed, so cash on delivery too) and the Customers report's spend (what they paid, points included, less
 * refunds), so the Customers list and the report agree.
 */
class UpdateCustomerStats
{
    public function handle(OrderPaid|OrderPlaced|OrderRefunded|OrderCancelled|OrderStatusChanged $event): void
    {
        if ($event->order->customer_id !== null) {
            $this->refresh($event->order->customer_id);
        }
    }

    public function refresh(int $customerId): void
    {
        $customer = Customer::query()->find($customerId);
        if ($customer === null) {
            return;
        }
        $orders = CountedOrders::query()->where('commerce_orders.customer_id', $customerId);
        $sums = (clone $orders)
            // What points paid counts too (orders' totals are what was left to pay), less what was refunded.
            ->leftJoinSub(DB::table('commerce_order_adjustments')->where('kind', 'points')->groupBy('order_id')->selectRaw('order_id, -sum(amount) as paid'), 'pts', 'pts.order_id', '=', 'commerce_orders.id')
            ->leftJoinSub(DB::table('commerce_refunds')->where('status', 'completed')->groupBy('order_id')->selectRaw('order_id, sum(amount) as refunded'), 'ref', 'ref.order_id', '=', 'commerce_orders.id')
            ->selectRaw('count(*) as orders, coalesce(sum(commerce_orders.total + coalesce(pts.paid, 0) - coalesce(ref.refunded, 0)), 0) as spent,
                min(commerce_orders.placed_at) as first_order, max(commerce_orders.placed_at) as last_order')
            ->first();
        $customer->forceFill([
            'orders_count' => (int) ($sums->orders ?? 0),
            'total_spent' => max(0, (int) ($sums->spent ?? 0)),
            'first_order_at' => $sums->first_order ?? null,
            'last_order_at' => $sums->last_order ?? null,
        ])->save();
    }
}
