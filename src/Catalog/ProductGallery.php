<?php

declare(strict_types=1);

namespace Sunrice\Commerce\Catalog;

use Illuminate\Support\Collection;
use Sunrice\Admin\Media\Media;
use Sunrice\Cms\Models\Entry;
use Sunrice\Cms\Models\EntryTranslation;

/**
 * The product page's photos: the entry's gallery in order, then each
 * variant photo that isn't in it, once, in variant order. `variantImages`
 * maps a variant id to its photo's index, for the gallery to move to it.
 */
final class ProductGallery
{
    /** @return array{gallery: Collection<int, Media>, variantImages: array<int|string, int>} */
    public static function forEntry(Entry|EntryTranslation $entry, ?ProductView $product = null): array
    {
        /** @var iterable<int, mixed> $values */
        $values = (commerce_values($entry)['gallery'] ?? null) ?? [];
        /** @var Collection<int, Media> $gallery */
        $gallery = collect($values)->filter(fn ($image) => is_object($image))->values();
        $imagesById = $gallery->keyBy('id');
        /** @var Collection<int, array<string, mixed>> $variantsWithImages */
        $variantsWithImages = collect($product === null ? [] : $product->variants)->filter(fn ($variant) => ($variant['image'] ?? null) !== null);
        if ($product !== null) {
            // Variant photos outside the gallery: loaded once by the view, which the buy bar's thumbnails reuse.
            $imagesById = $imagesById->union($product->variantImages());
        } else {
            $extraImageIds = $variantsWithImages->pluck('image')->unique()->diff($imagesById->keys());
            if ($extraImageIds->isNotEmpty()) {
                $imagesById = $imagesById->union(Media::query()->whereKey($extraImageIds->all())->get()->keyBy('id'));
            }
        }
        // Keep gallery order, then append each remaining variant image once in variant order.
        $photoIds = $gallery->pluck('id')->concat($variantsWithImages->pluck('image'))->unique()->values();
        /** @var Collection<int, Media> $gallery */
        $gallery = $photoIds->map(fn ($id) => $imagesById->get($id))->filter()->values();
        $photoIndexes = $gallery->pluck('id')->flip();
        $variantImages = [];
        foreach ($variantsWithImages as $variant) {
            if ($photoIndexes->has($variant['image'])) {
                $variantImages[$variant['id']] = (int) $photoIndexes->get($variant['image']);
            }
        }

        return ['gallery' => $gallery, 'variantImages' => $variantImages];
    }

    /**
     * The photo the page opens on (0.6.21): a link naming a variant (`?variant=<uid or id>`, as listing
     * swatches and the product feed link) opens on that variant's photo, so the photo matches the
     * finish the picker shows; otherwise the first. $variantImages: variant id => photo index.
     *
     * @param  array<int|string, int>  $variantImages
     */
    public static function start(array $variantImages, ?ProductView $product): int
    {
        if ($product === null || ! $product->isVariable() || ! app()->bound('request') || ! request()->filled('variant')) {
            return 0;
        }
        $id = $product->defaultVariant()?->id;

        return $id === null ? 0 : max(0, (int) ($variantImages[$id] ?? 0));
    }

    /**
     * Where the product video sits among the photos (0.6.81): `commerce.storefront.gallery_video_position`,
     * 1 (after the cover photo) by default; 0 first; a number past the photos, or a negative one, last.
     */
    public static function videoPosition(int $photos): int
    {
        $position = config('commerce.storefront.gallery_video_position', 1);
        $position = is_numeric($position) ? (int) $position : 1;

        return $position < 0 ? $photos : min($position, $photos);
    }

    /**
     * The gallery's items in order: each photo, and null where the video goes (no null without one),
     * and $variantImages moved past the video (variant id => item index).
     *
     * @param  Collection<int, Media>  $gallery
     * @param  array<int|string, int>  $variantImages
     * @return array{items: list<Media|null>, variantImages: array<int|string, int>, video: int|null}
     */
    public static function items(Collection $gallery, array $variantImages, bool $video): array
    {
        $items = $gallery->values()->all();
        if (! $video) {
            return ['items' => $items, 'variantImages' => $variantImages, 'video' => null];
        }
        $at = self::videoPosition(count($items));
        array_splice($items, $at, 0, [null]);

        return ['items' => $items, 'variantImages' => array_map(fn (int $index): int => $index >= $at ? $index + 1 : $index, $variantImages), 'video' => $at];
    }
}
