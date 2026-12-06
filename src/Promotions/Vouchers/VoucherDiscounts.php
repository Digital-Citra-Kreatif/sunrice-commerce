<?php

declare(strict_types=1);

namespace Sunrice\Commerce\Promotions\Vouchers;

use Sunrice\Commerce\Pricing\Adjustment;
use Sunrice\Commerce\Pricing\CalculationState;

/** Applies a checked voucher to a calculation (shared by codes and automatic discounts). */
class VoucherDiscounts
{
    public function __construct(protected VoucherEligibility $eligibility, protected VoucherAmounts $amounts) {}

    /** @return array<int, Voucher> */
    public static function applied(CalculationState $state): array
    {
        return $state->data['vouchers'] ?? [];
    }

    /** Tries the voucher; returns the eligibility result (applied when ok). */
    public function apply(Voucher $voucher, CalculationState $state): Eligibility
    {
        $result = $this->eligibility->check($voucher, $state, static::applied($state));
        if (! $result->ok()) {
            return $result;
        }
        $allocations = $voucher->type === 'free_shipping' ? [] : $this->amounts->allocations($voucher, $state, $result->lines, $result->value);
        // Buy X get Y that frees nothing yet (only a lamp in the bag, or one item short of a set) isn't
        // applied: the shopper is told what the offer needs instead of seeing a code that takes off nothing.
        if ($voucher->type === 'buy_x_get_y' && $allocations === []) {
            $bxgy = (array) $voucher->bxgy + ['buy_qty' => 1, 'get_qty' => 1];

            return new Eligibility('bxgy_incomplete', params: ['buy' => (int) $bxgy['buy_qty'], 'get' => (int) $bxgy['get_qty']]);
        }
        $state->data['vouchers'][] = $voucher;
        if ($voucher->enteredCode() !== null) {
            $state->appliedCodes[] = $voucher->enteredCode();
        }
        if ($result->pending !== []) {
            $state->notice('voucher_conditional', __('commerce::validation.voucher.conditional', [
                'code' => $voucher->label(),
                'conditions' => implode(', ', array_map(fn (string $p) => __('commerce::validation.voucher.condition_'.$p), $result->pending)),
            ]), voucher: $voucher->label());
        }
        if ($voucher->type === 'free_shipping') {
            $state->data['free_shipping'][] = $voucher;

            return $result;
        }
        if ($allocations !== []) {
            $state->addAdjustment(new Adjustment('voucher:'.$voucher->id, Adjustment::DISCOUNT, $voucher->name ?: (string) $voucher->enteredCode(), array_sum($allocations),
                ['type' => 'voucher', 'id' => $voucher->id, 'code' => $voucher->enteredCode()], $allocations, ['automatic' => $voucher->automatic]));
        }

        return $result;
    }
}
