<?php

declare(strict_types=1);

namespace Sunrice\Commerce\Catalog;

use Sunrice\Cms\Models\Collection;
use Sunrice\Commerce\Catalog\Models\Product;
use Sunrice\Commerce\Catalog\Models\Variant;
use Sunrice\Commerce\Checkout\CheckoutMode;
use Sunrice\Commerce\Contracts\Inventory;
use Sunrice\Commerce\Contracts\SaleLimits;
use Sunrice\Commerce\Features\Features;

/**
 * Purchasability (ARCHITECTURE.md §7.3): one place deciding whether a
 * quantity of a variant can be bought, used by the cart, checkout and MCP.
 */
class Catalog
{
    /** @var array<int, bool> entry id => published and visible (per request) */
    protected array $published = [];

    public function __construct(
        protected Features $features,
        protected ProductDefaults $defaults,
        protected PriceVisibility $prices,
        protected Inventory $inventory,
        protected SaleLimits $saleLimits,
        protected CheckoutMode $checkoutMode,
    ) {}

    /**
     * @param  array<string, mixed>|null  $meta  the line's meta (a bundle's component choices)
     */
    public function check(Variant $variant, int $qty, mixed $customer = null, ?array $meta = null): Availability
    {
        $product = $variant->product;
        $this->loadPublished([$product]);

        return $this->evaluate($product, $variant, $qty, $customer, Bundles::fromMeta($meta));
    }

    /**
     * Several lines at once, with one entry query per collection. The lines
     * also share stock: a component of a bundle and the same variant on its
     * own line (or in another bundle) draw on one count, given out in line
     * order, so a cart never holds more than checkout can take.
     *
     * @param  array<int|string, array{0: Variant, 1: int, 2?: array<string, mixed>|null}>  $lines  [variant, quantity, meta]
     * @return array<int|string, Availability>
     */
    public function checkMany(array $lines, mixed $customer = null): array
    {
        $this->preload(array_map(fn (array $line) => $line[0]->product, $lines));
        $results = [];
        foreach ($lines as $key => $line) {
            $results[$key] = $this->evaluate($line[0]->product, $line[0], $line[1], $customer, Bundles::fromMeta($line[2] ?? null));
        }

        return $this->shareStock($lines, $results);
    }

    /**
     * Lowers the lines that would together take more of a variant than it
     * has (only carts holding a bundle; other lines are one per variant and
     * meta, and AddToCart already counts a variant's lines together).
     *
     * @param  array<int|string, array{0: Variant, 1: int, 2?: array<string, mixed>|null}>  $lines
     * @param  array<int|string, Availability>  $results
     * @return array<int|string, Availability>
     */
    protected function shareStock(array $lines, array $results): array
    {
        $hasBundle = false;
        foreach ($lines as $line) {
            $hasBundle = $hasBundle || $line[0]->product->isBundle();
        }
        if (! $hasBundle) {
            return $results;
        }
        $left = [];
        foreach ($lines as $key => $line) {
            [$variant, $qty] = $line;
            if (! $results[$key]->isOk() && $results[$key]->reason !== 'out_of_stock') {
                continue;
            }
            $qty = $results[$key]->isOk() ? $qty : (int) ($results[$key]->details['available'] ?? 0);
            // Per unit of the line: a bundle's components, or the variant itself.
            $parts = $variant->product->isBundle()
                ? array_map(fn (array $c) => [$c['variant'], $c['quantity']], app(Bundles::class)->explode($variant->product, 1, Bundles::fromMeta($line[2] ?? null)))
                : [[$variant, 1]];
            $fit = $qty;
            foreach ($parts as [$part, $perUnit]) {
                $left[$part->id] ??= $this->inventory->available($part);
                if ($left[$part->id] !== PHP_INT_MAX) {
                    $fit = min($fit, intdiv(max(0, $left[$part->id]), max(1, $perUnit)));
                }
            }
            foreach ($parts as [$part, $perUnit]) {
                if ($left[$part->id] !== PHP_INT_MAX) {
                    $left[$part->id] -= $fit * $perUnit;
                }
            }
            if ($fit < $line[1]) {
                $results[$key] = new Availability('out_of_stock', ['available' => max(0, $fit)]);
            }
        }

        return $results;
    }

    /**
     * Look up whether these products, and the components of bundles among
     * them (when loaded), are published: one entry query per collection
     * instead of one per product.
     *
     * @param  iterable<int, Product>  $products
     */
    public function preload(iterable $products): void
    {
        $all = [];
        foreach ($products as $product) {
            $all[] = $product;
            if ($product->isBundle() && $product->relationLoaded('bundleItems')) {
                foreach ($product->bundleItems as $item) {
                    $all[] = $item->variant->product;
                }
            }
        }
        $this->loadPublished($all);
        $this->defaults->preload(array_map(fn (Product $product): int => $product->entry_id, $all));
    }

    /** Sunrice decides publication: the entry query returns only published, visible entries. */
    public function isPublished(Product $product): bool
    {
        $this->loadPublished([$product]);

        return $this->published[$product->entry_id] ?? false;
    }

    /** @param  array<int|string, int|string>|null  $choices  a bundle's component choices */
    protected function evaluate(Product $product, Variant $variant, int $qty, mixed $customer, ?array $choices = null): Availability
    {
        if ($product->removed_at !== null || ! ($this->published[$product->entry_id] ?? false)) {
            return new Availability('not_published');
        }
        if ($product->syncFailed()) {
            return new Availability('sync_failed');
        }
        if ($variant->trashed() || ! $variant->active) {
            return new Availability('inactive_variant');
        }
        if (! $this->features->active('cart')) {
            return new Availability('feature_off');
        }
        // A gift card becomes loyalty points: with the module off it would be paid for and never issued.
        if ($product->gift_card && ! $this->features->active('loyalty')) {
            return new Availability('gift_card_off');
        }
        $mode = $this->defaults->purchaseMode($product->entry_id, $product->purchase_mode, (array) $product->external_links)['type'];
        if ($mode !== 'cart') {
            return new Availability('purchase_mode');
        }
        // Price on request (no price, or prices hidden from this customer): only for a cart that can become a quote request.
        $noPrice = ! $product->isBundle() && ! $variant->hasPrice();
        if (($noPrice || ! $this->prices->visibleTo($customer)) && ! $this->checkoutMode->quoteAvailable($customer)) {
            return new Availability($noPrice ? 'price_on_request' : 'price_hidden');
        }
        $min = $variant->minOrderQuantity();
        $max = $variant->maxOrderQuantity();
        if ($variant->limitsToOneDigitalUnit() && $qty > 1) {
            return new Availability('digital_quantity_limit');
        }
        if ($qty < $min || ($max !== null && $qty > $max) || ($qty - $min) % max(1, $variant->qty_step) !== 0) {
            return new Availability('qty_rules', ['min' => $min, 'max' => $max, 'step' => $variant->qty_step, 'over_max' => $max !== null && $qty > $max]);
        }
        $available = $product->isBundle() ? app(Bundles::class)->available($product, $choices) : $this->inventory->available($variant);
        if ($available < $qty) {
            return new Availability('out_of_stock', ['available' => max(0, $available)]);
        }
        // 0.6.77: a flash sale's per-customer limit caps how many units get the sale price, never the purchase
        // (FlashSalePrice splits the line); SaleLimits stays for extensions that read the allowance.

        return Availability::ok();
    }

    /** @param  array<int, Product>  $products */
    protected function loadPublished(array $products): void
    {
        $byCollection = [];
        foreach ($products as $product) {
            if (! array_key_exists($product->entry_id, $this->published)) {
                $byCollection[$product->collection_id][] = $product->entry_id;
            }
        }
        foreach ($byCollection as $collectionId => $entryIds) {
            $collection = Collection::query()->find($collectionId);
            $visible = $collection === null ? [] : LiveEntries::ids($collection->handle)
                ->whereIn('sunrice_entry_translations.entry_id', $entryIds)->pluck('entry_id')->map(fn ($id) => (int) $id)->all();
            foreach ($entryIds as $id) {
                $this->published[$id] = in_array($id, $visible, true);
            }
        }
    }

    /** Forget what this request knows (after publishing). */
    public function flush(): void
    {
        $this->published = [];
    }
}
