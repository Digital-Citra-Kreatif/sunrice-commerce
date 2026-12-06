<?php

declare(strict_types=1);

namespace Sunrice\Commerce\Promotions\Vouchers;

use Sunrice\Commerce\Pricing\CalculationState;
use Sunrice\Commerce\Promotions\TargetMatcher;
use Sunrice\Commerce\Support\Allocator;
use Sunrice\Commerce\Support\Money;

/** How much a voucher takes off, allocated to lines (ARCHITECTURE.md §9.3). */
class VoucherAmounts
{
    public function __construct(protected TargetMatcher $targets) {}

    /**
     * @param  array<int, string>  $lines  eligible line keys
     * @param  int|null  $value  the spend tier's value reached (Eligibility::$value), else the voucher's
     * @return array<string, int> line key => amount
     */
    public function allocations(Voucher $voucher, CalculationState $state, array $lines, ?int $value = null): array
    {
        $value ??= $voucher->value;
        $remaining = [];
        foreach ($lines as $key) {
            $remaining[$key] = $state->lines[$key]->net();
        }
        $eligible = array_sum($remaining);

        $allocations = match ($voucher->type) {
            'percent' => Allocator::proportional(
                $voucher->max_discount !== null ? min(Money::percentOf($eligible, $value), $voucher->max_discount) : Money::percentOf($eligible, $value),
                $remaining,
            ),
            'fixed_cart' => Allocator::proportional(min($value, $eligible), $remaining),
            'fixed_item' => array_map(fn (string $key) => min($remaining[$key], $value * $state->lines[$key]->quantity), array_combine($lines, $lines)),
            'buy_x_get_y' => $this->buyXGetY($voucher, $state, $lines),
            default => [],
        };

        return array_filter($allocations, fn (int $amount) => $amount > 0);
    }

    /**
     * Free or discounted "get" units, cheapest first. Every unit counts once: a unit that is the
     * free one can't also be one of those bought. The most sets k such that the k × get_qty
     * cheapest "get" units leave at least k × buy_qty "buy" units; when buy and get are the same
     * products that is floor(units ÷ (buy_qty + get_qty)) × get_qty units.
     *
     * @param  array<int, string>  $lines
     * @return array<string, int>
     */
    protected function buyXGetY(Voucher $voucher, CalculationState $state, array $lines): array
    {
        $config = (array) $voucher->bxgy + ['buy_qty' => 1, 'get_qty' => 1, 'get_type' => 'free', 'get_value' => 0];
        $buyQty = max(1, (int) $config['buy_qty']);
        $getQty = max(1, (int) $config['get_qty']);
        $buyTargets = $voucher->targets->where('mode', 'buy');
        // An empty "Get from" means the same products as "Buy from".
        $getTargets = $voucher->targets->where('mode', 'get')->whenEmpty(fn () => $buyTargets);

        // Every eligible unit, with its price and whether it can be bought or got.
        $units = [];
        foreach ($lines as $key) {
            $line = $state->lines[$key];
            $isBuy = $buyTargets->isEmpty() || $this->targets->matches($buyTargets, $line->variant);
            $isGet = $getTargets->isEmpty() || $this->targets->matches($getTargets, $line->variant);
            $unit = $line->quantity > 0 ? intdiv($line->net(), $line->quantity) : 0;
            for ($i = 0; $i < $line->quantity; $i++) {
                $units[] = ['key' => $key, 'price' => $unit, 'buy' => $isBuy, 'get' => $isGet];
            }
        }
        $getUnits = array_values(array_filter(array_keys($units), fn (int $i) => $units[$i]['get']));
        usort($getUnits, fn (int $a, int $b) => [$units[$a]['price'], $a] <=> [$units[$b]['price'], $b]);
        $buyCount = count(array_filter($units, fn (array $u) => $u['buy']));

        $chosen = [];
        for ($sets = min(intdiv(count($getUnits), $getQty), intdiv($buyCount, $buyQty)); $sets > 0; $sets--) {
            $free = array_slice($getUnits, 0, $sets * $getQty);
            $buyLeft = $buyCount - count(array_filter($free, fn (int $i) => $units[$i]['buy']));
            if ($buyLeft >= $sets * $buyQty) {
                $chosen = $free;
                break;
            }
        }

        $allocations = [];
        foreach ($chosen as $i) {
            $price = $units[$i]['price'];
            $off = match ($config['get_type']) {
                'percent_off' => Money::percentOf($price, (int) $config['get_value']),
                'amount_off' => min($price, (int) $config['get_value']),
                default => $price,
            };
            $allocations[$units[$i]['key']] = ($allocations[$units[$i]['key']] ?? 0) + $off;
        }

        return $allocations;
    }
}
