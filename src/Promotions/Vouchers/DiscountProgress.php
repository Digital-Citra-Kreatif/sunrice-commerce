<?php

declare(strict_types=1);

namespace Sunrice\Commerce\Promotions\Vouchers;

use Sunrice\Commerce\Features\Features;
use Sunrice\Commerce\Pricing\CalculationState;
use Sunrice\Commerce\Support\MoneyFormatter;

/**
 * The cart's nudge towards a bigger discount (<x-commerce::discount-progress>):
 *
 * - an automatic discount the shopper can get but whose minimum spend (or first spend tier) the cart
 *   hasn't reached: "Spend Rp1.200.000 more to save 5%";
 * - the next spend tier of an automatic discount or an applied code that already applies:
 *   "Spend Rp2.500.000 more to save 10% (now 5%)";
 * - once a tiered discount's top tier is reached: "You're saving 10% with Belanja 20jt".
 *
 * Each voucher is checked as the cart checks it (dates, audience, uses, items, combining), so a
 * discount the shopper can't get is never promised. The step with the least left to add wins;
 * otherwise a reached top tier; null when there is nothing to say.
 */
class DiscountProgress
{
    public function __construct(protected VoucherEligibility $eligibility, protected Features $features, protected MoneyFormatter $money) {}

    public function for(CalculationState $state): ?DiscountGoal
    {
        if (! $this->features->active('vouchers') || $state->isEmpty() || $state->onRequest()) {
            return null;
        }
        $applied = VoucherDiscounts::applied($state);
        $appliedIds = array_map(fn (Voucher $v) => $v->id, $applied);
        // The automatic discounts the calculation read (AutomaticDiscountProvider), with a spend to reach.
        $automatic = array_values(array_filter(
            $state->data['automatic_vouchers'] ?? Voucher::query()->with('targets')->where('automatic', true)->where('active', true)->orderByDesc('priority')->orderBy('id')->get()->all(),
            fn (Voucher $v) => ($v->min_subtotal !== null || Voucher::normalTiers($v->tiers) !== []) && in_array($v->type, [...Voucher::TIERED_TYPES, 'buy_x_get_y'], true)
                && ($v->ends_at === null || $v->ends_at > $state->ctx->now()),
        ));
        // Applied codes with tiers still to reach.
        $codes = array_filter($applied, fn (Voucher $v) => ! $v->automatic && Voucher::normalTiers($v->tiers) !== []);

        $goals = [];
        foreach ([...$automatic, ...array_values($codes)] as $voucher) {
            $goal = in_array($voucher->id, $appliedIds, true)
                ? $this->nextStep($voucher, $state)
                : $this->toReach($voucher, $state, array_values(array_filter($applied, fn (Voucher $v) => $v->id !== $voucher->id)));
            if ($goal !== null) {
                $goals[] = $goal;
            }
        }
        if ($goals === []) {
            return null;
        }
        usort($goals, fn (DiscountGoal $a, DiscountGoal $b) => [$a->qualified(), $a->remaining()] <=> [$b->qualified(), $b->remaining()]);

        return $goals[0];
    }

    /**
     * An applied discount: its next tier, or \"you're saving\" at the top tier.
     */
    protected function nextStep(Voucher $voucher, CalculationState $state): ?DiscountGoal
    {
        $tiers = Voucher::normalTiers($voucher->tiers);
        if ($tiers === [] || ! in_array($voucher->type, Voucher::TIERED_TYPES, true)) {
            return null;
        }
        $lines = $this->eligibleLines($voucher, $state);
        $spend = $this->eligibility->spend($voucher, $state, $lines);
        $value = Voucher::tierValue($voucher, $spend) ?? $voucher->value;
        $next = $voucher->nextTier($spend);
        if ($next === null) {
            $top = end($tiers);

            return new DiscountGoal($top['min_subtotal'], $spend, $this->discount($voucher, $value), $voucher->name, code: $voucher->enteredCode());
        }

        return new DiscountGoal($next['min_subtotal'], $spend, $this->discount($voucher, $next['value']), $voucher->name, $this->discount($voucher, $value), $voucher->enteredCode());
    }

    /**
     * An automatic discount not applied: only when the minimum spend is all that's missing.
     *
     * @param  array<int, Voucher>  $others
     */
    protected function toReach(Voucher $voucher, CalculationState $state, array $others): ?DiscountGoal
    {
        $result = $this->eligibility->check($voucher, $state, $others);
        if ($result->reason !== 'min_subtotal') {
            return null;
        }
        // The rest of the check, as it would go once the spend is reached.
        $lines = $this->eligibleLines($voucher, $state);
        $copy = $this->withoutMinimum($voucher);
        if (! $this->eligibility->check($copy, $state, $others)->ok()) {
            return null;
        }
        $minimum = (int) $this->eligibility->minimum($voucher);
        $spend = $this->eligibility->spend($voucher, $state, $lines);
        $value = Voucher::tierValue($voucher, $minimum) ?? $voucher->value;

        return new DiscountGoal($minimum, $spend, $this->discount($voucher, $value), $voucher->name);
    }

    /** @return array<int, string> */
    protected function eligibleLines(Voucher $voucher, CalculationState $state): array
    {
        return $this->eligibility->check($this->withoutMinimum($voucher), $state)->lines;
    }

    /** A copy to check without the minimum spend and tiers (the lines it would apply to). */
    protected function withoutMinimum(Voucher $voucher): Voucher
    {
        $copy = $voucher->replicate(['min_subtotal', 'tiers']);
        $copy->setRelation('targets', $voucher->targets);
        $copy->min_subtotal = null;
        $copy->tiers = null;
        $copy->id = $voucher->id;

        return $copy;
    }

    /** "10% off", "Rp500.000 off", "Rp50.000 off each", "a free item" (buy X get Y). */
    public function discount(Voucher $voucher, int $value): string
    {
        $key = 'commerce::storefront.vouchers.';

        return match ($voucher->type) {
            'percent' => __($key.'percent_off', ['percent' => rtrim(rtrim(number_format($value / 100, 2, '.', ''), '0'), '.')]),
            'fixed_item' => __($key.'item_off', ['amount' => $this->money->format($value)]),
            'buy_x_get_y' => __('commerce::storefront.discount_progress.bxgy'),
            default => __($key.'amount_off', ['amount' => $this->money->format($value)]),
        };
    }
}
