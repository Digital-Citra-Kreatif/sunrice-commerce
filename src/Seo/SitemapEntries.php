<?php

declare(strict_types=1);

namespace Sunrice\Commerce\Seo;

use Illuminate\Support\Facades\Route;
use Sunrice\Admin\Media\Media;
use Sunrice\Cms\Models\Collection;
use Sunrice\Cms\Models\EntryTranslation;
use Sunrice\Cms\Support\Locales;
use Sunrice\Commerce\Storefront\StorefrontRoutes;

/**
 * The store in the CMS's sitemap: each product page's photos
 * (`<image:image>`, from its gallery, two queries per 500 entries) and
 * the store's own pages the CMS doesn't know (the brands page). Products,
 * categories and brands themselves are CMS entries and terms, listed by
 * the CMS (drafts and pages marked "Hide from search engines" left out).
 */
final class SitemapEntries
{
    /** Photos per product listed (Google reads up to 1,000; a gallery rarely has more). */
    public const IMAGES = 20;

    /**
     * @param  list<int>  $entryIds
     * @return array<int, list<string>>
     */
    public static function images(array $entryIds): array
    {
        if ($entryIds === []) {
            return [];
        }
        $collections = Collection::query()->whereIn('handle', (array) config('commerce.catalog.collections', ['products']))->pluck('id')->all();
        if ($collections === []) {
            return [];
        }
        // The gallery is shared by the entry's languages: the main language's, else any live one's.
        $main = Locales::default();
        $galleries = [];
        EntryTranslation::query()->live()->whereIn('entry_id', $entryIds)->whereIn('collection_id', $collections)
            ->orderByRaw('case when locale = ? then 0 else 1 end', [$main])
            ->get(['id', 'entry_id', 'locale', 'data'])
            ->each(function (EntryTranslation $translation) use (&$galleries): void {
                $gallery = is_array($translation->data) ? ($translation->data['gallery'] ?? null) : null;
                if (! isset($galleries[$translation->entry_id]) && is_array($gallery) && $gallery !== []) {
                    $galleries[$translation->entry_id] = array_slice(array_values(array_filter(array_map(
                        fn ($id): ?int => is_int($id) || (is_string($id) && ctype_digit($id)) ? (int) $id : null, $gallery))), 0, self::IMAGES);
                }
            });
        $ids = array_values(array_unique(array_merge([], ...array_values($galleries))));
        if ($ids === []) {
            return [];
        }
        $media = Media::query()->whereKey($ids)->get()->filter(fn (Media $m): bool => $m->isImage())->keyBy('id');
        $images = [];
        foreach ($galleries as $entryId => $mediaIds) {
            foreach ($mediaIds as $id) {
                if (($file = $media->get($id)) instanceof Media) {
                    $images[$entryId][] = url($file->url());
                }
            }
        }

        return $images;
    }

    /** @return list<string> */
    public static function urls(): array
    {
        $urls = [];
        if (commerce_feature('brands') && Route::has('commerce.brands')) {
            foreach (Locales::all() as $locale) {
                $urls[] = StorefrontRoutes::url('commerce.brands', [], $locale);
            }
        }

        return array_values(array_unique($urls));
    }
}
