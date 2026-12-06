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
     * 0.6.77: the regular-price part of a line split by a flash sale's allowance: the key of the line
     * holding its sale-price units (same variant and meta). Null on any other line.
     */
    public ?string $splitOf = null;

    /**
     * 0.6.77: on a line shown as one (CartView rows): its flash-sale split, the units at the sale price and
     * the rest at the regular price. Null when the line isn't split.
     *
     * @var array{sale: array{quantity: int, unit_price: int}, regular: array{quantity: int, unit_price: int}}|null
     */
    public ?array $split = null;

    /** The suffix of the key of a split line's regular-price part. */
    public const SPLIT_SUFFIX = '~regular';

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

    /** 0.6.77: the regular-price part of this line (split by a flash sale's allowance), priced like a line of its own. */
    public function splitRest(int $quantity): self
    {
        $rest = new self($this->key.self::SPLIT_SUFFIX, $this->variant, $quantity, $this->meta);
        $rest->splitOf = $this->key;
        $rest->basePrice = $this->basePrice;
        $rest->onRequest = $this->onRequest;
        $rest->requiresShipping = $this->requiresShipping;
        $rest->downloadable = $this->downloadable;
        $rest->taxClass = $this->taxClass;

        return $rest;
    }

    /**
     * 0.6.77: a split line and its regular-price part shown as one line (cart rows): the whole quantity,
     * subtotal, discounts and taxes, the sale part's prices, and the split in $split.
     */
    public static function joined(self $sale, self $rest): self
    {
        $line = clone $sale;
        $line->quantity = $sale->quantity + $rest->quantity;
        $line->subtotal = $sale->subtotal + $rest->subtotal;
        foreach ($rest->discounts as $key => $amount) {
            $line->discounts[$key] = ($line->discounts[$key] ?? 0) + $amount;
        }
        $taxes = [];
        foreach ([...$sale->taxes, ...$rest->taxes] as $tax) {
            $name = $tax['name'];
            $taxes[$name] = isset($taxes[$name]) ? [...$taxes[$name], 'amount' => $taxes[$name]['amount'] + $tax['amount']] : $tax;
        }
        $line->taxes = array_values($taxes);
        $line->regularUnitPrice = max($sale->regularUnitPrice, $rest->unitPrice);
        $line->split = ['sale' => ['quantity' => $sale->quantity, 'unit_price' => $sale->unitPrice], 'regular' => ['quantity' => $rest->quantity, 'unit_price' => $rest->unitPrice]];

        return $line;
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
            'split_of' => $this->splitOf,
            'split' => $this->split,
        ];
    }
}
