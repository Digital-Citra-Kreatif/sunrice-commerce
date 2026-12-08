<?php

declare(strict_types=1);

namespace Sunrice\Commerce\Orders;

use Sunrice\Commerce\Cart\LineSummary;
use Sunrice\Commerce\Orders\Models\Order;
use Sunrice\Commerce\Orders\Models\OrderItem;

/**
 * An order's lines as the cart showed them (0.6.108), for emails: a line a flash sale's allowance
 * split (PlaceOrder stores its sale and regular-price parts as two items, one after the other) is one
 * line again, with the cart's "1 × Rp4.200.000 sale + 1 × Rp5.250.000" under it. Documents and the
 * order page, which list unit prices, keep one row per item (LineSummary::fromOrderItem()).
 */
final class OrderLines
{
    /** @return list<LineSummary> */
    public function for(Order $order): array
    {
        /** @var list<OrderItem> $items */
        $items = array_values($order->items()->whereNull('parent_id')->with('children')->reorder('id')->get()->all());
        $lines = [];
        for ($i = 0, $n = count($items); $i < $n; $i++) {
            $item = $items[$i];
            $next = $items[$i + 1] ?? null;
            if ($next !== null && self::restOf($item, $next)) {
                $lines[] = LineSummary::fromOrderItem($item, $next);
                $i++;

                continue;
            }
            $lines[] = LineSummary::fromOrderItem($item);
        }

        return $lines;
    }

    /**
     * Whether $next is the regular-price part of $item: the same variant and choices right after a
     * flash sale priced line, priced without the sale. A cart holds a variant with the same choices
     * once, so two such items in a row can only be one line split at checkout.
     */
    public static function restOf(OrderItem $item, OrderItem $next): bool
    {
        return ($item->price_source['type'] ?? null) === 'flash_sale'
            && $item->variant_id !== null && $next->variant_id !== null && (int) $item->variant_id === (int) $next->variant_id
            && ($next->price_source['type'] ?? null) !== 'flash_sale' && $next->flash_sale_item_id === null
            && ($item->meta['line'] ?? null) == ($next->meta['line'] ?? null)
            && $item->children->isEmpty() && $next->children->isEmpty();
    }
}
