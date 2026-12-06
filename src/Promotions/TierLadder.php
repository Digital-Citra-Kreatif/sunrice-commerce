<?php

declare(strict_types=1);

namespace Sunrice\Commerce\Promotions;

use Sunrice\Commerce\Catalog\Models\PriceTier;
use Sunrice\Commerce\Catalog\Models\Product;
use Sunrice\Commerce\Catalog\Models\Variant;
use Sunrice\Commerce\Features\Features;
use Sunrice\Commerce\Pricing\PricingContext;
use Sunrice\Commerce\Promotions\PriceRules\PriceRule;
use Sunrice\Commerce\Promotions\PriceRules\RuleMatcher;

/**
 * A variant's quantity price ladder for a visitor: the product's own bulk
 * prices and the pricing rules that match, as the steps a shopper sees
 * ("1–3 pcs Rp1.950.000, 4–5 pcs −5%, 6+ pcs −10%"). The calculator
 * (ProductTierPrice, PriceRulePrice) charges the same prices; this only
 * lays them out for the product page, cards and cart lines.
 *
 * Each step says how its quantity is counted (`basis`): `variant` (this
 * line), `product` (all the product's variants in the cart together) or
 * `rule` (every item of that pricing rule, `rule` its id).
 */
class TierLadder
{
    public function __construct(protected Features $features, protected RuleMatcher $matcher) {}

    /**
     * The tiers that can price this variant for the visitor.
     *
     * @return array<int, array{min_qty: int, type: string, value: int, basis: string, rule: int|null}>
     */
    public function sources(Product $product, Variant $variant, PricingContext $ctx): array
    {
        if (! $this->features->active('pricing_rules')) {
            return [];
        }
        $tiers = $product->relationLoaded('tiers') ? $product->tiers : $product->tiers()->get();
        $sources = $tiers->filter(fn (PriceTier $t) => $t->variant_id === null || $t->variant_id === $variant->id)
            ->map(fn (PriceTier $t) => ['min_qty' => (int) $t->min_qty, 'type' => (string) $t->type, 'value' => (int) $t->value,
                'basis' => $t->variant_id === null ? 'product' : 'variant', 'rule' => null])
            ->values()->all();
        if (! $variant->relationLoaded('product')) {
            $variant->setRelation('product', $product);
        }
        foreach ($this->matcher->for($variant, $ctx) as $rule) {
            foreach ((array) $rule->tiers as $tier) {
                $sources[] = ['min_qty' => (int) $tier['min_qty'], 'type' => (string) $tier['type'], 'value' => (int) $tier['value'],
                    'basis' => in_array($rule->quantity_basis, PriceRule::BASES, true) ? $rule->quantity_basis : 'variant', 'rule' => (int) $rule->id];
            }
        }

        return $sources;
    }

    /**
     * The best unit price from one unit (role and wholesale prices: tiers
     * from 1 unit), or null when none is lower than $base.
     */
    public function singleUnitPrice(Product $product, Variant $variant, PricingContext $ctx, int $base): ?int
    {
        $sources = array_filter($this->sources($product, $variant, $ctx), fn (array $t) => $t['min_qty'] <= 1);
        $best = Tiers::best($sources, 1, $base);

        return $best !== null && $best['price'] < $base ? $best['price'] : null;
    }

    /**
     * The ladder: the first step is what one unit costs now ($current: the
     * price shown, a flash sale's included), then every quantity where the
     * unit price drops below the step before it.
     *
     * @return array<int, array{min_qty: int, max_qty: int|null, price: int, basis: string|null, rule: int|null}>
     */
    public function steps(Product $product, Variant $variant, PricingContext $ctx, int $base, int $current, int $from = 1): array
    {
        $sources = $this->sources($product, $variant, $ctx);
        $steps = [['min_qty' => max(1, $from), 'max_qty' => null, 'price' => $current, 'basis' => null, 'rule' => null]];
        $thresholds = array_values(array_unique(array_filter(array_column($sources, 'min_qty'), fn (int $q) => $q > max(1, $from))));
        sort($thresholds);
        foreach ($thresholds as $qty) {
            $best = $this->best($sources, $qty, $base);
            $last = $steps[count($steps) - 1];
            if ($best !== null && $best['price'] < $last['price']) {
                $steps[count($steps) - 1]['max_qty'] = $qty - 1;
                $steps[] = ['min_qty' => $qty, 'max_qty' => null, 'price' => $best['price'], 'basis' => $best['basis'], 'rule' => $best['rule']];
            }
        }

        return count($steps) > 1 ? $steps : [];
    }

    /**
     * The source giving the lowest unit price at a quantity (as Tiers::best(), keeping how it counts).
     *
     * @param  array<int, array{min_qty: int, type: string, value: int, basis: string, rule: int|null}>  $sources
     * @return array{min_qty: int, type: string, value: int, basis: string, rule: int|null, price: int}|null
     */
    protected function best(array $sources, int $quantity, int $base): ?array
    {
        $best = null;
        foreach ($sources as $source) {
            if ($quantity < $source['min_qty']) {
                continue;
            }
            $price = Tiers::apply($base, $source['type'], $source['value']);
            if ($best === null || $price < $best['price']) {
                $best = [...$source, 'price' => $price];
            }
        }

        return $best;
    }

    /**
     * The saving of a step against the regular unit price, in percent with
     * at most one decimal (5, 7.5), or null below a tenth of a percent.
     */
    public static function percent(int $regular, int $price): ?float
    {
        if ($regular <= 0 || $price >= $regular) {
            return null;
        }
        // Rounded down in whole tenths (integer math): a shopper is never promised more than they get.
        $tenths = intdiv(1000 * ($regular - $price), $regular);

        return $tenths > 0 ? $tenths / 10 : null;
    }

    /** A percentage as shoppers read it in the page's language: "5%", "7,5%" (id) / "7.5%" (en). */
    public static function formatPercent(float $percent): string
    {
        $tenths = (int) round($percent * 10);

        return intdiv($tenths, 10).($tenths % 10 !== 0 ? __('commerce::storefront.money.decimal').($tenths % 10) : '').'%';
    }
}
