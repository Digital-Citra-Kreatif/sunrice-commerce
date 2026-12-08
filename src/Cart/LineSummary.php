<?php

declare(strict_types=1);

namespace Sunrice\Commerce\Cart;

use Sunrice\Commerce\Orders\Models\OrderItem;
use Sunrice\Commerce\Pricing\CalcLine;

/**
 * How a line is named wherever it is listed (0.6.108): the cart, the drawer, checkout, the order
 * page, order emails and documents read it from here, so they can't drift apart.
 *
 * - the product's name, on its own;
 * - the variant on a line of its own, as the variant's title joins its options
 *   ("Smoked Teak / 200 cm"), never in brackets after the name;
 * - what the line's meta means (LineDetails: a rental's dates, a personalisation);
 * - the flash sale that prices it (its name, like the cart's sale badge);
 * - a line split by the sale's allowance: "1 × Rp4.200.000 sale + 1 × Rp5.250.000" (cart.split);
 * - a set's pieces, per set, as the cart's "pieces in this set" lists them.
 *
 * Cart lines come from CalcLine (fromCart()); order lines from the order's snapshot (fromOrderItem(),
 * Orders\OrderLines joins the two items a split line became, as the cart showed it).
 */
final class LineSummary
{
    /**
     * @param  list<string>  $details
     * @param  array{sale: array{quantity: int, unit_price: int}, regular: array{quantity: int, unit_price: int}}|null  $split
     * @param  list<array{quantity: int, name: string, variant: string|null}>  $pieces
     * @param  list<OrderItem>  $items  the order items behind the line (none for a cart line)
     */
    public function __construct(
        public readonly string $name,
        public readonly ?string $variant = null,
        public readonly array $details = [],
        public readonly ?string $sale = null,
        public readonly ?array $split = null,
        public readonly array $pieces = [],
        public readonly int $quantity = 0,
        public readonly int $subtotal = 0,
        public readonly array $items = [],
    ) {}

    /** The variant's own line: its title as stored ("Natural Teak / Queen"), null when it has none. */
    public static function variant(?string $title): ?string
    {
        $title = trim((string) $title);

        return $title === '' ? null : $title;
    }

    /**
     * The flash sale pricing the line (the cart's sale badge), or null.
     *
     * @param  array<string, mixed>|null  $priceSource
     */
    public static function sale(?array $priceSource): ?string
    {
        if (($priceSource['type'] ?? null) !== 'flash_sale') {
            return null;
        }
        $label = trim((string) ($priceSource['label'] ?? ''));

        return $label === '' ? null : $label;
    }

    /**
     * A cart line. $components: CartView::components() (the set's pieces per set), when wanted.
     *
     * @param  list<array{quantity: int, title: string, variant_title: string|null}>  $components
     */
    public static function fromCart(CalcLine $line, string $name, array $components = []): self
    {
        return new self(
            name: $name,
            variant: self::variant($line->variant->title),
            details: app(LineDetails::class)->for($line->meta),
            sale: self::sale($line->priceSource),
            split: $line->split,
            pieces: array_map(fn (array $c): array => ['quantity' => (int) $c['quantity'], 'name' => (string) $c['title'],
                'variant' => self::variant($c['variant_title'] ?? null)], $components),
            quantity: $line->quantity,
            subtotal: $line->subtotal,
        );
    }

    /**
     * An order line from its snapshot (the name and variant as bought). $rest: the regular-price part
     * of a line a flash sale's allowance split (OrderLines finds it), shown with it as one line.
     */
    public static function fromOrderItem(OrderItem $item, ?OrderItem $rest = null): self
    {
        $perSet = $item->quantity > 0 ? $item->quantity : 1;
        $pieces = [];
        foreach ($item->children as $child) {
            // Children hold the whole order's units; the cart lists one set's.
            $quantity = $child->quantity % $perSet === 0 ? intdiv($child->quantity, $perSet) : $child->quantity;
            $pieces[] = ['quantity' => $quantity, 'name' => (string) $child->name, 'variant' => self::variant($child->variant_title)];
        }

        return new self(
            name: (string) $item->name,
            variant: self::variant($item->variant_title),
            details: $item->details(),
            sale: self::sale($item->price_source),
            split: $rest === null ? null : [
                'sale' => ['quantity' => $item->quantity, 'unit_price' => $item->unit_price],
                'regular' => ['quantity' => $rest->quantity, 'unit_price' => $rest->unit_price],
            ],
            pieces: $pieces,
            quantity: $item->quantity + ($rest->quantity ?? 0),
            subtotal: $item->subtotal + ($rest->subtotal ?? 0),
            items: $rest === null ? [$item] : [$item, $rest],
        );
    }

    /**
     * "1 × Rp4.200.000 sale + 1 × Rp5.250.000" for a split line (the cart's words), else null.
     *
     * @param  callable(int): string  $money
     */
    public function splitText(callable $money): ?string
    {
        if ($this->split === null) {
            return null;
        }

        return __('commerce::storefront.cart.split', [
            'sale_count' => $this->split['sale']['quantity'], 'sale_price' => $money($this->split['sale']['unit_price']),
            'regular_count' => $this->split['regular']['quantity'], 'regular_price' => $money($this->split['regular']['unit_price']),
        ]);
    }

    /**
     * The small lines under the name, in the cart's order: the variant, the details, the sale and its split.
     *
     * @param  callable(int): string|null  $money  formats the split's prices; without it, no split line
     * @return list<string>
     */
    public function notes(?callable $money = null): array
    {
        $split = $money !== null ? $this->splitText($money) : null;

        return array_values(array_filter([$this->variant, ...$this->details, $this->sale, $split],
            fn (?string $note): bool => $note !== null && trim($note) !== ''));
    }

    /**
     * One piece of a set as one line: "2× Senja Sofa · Oatmeal Linen / 2-Seater".
     *
     * @param  array{quantity: int, name: string, variant: string|null}  $piece
     */
    public static function pieceText(array $piece): string
    {
        return $piece['quantity'].'× '.implode(' · ', array_filter([$piece['name'], $piece['variant']], fn (?string $s): bool => $s !== null && $s !== ''));
    }
}
