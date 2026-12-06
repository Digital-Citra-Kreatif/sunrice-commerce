<?php

declare(strict_types=1);

namespace Sunrice\Commerce\Promotions\FlashSales;

use Sunrice\Commerce\Catalog\Models\Variant;
use Sunrice\Commerce\Features\Features;

/**
 * The flash sale a cart line was last shown at, once it has ended (0.6.37):
 * the cart and checkout say "the sale ended" rather than only "the price
 * changed". A sale counts when it ended in the last 30 days, covered the
 * variant (its own item, else its product's) and its price for the line's
 * base price is the price the shopper saw.
 */
final class EndedSales
{
    public const DAYS = 30;

    public static function for(Variant $variant, int $base, int $seen): ?FlashSale
    {
        if (! app(Features::class)->active('flash_sales')) {
            return null;
        }
        $items = FlashSaleItem::query()->with('sale')
            ->where('product_id', $variant->product_id)
            ->where(fn ($q) => $q->whereNull('variant_id')->orWhere('variant_id', $variant->id))
            ->whereHas('sale', fn ($q) => $q->where('ends_at', '<=', now())->where('ends_at', '>', now()->subDays(self::DAYS)))
            ->get()
            // The variant's own item before its product's; the latest sale first.
            ->sortBy([fn (FlashSaleItem $a, FlashSaleItem $b) => ($b->variant_id !== null) <=> ($a->variant_id !== null), fn (FlashSaleItem $a, FlashSaleItem $b) => $b->sale->ends_at <=> $a->sale->ends_at]);

        return $items->first(fn (FlashSaleItem $item) => $item->priceFor($base) === $seen)?->sale;
    }
}
