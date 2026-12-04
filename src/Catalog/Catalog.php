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

    public function check(Variant $variant, int $qty, mixed $customer = null): Availability
    {
        $product = $variant->product;
        $this->loadPublished([$product]);

        return $this->evaluate($product, $variant, $qty, $customer);
    }

    /**
     * Several lines at once, with one entry query per collection.
     *
     * @param  array<int|string, array{0: Variant, 1: int}>  $lines
     * @return array<int|string, Availability>
     */
    public function checkMany(array $lines, mixed $customer = null): array
    {
        $this->preload(array_map(fn (array $line) => $line[0]->product, $lines));
        $results = [];
        foreach ($lines as $key => [$variant, $qty]) {
            $results[$key] = $this->evaluate($variant->product, $variant, $qty, $customer);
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

    protected function evaluate(Product $product, Variant $variant, int $qty, mixed $customer): Availability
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
        $available = $product->isBundle() ? app(Bundles::class)->available($product) : $this->inventory->available($variant);
        if ($available < $qty) {
            return new Availability('out_of_stock', ['available' => max(0, $available)]);
        }
        $remaining = $this->saleLimits->remaining($variant, $customer);
        if ($remaining !== null && $remaining < $qty) {
            return new Availability('flash_sale_limit', ['available' => max(0, $remaining)]);
        }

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
