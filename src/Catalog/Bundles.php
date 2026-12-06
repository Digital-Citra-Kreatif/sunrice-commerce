<?php

declare(strict_types=1);

namespace Sunrice\Commerce\Catalog;

use Illuminate\Support\Collection;
use Illuminate\Support\Facades\Cache;
use Sunrice\Commerce\Catalog\Models\BundleItem;
use Sunrice\Commerce\Catalog\Models\Product;
use Sunrice\Commerce\Catalog\Models\Variant;
use Sunrice\Commerce\Support\Money;

/**
 * Bundle products: their price (fixed, or the components' sum minus a
 * percentage or an amount), availability (the scarcest component),
 * weight, and the component lines they stand for.
 *
 * A component marked selectable lets the shopper pick another variant of
 * its product (the chairs' finish in a dining set). The choice travels in
 * the cart line's meta as `bundle` => [item position => variant id]
 * (self::META); every method takes those choices. Without a choice a
 * selectable component is its saved variant, or the first variant that
 * can fill it when the saved one can't.
 */
class Bundles
{
    /** The cart/order line meta key holding the shopper's component choices. */
    public const META = 'bundle';

    /**
     * The bundle's price from its pricing mode.
     *
     * @param  array<int|string, int|string>|null  $choices  item position => variant id
     */
    public function price(Product $bundle, Variant $variant, ?array $choices = null): int
    {
        if ($bundle->bundle_pricing === null || $bundle->bundle_pricing === 'fixed') {
            return (int) $variant->price;
        }

        return $this->priceFromSum($bundle, $this->sum($bundle, $choices));
    }

    /** The price a percent_off / amount_off bundle asks for a components' sum (a fixed bundle: the sum). */
    public function priceFromSum(Product $bundle, int $sum): int
    {
        $value = (int) $bundle->bundle_value;

        return max(0, match ($bundle->bundle_pricing) {
            'percent_off' => $sum - Money::percentOf($sum, $value),
            'amount_off' => $sum - $value,
            default => $sum,
        });
    }

    /**
     * The components' own prices times their quantities, before any promotion.
     *
     * @param  array<int|string, int|string>|null  $choices
     */
    public function sum(Product $bundle, ?array $choices = null): int
    {
        $sum = 0;
        foreach ($this->components($bundle, $choices) as $component) {
            $sum += (int) $component['variant']->price * $component['quantity'];
        }

        return $sum;
    }

    /**
     * How many bundles can be sold (PHP_INT_MAX when no component tracks stock).
     *
     * @param  array<int|string, int|string>|null  $choices
     */
    public function available(Product $bundle, ?array $choices = null): int
    {
        $components = $this->components($bundle, $choices);
        if ($components === []) {
            return 0;
        }
        $available = PHP_INT_MAX;
        foreach ($components as $component) {
            $available = min($available, $this->fills($component['variant'], $component['quantity']));
            if ($available === 0) {
                return 0;
            }
        }

        return $available;
    }

    /**
     * Grams: the components' weights, unless the bundle has its own.
     *
     * @param  array<int|string, int|string>|null  $choices
     */
    public function weight(Product $bundle, Variant $variant, ?array $choices = null): ?int
    {
        if ($variant->weight !== null) {
            return $variant->weight;
        }
        $weight = 0;
        foreach ($this->components($bundle, $choices) as $component) {
            $weight += (int) $component['variant']->weight * $component['quantity'];
        }

        return $weight ?: null;
    }

    /**
     * The component lines $qty bundles stand for (for reservations and order items).
     *
     * @param  array<int|string, int|string>|null  $choices
     * @return array<int, array{variant: Variant, quantity: int}>
     */
    public function explode(Product $bundle, int $qty, ?array $choices = null): array
    {
        return array_map(fn (array $c) => ['variant' => $c['variant'], 'quantity' => $c['quantity'] * $qty], $this->components($bundle, $choices));
    }

    /**
     * One bundle's components and the variant each one is: for a selectable
     * item the shopper's choice when it is a live variant of the same
     * product, else the saved variant, or the first live variant that can
     * fill it when the saved one can't.
     *
     * @param  array<int|string, int|string>|null  $choices
     * @return list<array{item: BundleItem, variant: Variant, quantity: int, selectable: bool}>
     */
    public function components(Product $bundle, ?array $choices = null): array
    {
        $out = [];
        foreach ($this->items($bundle) as $item) {
            $variant = $item->variant;
            $options = $this->options($item);
            if ($options->count() > 1) {
                $chosen = isset($choices[$item->position]) ? $options->firstWhere('id', (int) $choices[$item->position]) : null;
                $saved = $options->firstWhere('id', $variant->id);
                $variant = $chosen
                    ?? ($saved !== null && $this->fills($saved, $item->quantity) > 0 ? $saved : null)
                    ?? $options->first(fn (Variant $v) => $this->fills($v, $item->quantity) > 0)
                    ?? $variant;
            }
            $out[] = ['item' => $item, 'variant' => $variant, 'quantity' => (int) $item->quantity, 'selectable' => $options->count() > 1];
        }

        return $out;
    }

    /**
     * The variants a selectable item can be: the live variants of its
     * product, in the product's order. Empty for a fixed item.
     *
     * @return Collection<int, Variant>
     */
    public function options(BundleItem $item): Collection
    {
        /** @var Variant|null $saved a component whose variant row is gone has nothing to pick from */
        $saved = $item->variant;
        if (! $item->selectable || $saved === null) {
            return collect();
        }
        $product = $saved->product;
        if (! $product->relationLoaded('variants')) {
            $product->load('variants');
        }

        return $product->variants->filter(fn (Variant $v) => $v->active && ! $v->trashed())
            ->each(fn (Variant $v) => $v->setRelation('product', $product))->values();
    }

    /**
     * The choices as they go into a cart line's meta: a variant id for every
     * selectable item (the shopper's, or the one picked for them), so the
     * line says exactly what it holds. Empty when nothing is selectable.
     *
     * @param  array<mixed>|null  $input  item position => variant id (the `bundle` field of an add to cart)
     * @return array<int, int> item position => variant id
     */
    public function choices(Product $bundle, ?array $input): array
    {
        $input = array_filter((array) $input, fn ($id) => is_int($id) || (is_string($id) && ctype_digit($id)));
        $out = [];
        foreach ($this->components($bundle, $input) as $component) {
            if ($component['selectable']) {
                $out[(int) $component['item']->position] = (int) $component['variant']->id;
            }
        }

        return $out;
    }

    /**
     * The component choices a line's meta holds (null without).
     *
     * @param  array<string, mixed>|null  $meta
     * @return array<int|string, int|string>|null
     */
    public static function fromMeta(?array $meta): ?array
    {
        $choices = $meta[self::META] ?? null;

        return is_array($choices) && $choices !== [] ? $choices : null;
    }

    /** Cache key of which bundles hold which products (forgotten whenever a product is saved). */
    public const SETS_KEY = 'commerce:bundle-sets';

    /**
     * Ids of the bundle products holding a variant of $product. The store's map is cached until a
     * product is saved, so a product page that is in no set costs no query.
     *
     * @return list<int>
     */
    public function containing(Product $product): array
    {
        /** @var array<int, list<int>> $map */
        $map = Cache::rememberForever(self::SETS_KEY, function (): array {
            $map = [];
            $rows = BundleItem::query()->join('commerce_variants', 'commerce_variants.id', '=', 'commerce_bundle_items.variant_id')
                ->select(['commerce_variants.product_id as component', 'commerce_bundle_items.product_id as bundle'])->distinct()->get();
            foreach ($rows as $row) {
                $map[(int) $row->getAttribute('component')][] = (int) $row->getAttribute('bundle');
            }

            return $map;
        });

        return array_values(array_unique($map[$product->id] ?? []));
    }

    public static function forgetSets(): void
    {
        Cache::forget(self::SETS_KEY);
    }

    /** How many times a component variant can fill $quantity: 0 when it can't be sold (gone, off, unpublished, out of stock). */
    public function fills(Variant $variant, int $quantity): int
    {
        // A component that is gone, switched off or unpublished stops the bundle.
        if ($variant->trashed() || ! $variant->active || $variant->product->removed_at !== null || ! app(Catalog::class)->isPublished($variant->product)) {
            return 0;
        }
        if ($variant->track_stock && $variant->backorders === 'no') {
            return intdiv(max(0, (int) $variant->stock_quantity), max(1, $quantity));
        }

        return ! $variant->track_stock && $variant->stock_status === 'out_of_stock' ? 0 : PHP_INT_MAX;
    }

    /** @return Collection<int, BundleItem> */
    protected function items(Product $bundle): Collection
    {
        return $bundle->relationLoaded('bundleItems')
            ? $bundle->bundleItems
            : $bundle->bundleItems()->with('variant.product')->get();
    }
}
