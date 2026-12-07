<?php

declare(strict_types=1);

namespace Sunrice\Commerce\Cart\Actions;

use Illuminate\Support\Facades\DB;
use Sunrice\Commerce\Cart\Events\CartMerged;
use Sunrice\Commerce\Cart\Models\Cart;
use Sunrice\Commerce\Catalog\Catalog;
use Sunrice\Commerce\Customers\Models\Customer;

/**
 * At sign-in: the guest cart's lines move into the customer's active cart
 * (a line with the same variant and meta adds its quantity, clamped to what
 * can be bought); the guest cart is marked merged. Without a customer
 * cart, the guest cart becomes theirs.
 * New lines stop at commerce.cart.max_lines (quantities still add up);
 * $left counts the guest lines that didn't fit, for the sign-in to say so.
 */
class MergeCarts
{
    public int $left = 0;

    public function __construct(protected Catalog $catalog) {}

    public function handle(Cart $guest, Customer $customer): Cart
    {
        $this->left = 0;
        $target = Cart::query()->where('customer_id', $customer->id)->where('status', 'active')->whereKeyNot($guest->id)->latest('id')->first();
        if ($target === null) {
            $guest->forceFill(['customer_id' => $customer->id])->save();

            return $guest;
        }

        DB::transaction(function () use ($guest, $target): void {
            $max = (int) config('commerce.cart.max_lines', 500);
            $lines = $target->items()->count();
            foreach ($guest->items()->with('variant.product')->get() as $item) {
                $existing = $target->items()->where('variant_id', $item->variant_id)->where('line_key', $item->line_key)->first();
                if ($existing === null && $max > 0 && $lines >= $max) {
                    $this->left++;

                    continue;
                }
                $quantity = ($existing->quantity ?? 0) + $item->quantity;
                $variant = $item->variant;
                if ($variant->limitsToOneDigitalUnit() && $existing === null && $target->items()->where('variant_id', $variant->id)->exists()) {
                    $this->left++;

                    continue;
                }
                if (($maximum = $variant->maxOrderQuantity()) !== null) {
                    $quantity = min($quantity, $maximum);
                }
                $availability = $this->catalog->check($variant, $quantity, null, (array) $item->meta);
                if (! $availability->isOk() && ($availability->details['available'] ?? 0) >= $variant->minOrderQuantity()) {
                    $quantity = (int) $availability->details['available'];
                }
                if ($existing !== null) {
                    $existing->forceFill(['quantity' => $quantity])->save();
                } else {
                    $target->items()->create(['variant_id' => $item->variant_id, 'quantity' => $quantity, 'unit_price_seen' => $item->unit_price_seen, 'meta' => $item->meta]);
                    $lines++;
                }
            }
            $target->vouchers = array_values(array_unique([...(array) $target->vouchers, ...(array) $guest->vouchers]));
            $target->vouchers_declined = array_values(array_unique([...(array) $target->vouchers_declined, ...(array) $guest->vouchers_declined])) ?: null;
            $target->checkout = array_replace((array) $guest->checkout, (array) $target->checkout);
            $target->last_activity_at = now();
            $target->save();
            $guest->forceFill(['status' => 'merged'])->save();
        });
        CartMerged::dispatch($guest, $target);

        return $target;
    }
}
