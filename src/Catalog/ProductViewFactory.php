<?php

declare(strict_types=1);

namespace Sunrice\Commerce\Catalog;

use Closure;
use Illuminate\Database\Eloquent\Collection as EloquentCollection;
use Illuminate\Support\Collection;
use Sunrice\Cms\Models\Entry;
use Sunrice\Cms\Models\EntryTranslation;
use Sunrice\Commerce\Catalog\Models\Product;
use Sunrice\Commerce\Catalog\Models\Variant;
use Sunrice\Commerce\Checkout\CheckoutMode;
use Sunrice\Commerce\Contracts\Inventory;
use Sunrice\Commerce\Features\Features;
use Sunrice\Commerce\Pricing\PricingContext;
use Sunrice\Commerce\Promotions\PriceRules\RuleMatcher;
use Sunrice\Commerce\Promotions\TierLadder;
use Sunrice\Commerce\Promotions\Vouchers\StoreVouchers;
use Sunrice\Commerce\Settings\StoreSettings;
use Sunrice\Commerce\Storefront\PageCache;
use Sunrice\Commerce\Support\MoneyFormatter;
use Sunrice\Commerce\Taxes\TaxDisplay;

/**
 * Builds ProductViews for a page of entries in a fixed number of queries
 * (products, variants, options with their terms, tiers). The picker rows
 * of a view's variants are built when first read, and the page's variant
 * option values load then, in one query. In preview, the draft value is
 * mapped in memory instead.
 */
class ProductViewFactory
{
    /** @var array<int, ProductView|null> entry id => view (per request) */
    protected array $memo = [];

    /** @var (Closure(): void)|null loads the option values of the page being built */
    protected ?Closure $optionValues = null;

    public function __construct(
        protected StoreSettings $settings,
        protected PriceVisibility $visibility,
        protected CallToAction $cta,
        protected MoneyFormatter $money,
        protected Inventory $inventory,
    ) {}

    /**
     * Change the displayed current price of a variant for everyone (flash sales, pricing rules).
     *
     * @param  Closure(Variant, int): int  $adjuster
     */
    public static function adjustPricesUsing(Closure $adjuster): void
    {
        app(ProductViewHooks::class)->priceAdjusters[] = $adjuster;
    }

    /**
     * Rebuild views before they are returned (e.g. add flash sale data).
     *
     * @param  Closure(ProductView): ProductView  $extender
     */
    public static function extendUsing(Closure $extender): void
    {
        app(ProductViewHooks::class)->extenders[] = $extender;
    }

    /** The view of an entry as shown (an Entry shows its translation in the page's language, see LiveEntries::translation()). */
    public function forEntry(Entry|EntryTranslation $entry): ?ProductView
    {
        $entry = LiveEntries::translation($entry);
        if ($entry === null) {
            return null;
        }
        if (LiveEntries::previewing($entry)) {
            // Drafts are never memoized: the live page must not see them.
            return $this->forEntries(collect([$entry]))[$entry->entry_id] ?? null;
        }
        if (! array_key_exists($entry->entry_id, $this->memo)) {
            $this->forEntries(collect([$entry]));
        }

        return $this->memo[$entry->entry_id] ?? null;
    }

    /**
     * @param  Collection<int, EntryTranslation>  $entries  as shown
     * @return array<int, ProductView> entry id => view (entries without a product are left out)
     */
    public function forEntries(Collection $entries): array
    {
        $ids = $entries->pluck('entry_id')->all();
        $products = Product::query()->whereIn('entry_id', $ids)->whereNull('removed_at')
            ->with(['variants', 'options.values.term.translations', 'tiers'])
            ->get()->keyBy('entry_id');
        $this->prepare($products);
        $live = $entries->reject(fn (EntryTranslation $e) => LiveEntries::previewing($e))
            ->map(fn (EntryTranslation $e) => $products->get($e->entry_id))->filter()->values()->all();
        $outer = $this->optionValues;
        $this->optionValues = $this->optionValuesLoader($live);

        $views = [];
        try {
            foreach ($entries as $entry) {
                $preview = LiveEntries::previewing($entry);
                $id = (int) $entry->entry_id;
                $product = $products->get($id);
                if ($preview) {
                    // The product field is shared: the main language's draft holds it.
                    $main = $entry->isMain() ? $entry : ($entry->entry->mainTranslation() ?? $entry);
                    $draft = (array) ($main->draft_data ?? []);
                    $field = (string) config('commerce.catalog.field', 'product');
                    $product = app(ProductProjector::class)->map($draft[$field] ?? null, $product);
                    $product->collection_id = $entry->collection_id;
                    $product->entry_id = $id;
                }
                if ($product === null) {
                    $this->memo[$id] = null; // previews always map a product

                    continue;
                }
                $views[$id] = $this->build($entry, $product, $preview);
                if (! $preview) {
                    $this->memo[$id] = $views[$id];
                }
            }
        } finally {
            $this->optionValues = $outer;
        }

        return $views;
    }

    /**
     * Load in bulk what building the views reads per product, so a page
     * costs the same number of queries whatever its size: each variant's
     * product, bundle components and their publication, and the terms
     * pricing rules match against.
     *
     * @param  EloquentCollection<string|int, Product>  $products
     */
    protected function prepare(EloquentCollection $products): void
    {
        foreach ($products as $product) {
            foreach ($product->variants as $variant) {
                $variant->setRelation('product', $product);
            }
        }
        app(ProductDefaults::class)->preload($products->pluck('entry_id')->map(fn ($id) => (int) $id)->values()->all());
        app(StoreVouchers::class)->remember($products->pluck('entry_id')->map(fn ($id) => (int) $id)->values()->all());
        $bundles = $products->filter(fn (Product $p) => $p->isBundle())->values();
        $componentEntries = [];
        if ($bundles->isNotEmpty()) {
            // The components' variants (a selectable one's choices) and tiers price "bought separately".
            $bundles->load(['bundleItems.variant.product.variants', 'bundleItems.variant.product.tiers']);
            app(Catalog::class)->preload($bundles->all());
            foreach ($bundles as $bundle) {
                foreach ($bundle->bundleItems as $item) {
                    $componentEntries[] = (int) $item->variant->product->entry_id;
                }
            }
        }
        if ($products->isNotEmpty() && app(Features::class)->active('pricing_rules')) {
            app(RuleMatcher::class)->preloadFor(array_values(array_unique([...$products->pluck('entry_id')->map(fn ($id) => (int) $id)->all(), ...array_filter($componentEntries)])));
        }
    }

    /**
     * Loads the option values of every active variant on the page, once,
     * the first time any of its views' picker rows are read.
     *
     * @param  array<int, Product>  $products
     * @return Closure(): void
     */
    protected function optionValuesLoader(array $products): Closure
    {
        $loaded = false;

        return function () use ($products, &$loaded): void {
            if ($loaded) {
                return;
            }
            $loaded = true;
            $variants = [];
            foreach ($products as $product) {
                foreach ($product->variants as $variant) {
                    if ($variant->active) {
                        $variants[] = $variant;
                    }
                }
            }
            (new EloquentCollection($variants))->loadMissing('optionValues');
        };
    }

    protected function build(EntryTranslation $entry, Product $product, bool $preview): ProductView
    {
        PageCache::markDynamic();
        $loadOptionValues = $this->optionValues;
        $variants = $product->variants->filter(fn (Variant $v) => $v->active)->values();
        // Price on request: prices hidden from this visitor, or no variant has a price.
        $unpriced = fn (Variant $v): bool => ! $product->isBundle() && ! $v->hasPrice();
        $noPrice = $variants->isNotEmpty() && $variants->every($unpriced);
        $hidden = ! $this->visibility->visible() || $noPrice;
        $current = $variants->reject($unpriced)->mapWithKeys(fn (Variant $v) => [$v->uid => $this->currentPrice($product, $v)]);

        // Price display
        $prices = $current->values();
        $from = $prices->min();
        $to = $prices->max();
        $single = $variants->first();
        $regular = $single !== null ? $this->regularPrice($product, $single) : null;
        $isRange = $from !== null && $from !== $to && $this->settings->get('catalog.price_range', 'range') !== 'min';
        $amount = $isRange ? null : $from;
        $compareAt = ! $isRange && $regular !== null && $amount !== null && $regular > $amount ? $regular : null;
        $formatted = $from === null ? '' : ($isRange
            ? ($this->settings->get('catalog.price_range') === 'from'
                ? __('commerce::storefront.price.from', ['price' => $this->money->format((int) $from)])
                : $this->money->format((int) $from).' – '.$this->money->format((int) $to))
            : $this->money->format((int) $amount));
        $price = [
            'amount' => $hidden ? null : $amount,
            'compareAt' => $hidden ? null : $compareAt,
            'isRange' => $isRange,
            'from' => $hidden ? null : $from,
            'to' => $hidden ? null : $to,
            'hidden' => $hidden,
            'signIn' => $hidden && ! $noPrice && $this->visibility->signInReveals(),
            // Hidden, yet it can go into a cart that becomes a quote request.
            'quotable' => $hidden && app(CheckoutMode::class)->quoteAvailable(),
            'formatted' => $hidden ? '' : $formatted,
            'compareFormatted' => $hidden || $compareAt === null ? null : $this->money->format($compareAt),
            'taxSuffix' => $hidden || ! app(Features::class)->active('taxes') ? null : match ($this->settings->get('taxes.display_prices', 'incl')) {
                'incl' => __('commerce::storefront.price.incl_tax'), 'excl' => __('commerce::storefront.price.excl_tax'), default => null,
            },
        ];

        // Stock
        $statuses = $variants->map(fn (Variant $v) => $this->stockStatus($product, $v))->all();
        $status = in_array('in_stock', $statuses, true) ? 'in_stock' : (in_array('backorder', $statuses, true) ? 'backorder' : 'out_of_stock');
        $quantity = $product->isVariable() ? null : ($single?->track_stock ? (int) $single->stock_quantity : null);
        $stock = ['status' => $status, 'quantity' => $quantity, 'message' => $this->stockMessage($status, $quantity, $single), 'low' => $this->lowStock($status, $quantity, $single)];

        // Badges
        $badges = [];
        // Sale: a variant below its compare-at price (a running flash sale adds the badge itself, FlashSaleView).
        // 0.6.40: not a customer's role price from a pricing rule: that is their price, not a sale (and the
        // cart doesn't count it as on sale either, so "not for items on sale" vouchers still apply).
        if (! $hidden && $variants->contains(fn (Variant $v) => $v->compare_at_price !== null && $this->shown($product, (int) $v->compare_at_price) > ($current[$v->uid] ?? 0))) {
            $badges[] = 'sale';
        }
        $newDays = (int) $this->settings->get('catalog.new_badge_days', 14);
        if ($newDays > 0 && $entry->published_at !== null && $entry->published_at->gt(now()->subDays($newDays))) {
            $badges[] = 'new';
        }
        if ($status !== 'in_stock') {
            $badges[] = $status;
        }
        if ($product->featured) {
            $badges[] = 'featured';
        }

        // Picker data
        $options = $product->options->map(fn ($option) => [
            'id' => $option->uid,
            'name' => $option->name,
            'values' => $option->values->map(fn ($value) => ['id' => $value->uid, 'label' => $value->label ?? (string) ($value->term?->title() ?? '')])->values()->all(),
        ])->values()->all();
        // Picker rows, one per active variant: built when first read (listing cards and cart lines don't).
        $rows = null;
        $variantRows = function () use (&$rows, $product, $variants, $current, $statuses, $hidden, $preview, $loadOptionValues): array {
            if ($rows === null) {
                if (! $preview && $loadOptionValues !== null) {
                    $loadOptionValues();
                }
                $rows = $this->variantRows($product, $variants, $current, $statuses, $hidden, $preview);
            }

            return $rows;
        };

        // Bulk prices for this visitor: the product's tiers and matching pricing rules.
        $tiers = $hidden || $single === null || ! isset($current[$single->uid]) ? [] : $this->tierTable($product, $single);

        // A bundle against its components bought separately ("Save 12%").
        $bundle = $product->isBundle() && ! $hidden && $single !== null && isset($current[$single->uid])
            ? $this->bundleSavings($product, null, $current[$single->uid])
            : null;

        $view = new ProductView(
            entry: $entry,
            product: $product,
            type: $product->type,
            price: $price,
            badges: $badges,
            stock: $stock,
            cta: $this->cta->for($product),
            tiers: $tiers,
            options: $options,
            variants: $variantRows,
            purchasable: ! $product->syncFailed() && $status !== 'out_of_stock',
            bundle: $bundle,
        );
        foreach (app(ProductViewHooks::class)->extenders as $extend) {
            $view = $extend($view);
        }

        return $view;
    }

    /**
     * The picker rows of a product's active variants. $current holds their
     * current prices by uid and $statuses their stock statuses in order,
     * as worked out for the price and stock display.
     *
     * @param  Collection<int, Variant>  $variants
     * @param  Collection<string, int>  $current
     * @param  array<int, string>  $statuses
     * @return array<int, array<string, mixed>>
     */
    protected function variantRows(Product $product, Collection $variants, Collection $current, array $statuses, bool $hidden, bool $preview): array
    {
        $optionUids = $product->options->pluck('uid', 'id')->all();

        return $variants->map(function (Variant $v, int $i) use ($product, $current, $statuses, $hidden, $preview, $optionUids): array {
            $priced = ! $hidden && isset($current[$v->uid]);
            $regular = $priced ? $this->regularPrice($product, $v) : null;
            $quantity = ! $product->isBundle() && $v->track_stock ? (int) $v->stock_quantity : null;

            return [
                'id' => $v->id,
                'uid' => $v->uid,
                'title' => $v->title,
                'sku' => $v->sku,
                'options' => $preview ? (array) $v->getAttribute('option_uids') : $v->optionValues->mapWithKeys(fn ($value) => [
                    (string) ($optionUids[$value->option_id] ?? '') => $value->uid,
                ])->all(),
                'price' => $priced ? $current[$v->uid] : null,
                'price_formatted' => $priced ? $this->money->format($current[$v->uid]) : null,
                // Before discounts (flash sales, rules), as shown: what a sale price is compared with.
                'regular' => $regular,
                // 0.6.44: the variant's own price, as shown (no compare-at, no discount): the product page's live
                // subtotal says what a quantity saves against it ("You save Rp1.365.000").
                'base' => $priced ? $this->shown($product, $this->basePrice($product, $v)) : null,
                'compare_at' => $regular !== null && $regular > $current[$v->uid] ? $this->money->format($regular) : null,
                'stock' => $statuses[$i],
                // What the stock line says for this variant ("Only 2 left"), as catalog.show_stock allows.
                'stock_message' => $this->stockMessage($statuses[$i], $quantity, $v),
                'low_stock' => $this->lowStock($statuses[$i], $quantity, $v),
                // The count a low stock line names ("Only 2 left"), else null: the quantity's limit message stays quiet when it would repeat it.
                'low_count' => $this->lowStock($statuses[$i], $quantity, $v) ? $quantity : null,
                'min_qty' => $v->minOrderQuantity(),
                'max_qty' => $v->maxOrderQuantity(),
                // The most one add can take: max_qty, or less when tracked stock without backorders runs lower.
                'max' => $this->orderMax($product, $v),
                'qty_step' => $v->qty_step,
                'image' => $v->image_asset_id,
                // The variant's quantity price ladder (ladder()): the product page's bulk table and live unit price follow it.
                'tiers' => $priced ? $this->ladder($product, $v) : [],
            ];
        })->values()->all();
    }

    /**
     * The quantity price ladder of a variant for this visitor (Promotions\TierLadder), as shown:
     * every step with its unit price including or excluding tax as the store shows prices, and its
     * saving against the regular price. The first step is one unit at the current price. Empty when
     * no bulk price or pricing rule lowers the price.
     *
     * @return array<int, array{min_qty: int, max_qty: int|null, amount: int, price: string, was: string|null, percent: float|null, label: string, basis: string|null}>
     */
    public function ladder(Product $product, Variant $variant): array
    {
        if (! app(Features::class)->active('pricing_rules') || ! $this->visibility->visible() || (! $product->isBundle() && ! $variant->hasPrice())) {
            return [];
        }
        $base = $this->basePrice($product, $variant);
        $regular = $this->shown($product, $base);
        $was = $this->regularPrice($product, $variant);
        $from = max(1, $variant->minOrderQuantity());
        $steps = app(TierLadder::class)->steps($product, $variant, PricingContext::current(), $base, $this->adjustedPrice($product, $variant), $from);

        return array_map(function (array $step) use ($product, $regular, $was): array {
            $amount = $this->shown($product, $step['price']);
            // The first step too when it is already below the regular price (a role price, a flash sale): "1–5 pcs -8%".
            $percent = TierLadder::percent($regular, $amount);

            return [
                'min_qty' => $step['min_qty'], 'max_qty' => $step['max_qty'], 'amount' => $amount, 'price' => $this->money->format($amount),
                // The struck-through price beside it, as the cart shows it: the regular price (or the compare-at price).
                'was' => $was > $amount ? $this->money->format($was) : null,
                'percent' => $percent, 'label' => $percent === null ? '' : '-'.TierLadder::formatPercent($percent), 'basis' => $step['basis'],
            ];
        }, $steps);
    }

    /**
     * Rows "from N pcs: price" at each tier threshold, for the default variant: the ladder without
     * its first step (one unit at the current price).
     *
     * @return array<int, array{min_qty: int, max_qty: int|null, amount: int, price: string, was: string|null, percent: float|null, label: string, basis: string|null}>
     */
    protected function tierTable(Product $product, Variant $variant): array
    {
        return array_slice($this->ladder($product, $variant), 1);
    }

    protected function regularPrice(Product $product, Variant $variant): int
    {
        return $this->shown($product, max($this->basePrice($product, $variant), (int) $variant->compare_at_price));
    }

    /** @param  array<int|string, int|string>|null  $choices  a bundle's component choices */
    protected function basePrice(Product $product, Variant $variant, ?array $choices = null): int
    {
        return $product->isBundle() ? app(Bundles::class)->price($product, $variant, $choices) : (int) $variant->price;
    }

    /**
     * The price shown now for one unit: after flash sales and pricing rules, as taxes are displayed.
     *
     * @param  array<int|string, int|string>|null  $choices  a bundle's component choices
     */
    public function currentPrice(Product $product, Variant $variant, ?array $choices = null): int
    {
        return $this->shown($product, $this->adjustedPrice($product, $variant, $choices));
    }

    /**
     * The unit price of one unit now (flash sales, role prices: the price adjusters), as entered.
     *
     * @param  array<int|string, int|string>|null  $choices  a bundle's component choices
     */
    protected function adjustedPrice(Product $product, Variant $variant, ?array $choices = null): int
    {
        $price = $this->basePrice($product, $variant, $choices);
        foreach (app(ProductViewHooks::class)->priceAdjusters as $adjust) {
            $price = $adjust($variant, $price);
        }

        return $price;
    }

    /**
     * What one unit of a variant costs bought on its own in a quantity of $quantity, as shown: its
     * current price, or a lower bulk price (the product's tiers, pricing rules) at that quantity.
     * Null when it has no price for this visitor.
     */
    public function separatePrice(Variant $variant, int $quantity = 1): ?int
    {
        $product = $variant->product;
        if (! $variant->hasPrice() || ! $this->visibility->visible()) {
            return null;
        }
        $price = $this->adjustedPrice($product, $variant);
        if ($quantity > 1 && app(Features::class)->active('pricing_rules')) {
            // The step of the product's bulk-price ladder that $quantity reaches, as the product page shows it.
            foreach (app(TierLadder::class)->steps($product, $variant, PricingContext::current(), $this->basePrice($product, $variant), $price) as $step) {
                if ($quantity >= $step['min_qty'] && ($step['max_qty'] === null || $quantity <= $step['max_qty'])) {
                    $price = min($price, (int) $step['price']);
                }
            }
        }

        return $this->shown($product, max(0, $price));
    }

    /**
     * A bundle's price against its components bought separately: `worth` (the components at
     * separatePrice() times their quantities), `price` (the bundle's shown price), `savings` and
     * `percent` (rounded down, never overstated). Null when a component has no price.
     *
     * @param  array<int|string, int|string>|null  $choices
     * @return array{price: int, worth: int, savings: int, percent: int}|null
     */
    public function bundleSavings(Product $bundle, ?array $choices, int $price): ?array
    {
        $worth = 0;
        $components = app(Bundles::class)->components($bundle, $choices);
        if ($components === []) {
            return null;
        }
        foreach ($components as $component) {
            $unit = $this->separatePrice($component['variant'], $component['quantity']);
            if ($unit === null) {
                return null;
            }
            $worth += $unit * $component['quantity'];
        }
        $savings = max(0, $worth - $price);

        return ['price' => $price, 'worth' => $worth, 'savings' => $savings, 'percent' => $worth > 0 ? intdiv($savings * 100, $worth) : 0];
    }

    /** A price as the store shows it: including or excluding tax (Settings → Store → Taxes). */
    protected function shown(Product $product, int $price): int
    {
        return app(TaxDisplay::class)->price($price, $product->tax_class);
    }

    protected function stockStatus(Product $product, Variant $variant): string
    {
        if ($product->isBundle()) {
            return app(Bundles::class)->available($product) > 0 ? 'in_stock' : 'out_of_stock';
        }
        $available = $this->inventory->available($variant);
        if ($available > 0) {
            return $variant->track_stock && $variant->backorders !== 'no' && (int) $variant->stock_quantity <= 0 ? 'backorder' : 'in_stock';
        }

        return $variant->track_stock && $variant->backorders !== 'no' ? 'backorder' : ($variant->stock_status === 'backorder' ? 'backorder' : 'out_of_stock');
    }

    protected function stockMessage(string $status, ?int $quantity, ?Variant $variant): string
    {
        if ($status !== 'in_stock') {
            return __('commerce::storefront.stock.'.$status);
        }
        $show = (string) $this->settings->get('catalog.show_stock', 'low');
        $threshold = (int) ($variant->low_stock_threshold ?? $this->settings->get('catalog.low_stock_threshold', 5));
        if ($quantity !== null && $show === 'always') {
            return __('commerce::storefront.stock.count', ['count' => $quantity]);
        }
        if ($quantity !== null && $show === 'low' && $quantity <= $threshold) {
            return __('commerce::storefront.stock.low', ['count' => $quantity]);
        }

        return __('commerce::storefront.stock.in_stock');
    }

    /** Whether the stock line shows a low count ("Only 2 left"): never when catalog.show_stock is 'never'. */
    protected function lowStock(string $status, ?int $quantity, ?Variant $variant): bool
    {
        if ($status !== 'in_stock' || $quantity === null) {
            return false;
        }
        $show = (string) $this->settings->get('catalog.show_stock', 'low');
        $threshold = (int) ($variant->low_stock_threshold ?? $this->settings->get('catalog.low_stock_threshold', 5));

        return in_array($show, ['low', 'always'], true) && $quantity <= $threshold;
    }

    /**
     * The most of a variant one add to cart can take, for the product page's quantity `max`: its
     * per-order maximum, lowered to what is available when its stock (or a bundle's components) is
     * tracked without backorders, kept on the quantity step. Null when nothing limits it.
     */
    public function orderMax(Product $product, Variant $variant): ?int
    {
        $limits = array_filter([$variant->maxOrderQuantity()], fn (?int $max) => $max !== null);
        $available = $product->isBundle() ? app(Bundles::class)->available($product) : $this->inventory->available($variant);
        if ($available !== PHP_INT_MAX) {
            $limits[] = max(0, $available);
        }
        if ($limits === []) {
            return null;
        }
        $limit = min($limits);
        $min = max(1, $variant->minOrderQuantity());
        $step = max(1, (int) $variant->qty_step);

        return $limit < $min ? $min : $min + intdiv($limit - $min, $step) * $step;
    }

    public function flush(): void
    {
        $this->memo = [];
    }
}
