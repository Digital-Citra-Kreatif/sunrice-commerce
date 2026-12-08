<?php

declare(strict_types=1);

namespace Sunrice\Commerce\Promotions\Vouchers;

use Illuminate\Database\Eloquent\Builder;
use Sunrice\Commerce\Support\CsvExport;
use Sunrice\Commerce\Support\StoreTime;

/**
 * A batch's single-use codes as CSV (Shop → Vouchers → Download codes, commerce:voucher-codes --csv):
 * code, a link that applies it (?voucher=CODE on the store's home page), status (available / reserved /
 * used / disabled, as VoucherCodeList), order number and when it was used. $only: the admin list's
 * search/filter (VoucherCodeList::table()'s builder); all the batch's codes otherwise.
 */
class VoucherCodesCsv
{
    /** @param Builder<covariant \Illuminate\Database\Eloquent\Model>|null $only VoucherCode query */
    public function write(Voucher $voucher, CsvExport $writer, ?Builder $only = null): void
    {
        $home = rtrim((string) url('/'), '/').'/';
        $list = app(VoucherCodeList::class);
        ($only ?? VoucherCode::query())->where('voucher_id', $voucher->id)->reorder()->chunkById(1000, function ($codes) use ($writer, $home, $list): void {
            $orders = $list->orders($codes);
            foreach ($codes as $code) {
                if (! $code instanceof VoucherCode) {
                    continue;
                }
                $order = $code->order_id !== null ? ($orders[$code->order_id] ?? null) : null;
                $writer->addRow([
                    'code' => $code->code,
                    'link' => $home.'?'.VoucherLinks::PARAM.'='.rawurlencode($code->code),
                    'status' => VoucherCodeList::statusOf($code, $order),
                    'order' => $code->order_id !== null ? (string) ($order->number ?? $code->order_id) : '',
                    'used_at' => StoreTime::local($code->used_at)?->toDateTimeString() ?? '',
                ]);
            }
        });
    }
}
