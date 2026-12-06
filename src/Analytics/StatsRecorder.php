<?php

declare(strict_types=1);

namespace Sunrice\Commerce\Analytics;

use Illuminate\Database\Query\Builder;
use Illuminate\Support\Facades\DB;

/**
 * Recomputes one day of commerce_stats_daily and the sales columns of
 * commerce_product_stats_daily from orders and refunds (ARCHITECTURE.md
 * §20). Idempotent: running it twice, or out of order, gives the same
 * rows. Counters (views, clicks, carts) are left alone.
 */
class StatsRecorder
{
    public function recompute(string $date): void
    {
        [$from, $to] = Day::bounds($date);
        $orders = CountedOrders::query()->where('placed_at', '>=', $from)->where('placed_at', '<', $to);

        $sums = (clone $orders)->selectRaw('count(*) as orders, coalesce(sum(subtotal), 0) as gross, coalesce(sum(discount_total), 0) as discounts,
            coalesce(sum(shipping_total), 0) as shipping, coalesce(sum(tax_total), 0) as taxes, coalesce(sum(fee_total), 0) as fees, coalesce(sum(total), 0) as total')->first();
        $products = $this->products($orders);
        $items = (int) DB::table('commerce_order_items')->whereNull('parent_id')->whereIn('order_id', (clone $orders)->select('id'))->sum('quantity');
        // Refunds count on the day they were made.
        $refunds = (int) DB::table('commerce_refunds')->where('status', 'completed')
            ->where('created_at', '>=', $from)->where('created_at', '<', $to)
            ->whereIn('order_id', CountedOrders::query()->select('id'))->sum('amount');
        // Paid with loyalty points: part of what customers paid, though not part of the orders' remaining totals.
        $points = -(int) DB::table('commerce_order_adjustments')->where('kind', 'points')->whereIn('order_id', (clone $orders)->select('id'))->sum('amount');
        [$new, $returning] = $this->customers($orders, $from);
        $quotes = DB::table('commerce_orders')->where('type', 'quote')->whereNull('deleted_at')
            ->where('created_at', '>=', $from)->where('created_at', '<', $to)->count();

        $gross = (int) $sums->gross;
        $discounts = (int) $sums->discounts;
        $row = [
            'orders' => (int) $sums->orders, 'items_sold' => $items, 'gross_sales' => $gross, 'discounts' => $discounts, 'refunds' => $refunds,
            'net_sales' => $gross - $discounts - $refunds, 'shipping' => (int) $sums->shipping, 'taxes' => (int) $sums->taxes, 'fees' => (int) $sums->fees,
            // What customers paid, less refunds (taxes are already inside when prices include them).
            'total_sales' => (int) $sums->total + $points - $refunds,
            'new_customers' => $new, 'returning_customers' => $returning, 'quotes_requested' => $quotes,
        ];

        DB::transaction(function () use ($date, $row, $products): void {
            $now = now();
            DB::table('commerce_stats_daily')->upsert([['date' => $date, ...$row, 'created_at' => $now, 'updated_at' => $now]], ['date'], [...array_keys($row), 'updated_at']);
            DB::table('commerce_product_stats_daily')->where('date', $date)->whereNotIn('product_id', array_keys($products))
                ->where(fn ($q) => $q->where('units_sold', '>', 0)->orWhere('revenue', '!=', 0)->orWhere('bundle_units', '>', 0))
                ->update(['units_sold' => 0, 'revenue' => 0, 'bundle_units' => 0]);
            if ($products !== []) {
                DB::table('commerce_product_stats_daily')->upsert(array_map(fn (int $id, array $p) => [
                    'date' => $date, 'product_id' => $id, 'units_sold' => $p['units'], 'revenue' => $p['revenue'], 'bundle_units' => $p['bundle_units'],
                ], array_keys($products), $products), ['date', 'product_id'], ['units_sold', 'revenue', 'bundle_units']);
            }
        });
    }

    /**
     * Each product's units and revenue in the day's orders, less what was
     * refunded (a returned item didn't sell), and the units of it sold as
     * a piece of a bundle (a set of 1 table + 6 chairs sells 6 chairs).
     *
     * @return array<int, array{units: int, revenue: int, bundle_units: int}> product id => figures
     */
    protected function products(Builder $orders): array
    {
        $lines = DB::table('commerce_order_items as i')->leftJoin('commerce_order_items as parent', 'parent.id', '=', 'i.parent_id')
            ->whereNotNull('i.product_id')->whereIn('i.order_id', (clone $orders)->select('id'))
            ->get(['i.product_id', 'i.parent_id', 'i.quantity', 'i.refunded_quantity', 'i.total', 'parent.quantity as parent_quantity', 'parent.refunded_quantity as parent_refunded']);
        $out = [];
        foreach ($lines as $line) {
            $id = (int) $line->product_id;
            $out[$id] ??= ['units' => 0, 'revenue' => 0, 'bundle_units' => 0];
            if ($line->parent_id !== null) {
                // A piece: its share of the sets that weren't refunded.
                $sets = (int) $line->parent_quantity;
                $out[$id]['bundle_units'] += $sets > 0 ? intdiv((int) $line->quantity * max(0, $sets - (int) $line->parent_refunded), $sets) : 0;

                continue;
            }
            $quantity = (int) $line->quantity;
            $kept = max(0, $quantity - (int) $line->refunded_quantity);
            $out[$id]['units'] += $kept;
            $out[$id]['revenue'] += $quantity > 0 ? (int) round((int) $line->total * $kept / $quantity) : (int) $line->total;
        }

        return $out;
    }

    /** Recomputes every day from $from to $to (inclusive); returns the number of days. */
    public function rebuild(string $from, string $to): int
    {
        $days = Day::range($from, $to);
        foreach ($days as $day) {
            $this->recompute($day);
        }

        return count($days);
    }

    /**
     * Customers ordering that day: new when it is their first counted order, else returning.
     *
     * @return array{0: int, 1: int}
     */
    protected function customers(Builder $orders, string $from): array
    {
        $ids = (clone $orders)->whereNotNull('customer_id')->distinct()->pluck('customer_id')->all();
        if ($ids === []) {
            return [0, 0];
        }
        $new = 0;
        foreach (array_chunk($ids, 500) as $chunk) {
            $new += DB::query()->fromSub(CountedOrders::query()->whereIn('customer_id', $chunk)->groupBy('customer_id')
                ->havingRaw('min(placed_at) >= ?', [$from])->select('customer_id'), 'first_orders')->count();
        }

        return [$new, count($ids) - $new];
    }
}
