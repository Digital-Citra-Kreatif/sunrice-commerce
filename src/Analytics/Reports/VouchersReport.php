<?php

declare(strict_types=1);

namespace Sunrice\Commerce\Analytics\Reports;

use Illuminate\Support\Facades\DB;
use Sunrice\Commerce\Analytics\CountedOrders;
use Sunrice\Commerce\Analytics\Period;

/** Vouchers: orders using each code, the discount given and those orders' revenue. */
class VouchersReport extends Report
{
    public function key(): string
    {
        return 'vouchers';
    }

    public function label(): string
    {
        return 'Vouchers';
    }

    public function feature(): ?string
    {
        return 'vouchers';
    }

    public function description(): string
    {
        return 'Codes and automatic discounts used in paid, processing and completed orders. Revenue is what those orders paid.';
    }

    public function run(Period $period): ReportResult
    {
        // One row per (voucher, order) first, so an order's total counts once per voucher.
        // Grouped by the voucher, not the code: automatic discounts have none, single-use codes share one voucher.
        $perOrder = DB::table('commerce_order_adjustments')->where('source_type', 'voucher')
            ->whereIn('order_id', CountedOrders::between($period->from, $period->to)->select('id'))
            ->groupBy('source_id', 'code', 'order_id')->selectRaw('source_id, code, order_id, sum(amount) as amount');
        $perVoucher = DB::query()->fromSub($perOrder, 'a')->join('commerce_orders as o', 'o.id', '=', 'a.order_id')
            ->groupBy('a.source_id', 'a.code')->selectRaw('a.source_id, a.code, count(*) as uses, sum(a.amount) as amount, sum(o.total) as revenue')->get();
        $vouchers = DB::table('commerce_vouchers')->whereIn('id', $perVoucher->pluck('source_id')->filter()->unique()->all())->get(['id', 'code', 'name', 'automatic'])->keyBy('id');
        $rows = [];
        foreach ($perVoucher as $r) {
            $voucher = $r->source_id !== null ? $vouchers->get((int) $r->source_id) : null;
            $key = $voucher !== null ? 'v'.$voucher->id : 'c'.$r->code;
            $rows[$key] ??= [
                'code' => $voucher === null ? (string) $r->code : ($voucher->automatic ? __('Automatic') : (string) ($voucher->code ?: $r->code)),
                'name' => (string) ($voucher->name ?? ''), 'uses' => 0, 'discount' => 0, 'revenue' => 0,
                'href' => $voucher !== null ? "commerce/vouchers/{$voucher->id}/edit" : null,
            ];
            $rows[$key]['uses'] += (int) $r->uses;
            $rows[$key]['discount'] += abs((int) $r->amount);
            $rows[$key]['revenue'] += (int) $r->revenue;
        }
        $rows = array_values($rows);
        usort($rows, fn (array $a, array $b) => [$b['uses'], $b['revenue']] <=> [$a['uses'], $a['revenue']]);

        return new ReportResult(
            columns: [self::column('code', 'Code'), self::column('name', 'Name'), self::column('uses', 'Orders', 'count'), self::column('discount', 'Discount given', 'money'), self::column('revenue', 'Revenue', 'money')],
            rows: $rows,
            totals: ['code' => 'Total', 'uses' => array_sum(array_column($rows, 'uses')), 'discount' => array_sum(array_column($rows, 'discount')), 'revenue' => array_sum(array_column($rows, 'revenue'))],
        );
    }
}
