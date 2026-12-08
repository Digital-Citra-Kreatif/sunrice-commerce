<?php

declare(strict_types=1);

namespace Sunrice\Commerce\Loyalty;

use Sunrice\Commerce\Pricing\CalcLine;
use Sunrice\Commerce\Pricing\CalculationState;
use Sunrice\Commerce\Settings\StoreSettings;

/**
 * How many points an order may take (Settings → Loyalty → Spending):
 *
 * - **Minimum to redeem** (`redeem_min_points`): a balance below it can't be used, and less than it
 *   can't be spent at once.
 * - **Minimum order** (`redeem_min_order`): the products after discounts, without the tax they include
 *   (gift cards left out).
 * - **Maximum per order** (`redeem_max_points`) and **maximum share of the order** (`redeem_max_percent`,
 *   of the total before points).
 * - **Not on sale items** (`redeem_exclude_sale`): the lines on sale (flash sale or below the
 *   compare-at price) and their tax stay to be paid otherwise.
 * - **Steps** (`redeem_step`): points are used in multiples of it (rounded down).
 *
 * Everything empty or 0: the balance pays up to the whole total.
 */
class Redemption
{
    public function __construct(protected StoreSettings $settings) {}

    /** @return array{min_points: int, max_points: int, max_percent: int, min_order: int, exclude_sale: bool, step: int} max_percent in basis points */
    public function rules(): array
    {
        $get = fn (string $key): int => max(0, (int) $this->settings->get('loyalty.'.$key, 0));

        return [
            'min_points' => $get('redeem_min_points'),
            'max_points' => $get('redeem_max_points'),
            'max_percent' => max(0, min(10000, (int) round((float) $this->settings->get('loyalty.redeem_max_percent', 0) * 100))),
            'min_order' => $get('redeem_min_order'),
            'exclude_sale' => (bool) $this->settings->get('loyalty.redeem_exclude_sale', false),
            'step' => max(1, $get('redeem_step')),
        ];
    }

    /**
     * What this calculation (before points) lets a balance pay.
     *
     * @return array{balance: int, max: int, min_points: int, step: int, blocked: string|null, limits: list<string>, rules: array<string, mixed>}
     *                                                                                                                                            blocked: min_points | min_order | sale_only | nothing; limits: the rules that hold `max` below the balance
     */
    public function limits(CalculationState $state, int $balance): array
    {
        $rules = $this->rules();
        $total = max(0, (int) $state->totals['total']);
        $included = (bool) ($state->data['prices_include_tax'] ?? true);
        $products = 0;
        $sale = 0;
        foreach ($state->lines as $line) {
            /** @var CalcLine $line */
            // A gift card doesn't count towards the minimum order (as for earning): buying one can't unlock points.
            if (! ($line->variant->product->gift_card ?? false)) {
                $products += max(0, $line->net() - ($included ? $line->tax() : 0));
            }
            if ($line->onSale) {
                $sale += $line->net() + ($included ? 0 : $line->tax());
            }
        }
        $out = ['balance' => $balance, 'max' => 0, 'min_points' => $rules['min_points'], 'step' => $rules['step'], 'blocked' => null, 'limits' => [], 'rules' => $rules];
        if ($balance <= 0 || $total <= 0) {
            return [...$out, 'blocked' => 'nothing'];
        }
        if ($rules['min_points'] > 0 && $balance < $rules['min_points']) {
            return [...$out, 'blocked' => 'min_points'];
        }
        if ($rules['min_order'] > 0 && $products < $rules['min_order']) {
            return [...$out, 'blocked' => 'min_order'];
        }

        $caps = ['balance' => $balance, 'total' => $total];
        if ($rules['exclude_sale'] && $sale > 0) {
            $caps['sale'] = max(0, $total - $sale);
        }
        if ($rules['max_percent'] > 0) {
            $caps['max_percent'] = intdiv($total * $rules['max_percent'], 10000);
        }
        if ($rules['max_points'] > 0) {
            $caps['max_points'] = $rules['max_points'];
        }
        $max = min($caps);
        $max -= $max % $rules['step'];
        $limits = array_keys(array_filter($caps, fn (int $cap, string $key) => $cap === min($caps) && ! in_array($key, ['balance', 'total'], true) && $cap < $balance, ARRAY_FILTER_USE_BOTH));
        if ($max <= 0 || $max < $rules['min_points']) {
            return [...$out, 'blocked' => isset($caps['sale']) && $caps['sale'] === 0 ? 'sale_only' : 'nothing', 'limits' => $limits];
        }

        return [...$out, 'max' => $max, 'limits' => $limits];
    }

    /**
     * The points to use for a requested amount (null: as many as allowed), within the limits.
     *
     * @param  array{max: int, step: int, min_points: int}  $limits  from limits()
     */
    public function choose(array $limits, ?int $requested): int
    {
        $max = $limits['max'];
        if ($max <= 0) {
            return 0;
        }
        $points = $requested === null ? $max : max(0, min($requested, $max));
        $points -= $points % max(1, $limits['step']);
        if ($points > 0 && $points < $limits['min_points']) {
            // Less than the minimum at once: the minimum (the max is at least that).
            $points = $limits['min_points'];
        }

        return $points;
    }
}
