<?php

declare(strict_types=1);

namespace Sunrice\Commerce\Orders;

use Illuminate\Support\Collection;
use Sunrice\Admin\Media\Media;
use Sunrice\Cms\Models\Entry;
use Sunrice\Commerce\Catalog\LiveEntries;
use Sunrice\Commerce\Catalog\Models\Product;
use Sunrice\Commerce\Catalog\Models\Variant;
use Sunrice\Commerce\Orders\Models\Order;
use Sunrice\Commerce\Orders\Models\OrderItem;

/**
 * Small photos of what was ordered, for My Account's order list and order
 * page: the variant's photo, else the product's first, as the cart shows
 * them. A product or photo removed since shows none. A few queries for a
 * whole page of orders.
 */
final class OrderThumbnails
{
    /**
     * @param  iterable<Order>  $orders  with their items loaded
     * @return array<int, string> order item id => thumbnail url (top-level items only)
     */
    public function for(iterable $orders): array
    {
        /** @var Collection<int, OrderItem> $items */
        $items = collect($orders)->flatMap(fn (Order $order) => $order->items->whereNull('parent_id'))->values();
        if ($items->isEmpty()) {
            return [];
        }
        $variants = Variant::query()->whereKey($items->pluck('variant_id')->filter()->unique()->all())->get(['id', 'image_asset_id'])->keyBy('id');
        $products = Product::query()->whereKey($items->pluck('product_id')->filter()->unique()->all())->pluck('entry_id', 'id');
        $entryId = fn (OrderItem $item): ?int => $item->entry_id ?? ($item->product_id !== null ? ($products[$item->product_id] ?? null) : null);

        $mediaIds = $variants->pluck('image_asset_id')->filter()->unique()->all();
        $images = $mediaIds === [] ? collect() : Media::query()->whereKey($mediaIds)->get()->filter->isImage()->keyBy('id');
        $urls = [];
        $withoutPhoto = [];
        foreach ($items as $item) {
            $media = $images->get($variants->get($item->variant_id)?->image_asset_id);
            if ($media instanceof Media) {
                $urls[(int) $item->id] = $media->url('thumb');
            } elseif (($id = $entryId($item)) !== null) {
                $withoutPhoto[(int) $item->id] = $id;
            }
        }
        if ($withoutPhoto !== []) {
            $galleries = Entry::query()->with('translations', 'collection')->whereKey(array_unique($withoutPhoto))->get()
                ->map(fn (Entry $entry) => LiveEntries::translation($entry))->filter()
                ->mapWithKeys(fn ($translation): array => [(int) $translation->entry_id => commerce_values($translation)['gallery'] ?? []]);
            foreach ($withoutPhoto as $itemId => $id) {
                $gallery = $galleries->get($id);
                $first = collect(is_iterable($gallery) ? $gallery : [])->first(fn (mixed $media): bool => $media instanceof Media && $media->isImage());
                if ($first instanceof Media) {
                    $urls[$itemId] = $first->url('thumb');
                }
            }
        }

        return $urls;
    }
}
