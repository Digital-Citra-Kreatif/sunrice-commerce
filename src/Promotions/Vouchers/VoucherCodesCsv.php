<?php

declare(strict_types=1);

namespace Sunrice\Commerce\Promotions\Vouchers;

use Illuminate\Support\Facades\DB;
use Sunrice\Commerce\Support\CsvExport;
use Sunrice\Commerce\Support\StoreTime;

/**
 * A batch's single-use codes as CSV (Shop → Vouchers → Download codes, commerce:voucher-codes --csv):
 * code, a link that applies it (?voucher=CODE on the store's home page), status (available / used),
 * order number and when it was used.
 */
class VoucherCodesCsv
{
    public function write(Voucher $voucher, CsvExport $writer): void
    {
        $home = rtrim((string) url('/'), '/').'/';
        VoucherCode::query()->where('voucher_id', $voucher->id)->orderBy('id')->chunk(1000, function ($codes) use ($writer, $home): void {
            $orders = DB::table('commerce_orders')->whereIn('id', $codes->pluck('order_id')->filter()->all())->pluck('number', 'id');
            foreach ($codes as $code) {
                $writer->addRow([
                    'code' => $code->code,
                    'link' => $home.'?'.VoucherLinks::PARAM.'='.rawurlencode($code->code),
                    'status' => $code->used() ? 'used' : 'available',
                    'order' => $code->order_id !== null ? (string) ($orders[$code->order_id] ?? $code->order_id) : '',
                    'used_at' => StoreTime::local($code->used_at)?->toDateTimeString() ?? '',
                ]);
            }
        });
    }
}
