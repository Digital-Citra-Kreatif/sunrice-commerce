<?php

declare(strict_types=1);

namespace Sunrice\Commerce\Catalog;

use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;
use Sunrice\Cms\Models\TermTranslation;
use Throwable;

/**
 * The slugs product terms had before, so filter addresses written with
 * them (?brand=old-name) still read, and redirect to the current slug
 * (FilterUrls). Kept when a term's slug changes; a slug taken again by a
 * term is that term's.
 */
final class TermSlugs
{
    public const TABLE = 'commerce_term_slugs';

    public static function register(): void
    {
        TermTranslation::updated(function (TermTranslation $translation): void {
            if ($translation->wasChanged('slug')) {
                self::remember($translation, (string) $translation->getOriginal('slug'));
            }
        });
        TermTranslation::saved(fn () => app(FilterUrls::class)->flush());
        TermTranslation::deleted(fn () => app(FilterUrls::class)->flush());
    }

    public static function remember(TermTranslation $translation, string $former): void
    {
        try {
            if ($former === '' || $former === $translation->slug || ! Schema::hasTable(self::TABLE)) {
                return;
            }
            $where = ['taxonomy_id' => $translation->taxonomy_id, 'locale' => $translation->locale];
            DB::table(self::TABLE)->where($where)->where('slug', $translation->slug)->delete();
            DB::table(self::TABLE)->updateOrInsert([...$where, 'slug' => $former], ['term_id' => $translation->term_id, 'created_at' => now()]);
        } catch (Throwable) {
            // Not migrated yet: former slugs just aren't kept.
        }
    }
}
