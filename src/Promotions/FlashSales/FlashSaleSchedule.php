<?php

declare(strict_types=1);

namespace Sunrice\Commerce\Promotions\FlashSales;

use Sunrice\Commerce\Catalog\CatalogVersion;
use Sunrice\Commerce\Features\Features;

/**
 * When the next flash sale starts or ends (0.6.38). Kept pages
 * (Storefront\PageCache) live at most until then, so a page kept before
 * a sale shows the sale price from its first second, and one kept during
 * it shows the regular price from its last: the tick (FlashSaleBoundaries)
 * only re-indexes listing prices up to a minute later.
 *
 * The times are read once per catalog version (saving or deleting a sale
 * bumps it), not on every request.
 */
final class FlashSaleSchedule
{
    /** @return list<int> the starts and ends of active sales still to come (unix timestamps, sorted) */
    public static function changes(): array
    {
        if (! app(Features::class)->active('flash_sales')) {
            return [];
        }

        /** @var list<int> $times */
        $times = CatalogVersion::remember('flash-sales:changes', 86400, function (): array {
            $times = [];
            // Not only the next one: a page kept just before a start must still expire at the start's end.
            foreach (FlashSale::query()->where('active', true)->where('ends_at', '>', now())->get(['starts_at', 'ends_at']) as $sale) {
                $times[] = $sale->starts_at->getTimestamp();
                $times[] = $sale->ends_at->getTimestamp();
            }
            $times = array_values(array_unique($times));
            sort($times);

            return $times;
        });

        return $times;
    }

    /** The next start or end after now (unix timestamp), or null. */
    public static function next(): ?int
    {
        $now = now()->getTimestamp();
        foreach (self::changes() as $time) {
            if ($time > $now) {
                return $time;
            }
        }

        return null;
    }

    /** Seconds until the next start or end (at least 1), or null when none is coming. */
    public static function secondsToNextChange(): ?int
    {
        $next = self::next();

        return $next === null ? null : max(1, $next - now()->getTimestamp());
    }
}
