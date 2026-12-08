<?php

declare(strict_types=1);

namespace Sunrice\Commerce\Promotions\Actions;

use Illuminate\Database\Query\Builder;
use Illuminate\Support\Facades\DB;
use Sunrice\Commerce\Promotions\Vouchers\Voucher;
use Sunrice\Commerce\Promotions\Vouchers\VoucherCode;
use Sunrice\Commerce\Support\ActivityRecorder;

/**
 * Staff manage a voucher's single-use codes (Shop → Vouchers → a voucher → Single-use codes): switch codes
 * off and on, delete unused ones. Every change is limited to this voucher's codes; ids of another voucher's
 * codes are ignored. A code used by an order (or held by an unpaid one) is never deleted: it belongs to
 * that order and the reports. Switch it off instead, which stops it working again if the order gives it back.
 *
 *     app(ManageVoucherCodes::class)->disable($voucher, [12, 13]);  // 2
 *     app(ManageVoucherCodes::class)->delete($voucher, [12, 14]);   // ['deleted' => 1, 'kept' => 1]
 */
class ManageVoucherCodes
{
    /**
     * @param  array<int, int|string>  $ids
     * @return int codes switched off (already off ones aren't counted)
     */
    public function disable(Voucher $voucher, array $ids): int
    {
        $count = $this->scope($voucher, $ids)->whereNull('disabled_at')->update(['disabled_at' => now()]);
        $this->record($voucher, $count, 'switched off');

        return $count;
    }

    /**
     * @param  array<int, int|string>  $ids
     * @return int codes switched on again
     */
    public function enable(Voucher $voucher, array $ids): int
    {
        $count = $this->scope($voucher, $ids)->whereNotNull('disabled_at')->update(['disabled_at' => null]);
        $this->record($voucher, $count, 'switched on');

        return $count;
    }

    /**
     * Deletes the unused codes among $ids; used ones are kept. One statement with the "unused" condition,
     * so a code an order claims at the same moment is kept too.
     *
     * @param  array<int, int|string>  $ids
     * @return array{deleted: int, kept: int}
     */
    public function delete(Voucher $voucher, array $ids): array
    {
        $ids = $this->ids($ids);
        $mine = $this->scope($voucher, $ids)->count();
        $deleted = $this->scope($voucher, $ids)->whereNull('order_id')->delete();
        $this->record($voucher, $deleted, 'deleted');

        return ['deleted' => $deleted, 'kept' => $mine - $deleted];
    }

    /** @return array{deleted: int, kept: int} every unused code of the voucher deleted (used ones stay) */
    public function deleteUnused(Voucher $voucher): array
    {
        $deleted = DB::table('commerce_voucher_codes')->where('voucher_id', $voucher->id)->whereNull('order_id')->delete();
        $this->record($voucher, $deleted, 'deleted');

        return ['deleted' => $deleted, 'kept' => VoucherCode::query()->where('voucher_id', $voucher->id)->count()];
    }

    /** @param  array<int, int|string>  $ids */
    protected function scope(Voucher $voucher, array $ids): Builder
    {
        return DB::table('commerce_voucher_codes')->where('voucher_id', $voucher->id)->whereIn('id', $this->ids($ids));
    }

    /**
     * @param  array<int, mixed>  $ids
     * @return list<int>
     */
    protected function ids(array $ids): array
    {
        return array_values(array_unique(array_map('intval', array_filter($ids, fn ($id) => is_int($id) || (is_string($id) && ctype_digit($id))))));
    }

    protected function record(Voucher $voucher, int $count, string $what): void
    {
        if ($count > 0) {
            app(ActivityRecorder::class)->record('updated', 'Voucher: '.$voucher->label()." ({$count} single-use codes {$what})", [], 'voucher');
        }
    }
}
