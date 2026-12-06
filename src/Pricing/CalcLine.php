<?php

declare(strict_types=1);

namespace Sunrice\Commerce\Pricing;

use Sunrice\Commerce\Catalog\Bundles;
use Sunrice\Commerce\Catalog\Models\Product;
use Sunrice\Commerce\Catalog\Models\Variant;

/** A line of a calculation: a variant and quantity, its unit price and what was taken off. */
final class CalcLine
{
    public int $unitPrice = 0;

    public int $regularUnitPrice = 0;

    /** @var array{type: string, id?: int|string|null, label?: string|null} */
    public array $priceSource = ['type' => 'base'];

    /** @var array<string, mixed> */
    public array $priceMeta = [];

    public int $subtotal = 0;

    /** @var array<string, int> adjustment key => amount taken off this line */
    public array $discounts = [];

    /** @var array<int, array{name: string, rate: int, amount: int, compound: bool}> */
    public array $taxes = [];

    public bool $onSale = false;

    public bool $requiresShipping = true;

    public bool $downloadable = false;

    /**
     * Its price isn't for this customer to see (no price on the variant, or prices hidden
     * from them): it can only go into a quote request, and shows "price on request".
     */
    public bool $onRequest = false;

    public ?string $taxClass = null;

    /**
     * @param  array<string, mixed>  $meta  e.g. customer notes per line, cart item id
     */
    public function __construct(
        public readonly string $key,
        public Variant $variant,
        public int $quantity,
        public array $meta = [],
    ) {}

    public function product(): Product
    {
        return $this->variant->product;
    }

    protected ?int $basePrice = null;

    /**
     * The unit price promotions start from: the variant's price, or a
     * bundle's from its pricing mode (a bundle priced from its components
     * has a variant price of 0).
     */
    public function basePrice(): int
    {
        $product = $this->product();

        return $this->basePrice ??= $product->isBundle() ? app(Bundles::class)->price($product, $this->variant, Bundles::fromMeta($this->meta)) : (int) $this->variant->price;
    }

    /** Grams of one unit: the variant's weight, or a bundle's (its own, else its components' as chosen). */
    public function weight(): int
    {
        $product = $this->product();

        return (int) ($product->isBundle() ? app(Bundles::class)->weight($product, $this->variant, Bundles::fromMeta($this->meta)) : $this->variant->weight);
    }

    /**
     * A bundle line's components as the shopper chose them (empty for any other line).
     *
     * @return array<int, array{variant: Variant, quantity: int}> per unit of the line
     */
    public function components(): array
    {
        $product = $this->product();

        return $product->isBundle() ? app(Bundles::class)->explode($product, 1, Bundles::fromMeta($this->meta)) : [];
    }

    /**
     * Priced by a quantity tier: the product's own bulk prices or a pricing rule's tier from 2 units
     * up, below the variant's own price. A role or wholesale price from 1 unit is not a bulk price,
     * and neither is a flash sale (that is a sale: $onSale).
     */
    public function bulkPriced(): bool
    {
        return in_array($this->priceSource['type'], ['tier', 'price_rule'], true)
            && (int) ($this->priceMeta['min_qty'] ?? 1) > 1
            && $this->unitPrice < $this->basePrice();
    }

    public function discount(): int
    {
        return array_sum($this->discounts);
    }

    /** Subtotal after discounts. */
    public function net(): int
    {
        return max(0, $this->subtotal - $this->discount());
    }

    public function tax(): int
    {
        return array_sum(array_column($this->taxes, 'amount'));
    }

    /** @return array<string, mixed> */
    public function toArray(): array
    {
        return [
            'key' => $this->key,
            'variant_id' => $this->variant->id,
            'product_id' => $this->variant->product_id,
            'sku' => $this->variant->sku,
            'quantity' => $this->quantity,
            'unit_price' => $this->unitPrice,
            'regular_unit_price' => $this->regularUnitPrice,
            'price_source' => $this->priceSource,
            'subtotal' => $this->subtotal,
            'discount' => $this->discount(),
            'discounts' => $this->discounts,
            'tax' => $this->tax(),
            'total' => $this->net(),
            'on_sale' => $this->onSale,
            'bulk_priced' => $this->bulkPriced(),
            'requires_shipping' => $this->requiresShipping,
            'downloadable' => $this->downloadable,
            'meta' => $this->meta,
        ];
    }
}
