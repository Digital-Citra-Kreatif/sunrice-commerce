<?php

declare(strict_types=1);

namespace Sunrice\Commerce\Promotions\FlashSales;

use Carbon\CarbonInterface;
use Illuminate\Support\Collection;
use Sunrice\Commerce\Catalog\CatalogVersion;
use Sunrice\Commerce\Catalog\Models\Product;
use Sunrice\Commerce\Catalog\PriceIndex;
use Sunrice\Commerce\Promotions\FlashSales\Events\FlashSaleEnded;
use Sunrice\Commerce\Promotions\FlashSales\Events\FlashSaleStarted;

/**
 * commerce:tick step: sales that started or ended since they were last
 * handled refresh their products' listing prices, bump the catalog version
 * and fire FlashSaleStarted / FlashSaleEnded, once each. Each sale keeps
 * when its start and end were handled (start_handled_at, end_handled_at;
 * a changed start or end time clears its mark), so a scheduler that was down
 * catches up on its next run and a cache:clear in between loses nothing.
 */
class FlashSaleBoundaries
{
    /** @deprecated 0.6.66: the boundaries are marked on each sale; nothing reads this cache key any more. */
    public const LAST_TICK = 'commerce:flash-sales:last-tick';

    public function __invoke(): void
    {
        $now = now();
        $started = $this->claim('starts_at', 'start_handled_at', $now);
        $ended = $this->claim('ends_at', 'end_handled_at', $now);
        if ($started->isEmpty() && $ended->isEmpty()) {
            return;
        }

        app(ActiveSales::class)->flush();
        static::refresh($started->merge($ended)->pluck('id')->unique()->values()->all());
        foreach ($started as $sale) {
            FlashSaleStarted::dispatch($sale);
        }
        foreach ($ended as $sale) {
            FlashSaleEnded::dispatch($sale);
        }
    }

    /**
     * Active sales whose start (or end) has passed and isn't handled yet, each marked by a conditional update
     * (only the run that marks it handles it).
     *
     * @return Collection<int, FlashSale>
     */
    protected function claim(string $at, string $mark, CarbonInterface $now): Collection
    {
        return FlashSale::query()->where('active', true)->whereNull($mark)->whereNotNull($at)->where($at, '<=', $now)
            ->orderBy('id')->limit(100)->get()
            ->filter(fn (FlashSale $sale): bool => FlashSale::query()->whereKey($sale->id)->whereNull($mark)->update([$mark => $now]) === 1)
            ->values();
    }

    /** @param  array<int, int>  $saleIds  re-index the products of these sales */
    public static function refresh(array $saleIds): void
    {
        static::refreshProducts(FlashSaleItem::query()->whereIn('flash_sale_id', $saleIds)->distinct()->pluck('product_id')->all());
    }

    /**
     * Re-index these products' listing prices (0.6.43: a deleted sale's products, read before it goes).
     *
     * @param  array<int, int>  $productIds
     */
    public static function refreshProducts(array $productIds): void
    {
        app(ActiveSales::class)->flush();
        foreach (Product::query()->whereIn('id', $productIds)->get() as $product) {
            app(PriceIndex::class)->refresh($product);
        }
        CatalogVersion::bump();
    }
}
