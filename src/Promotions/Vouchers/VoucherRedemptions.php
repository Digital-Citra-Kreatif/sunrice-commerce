<?php

declare(strict_types=1);

namespace Sunrice\Commerce\Promotions\Vouchers;

use Illuminate\Support\Facades\DB;
use Sunrice\Commerce\Customers\Models\Customer;
use Sunrice\Commerce\Pricing\PricingContext;

/**
 * Counts voucher use when an order is placed (inside its transaction):
 * an atomic increment under the global limit, the per-customer limit
 * and active/date/first-order preconditions re-checked under the lock, and a redemption row.
 * A batch's single-use code (Voucher::$unique_codes) is claimed by the order in the same step.
 * Released on cancellation or expiry.
 */
class VoucherRedemptions
{
    public function __construct(protected VoucherUsage $usage) {}

    /** False when a limit was reached meanwhile or preconditions fail (nothing counted). */
    public function redeem(Voucher $voucher, int $orderId, int $amount, PricingContext $ctx): bool
    {
        return DB::transaction(function () use ($voucher, $orderId, $amount, $ctx): bool {
            if ($ctx->customerId() !== null) {
                Customer::query()->where('user_id', $ctx->customerId())->lockForUpdate()->first();
            }
            $locked = Voucher::query()->whereKey($voucher->id)->lockForUpdate()->first();
            $now = $ctx->now();
            if (
                $locked === null
                || ! $locked->active
                || $locked->trashed()
                || ($locked->starts_at !== null && $locked->starts_at > $now)
                || ($locked->ends_at !== null && $locked->ends_at <= $now)
            ) {
                return false;
            }
            if ($locked->audience === 'first_order' && $this->usage->hasOrdered($ctx, excludeOrderId: $orderId)) {
                return false;
            }
            if ($locked->usage_limit_per_customer !== null && $this->usage->byCustomer($locked, $ctx) >= $locked->usage_limit_per_customer) {
                return false;
            }
            // A single-use code of a batch: claimed by this order, or the order is refused.
            if ($locked->unique_codes) {
                $claimed = $voucher->batchCode === null ? 0 : DB::table('commerce_voucher_codes')
                    ->where('voucher_id', $locked->id)->where('code', $voucher->batchCode)->whereNull('order_id')->whereNull('disabled_at')
                    ->update(['order_id' => $orderId, 'used_at' => now()]);
                if ($claimed !== 1) {
                    return false;
                }
            }
            $counted = DB::table('commerce_vouchers')->where('id', $locked->id)
                ->where(fn ($q) => $q->whereNull('usage_limit')->orWhereColumn('times_used', '<', 'usage_limit'))
                ->increment('times_used');
            if ($counted !== 1) {
                return false;
            }
            if ($locked->show_on_storefront && $locked->usage_limit !== null && $locked->times_used + 1 >= $locked->usage_limit) {
                StoreVouchers::flush(); // used up: product pages stop listing it
            }
            VoucherRedemption::query()->create([
                'voucher_id' => $locked->id, 'order_id' => $orderId, 'customer_id' => $ctx->customerId(),
                'email' => $ctx->email !== null ? mb_strtolower($ctx->email) : null, 'phone' => $ctx->phone,
                'code' => $locked->unique_codes ? $voucher->batchCode : $locked->code, 'amount' => $amount,
            ]);

            return true;
        });
    }

    /** Give back an order's vouchers (idempotent). */
    public function release(int $orderId): void
    {
        DB::transaction(function () use ($orderId): void {
            $redemptions = VoucherRedemption::query()->where('order_id', $orderId)->whereNull('released_at')->lockForUpdate()->get();
            foreach ($redemptions as $redemption) {
                $redemption->forceFill(['released_at' => now()])->save();
                $voucher = DB::table('commerce_vouchers')->where('id', $redemption->voucher_id)->first(['times_used', 'usage_limit', 'show_on_storefront']);
                if ($voucher !== null && $voucher->show_on_storefront && $voucher->usage_limit !== null && (int) $voucher->times_used >= (int) $voucher->usage_limit) {
                    StoreVouchers::flush(); // available again
                }
                DB::table('commerce_vouchers')->where('id', $redemption->voucher_id)->where('times_used', '>', 0)->decrement('times_used');
            }
            // Its single-use codes can be used again.
            DB::table('commerce_voucher_codes')->where('order_id', $orderId)->update(['order_id' => null, 'used_at' => null]);
        });
    }
}
