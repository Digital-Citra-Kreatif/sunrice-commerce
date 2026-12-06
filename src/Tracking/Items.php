<?php

declare(strict_types=1);

namespace Sunrice\Commerce\Tracking;

use Sunrice\Cms\Models\Entry;
use Sunrice\Cms\Models\EntryTranslation;
use Sunrice\Cms\Models\Term;
use Sunrice\Cms\Support\Locales;
use Sunrice\Commerce\Catalog\Models\Product;
use Sunrice\Commerce\Catalog\Models\Variant;
use Sunrice\Commerce\Catalog\ProductView;
use Sunrice\Commerce\Orders\Models\OrderItem;
use Sunrice\Commerce\Pricing\CalcLine;
use Sunrice\Commerce\Settings\StoreSettings;

/**
 * GA4 ecommerce items (docs/tracking.md): item_id is the product feed's id
 * ("V" + variant id; Meta's content_ids then match the catalog), item_group_id
 * "P" + product id, the name, brand and category path in the store's main
 * language (the same in every language's reports), the variant's title, the
 * unit price paid and its discount against the regular price, in the
 * currency's major unit (IDR: whole rupiah). A bundle is one item whose
 * item_category is "Bundle". Product data only: never who is buying.
 */
class Items
{
    /** @var array<int, array{name: string, brand: string|null, categories: list<string>}> entry id => names */
    protected array $entries = [];

    /** @var array<int, Term|null> */
    protected array $terms = [];

    public function __construct(protected StoreSettings $settings) {}

    public function currency(): string
    {
        return (string) $this->settings->get('general.currency.code', 'IDR');
    }

    /** A minor-unit amount in the currency's major unit: an integer for IDR (no decimals). */
    public function money(int $minor): int|float
    {
        $decimals = max(0, (int) $this->settings->get('general.currency.decimals', 0));

        return $decimals === 0 ? $minor : round($minor / (10 ** $decimals), $decimals);
    }

    /**
     * A product as shown (listing, product page, wishlist): the given variant, else the
     * default one, at the price this visitor sees.
     *
     * @param  array<string, mixed>  $extra  index, item_list_id, item_list_name…
     * @return array<string, mixed>|null
     */
    public function fromView(ProductView $view, ?int $variantId = null, int $quantity = 1, array $extra = []): ?array
    {
        $rows = collect($view->variants)->keyBy('id');
        $row = $rows->get($variantId) ?? $rows->get($view->defaultVariant()?->id) ?? $rows->first();
        if (! is_array($row)) {
            return null;
        }
        $price = isset($row['price']) ? (int) $row['price'] : null;
        $regular = isset($row['regular']) ? (int) $row['regular'] : null;

        return $this->item($view->product, (int) $row['id'], (string) ($row['title'] ?? ''), $quantity, $price, $regular, $extra);
    }

    /**
     * A cart line (view_cart, begin_checkout): its unit price before order discounts.
     *
     * @param  array<string, mixed>  $extra
     * @return array<string, mixed>
     */
    public function fromLine(CalcLine $line, array $extra = []): array
    {
        $variant = $line->variant;

        return $this->item($line->product(), (int) $variant->id, (string) $variant->title, $line->quantity,
            $line->onRequest ? null : $line->unitPrice, $line->onRequest ? null : max($line->unitPrice, $line->regularUnitPrice), $extra);
    }

    /**
     * A variant at its current price for this visitor (add_to_cart, remove_from_cart).
     *
     * @param  array<string, mixed>  $extra
     * @return array<string, mixed>
     */
    public function fromVariant(Variant $variant, int $quantity, ?int $price, ?int $regular = null, array $extra = []): array
    {
        return $this->item($variant->product, (int) $variant->id, (string) $variant->title, $quantity, $price, $regular, $extra);
    }

    /**
     * An order line (purchase): the unit price paid after its share of order discounts.
     *
     * @param  array<string, mixed>  $extra
     * @return array<string, mixed>
     */
    public function fromOrderItem(OrderItem $item, array $extra = []): array
    {
        $quantity = max(1, (int) $item->quantity);
        $paid = (int) $item->unit_price - intdiv(max(0, (int) $item->discount_total), $quantity);
        $regular = max((int) $item->unit_price, (int) $item->regular_unit_price, (int) ($item->compare_at_price ?? 0));
        $product = $item->product;
        $info = $product instanceof Product ? $this->entry((int) $product->entry_id) : null;

        return $this->build(
            id: $item->variant_id !== null ? 'V'.$item->variant_id : ($item->sku ?? 'L'.$item->id),
            group: $item->product_id !== null ? 'P'.$item->product_id : null,
            name: $info['name'] ?? $item->name,
            brand: $info['brand'] ?? null,
            categories: $info['categories'] ?? [],
            bundle: $product instanceof Product && $product->isBundle(),
            variant: (string) ($item->variant_title ?? ''),
            quantity: $quantity, price: $paid, regular: $regular, extra: $extra,
        );
    }

    /**
     * @param  array<string, mixed>  $extra
     * @return array<string, mixed>
     */
    protected function item(Product $product, int $variantId, string $variantTitle, int $quantity, ?int $price, ?int $regular, array $extra): array
    {
        $info = $this->entry((int) $product->entry_id);

        return $this->build('V'.$variantId, 'P'.$product->id, $info['name'], $info['brand'], $info['categories'], $product->isBundle(),
            $variantTitle, $quantity, $price, $regular, $extra);
    }

    /**
     * @param  list<string>  $categories  top level first
     * @param  array<string, mixed>  $extra
     * @return array<string, mixed>
     */
    protected function build(string $id, ?string $group, string $name, ?string $brand, array $categories, bool $bundle, string $variant,
        int $quantity, ?int $price, ?int $regular, array $extra): array
    {
        if ($bundle) {
            $categories = ['Bundle', ...$categories];
        }
        $item = ['item_id' => $id, 'item_name' => $name];
        if ($group !== null) {
            $item['item_group_id'] = $group;
        }
        if ($brand !== null && $brand !== '') {
            $item['item_brand'] = $brand;
        }
        foreach (array_slice($categories, 0, 5) as $i => $category) {
            $item[$i === 0 ? 'item_category' : 'item_category'.($i + 1)] = $category;
        }
        if (trim($variant) !== '') {
            $item['item_variant'] = $variant;
        }
        if ($price !== null) {
            $item['price'] = $this->money($price);
            if ($regular !== null && $regular > $price) {
                $item['discount'] = $this->money($regular - $price);
            }
        }
        $item['quantity'] = max(1, $quantity);

        return [...$item, ...array_filter($extra, fn ($v) => $v !== null && $v !== '')];
    }

    /**
     * The entry's name, brand and category path (top level first), in the main language.
     *
     * @return array{name: string, brand: string|null, categories: list<string>}
     */
    public function entry(int $entryId): array
    {
        if (isset($this->entries[$entryId])) {
            return $this->entries[$entryId];
        }
        $entry = Entry::query()->with('translations')->find($entryId);
        $translation = $entry?->mainTranslation();
        if (! $translation instanceof EntryTranslation) {
            return $this->entries[$entryId] = ['name' => '', 'brand' => null, 'categories' => []];
        }
        $locale = Locales::default();
        $categoryTaxonomy = (string) config('commerce.catalog.category_taxonomy', 'product_categories');
        $brandTaxonomy = (string) config('commerce.catalog.brand_taxonomy', 'brands');
        // The deepest of the product's categories, then its parents up to the top.
        $categories = $translation->termsOf($categoryTaxonomy)->sortBy(fn (Term $term): int => $term->parent_id === null ? 1 : 0)->values();
        $path = [];
        $term = $categories->first();
        $guard = 0;
        while ($term instanceof Term && $guard++ < 6) {
            array_unshift($path, $term->title($locale));
            $term = $term->parent_id !== null ? $this->term((int) $term->parent_id) : null;
        }
        $brand = $translation->termsOf($brandTaxonomy)->first();

        return $this->entries[$entryId] = [
            'name' => (string) ($translation->title ?? ''),
            'brand' => $brand instanceof Term ? $brand->title($locale) : null,
            'categories' => array_values(array_filter($path, fn ($t) => $t !== '')),
        ];
    }

    protected function term(int $id): ?Term
    {
        return array_key_exists($id, $this->terms) ? $this->terms[$id] : ($this->terms[$id] = Term::query()->with('translations')->find($id));
    }
}
