<?php

declare(strict_types=1);

namespace Sunrice\Commerce\Catalog;

use Illuminate\Support\Collection;
use Illuminate\Support\Str;
use Sunrice\Admin\Media\Media;
use Sunrice\Commerce\Seo\ProductSchema;

/**
 * The alternative text of a product's photos (gallery, lightbox, share image).
 *
 * The photo's own alt text (Media → alt, in the page's language) wins when it
 * says something. When it is empty or generic (the file name, "IMG_1234", or
 * just the product's category or brand, as an import or a reused category
 * photo leaves it) the text is made from the product: its title and the
 * variant the photo shows ("Senja Sofa — Sage Linen"), else its place in the
 * gallery ("Senja Sofa, image 2 of 4"); the first photo is the title alone.
 */
final class ProductImageAlt
{
    /**
     * Alt text for each photo of a product page's gallery, by index.
     *
     * @param  Collection<int, Media>  $gallery
     * @param  array<int|string, int>  $variantImages  variant id => photo index (ProductGallery)
     * @return array<int, string>
     */
    public static function forGallery(Collection $gallery, array $variantImages, string $title, ?ProductView $product = null): array
    {
        $generic = self::genericWords($product);
        $shows = self::variantLabels($variantImages, $product);
        $count = $gallery->count();
        $alts = [];
        foreach ($gallery->values() as $i => $media) {
            $own = Str::squish((string) $media->altIn());
            $alts[$i] = ! self::isGeneric($own, $media, $generic)
                ? $own
                : self::generated($title, $i, $count, $shows[$i] ?? null);
        }

        return $alts;
    }

    /** The made-up text for photo $index of $count (0-based), showing $variant (a finish, colour…) when known. */
    public static function generated(string $title, int $index, int $count, ?string $variant = null): string
    {
        $title = Str::squish($title);

        return match (true) {
            $variant !== null && $variant !== '' => (string) __('commerce::storefront.theme.image_alt_variant', ['title' => $title, 'variant' => $variant]),
            $index > 0 && $count > 1 => (string) __('commerce::storefront.theme.image_alt_n', ['title' => $title, 'n' => $index + 1, 'count' => $count]),
            default => $title,
        };
    }

    /**
     * Whether a photo's own alt text says nothing about it: empty, its file
     * name, a camera name, or one of $words (the product's category and brand).
     *
     * @param  list<string>  $words  lower-case
     */
    public static function isGeneric(string $alt, ?Media $media = null, array $words = []): bool
    {
        $plain = mb_strtolower(Str::squish($alt));
        if ($plain === '' || in_array($plain, $words, true)) {
            return true;
        }
        if (preg_match('/^(img|image|photo|foto|gambar|dsc|dscn|pxl|screenshot|untitled)?[\s_-]*\d*$/u', $plain) === 1) {
            return true;
        }
        $file = is_string($media?->filename) ? mb_strtolower(pathinfo($media->filename, PATHINFO_FILENAME)) : '';

        return $file !== '' && ($plain === $file || Str::slug($plain) === Str::slug($file));
    }

    /**
     * The product's category and brand names (lower case): an alt text that is
     * only one of them names the shelf, not the photo.
     *
     * @return list<string>
     */
    private static function genericWords(?ProductView $product): array
    {
        if ($product === null) {
            return [];
        }
        $terms = app(ProductSchema::class)->terms($product);
        $words = [];
        foreach ($terms as $term) {
            if ($term !== null) {
                $words[] = mb_strtolower(Str::squish($term->title()));
            }
        }
        foreach ($product->entry->termsOf((string) config('commerce.catalog.category_taxonomy', 'product_categories')) as $term) {
            $words[] = mb_strtolower(Str::squish($term->title()));
        }

        return array_values(array_unique(array_filter($words)));
    }

    /**
     * What each photo shows of the variants pointing at it: the option values
     * those variants share ("Sage Linen" for every size in that finish).
     *
     * @param  array<int|string, int>  $variantImages
     * @return array<int, string>
     */
    private static function variantLabels(array $variantImages, ?ProductView $product): array
    {
        if ($product === null || $variantImages === []) {
            return [];
        }
        $labels = [];
        foreach ($product->options as $option) {
            foreach ((array) ($option['values'] ?? []) as $value) {
                if (is_array($value) && isset($value['id'])) {
                    $labels[(string) $value['id']] = (string) ($value['label'] ?? '');
                }
            }
        }
        $byIndex = [];
        foreach ($product->variants as $variant) {
            $index = $variantImages[$variant['id'] ?? ''] ?? null;
            if ($index !== null) {
                $byIndex[$index][] = array_values(array_map('strval', (array) ($variant['options'] ?? [])));
            }
        }
        $shows = [];
        foreach ($byIndex as $index => $sets) {
            $shared = array_values(count($sets) > 1 ? array_intersect(...$sets) : $sets[0]);
            $names = array_values(array_filter(array_map(fn (string $uid): string => $labels[$uid] ?? '', $shared)));
            if ($names !== []) {
                $shows[(int) $index] = implode(', ', $names);
            }
        }

        return $shows;
    }
}
