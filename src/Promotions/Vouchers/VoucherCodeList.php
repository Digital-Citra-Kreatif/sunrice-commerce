<?php

declare(strict_types=1);

namespace Sunrice\Commerce\Promotions\Vouchers;

use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Sunrice\Commerce\Admin\Tables\TableQuery;
use Sunrice\Commerce\Orders\OrderStatus;

/**
 * A voucher's single-use codes as the admin lists them (Shop → Vouchers → a voucher → Single-use codes):
 * search by code or order number, a status filter, sorting, server-side pages. Statuses:
 *
 * - available: not used, not switched off;
 * - reserved: held by an order that isn't paid yet (given back if it's cancelled or expires);
 * - used: used by an order;
 * - disabled: switched off by staff (a used code keeps "used" and is also marked switched off).
 *
 *     $table = app(VoucherCodeList::class)->table($voucher, $request); // TableQuery, paginate() it
 */
class VoucherCodeList
{
    public const STATUSES = ['available', 'reserved', 'used', 'disabled'];

    /** @return TableQuery the codes, newest first unless sorted */
    public function table(Voucher $voucher, Request $request): TableQuery
    {
        $table = TableQuery::for(VoucherCode::query()->where('voucher_id', $voucher->id))
            ->searchUsing(function (Builder $q, string $search): void {
                $like = '%'.str_replace(['\\', '%', '_'], ['\\\\', '\%', '\_'], $search).'%';
                $q->where(fn (Builder $w) => $w->whereLike('code', $like)
                    ->orWhereIn('order_id', DB::table('commerce_orders')->select('id')->whereLike('number', $like)));
            })
            ->filter('status', fn (Builder $q, string $status) => $this->status($q, $status))
            ->sortable(['code', 'used_at', 'created_at'])->apply($request);
        // Newest first; after a chosen sort, a stable order within a batch's equal timestamps.
        $table->builder()->orderByDesc('id');

        return $table->defaultPerPage(25);
    }

    /** @param Builder<covariant \Illuminate\Database\Eloquent\Model> $q */
    public function status(Builder $q, string $status): void
    {
        $unpaid = DB::table('commerce_orders')->select('id')->where('status', OrderStatus::PENDING)
            ->whereIn('payment_status', [OrderStatus::UNPAID, OrderStatus::AWAITING_CONFIRMATION]);
        match ($status) {
            'available' => $q->whereNull('order_id')->whereNull('disabled_at'),
            'reserved' => $q->whereIn('order_id', $unpaid),
            'used' => $q->whereNotNull('order_id')->whereNotIn('order_id', $unpaid),
            'disabled' => $q->whereNotNull('disabled_at'),
            default => $q->whereRaw('1 = 0'),
        };
    }

    /** @return array{total: int, used: int, disabled: int, available: int} one aggregate query */
    public function totals(Voucher $voucher): array
    {
        $row = DB::table('commerce_voucher_codes')->where('voucher_id', $voucher->id)
            ->selectRaw('COUNT(*) AS total, COUNT(order_id) AS used, COUNT(disabled_at) AS disabled')
            ->selectRaw('SUM(CASE WHEN order_id IS NULL AND disabled_at IS NULL THEN 1 ELSE 0 END) AS available')
            ->first();

        return [
            'total' => (int) ($row->total ?? 0), 'used' => (int) ($row->used ?? 0),
            'disabled' => (int) ($row->disabled ?? 0), 'available' => (int) ($row->available ?? 0),
        ];
    }

    /**
     * The orders of a page of codes, by id: number, status, customer.
     *
     * @param  iterable<Model>  $codes  VoucherCode rows
     * @return array<int, object{id: int, number: string|null, status: string, payment_status: string, customer_name: string|null, email: string|null, customer_id: int|null}>
     */
    public function orders(iterable $codes): array
    {
        $ids = [];
        foreach ($codes as $code) {
            if ($code instanceof VoucherCode && $code->order_id !== null) {
                $ids[] = $code->order_id;
            }
        }
        if ($ids === []) {
            return [];
        }

        /** @var array<int, object{id: int, number: string|null, status: string, payment_status: string, customer_name: string|null, email: string|null, customer_id: int|null}> */
        return DB::table('commerce_orders')->whereIn('id', array_unique($ids))
            ->get(['id', 'number', 'status', 'payment_status', 'customer_name', 'email', 'customer_id'])
            ->keyBy(fn (object $o) => (int) $o->id)->all();
    }

    /** available / reserved / used / disabled, as the status filter means them. */
    public static function statusOf(VoucherCode $code, ?object $order): string
    {
        if ($code->order_id !== null) {
            return $order !== null && $order->status === OrderStatus::PENDING
                && in_array($order->payment_status, [OrderStatus::UNPAID, OrderStatus::AWAITING_CONFIRMATION], true) ? 'reserved' : 'used';
        }

        return $code->disabled_at !== null ? 'disabled' : 'available';
    }
}
