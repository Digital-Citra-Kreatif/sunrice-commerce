<?php

declare(strict_types=1);

namespace Sunrice\Commerce\Loyalty;

use Carbon\CarbonImmutable;
use Sunrice\Commerce\Catalog\Models\Variant;
use Sunrice\Commerce\Catalog\ProductView;
use Sunrice\Commerce\Contracts\TaxCalculator;
use Sunrice\Commerce\Features\Features;
use Sunrice\Commerce\Settings\StoreSettings;
use Sunrice\Commerce\Storefront\Patterns;
use Sunrice\Commerce\Taxes\TableRateTaxCalculator;

/**
 * "Earn 1.095 points" on the product page: what one unit of each variant
 * earns at its current price for this visitor (their roles; guests get
 * the rules for every customer), without the tax the price includes,
 * at most the order maximum. The quantity multiplies it in the browser.
 */
class ProductPoints
{
    public function __construct(protected Features $features, protected StoreSettings $settings, protected EarnRules $rules) {}

    public function shown(): bool
    {
        return $this->features->active('loyalty') && (bool) $this->settings->get('loyalty.show_on_product', true) && Patterns::enabled('points-earn');
    }

    /**
     * @param  array<string, mixed>|null  $bundle  a set's offer (BundleOffers::for()): its price and each combination's
     * @return array{points: array<int, int>, max: int, min: int, combinations?: array<string, int>}|null points per unit by variant id
     *                                                                                                    (and per set by combination key); null: nothing to show
     */
    public function for(ProductView $product, ?array $bundle = null): ?array
    {
        if (! $this->shown() || $product->price['hidden'] || $product->product->gift_card || ! $this->rules->earnsAnything()) {
            return null;
        }
        $user = commerce_customer();
        $roles = $user !== null && method_exists($user, 'getRoleNames') ? $user->getRoleNames()->all() : [];
        $now = CarbonImmutable::now();
        $variants = $product->product->variants->keyBy('id');
        $this->rules->preload([(int) $product->product->entry_id]);
        $points = [];
        foreach ((array) $product->variants as $row) {
            $variant = $variants->get((int) ($row['id'] ?? 0));
            if (! $variant instanceof Variant || ! is_int($row['price'] ?? null)) {
                continue;
            }
            $points[$variant->id] = intdiv($this->net($row['price'], $product->product->tax_class) * $this->rules->rate($variant, $now, $roles), 10000);
        }
        if ($points === [] && ! $product->isVariable() && ($variant = $product->defaultVariant()) !== null && is_int($product->price['amount'] ?? null)) {
            $points[$variant->id] = intdiv($this->net((int) $product->price['amount'], $product->product->tax_class) * $this->rules->rate($variant, $now, $roles), 10000);
        }
        if (array_filter($points) === [] && $bundle === null) {
            return null;
        }
        // A set: what one set earns at each combination of finishes (its price follows the choices), by
        // combination key (BundleOffers), and at the choices on show now.
        $combinations = null;
        if ($bundle !== null && ($variant = $product->defaultVariant()) !== null) {
            $rate = $this->rules->rate($variant, $now, $roles);
            $earn = fn (int $price): int => intdiv($this->net($price, $product->product->tax_class) * $rate, 10000);
            foreach ((array) ($bundle['combinations'] ?? []) as $key => $combination) {
                if (is_int($combination['price'] ?? null)) {
                    $combinations[(string) $key] = $earn($combination['price']);
                }
            }
            if (is_int($bundle['price'] ?? null)) {
                $points[$variant->id] = $earn($bundle['price']);
            }
            if (array_filter($points) === [] && array_filter((array) $combinations) === []) {
                return null;
            }
        }

        return ['points' => $points, 'max' => max(0, (int) $this->settings->get('loyalty.max_points', 0)), 'min' => max(0, (int) $this->settings->get('loyalty.min_subtotal', 0))]
            + ($combinations !== null ? ['combinations' => $combinations] : []);
    }

    /** A price without the tax it includes (catalog prices: the store address's rates). */
    protected function net(int $price, ?string $taxClass): int
    {
        /** @var TaxCalculator $calculator */
        $calculator = app(TaxCalculator::class);
        if (! $this->features->active('taxes') || ! (bool) $this->settings->get('taxes.prices_include_tax', true) || ! $calculator instanceof TableRateTaxCalculator) {
            return $price;
        }

        return max(0, $price - $calculator->taxOn($price, $taxClass ?? 'standard', true));
    }
}
