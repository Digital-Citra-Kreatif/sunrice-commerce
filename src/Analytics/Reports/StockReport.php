<?php

declare(strict_types=1);

namespace Sunrice\Commerce\Analytics\Reports;

use Illuminate\Database\Query\Builder;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\DB;
use Sunrice\Commerce\Analytics\CountedOrders;
use Sunrice\Commerce\Analytics\Day;
use Sunrice\Commerce\Analytics\Period;
use Sunrice\Commerce\Analytics\ProductTitles;
use Sunrice\Commerce\Settings\StoreSettings;

/** Stock now: variants low or out of stock, and the value of stock on hand at cost. */
class StockReport extends Report
{
    public function key(): string
    {
        return 'stock';
    }

    public function label(): string
    {
        return 'Stock';
    }

    public function description(): string
    {
        return 'Variants low or out of stock right now, the least left first. Sold counts the last 30 days; waiting is shoppers who asked to be emailed when it\'s back.';
    }

    public function feature(): ?string
    {
        return 'inventory';
    }

    public function usesDates(): bool
    {
        return false;
    }

    public function run(Period $period): ReportResult
    {
        $threshold = (int) app(StoreSettings::class)->get('catalog.low_stock_threshold', 5);
        $tracked = fn (): Builder => DB::table('commerce_variants as v')->join('commerce_products as p', 'p.id', '=', 'v.product_id')
            ->whereNull('v.deleted_at')->whereNull('p.removed_at')->where('v.active', true)->where('v.track_stock', true);
        $low = 'v.stock_quantity <= COALESCE(v.low_stock_threshold, ?)';
        $rows = $tracked()->whereRaw($low, [$threshold])->orderBy('v.stock_quantity')->limit(500)
            ->get(['v.id', 'v.product_id', 'v.sku', 'v.title', 'v.stock_quantity', 'v.cost']);
        $titles = ProductTitles::for($rows->pluck('product_id')->map(fn ($id) => (int) $id)->all());
        $ids = $rows->pluck('id')->map(fn ($id) => (int) $id)->all();
        $sold = $this->sold($ids);
        // Shoppers who asked to be emailed when it's back and haven't been yet.
        $waiting = $ids === [] ? [] : DB::table('commerce_stock_alerts')->whereIn('variant_id', $ids)->whereNull('notified_at')
            ->groupBy('variant_id')->selectRaw('variant_id, count(*) as n')->pluck('n', 'variant_id')->map(fn ($n) => (int) $n)->all();
        $costed = $tracked()->whereNotNull('v.cost')->exists();
        $value = (int) $tracked()->where('v.stock_quantity', '>', 0)->whereNotNull('v.cost')->sum(DB::raw('v.stock_quantity * v.cost'));
        $out = (int) $tracked()->where('v.stock_quantity', '<=', 0)->count();
        $lowCount = (int) $tracked()->where('v.stock_quantity', '>', 0)->whereRaw($low, [$threshold])->count();

        $list = $rows->map(fn (object $r) => [
            'product' => $titles[(int) $r->product_id]['title'] ?? "Product #{$r->product_id}", 'variant' => (string) $r->title, 'sku' => (string) $r->sku,
            'stock' => (int) $r->stock_quantity, 'status' => (int) $r->stock_quantity <= 0 ? __('Out of stock') : __('Low'),
            'sold' => $sold[(int) $r->id] ?? 0, 'waiting' => $waiting[(int) $r->id] ?? 0,
            'value' => $r->cost !== null ? max(0, (int) $r->stock_quantity) * (int) $r->cost : null,
            'href' => 'commerce/inventory?search='.rawurlencode((string) ($r->sku ?: $r->title)),
        ])->all();
        // What to restock first: the least left, then the most wanted (waiting shoppers, recent sales).
        usort($list, fn (array $a, array $b) => [max(0, $a['stock']), -$a['waiting'], -$a['sold']] <=> [max(0, $b['stock']), -$b['waiting'], -$b['sold']]);

        return new ReportResult(
            columns: [self::column('product', 'Product'), self::column('variant', 'Variant'), self::column('sku', 'SKU'),
                self::column('stock', 'In stock', 'count'), self::column('status', 'Status'),
                self::column('sold', 'Sold in last 30 days', 'count'), self::column('waiting', 'Waiting for restock', 'count'),
                ...($costed ? [self::column('value', 'Value at cost', 'money')] : [])],
            rows: $list,
            summary: self::summary(['low' => $lowCount, 'out' => $out, 'waiting' => array_sum($waiting), ...($costed ? ['value' => $value] : [])], null, [
                'low' => ['Low on stock', 'count'], 'out' => ['Out of stock', 'count'], 'waiting' => ['Shoppers waiting for restock', 'count'],
                ...($costed ? ['value' => ['Stock value at cost', 'money']] : []),
            ]),
        );
    }

    /**
     * Units of each variant sold in the last 30 days (counted orders, refunds left out),
     * pieces sold inside bundles included.
     *
     * @param  array<int, int>  $variantIds
     * @return array<int, int> variant id => units
     */
    protected function sold(array $variantIds): array
    {
        if ($variantIds === []) {
            return [];
        }
        $today = Day::of(now());
        $orders = CountedOrders::between(Carbon::parse($today)->subDays(29)->toDateString(), $today)->select('commerce_orders.id');
        $lines = DB::table('commerce_order_items as i')->leftJoin('commerce_order_items as parent', 'parent.id', '=', 'i.parent_id')
            ->whereIn('i.variant_id', $variantIds)->whereIn('i.order_id', $orders)
            ->get(['i.variant_id', 'i.parent_id', 'i.quantity', 'i.refunded_quantity', 'parent.quantity as sets', 'parent.refunded_quantity as sets_refunded']);
        $out = [];
        foreach ($lines as $line) {
            $units = $line->parent_id === null
                ? max(0, (int) $line->quantity - (int) $line->refunded_quantity)
                : ((int) $line->sets > 0 ? intdiv((int) $line->quantity * max(0, (int) $line->sets - (int) $line->sets_refunded), (int) $line->sets) : 0);
            $out[(int) $line->variant_id] = ($out[(int) $line->variant_id] ?? 0) + $units;
        }

        return $out;
    }
}
