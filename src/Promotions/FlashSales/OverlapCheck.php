<?php

declare(strict_types=1);

namespace Sunrice\Commerce\Promotions\FlashSales;

use Sunrice\Commerce\Catalog\Models\Variant;
use Sunrice\Commerce\Http\Controllers\Admin\TargetLabels;

/** A variant can be in one running sale at a time: sales whose windows meet can't share variants. */
final class OverlapCheck
{
    /**
     * The name of a sale that overlaps, or null.
     *
     * @param  array<int, array{product_id: int, variant_id: int|null}>  $items
     */
    public static function conflict(array $items, \DateTimeInterface $starts, \DateTimeInterface $ends, ?int $exceptSaleId = null): ?string
    {
        return self::find($items, $starts, $ends, $exceptSaleId)['sale']->name ?? null;
    }

    /**
     * The first sale that overlaps and the products of $items it shares
     * (names, at most three), or null.
     *
     * @param  array<int, array{product_id: int, variant_id: int|null}>  $items
     * @return array{sale: FlashSale, products: list<string>}|null
     */
    public static function find(array $items, \DateTimeInterface $starts, \DateTimeInterface $ends, ?int $exceptSaleId = null): ?array
    {
        $mine = self::variants($items);
        if ($mine === []) {
            return null;
        }
        $others = FlashSale::query()->with('items')->where('active', true)
            ->when($exceptSaleId !== null, fn ($q) => $q->whereKeyNot($exceptSaleId))
            ->where('starts_at', '<', $ends)->where('ends_at', '>', $starts)->get();
        foreach ($others as $sale) {
            $theirs = self::variants($sale->items->map(fn (FlashSaleItem $i) => ['product_id' => $i->product_id, 'variant_id' => $i->variant_id])->all());
            $shared = array_intersect($mine, $theirs);
            if ($shared !== []) {
                $productIds = Variant::query()->whereIn('id', $shared)->distinct()->pluck('product_id')->map(fn (mixed $id): int => (int) $id)->all();
                $labels = TargetLabels::for(array_map(fn (int $id): array => ['type' => 'product', 'id' => $id], $productIds));
                $products = collect($labels)->map(fn (array $t): string => $t['label'])->filter()->sort()->values()->all();

                return ['sale' => $sale, 'products' => array_slice($products, 0, 3)];
            }
        }

        return null;
    }

    /**
     * @param  array<int, array{product_id: int, variant_id: int|null}>  $items
     * @return array<int, int>
     */
    protected static function variants(array $items): array
    {
        $ids = array_filter(array_column($items, 'variant_id'));
        $products = array_column(array_filter($items, fn ($i) => $i['variant_id'] === null), 'product_id');
        if ($products !== []) {
            $ids = [...$ids, ...Variant::query()->whereIn('product_id', $products)->pluck('id')->all()];
        }

        return array_values(array_unique(array_map('intval', $ids)));
    }
}
