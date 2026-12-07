<?php

declare(strict_types=1);

namespace Sunrice\Commerce\Promotions\Vouchers;

use Illuminate\Support\Str;
use Sunrice\Commerce\Catalog\Models\Variant;
use Sunrice\Commerce\Pricing\CalculationState;
use Sunrice\Commerce\Pricing\Calculator;
use Sunrice\Commerce\Pricing\PricingContext;
use Sunrice\Commerce\Settings\StoreSettings;

/**
 * The store's listed codes applied for the shopper (Settings → Store → Checkout → "Apply the best
 * listed voucher automatically", on by default), like marketplace apps pick the best voucher:
 *
 * - candidates are the codes listed to shoppers (\"Show on product pages\", StoreVouchers) that this
 *   visitor can use now; guests only get the ones for everyone. Never a code that isn't listed, never a
 *   batch's single-use codes, never one the shopper removed from this cart (Cart::$vouchers_declined);
 * - each is tried on the cart with the calculator that prices the order, after the codes the shopper
 *   entered (those always stay and apply first). A code that saves nothing, or whose payment, shipping
 *   or destination condition isn't known yet, is left out; a free-shipping code counts before the
 *   shipping is chosen (the cart), when its saving isn't known yet;
 * - the combination saving the most wins, within the combining rules (VoucherEligibility::blocker());
 *   equal savings: fewer codes, then the listed order (priority, then oldest).
 *
 * Picks aren't stored: every calculation of the cart (items, quantities, address, shipping, payment,
 * sign-in, placing the order) picks again, so a better code replaces one and a code that stops
 * applying just goes. Each candidate tried is a whole calculation, so at most
 * `commerce.storefront.voucher_offers_max` (8) are tried, and the picks are remembered for the
 * request (not while placing, which picks under the checkout's lock).
 */
class AutoVouchers
{
    /** Most combinations checked with a calculation beyond the single codes. */
    protected const MAX_COMBINATION_TRIALS = 4;

    /** @var array<string, array<int, string>> picks by calculation input */
    protected array $memo = [];

    public function __construct(protected StoreVouchers $store, protected Calculator $calculator, protected VoucherEligibility $eligibility, protected StoreSettings $settings) {}

    public function enabled(): bool
    {
        return commerce_feature('vouchers') && (bool) $this->settings->get('checkout.auto_vouchers', true);
    }

    /**
     * The calculation with the best listed codes added after the entered ones, and the codes added.
     *
     * @param  array<int|string, array{0: Variant|int, 1: int, 2?: array<string, mixed>}>  $lines
     * @param  array<int, string>  $entered  the codes the shopper entered
     * @param  array<int, string>  $declined  the codes the shopper removed
     * @return array{0: CalculationState, 1: array<int, string>}
     */
    public function calculate(array $lines, PricingContext $ctx, array $entered, array $declined = []): array
    {
        if (! $this->enabled() || $lines === []) {
            return [$this->calculator->calculate($lines, $ctx, $entered), []];
        }
        $key = $ctx->placing ? null : $this->key($lines, $ctx, $entered, $declined);
        if ($key !== null && isset($this->memo[$key])) {
            $picks = $this->memo[$key];
            $state = $this->calculator->calculate($lines, $ctx, [...$entered, ...$picks]);

            return [$state, array_values(array_intersect($picks, $state->appliedCodes))];
        }
        [$state, $picks] = $this->pick($lines, $ctx, $entered, $declined);
        if ($key !== null) {
            $this->memo[$key] = $picks;
        }

        return [$state, $picks];
    }

    /**
     * @param  array<int|string, array{0: Variant|int, 1: int, 2?: array<string, mixed>}>  $lines
     * @param  array<int, string>  $entered
     * @param  array<int, string>  $declined
     * @return array{0: CalculationState, 1: array<int, string>}
     */
    protected function pick(array $lines, PricingContext $ctx, array $entered, array $declined): array
    {
        $base = $this->calculator->calculate($lines, $ctx, $entered);
        if ($base->isEmpty() || $base->onRequest()) {
            return [$base, []];
        }
        $candidates = $this->candidates($base, $declined);
        if ($candidates === []) {
            return [$base, []];
        }
        $before = $this->saved($base);

        // 1. Each code on its own, after the entered ones.
        $singles = [];
        foreach ($candidates as $order => $code) {
            $trial = $this->calculator->calculate($lines, $ctx, [...$base->codes, $code]);
            $score = $this->score($trial, [$code], $base, $before);
            $voucher = collect(VoucherDiscounts::applied($trial))->first(fn (Voucher $v) => $v->enteredCode() === $code);
            if ($score !== null && $voucher !== null) {
                $singles[] = ['code' => $code, 'voucher' => $voucher, 'score' => $score, 'order' => $order, 'state' => $trial];
            }
        }
        if ($singles === []) {
            return [$base, []];
        }
        usort($singles, fn (array $a, array $b) => [$b['score'], $a['order']] <=> [$a['score'], $b['order']]);

        // 2. Combinations the rules allow, best estimate (the codes' own savings added up) first; each is
        // checked with a calculation, as a later code works on what earlier ones left.
        $combinations = $this->combinations($singles, VoucherDiscounts::applied($base));
        $best = null;
        $trials = 0;
        foreach ($combinations as $combination) {
            if ($best !== null && $combination['estimate'] <= $best['score']) {
                break;
            }
            $codes = array_map(fn (int $i) => $singles[$i]['code'], $combination['members']);
            if (count($codes) === 1) {
                $single = $singles[$combination['members'][0]];
                $best = ['codes' => $codes, 'score' => $single['score'], 'state' => $single['state']];

                continue;
            }
            if ($trials++ >= self::MAX_COMBINATION_TRIALS) {
                continue; // the single codes after it are still checked
            }
            $trial = $this->calculator->calculate($lines, $ctx, [...$base->codes, ...$codes]);
            $score = $this->score($trial, $codes, $base, $before);
            if ($score !== null && ($best === null || $score > $best['score'])) {
                $best = ['codes' => $codes, 'score' => $score, 'state' => $trial];
            }
        }

        return $best === null ? [$base, []] : [$best['state'], $best['codes']];
    }

    /**
     * The listed codes this visitor may be given, in the listed order.
     *
     * @param  array<int, string>  $declined
     * @return array<int, string>
     */
    protected function candidates(CalculationState $base, array $declined): array
    {
        $skip = array_map(fn ($c) => Str::upper(trim((string) $c)), [...$base->codes, ...$declined]);
        $guest = $base->ctx->isGuest();
        $codes = [];
        foreach ($this->store->forVisitorAnywhere() as $voucher) {
            $code = $voucher->code === null ? null : Str::upper($voucher->code);
            // Guests (the cart before sign-in) only get codes for everyone: who they are is known at checkout.
            if ($code === null || in_array($code, $skip, true) || ($guest && $voucher->audience !== 'everyone')) {
                continue;
            }
            $codes[] = $code;
        }

        return array_slice(array_values(array_unique($codes)), 0, max(1, (int) config('commerce.storefront.voucher_offers_max', 8)));
    }

    /**
     * What the codes add to the entered ones: [amount saved, free-shipping codes whose saving isn't known
     * yet]; null when one of them doesn't apply, waits for a checkout choice, or adds nothing.
     *
     * @param  array<int, string>  $codes
     * @return array{0: int, 1: int}|null
     */
    protected function score(CalculationState $trial, array $codes, CalculationState $base, int $before): ?array
    {
        if (array_diff([...$base->appliedCodes, ...$codes], $trial->appliedCodes) !== []) {
            return null;
        }
        foreach ($trial->notices as $notice) {
            if (in_array($notice['voucher'] ?? null, $codes, true) && $notice['code'] === 'voucher_conditional') {
                return null;
            }
        }
        // Free shipping before a shipping choice (the cart): it will save the delivery, not known yet.
        $unknown = $trial->shipping['needed'] && $trial->shipping['rate'] === null
            ? count(array_filter($trial->data['free_shipping'] ?? [], fn (Voucher $v) => in_array($v->enteredCode(), $codes, true)))
            : 0;
        $gain = $this->saved($trial) - $before;
        if ($gain <= 0 && $unknown === 0) {
            return null;
        }

        return [$gain, $unknown];
    }

    /**
     * Every set of the single codes the combining rules allow next to what already applies, best
     * estimate first, then fewer codes, then the listed order.
     *
     * @param  array<int, array{code: string, voucher: Voucher, score: array{0: int, 1: int}, order: int}>  $singles  best first
     * @param  array<int, Voucher>  $applied  the automatic discounts and entered codes that apply
     * @return array<int, array{members: array<int, int>, estimate: array{0: int, 1: int}}>
     */
    protected function combinations(array $singles, array $applied): array
    {
        $count = min(count($singles), 8);
        $combinations = [];
        for ($mask = 1; $mask < (1 << $count); $mask++) {
            $members = [];
            $estimate = [0, 0];
            $with = $applied;
            foreach (range(0, $count - 1) as $i) {
                if (($mask & (1 << $i)) === 0) {
                    continue;
                }
                if ($this->eligibility->blocker($singles[$i]['voucher'], $with) !== null) {
                    continue 2;
                }
                $with[] = $singles[$i]['voucher'];
                $members[] = $i;
                $estimate = [$estimate[0] + $singles[$i]['score'][0], $estimate[1] + $singles[$i]['score'][1]];
            }
            $combinations[] = ['members' => $members, 'estimate' => $estimate];
        }
        usort($combinations, fn (array $a, array $b) => [$b['estimate'], count($a['members']), $a['members']] <=> [$a['estimate'], count($b['members']), $b['members']]);

        return $combinations;
    }

    /** What the cart's discounts take off: discounts and shipping discounts. */
    protected function saved(CalculationState $state): int
    {
        return $state->totals['discount'] + $state->totals['shipping_discount'];
    }

    /**
     * @param  array<int|string, array{0: Variant|int, 1: int, 2?: array<string, mixed>}>  $lines
     * @param  array<int, string>  $entered
     * @param  array<int, string>  $declined
     */
    protected function key(array $lines, PricingContext $ctx, array $entered, array $declined): string
    {
        $rows = [];
        foreach ($lines as $key => $line) {
            $rows[$key] = [$line[0] instanceof Variant ? $line[0]->id : (int) $line[0], $line[1], $line[2] ?? []];
        }

        return md5(serialize([$rows, $entered, $declined, $ctx->customerId(), $ctx->roles, $ctx->email, $ctx->phone, $ctx->destination,
            $ctx->deliveryDestination, $ctx->shippingRate, $ctx->paymentMethod, $ctx->billingAddress, $ctx->usePoints, $ctx->pointsAmount, $ctx->overrides, $ctx->channel]));
    }
}
