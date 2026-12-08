<?php

declare(strict_types=1);

namespace Sunrice\Commerce\Catalog;

use Closure;
use Illuminate\Support\Collection;
use JsonSerializable;
use LogicException;
use Sunrice\Admin\Media\Media;
use Sunrice\Cms\Models\EntryTranslation;
use Sunrice\Cms\Site\PageCache;
use Sunrice\Commerce\Cart\CartManager;
use Sunrice\Commerce\Catalog\Models\Product;
use Sunrice\Commerce\Catalog\Models\Variant;
use Sunrice\Commerce\Features\Features;
use Sunrice\Commerce\Pricing\PricingContext;
use Sunrice\Commerce\Promotions\FlashSales\ActiveSales;
use Sunrice\Commerce\Promotions\FlashSales\FlashSaleLimits;
use Sunrice\Commerce\Promotions\TierLadder;
use Sunrice\Commerce\Seo\ProductSchema;
use Sunrice\Commerce\Seo\StoreSeo;
use Sunrice\Commerce\Support\MoneyFormatter;

/**
 * What templates show for a product (ARCHITECTURE.md §7.4): its price
 * display, badges, stock, call-to-action, tiers and the variant picker
 * data. Built by ProductViewFactory; read in templates with
 * commerce_product($entry).
 *
 * @property-read array<int, array<string, mixed>> $variants
 */
final class ProductView implements JsonSerializable
{
    /**
     * The picker rows, or what builds them the first time $variants is read.
     *
     * @var array<int, array<string, mixed>>|Closure(): array<int, array<string, mixed>>
     */
    private array|Closure $variantRows;

    /** @var Collection<int, Media>|null */
    private ?Collection $variantImages = null;

    /**
     * Picker variants (`$view->variants`), one row per active variant. Built
     * when first read, so listing cards and cart lines that show one price
     * don't pay for them.
     */
    public function __get(string $name): mixed
    {
        if ($name !== 'variants') {
            throw new LogicException('Undefined property: '.self::class.'::$'.$name);
        }
        if ($this->variantRows instanceof Closure) {
            $this->variantRows = ($this->variantRows)();
        }

        return $this->variantRows;
    }

    public function __isset(string $name): bool
    {
        return $name === 'variants';
    }

    /**
     * @param  array{amount: int|null, compareAt: int|null, isRange: bool, from: int|null, to: int|null, hidden: bool, signIn: bool, quotable?: bool, formatted: string, compareFormatted: string|null}  $price
     * @param  array<int, string>  $badges  sale | new | out_of_stock | backorder | featured
     * @param  array{status: string, quantity: int|null, message: string, low?: bool}  $stock  low: the message is a low count ("Only 2 left")
     * @param  array{type: string, label: string, url: string|null, links: array<int, array{label: string, url: string}>}  $cta
     * @param  array<int, array{min_qty: int, label: string, price: string|null, max_qty?: int|null, amount?: int, was?: string|null, percent?: float|null, basis?: string|null}>  $tiers  the default variant's bulk steps (0.6.37: with max_qty, amount, was, percent and basis)
     * @param  array<int, array<string, mixed>>  $options
     * @param  array<int, array<string, mixed>>|Closure(): array<int, array<string, mixed>>  $variants  the rows, or a closure building them when first read
     * @param  array<string, mixed>|null  $flashSale
     * @param  array{price: int, worth: int, savings: int, percent: int}|null  $bundle  a bundle against its components bought separately
     */
    public function __construct(
        public readonly EntryTranslation $entry,
        public readonly Product $product,
        public readonly string $type,
        public readonly array $price,
        public readonly array $badges,
        public readonly array $stock,
        public readonly array $cta,
        public readonly array $tiers,
        public readonly array $options,
        array|Closure $variants,
        public readonly ?array $flashSale = null,
        public readonly bool $purchasable = true,
        public readonly ?array $bundle = null,
    ) {
        $this->variantRows = $variants;
    }

    /**
     * 0.6.37: a variant's quantity price ladder as shown to this visitor (the default variant when
     * none is given): one unit at the current price, then each bulk step, with its unit price and
     * saving. Empty when no bulk price or pricing rule lowers the price.
     *
     * @return array<int, array{min_qty: int, max_qty: int|null, amount: int, price: string, was: string|null, percent: float|null, label: string, basis: string|null}>
     */
    public function tierLadder(?Variant $variant = null): array
    {
        $variant ??= $this->defaultVariant();
        if ($variant === null || $this->price['hidden']) {
            return [];
        }
        $row = collect($this->variants)->firstWhere('id', $variant->id);

        return is_array($row) ? (array) ($row['tiers'] ?? []) : [];
    }

    /**
     * 0.6.37: whether any variant has bulk prices for this visitor (the product page's table; it
     * follows the chosen variant, so a variant with tiers of its own shows it too).
     */
    public function hasBulkPrices(): bool
    {
        if ($this->tiers !== []) {
            return true;
        }
        if ($this->price['hidden'] || ! app(Features::class)->active('pricing_rules')) {
            return false;
        }

        return collect($this->variants)->contains(fn (array $row) => ($row['tiers'] ?? []) !== []);
    }

    /**
     * 0.6.44: the product page's live subtotal for a quantity of a variant (partials.buy-subtotal), with the
     * cart's tier math: the unit price is the variant's ladder step reached by the quantity plus what the cart
     * already holds (basis `product`: every variant of the product, else the variant), or its current price
     * (a flash sale's or pricing rule's included) without a ladder; the total is that unit price × the
     * quantity, as the cart's line subtotal; the saving is against the variant's own price × the quantity.
     * Null when prices are hidden, the variant has no price (price on request) or there is no variant.
     *
     * @param  array<int, int>|null  $inCart  variant id => quantity in the cart (default: the current cart)
     * @return array{quantity: int, counted: int, unit: int, total: int, base: int, saving: int, tier: bool, basis: string, variants: array<int, int>, sale_quantity: int, regular_quantity: int, regular_unit: int, allowance: int|null}|null
     */
    public function subtotal(?Variant $variant = null, ?int $quantity = null, ?array $inCart = null): ?array
    {
        $variant ??= $this->defaultVariant();
        if ($variant === null || $this->price['hidden']) {
            return null;
        }
        $row = collect($this->variants)->firstWhere('id', $variant->id);
        if (! is_array($row) || ! isset($row['price'])) {
            return null;
        }
        $inCart ??= $this->inCart();
        $quantity = max(1, $quantity ?? $this->addMin($variant, $inCart));
        $steps = (array) ($row['tiers'] ?? []);
        $basis = self::tierBasis($steps);
        $variantIds = $this->product->variants->where('active', true)->pluck('id')->map(fn ($id): int => (int) $id)->values()->all();
        $held = $basis === 'product'
            ? array_sum(array_map(fn (int $id): int => (int) ($inCart[$id] ?? 0), $variantIds))
            : (int) ($inCart[$variant->id] ?? 0);
        $counted = $quantity + $held;
        $unit = (int) $row['price'];
        $tier = false;
        foreach (array_values($steps) as $i => $step) {
            if ($counted >= (int) $step['min_qty'] && isset($step['amount'])) {
                $unit = (int) $step['amount'];
                $tier = $i > 0;
            }
        }
        $base = (int) ($row['base'] ?? $row['price']);
        // 0.6.77: past the flash sale allowance (what the visitor's orders and bag leave), the rest is at the regular
        // price, or the bulk price the quantity reaches without the sale, as the cart splits the line.
        [$saleQuantity, $regularUnit] = [$quantity, $unit];
        $flash = $tier ? null : $this->flashAllowance($inCart);
        $allowance = $flash['variants'][$variant->id] ?? null;
        if ($flash !== null && $allowance !== null) {
            $regularUnit = self::regularUnit($flash['regular'][$variant->id] ?? [], $base, $counted);
            // Not on sale for this variant now (a bulk price as low, or no sale price): nothing to split or say.
            $allowance = $unit < $regularUnit ? $allowance : null;
            $saleQuantity = $allowance !== null ? min($quantity, $allowance) : $quantity;
            $regularUnit = $allowance !== null ? $regularUnit : $unit;
            if ($saleQuantity === 0) {
                $unit = $regularUnit;
                $saleQuantity = $quantity;
            }
        }
        $total = $unit * $saleQuantity + $regularUnit * ($quantity - $saleQuantity);

        return ['quantity' => $quantity, 'counted' => $counted, 'unit' => $unit, 'total' => $total, 'base' => $base,
            'saving' => max(0, $base * $quantity - $total), 'tier' => $tier, 'basis' => $basis, 'variants' => $variantIds,
            'sale_quantity' => $saleQuantity, 'regular_quantity' => $quantity - $saleQuantity, 'regular_unit' => $regularUnit,
            'allowance' => $allowance];
    }

    /**
     * 0.6.77: a unit's price without the flash sale: the variant's own price, or a step of its ladder without the
     * sale (flashAllowance()['regular']) that the counted quantity reaches.
     *
     * @param  array<int, array{min_qty: int, amount: int}>  $steps
     */
    protected static function regularUnit(array $steps, int $base, int $counted): int
    {
        $unit = $base;
        foreach ($steps as $step) {
            if ($counted >= $step['min_qty'] && $step['amount'] < $unit) {
                $unit = $step['amount'];
            }
        }

        return $unit;
    }

    /** @var array{items: array<int, int>, variants: array<int, int>, item_of: array<int, int>, regular: array<int, list<array{min_qty: int, amount: int}>>}|false|null */
    protected array|false|null $flashAllowance = null;

    /**
     * 0.6.77: the running flash sale's units this visitor can still get at the sale price, for the product page's
     * live subtotal: per sale item, its cap's rest and the customer's limit less their counted orders
     * (`items`: item id => units, before the bag); per variant, that less what the bag holds of the item
     * (`variants`); which item covers each variant (`item_of`); and each covered variant's bulk steps without the
     * sale (`regular`: the price of the units past the allowance). Null when no running item of this product
     * has a cap or a per-customer limit. Read per render: a page kept in the full-page cache is one for a
     * visitor with no account and no cart, whose allowance is the whole limit.
     *
     * @param  array<int, int>|null  $inCart  inCart(), when already read
     * @return array{items: array<int, int>, variants: array<int, int>, item_of: array<int, int>, regular: array<int, list<array{min_qty: int, amount: int}>>}|null
     */
    public function flashAllowance(?array $inCart = null): ?array
    {
        if ($this->flashAllowance === null) {
            $this->flashAllowance = false;
            if (! $this->price['hidden'] && app(Features::class)->active('flash_sales')) {
                $sales = app(ActiveSales::class);
                $limits = app(FlashSaleLimits::class);
                $ctx = PricingContext::current();
                $items = [];
                $itemOf = [];
                $regular = [];
                foreach ($this->product->variants->where('active', true) as $variant) {
                    $item = $sales->for($variant);
                    if ($item === null || ($item->customerLimit() === null && $item->remaining() === null)) {
                        continue;
                    }
                    $itemOf[(int) $variant->id] = (int) $item->id;
                    $items[(int) $item->id] ??= (int) min(max(0, $item->remaining() ?? PHP_INT_MAX), $limits->customerRemaining($item, $ctx) ?? PHP_INT_MAX);
                    $own = (int) $variant->price;
                    $steps = array_map(fn (array $step): array => ['min_qty' => (int) $step['min_qty'], 'amount' => (int) $step['price']],
                        array_slice(app(TierLadder::class)->steps($this->product, $variant, $ctx, $own, $own), 1));
                    if ($steps !== []) {
                        $regular[(int) $variant->id] = $steps;
                    }
                }
                if ($itemOf !== []) {
                    $this->flashAllowance = ['items' => $items, 'variants' => [], 'item_of' => $itemOf, 'regular' => $regular];
                }
            }
        }
        if ($this->flashAllowance === false) {
            return null;
        }
        $inCart ??= $this->inCart();
        $held = [];
        foreach ($this->flashAllowance['item_of'] as $variantId => $itemId) {
            $held[$itemId] = ($held[$itemId] ?? 0) + (int) ($inCart[$variantId] ?? 0);
        }
        $variants = [];
        foreach ($this->flashAllowance['item_of'] as $variantId => $itemId) {
            $variants[$variantId] = max(0, $this->flashAllowance['items'][$itemId] - $held[$itemId]);
        }

        return [...$this->flashAllowance, 'variants' => $variants];
    }

    /**
     * 0.6.44: whether any variant can show a saving in the live subtotal (a ladder, or a current price below its own
     * price): the line then keeps room for "You save …" so it never shifts the page.
     */
    public function subtotalCanSave(): bool
    {
        if ($this->price['hidden']) {
            return false;
        }

        return collect($this->variants)->contains(fn (array $row): bool => ($row['tiers'] ?? []) !== []
            || (isset($row['price'], $row['base']) && (int) $row['price'] < (int) $row['base']));
    }

    /**
     * How the ladder counts a quantity on the product page (0.6.37): `product` when a step counts more than the
     * variant (every variant of the product in the cart together), else `variant`.
     *
     * @param  array<int, array<string, mixed>>  $steps
     */
    public static function tierBasis(array $steps): string
    {
        return collect($steps)->pluck('basis')->filter()->contains(fn ($b) => $b !== 'variant') ? 'product' : 'variant';
    }

    /** 0.6.37: the largest bulk saving on this product for the visitor, in percent (cards: "Buy more, save up to 10%"), or null. */
    public function bulkSaving(): ?float
    {
        $percents = array_filter(array_column($this->tiers, 'percent'), fn ($p) => $p !== null);

        return $percents === [] ? null : (float) max($percents);
    }

    /** A copy with some properties changed (for ProductViewFactory::extendUsing). Rows not yet built stay unbuilt. */
    public function with(mixed ...$changes): self
    {
        return new self(...[
            'entry' => $this->entry, 'product' => $this->product, 'type' => $this->type, 'price' => $this->price,
            'badges' => $this->badges, 'stock' => $this->stock, 'cta' => $this->cta, 'tiers' => $this->tiers,
            'options' => $this->options, 'variants' => $this->variantRows, 'flashSale' => $this->flashSale,
            'purchasable' => $this->purchasable, 'bundle' => $this->bundle, ...$changes,
        ]);
    }

    /**
     * Serialized with its rows built (a closure can't be serialized).
     *
     * @return array<string, mixed>
     */
    public function __serialize(): array
    {
        $data = get_object_vars($this);
        unset($data['variantImages']);

        return [...$data, 'variantRows' => $this->variants];
    }

    /** @param  array<string, mixed>  $data */
    public function __unserialize(array $data): void
    {
        foreach ($data as $property => $value) {
            $this->{$property} = $value;
        }
    }

    /**
     * How much is off the regular price, in whole percent rounded down (0.6.43: the sale badge reads
     * "-20%"): the shown price against the compare-at or pre-sale price, or $variant's (a picker row:
     * price, regular) when given. Null for a price range, no discount or under 1%.
     *
     * @param  array<string, mixed>|null  $variant
     */
    public function percentOff(?array $variant = null): ?int
    {
        [$now, $was] = $variant !== null ? [$variant['price'] ?? null, $variant['regular'] ?? null] : [$this->price['amount'], $this->price['compareAt']];
        if (! is_int($now) || ! is_int($was) || $was <= $now || $was <= 0) {
            return null;
        }
        $percent = intdiv(($was - $now) * 100, $was);

        return $percent >= 1 ? $percent : null;
    }

    /**
     * The price as text. A product whose variants cost different amounts shows
     * the store's choice (catalog.price_range) unless $display asks for
     * `range` ("Rp 10.000 – Rp 25.000") or `from` ("From Rp 10.000") here.
     * Any other product shows its one price.
     */
    public function priceLabel(?string $display = null): string
    {
        // From and to, not isRange: isRange already follows the store setting, which may be `min`.
        if ($this->price['hidden'] || ! in_array($display, ['range', 'from'], true)
            || $this->price['from'] === null || $this->price['to'] === null || $this->price['from'] === $this->price['to']) {
            return $this->price['formatted'];
        }
        $money = app(MoneyFormatter::class);

        return $display === 'from'
            ? __('commerce::storefront.price.from', ['price' => $money->format($this->price['from'])])
            : $money->format($this->price['from']).' – '.$money->format($this->price['to']);
    }

    public function id(): int
    {
        return $this->product->id;
    }

    public function title(): string
    {
        return (string) $this->entry->title;
    }

    public function url(): ?string
    {
        return $this->entry->url();
    }

    /** The entry's fields as templates get them (`values()`), by handle. */
    public function value(string $handle): mixed
    {
        return $this->entry->values()[$handle] ?? null;
    }

    public function isBundle(): bool
    {
        return $this->type === 'bundle';
    }

    /**
     * What a bundle saves against its components bought separately, when it saves anything:
     * `savings` and `worth` (formatted too) and `percent` (rounded down). Null otherwise.
     *
     * @return array{price: int, worth: int, savings: int, percent: int, worth_formatted: string, savings_formatted: string}|null
     */
    public function bundleSavings(): ?array
    {
        if ($this->bundle === null || $this->bundle['savings'] <= 0) {
            return null;
        }
        $money = app(MoneyFormatter::class);

        return [...$this->bundle, 'worth_formatted' => $money->format($this->bundle['worth']), 'savings_formatted' => $money->format($this->bundle['savings'])];
    }

    public function isVariable(): bool
    {
        return $this->type === 'variable';
    }

    public function hasBadge(string $badge): bool
    {
        return in_array($badge, $this->badges, true);
    }

    /**
     * Whether nothing of the product can be bought (0.6.21): every active variant out of stock and
     * none on backorder or preorder (the stock status the price and stock line use). A product with
     * one variant still available is not sold out. Listing cards show their "Sold out" from this.
     */
    public function soldOut(): bool
    {
        return $this->stock['status'] === 'out_of_stock';
    }

    /**
     * Whether a variant (the default one when null) is sold out (0.6.21): out of stock with no
     * backorders, as its picker row says. A product without options asks soldOut(). The product
     * page shows the sold-out block in place of the quantity and Add to cart while it is.
     */
    public function variantSoldOut(?Variant $variant = null): bool
    {
        if (! $this->isVariable()) {
            return $this->soldOut();
        }
        $variant ??= $this->defaultVariant();
        if ($variant === null) {
            return false;
        }

        return (collect($this->variants)->firstWhere('id', $variant->id)['stock'] ?? null) === 'out_of_stock';
    }

    public function canAddToCart(): bool
    {
        return $this->cta['type'] === 'cart' && $this->purchasable && (! $this->price['hidden'] || ($this->price['quotable'] ?? false) === true);
    }

    /** The default variant (the first active one). */
    /**
     * The variant shown first: the one a link names (`?variant=<uid>`, as the product feed and
     * listing swatches link each variant, or its id) when it is active, else the first active one.
     */
    public function defaultVariant(): ?Variant
    {
        $wanted = app()->bound('request') ? request()->query('variant') : null;
        // By uid, or (0.6.21) by id as the storefront's own links (WhatsApp, the add form) carry it.
        $named = is_string($wanted) && $wanted !== '' ? ($this->product->variants->first(fn (Variant $v) => $v->active && $v->uid === $wanted)
            ?? (ctype_digit($wanted) ? $this->product->variants->first(fn (Variant $v) => $v->active && $v->id === (int) $wanted) : null)) : null;
        if ($named !== null) {
            // The page differs by it: the whole-page cache keeps it apart (Storefront\PageCache::keyFilters()).
            app(PageCache::class)->read('variant');
        }

        return $named ?? $this->product->variants->first(fn (Variant $v) => $v->active) ?? $this->product->variants->first();
    }

    /**
     * The most one add to cart can take of a variant (the default one when null): its per-order
     * maximum, or less when its tracked stock runs lower. For the quantity input's `max`.
     */
    public function orderMax(?Variant $variant = null): ?int
    {
        $variant ??= $this->defaultVariant();

        return $variant === null ? null : app(ProductViewFactory::class)->orderMax($this->product, $variant);
    }

    /**
     * How many of each of this product's variants the visitor's cart holds now, every line of a
     * variant summed (variant id => quantity), as AddToCart counts them. Read on every render, never
     * kept with the product: a page kept in the full-page cache is only ever one rendered for a
     * visitor without a cart (Storefront\PageCache::personal()), for whom this is empty.
     *
     * @return array<int, int>
     */
    public function inCart(): array
    {
        if (! commerce_feature('cart')) {
            return [];
        }
        $cart = app(CartManager::class)->current();
        if ($cart === null) {
            return [];
        }

        // reorder(): items() sorts by id, which MySQL 8 (ONLY_FULL_GROUP_BY) and PostgreSQL reject beside GROUP BY.
        return $cart->items()->reorder()->whereIn('variant_id', $this->product->variants->modelKeys())
            ->selectRaw('variant_id, SUM(quantity) as quantity')->groupBy('variant_id')->pluck('quantity', 'variant_id')
            ->mapWithKeys(fn ($quantity, $variantId): array => [(int) $variantId => (int) $quantity])->filter()->all();
    }

    /**
     * The most of a variant (the default one when null) the next add to cart can take: orderMax()
     * less what the cart already holds of it (AddToCart checks the cart's total against the per-order
     * maximum and the stock), never below 0. Null when nothing limits it.
     *
     * @param  array<int, int>|null  $inCart  inCart(), when already read
     */
    public function addMax(?Variant $variant = null, ?array $inCart = null): ?int
    {
        $variant ??= $this->defaultVariant();
        $max = $this->orderMax($variant);
        if ($variant === null || $max === null) {
            return $max;
        }

        return max(0, $max - (($inCart ?? $this->inCart())[$variant->id] ?? 0));
    }

    /**
     * The least the next add can take: the variant's minimum on a first add, one step once the cart
     * holds some (its total only has to stay on the quantity step above the minimum).
     *
     * @param  array<int, int>|null  $inCart  inCart(), when already read
     */
    public function addMin(?Variant $variant = null, ?array $inCart = null): int
    {
        $variant ??= $this->defaultVariant();
        if ($variant === null) {
            return 1;
        }
        $have = ($inCart ?? $this->inCart())[$variant->id] ?? 0;
        $step = max(1, (int) $variant->qty_step);

        return $have > 0 ? max($step, $variant->minOrderQuantity() - $have) : max(1, $variant->minOrderQuantity());
    }

    /** Variant data for the picker script, without prices when they are hidden. */
    /**
     * The variants' own photos by media id: those in the gallery as loaded with
     * the entry, the rest in one query, once per view.
     *
     * @return Collection<int, Media>
     */
    public function variantImages(): Collection
    {
        if ($this->variantImages !== null) {
            return $this->variantImages;
        }
        $ids = collect($this->variants)->pluck('image')->filter(fn ($id) => is_int($id))->unique();
        $gallery = $this->value('gallery');
        $known = collect($gallery instanceof Media ? [$gallery] : (is_iterable($gallery) ? $gallery : []))
            ->filter(fn ($media) => $media instanceof Media && $ids->contains($media->id))->keyBy('id');
        $missing = $ids->diff($known->keys());
        if ($missing->isNotEmpty()) {
            $known = $known->union(Media::query()->whereKey($missing->values()->all())->get()->keyBy('id'));
        }

        return $this->variantImages = $known;
    }

    /**
     * Small images for the sticky buy bar: the product's first photo, and the
     * photo of each variant that has its own, by variant id.
     *
     * @return array{default: string|null, variants: array<int, string>}
     */
    public function thumbnails(): array
    {
        $gallery = $this->value('gallery');
        $first = null;
        foreach ($gallery instanceof Media ? [$gallery] : (is_iterable($gallery) ? $gallery : []) as $media) {
            if ($media instanceof Media && $media->isImage()) {
                $first = $media;
                break;
            }
        }
        $images = $this->variantImages();
        $variants = [];
        foreach ($this->variants as $variant) {
            $image = is_int($variant['image'] ?? null) ? $images->get($variant['image']) : null;
            if (is_int($variant['id'] ?? null) && $image?->isImage()) {
                $variants[$variant['id']] = $image->thumbnail();
            }
        }

        return ['default' => $first?->thumbnail(), 'variants' => $variants];
    }

    public function variantsJson(): string
    {
        return (string) json_encode(['options' => $this->options, 'variants' => $this->variants], JSON_HEX_TAG | JSON_HEX_AMP | JSON_HEX_APOS | JSON_HEX_QUOT | JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
    }

    /**
     * schema.org Product (JSON-LD) on its own, with `@context`: offers only
     * when prices are visible, the rating and newest reviews when the
     * product has approved ones (Seo\ProductSchema::node()). Product pages
     * get it in the CMS's structured data graph (Seo\StoreSeo); this is for
     * templates that print it themselves. Empty when Google would reject
     * it (no visible price and no reviews).
     *
     * @return array<string, mixed>
     */
    public function structuredData(): array
    {
        $url = $this->url() !== null ? url((string) $this->url()) : url()->current();
        $description = is_string($excerpt = $this->value('excerpt')) && trim(strip_tags($excerpt)) !== '' ? StoreSeo::shorten($excerpt, 300) : null;
        $node = app(ProductSchema::class)->node($this, $url, $description);

        return $node === null ? [] : ['@context' => 'https://schema.org', ...$node];
    }

    /** @return array<string, mixed> */
    public function jsonSerialize(): array
    {
        return [
            'id' => $this->product->id, 'entry_id' => $this->entry->entry_id, 'title' => $this->title(), 'url' => $this->url(),
            'type' => $this->type, 'price' => $this->price, 'badges' => $this->badges, 'stock' => $this->stock,
            'cta' => $this->cta, 'tiers' => $this->tiers, 'options' => $this->options, 'variants' => $this->variants,
            'flash_sale' => $this->flashSale,
        ];
    }
}
