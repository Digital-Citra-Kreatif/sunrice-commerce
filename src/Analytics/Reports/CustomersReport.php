<?php

declare(strict_types=1);

namespace Sunrice\Commerce\Analytics\Reports;

use Illuminate\Support\Facades\DB;
use Sunrice\Commerce\Analytics\CountedOrders;
use Sunrice\Commerce\Analytics\Day;
use Sunrice\Commerce\Analytics\Period;
use Sunrice\Commerce\Analytics\Stats;

/** Customers: new against returning over time, and the top customers by amount spent. */
class CustomersReport extends Report
{
    public function key(): string
    {
        return 'customers';
    }

    public function label(): string
    {
        return 'Customers';
    }

    public function description(): string
    {
        return 'A customer is new in the period of their first order, and returning when they had ordered before. Spent is after refunds.';
    }

    public function run(Period $period): ReportResult
    {
        $stats = app(Stats::class);
        $series = [];
        foreach ($stats->series($period, ['new_customers', 'returning_customers']) as $date => $values) {
            $series[] = ['date' => max($date, $period->from), ...$values];
        }
        $top = CountedOrders::between($period->from, $period->to)->whereNotNull('commerce_orders.customer_id')
            ->join('commerce_customers as c', 'c.id', '=', 'commerce_orders.customer_id')
            // Spent includes what points paid (orders' totals are what was left to pay).
            ->leftJoinSub(DB::table('commerce_order_adjustments')->where('kind', 'points')->groupBy('order_id')->selectRaw('order_id, -sum(amount) as paid'), 'pts', 'pts.order_id', '=', 'commerce_orders.id')
            // Less what was refunded: a returned sofa isn't money spent.
            ->leftJoinSub(DB::table('commerce_refunds')->where('status', 'completed')->groupBy('order_id')->selectRaw('order_id, sum(amount) as refunded'), 'ref', 'ref.order_id', '=', 'commerce_orders.id')
            ->groupBy('c.id', 'c.name', 'c.email')
            ->selectRaw('c.id, c.name, c.email, count(*) as orders, sum(commerce_orders.total + coalesce(pts.paid, 0) - coalesce(ref.refunded, 0)) as spent, max(commerce_orders.placed_at) as last_order')
            ->orderByDesc('spent')->limit(100)->get();
        $now = $this->counts($period->from, $period->to);
        $before = $period->compares() ? $this->counts((string) $period->compareFrom, (string) $period->compareTo) : null;

        return new ReportResult(
            columns: [self::column('customer', 'Customer'), self::column('email', 'Email'), self::column('orders', 'Orders', 'count'),
                self::column('spent', 'Spent', 'money'), self::column('last_order', 'Last order', 'date')],
            rows: $top->map(fn (object $r) => [
                'customer' => (string) ($r->name ?: $r->email), 'email' => (string) $r->email, 'orders' => (int) $r->orders, 'spent' => (int) $r->spent,
                'last_order' => substr((string) $r->last_order, 0, 10), 'href' => "commerce/customers/{$r->id}",
            ])->all(),
            chart: ['kind' => 'bar', 'xKey' => 'date', 'series' => [['key' => 'new_customers', 'label' => 'New'], ['key' => 'returning_customers', 'label' => 'Returning']], 'data' => $series],
            summary: self::summary($now, $before, ['customers' => ['Customers', 'count'], 'new_customers' => ['New customers', 'count'],
                'returning_customers' => ['Returning customers', 'count'], 'repeat_rate' => ['Ordered more than once', 'percent']]),
        );
    }

    /**
     * Distinct customers who ordered in the range: new (first order in the range) or returning
     * (ordered before), and the share of them with two or more orders in the range. Each person
     * counts once, however many days they ordered (the chart counts per day).
     *
     * @return array{customers: int, new_customers: int, returning_customers: int, repeat_rate: float}
     */
    protected function counts(string $from, string $to): array
    {
        $rows = CountedOrders::between($from, $to)->whereNotNull('commerce_orders.customer_id')
            ->groupBy('commerce_orders.customer_id')->selectRaw('commerce_orders.customer_id, count(*) as orders')->get();
        $ids = $rows->pluck('customer_id')->map(fn ($id) => (int) $id)->all();
        $returning = 0;
        foreach (array_chunk($ids, 500) as $chunk) {
            $returning += CountedOrders::query()->whereIn('commerce_orders.customer_id', $chunk)
                ->where('commerce_orders.placed_at', '<', Day::bounds($from)[0])->distinct()->count('commerce_orders.customer_id');
        }
        $repeat = $rows->filter(fn (object $r) => (int) $r->orders > 1)->count();

        return ['customers' => count($ids), 'new_customers' => count($ids) - $returning, 'returning_customers' => $returning,
            'repeat_rate' => $ids === [] ? 0.0 : round($repeat / count($ids) * 100, 1)];
    }
}
