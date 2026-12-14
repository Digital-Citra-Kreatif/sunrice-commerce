<?php

declare(strict_types=1);

namespace Sunrice\Commerce\Promotions\Vouchers;

use Sunrice\Commerce\Cart\CartView;
use Sunrice\Commerce\Catalog\Models\Variant;
use Sunrice\Commerce\Pricing\CalcLine;
use Sunrice\Commerce\Pricing\CalculationState;
use Sunrice\Commerce\Pricing\Calculator;

/**
 * The store's vouchers for this cart (the \"Store vouchers\" list under the cart's and checkout's
 * voucher field, and the \"best voucher\" suggestion):
 *
 * - the vouchers listed to shoppers (\"Show on product pages\") that this visitor can use, as
 *   StoreVouchers lists them, codes only (automatic discounts apply by themselves);
 * - each is tried on the cart as it is (its codes, its checkout choices) with the same calculator
 *   that prices the order: applied, available with what it would save on top, or the exact reason
 *   it doesn't apply (\"Spend at least Rp3.000.000 to use this code (Rp450.000 more).\"). The trial
 *   uses the codes the shopper entered, not the automatic picks (they're picked again after a Use);
 *   one that can't be combined with an entered code is available and replaces it (0.6.142);
 * - the available one that saves the most is the best (only when it saves more than nothing).
 *
 * A trial is a full calculation, so the list tries at most `commerce.storefront.voucher_offers_max`
 * (8) vouchers, once per cart view.
 */
class VoucherOffers
{
    /** @var array<int, array<int, VoucherOffer>> by cart view */
    protected array $memo = [];

    public function __construct(protected StoreVouchers $store, protected Calculator $calculator) {}

    /** @return array<int, VoucherOffer> applied first, then available by saving, then the rest */
    public function for(CartView $cart): array
    {
        $key = spl_object_id($cart);
        if (isset($this->memo[$key])) {
            return $this->memo[$key];
        }
        $state = $cart->state;
        if ($state->isEmpty() || $state->onRequest()) {
            return $this->memo[$key] = [];
        }
        $vouchers = array_slice(array_values(array_filter($this->store->forVisitorAnywhere(), fn (StoreVoucher $v) => $v->code !== null)),
            0, max(1, (int) config('commerce.storefront.voucher_offers_max', 8)));
        $before = $this->saved($state);
        // The codes the shopper entered: the ones picked automatically are picked again after a Use, so a
        // voucher that only clashes with a pick can still be used (0.6.142).
        $entered = array_values(array_diff($state->codes, $cart->autoCodes));
        $offers = [];
        foreach ($vouchers as $voucher) {
            $code = (string) $voucher->code;
            if (in_array($code, $state->appliedCodes, true)) {
                $offers[] = new VoucherOffer($voucher, VoucherOffer::APPLIED);

                continue;
            }
            $others = array_values(array_diff($entered, [$code]));
            $trial = $this->calculator->calculate($this->lines($state), $state->ctx, [...$others, $code]);
            // Can't be combined with an entered code: Use takes its place (ApplyVoucher's $replace), as it would.
            $replaces = [];
            while ($others !== [] && ! in_array($code, $trial->appliedCodes, true) && ($this->notice($trial, $code)['code'] ?? null) === 'voucher_not_combinable') {
                $replaces[] = array_pop($others);
                $trial = $this->calculator->calculate($this->lines($state), $state->ctx, [...$others, $code]);
            }
            if (in_array($code, $trial->appliedCodes, true)) {
                $conditional = collect($trial->notices)->first(fn (array $n) => ($n['voucher'] ?? null) === $code && $n['code'] === 'voucher_conditional');
                $offers[] = new VoucherOffer($voucher, VoucherOffer::AVAILABLE, max(0, $this->saved($trial) - $before), $conditional['message'] ?? null, replaces: array_reverse($replaces));

                continue;
            }
            $notice = $this->notice($trial, $code);
            $missing = ($notice['code'] ?? null) === 'voucher_min_subtotal' ? ($notice['params']['missing'] ?? null) : null;
            $offers[] = new VoucherOffer($voucher, VoucherOffer::UNAVAILABLE, reason: $notice['message'] ?? null, missing: is_string($missing) ? $missing : null);
        }
        $rank = fn (VoucherOffer $o) => [$o->applied() ? 0 : ($o->available() ? 1 : 2), -$o->saving];
        usort($offers, fn (VoucherOffer $a, VoucherOffer $b) => $rank($a) <=> $rank($b));
        $best = collect($offers)->first(fn (VoucherOffer $o) => $o->available() && $o->saving > 0);
        if ($best !== null) {
            $best->best = true;
        }

        return $this->memo[$key] = $offers;
    }

    /** The available voucher that saves the most, for the \"Save … with CODE\" suggestion. */
    public function best(CartView $cart): ?VoucherOffer
    {
        return collect($this->for($cart))->first(fn (VoucherOffer $o) => $o->best);
    }

    /** @return array<string, mixed>|null the calculation's notice about the code */
    protected function notice(CalculationState $state, string $code): ?array
    {
        return collect($state->notices)->first(fn (array $n) => ($n['voucher'] ?? null) === $code);
    }

    /** What the cart's discounts take off now: discounts and shipping discounts. */
    protected function saved(CalculationState $state): int
    {
        return $state->totals['discount'] + $state->totals['shipping_discount'];
    }

    /** @return array<string, array{0: Variant, 1: int, 2: array<string, mixed>}> */
    protected function lines(CalculationState $state): array
    {
        return array_map(fn (CalcLine $line) => [$line->variant, $line->quantity, $line->meta], $state->lines);
    }
}
