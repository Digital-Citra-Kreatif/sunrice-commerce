<?php

declare(strict_types=1);

namespace Sunrice\Commerce\Analytics\Reports;

use Illuminate\Support\Facades\DB;
use Sunrice\Commerce\Analytics\CountedOrders;
use Sunrice\Commerce\Analytics\Period;
use Sunrice\Commerce\Analytics\ProductTitles;

/**
 * Promotions: every kind of deal side by side, so a store can see which one worked: voucher
 * codes and automatic discounts, flash sales, bulk prices (product tiers and pricing rules),
 * bundles and loyalty points. Sales are what the promotion's orders paid (order-level deals:
 * vouchers, points) or what its items brought in (item-level deals). Refunded items are left out
 * of item-level deals.
 */
class PromotionsReport extends Report
{
    public function key(): string
    {
        return 'promotions';
    }

    public function label(): string
    {
        return 'Promotions';
    }

    public function description(): string
    {
        return 'Every deal side by side. Sales: what the orders paid for vouchers and points, or what the items brought in for flash sales, bulk prices and bundles. One order can use several deals.';
    }

    public function run(Period $period): ReportResult
    {
        [$rows, $now] = $this->compute($period->from, $period->to);
        $before = $period->compares() ? $this->compute((string) $period->compareFrom, (string) $period->compareTo)[1] : null;

        return new ReportResult(
            columns: [self::column('promotion', 'Promotion'), self::column('type', 'Type'), self::column('orders', 'Orders', 'count'),
                self::column('units', 'Units', 'count'), self::column('discount', 'Discount given', 'money'), self::column('sales', 'Sales', 'money')],
            rows: $rows,
            chart: $rows === [] ? null : ['kind' => 'bar', 'xKey' => 'promotion', 'series' => [['key' => 'sales', 'label' => 'Sales']],
                'data' => array_map(fn (array $r) => ['promotion' => $r['promotion'], 'sales' => $r['sales']], array_slice($rows, 0, 10))],
            summary: self::summary($now, $before, [
                'orders' => ['Orders with a promotion', 'count'], 'share' => ['Share of all orders', 'percent'], 'discount' => ['Discount given', 'money'],
            ]),
        );
    }

    /**
     * @return array{0: array<int, array<string, mixed>>, 1: array{orders: int, share: float, discount: int}}
     */
    protected function compute(string $from, string $to): array
    {
        $orders = CountedOrders::between($from, $to);
        /** @var array<string, array{promotion: string, type: string, orders: array<int, true>, units: int|null, discount: int|null, sales: int, href: string|null}> $rows */
        $rows = [];
        $add = function (string $key, string $promotion, string $type, ?string $href) use (&$rows): void {
            $rows[$key] ??= ['promotion' => $promotion, 'type' => $type, 'orders' => [], 'units' => null, 'discount' => null, 'sales' => 0, 'href' => $href];
        };

        // Order-level: vouchers, automatic discounts and points, once per order.
        $adjustments = DB::table('commerce_order_adjustments as a')->join('commerce_orders as o', 'o.id', '=', 'a.order_id')
            ->whereIn('a.order_id', (clone $orders)->select('commerce_orders.id'))
            ->where(fn ($q) => $q->where('a.source_type', 'voucher')->orWhere('a.kind', 'points'))
            ->groupBy('a.source_type', 'a.source_id', 'a.code', 'a.kind', 'a.order_id', 'o.total')
            ->selectRaw('a.source_type, a.source_id, a.code, a.kind, a.order_id, o.total, sum(a.amount) as amount')->get();
        $vouchers = DB::table('commerce_vouchers')->whereIn('id', $adjustments->pluck('source_id')->filter()->unique()->all())
            ->get(['id', 'code', 'name', 'automatic'])->keyBy('id');
        foreach ($adjustments as $a) {
            if ($a->kind === 'points') {
                $key = 'points';
                $add($key, __('Loyalty points'), __('Points'), null);
            } else {
                $voucher = $a->source_id !== null ? $vouchers->get((int) $a->source_id) : null;
                $key = $voucher !== null ? "voucher:{$voucher->id}" : 'code:'.$a->code;
                $automatic = $voucher !== null && (bool) $voucher->automatic;
                $name = $voucher !== null ? trim(($automatic ? '' : ((string) ($voucher->code ?: $a->code)).' · ').(string) $voucher->name, ' ·') : (string) $a->code;
                $add($key, $name, $automatic ? __('Automatic discount') : __('Voucher'), $voucher !== null ? "commerce/vouchers/{$voucher->id}/edit" : null);
            }
            if (! isset($rows[$key]['orders'][(int) $a->order_id])) {
                $rows[$key]['sales'] += (int) $a->total;
            }
            $rows[$key]['orders'][(int) $a->order_id] = true;
            $rows[$key]['discount'] = ($rows[$key]['discount'] ?? 0) + abs((int) $a->amount);
        }

        // Item-level: flash sales, bulk prices and bundles.
        $lines = DB::table('commerce_order_items as i')->leftJoin('commerce_products as p', 'p.id', '=', 'i.product_id')
            ->leftJoin('commerce_flash_sale_items as fi', 'fi.id', '=', 'i.flash_sale_item_id')
            ->whereNull('i.parent_id')->whereIn('i.order_id', (clone $orders)->select('commerce_orders.id'))
            ->where(fn ($q) => $q->whereNotNull('i.flash_sale_item_id')->orWhere('p.type', 'bundle')->orWhereIn('i.price_source->type', ['tier', 'price_rule']))
            ->get(['i.order_id', 'i.product_id', 'i.quantity', 'i.refunded_quantity', 'i.unit_price', 'i.regular_unit_price', 'i.total', 'i.price_source', 'p.type as product_type', 'fi.flash_sale_id']);
        $sales = DB::table('commerce_flash_sales')->whereIn('id', $lines->pluck('flash_sale_id')->filter()->unique()->all())->pluck('name', 'id');
        $source = fn (object $line): array => is_array($decoded = json_decode((string) $line->price_source, true)) ? $decoded : [];
        $ruleIds = $lines->map(fn (object $l) => ($source($l)['type'] ?? null) === 'price_rule' ? (int) ($source($l)['id'] ?? 0) : null)->filter()->unique()->all();
        $rules = DB::table('commerce_price_rules')->whereIn('id', $ruleIds)->pluck('name', 'id');
        $bundles = ProductTitles::for($lines->where('product_type', 'bundle')->pluck('product_id')->map(fn ($id) => (int) $id)->unique()->values()->all());
        foreach ($lines as $line) {
            $price = $source($line);
            if ($line->flash_sale_id !== null) {
                $key = "flash:{$line->flash_sale_id}";
                $add($key, (string) ($sales[(int) $line->flash_sale_id] ?? ($price['label'] ?? __('Flash sale'))), __('Flash sale'), "commerce/flash-sales/{$line->flash_sale_id}/edit");
            } elseif (($price['type'] ?? null) === 'price_rule') {
                $key = 'rule:'.(int) ($price['id'] ?? 0);
                $add($key, (string) ($rules[(int) ($price['id'] ?? 0)] ?? ($price['label'] ?? __('Pricing rule'))), __('Bulk price'), null);
            } elseif (($price['type'] ?? null) === 'tier') {
                $key = 'tiers';
                $add($key, __('Product bulk prices'), __('Bulk price'), null);
            } else {
                $key = "bundle:{$line->product_id}";
                $add($key, (string) ($bundles[(int) $line->product_id]['title'] ?? "Product #{$line->product_id}"), __('Bundle'), $bundles[(int) $line->product_id]['href'] ?? null);
            }
            $quantity = (int) $line->quantity;
            $kept = max(0, $quantity - (int) $line->refunded_quantity);
            if ($kept === 0) {
                continue;
            }
            $rows[$key]['orders'][(int) $line->order_id] = true;
            $rows[$key]['units'] = ($rows[$key]['units'] ?? 0) + $kept;
            $rows[$key]['sales'] += $quantity > 0 ? (int) round((int) $line->total * $kept / $quantity) : 0;
            $saving = max(0, (int) $line->regular_unit_price - (int) $line->unit_price) * $kept;
            if ($line->product_type !== 'bundle' || $saving > 0) {
                $rows[$key]['discount'] = ($rows[$key]['discount'] ?? 0) + $saving;
            }
        }

        $promoted = [];
        $discount = 0;
        $out = [];
        foreach ($rows as $row) {
            if ($row['orders'] === []) {
                continue;
            }
            $promoted += $row['orders'];
            $discount += (int) $row['discount'];
            $out[] = [...$row, 'orders' => count($row['orders'])];
        }
        usort($out, fn (array $a, array $b) => [$b['sales'], $b['orders'], $a['promotion']] <=> [$a['sales'], $a['orders'], $b['promotion']]);
        $all = (clone $orders)->count();

        return [$out, ['orders' => count($promoted), 'share' => $all > 0 ? round(count($promoted) / $all * 100, 1) : 0.0, 'discount' => $discount]];
    }
}
