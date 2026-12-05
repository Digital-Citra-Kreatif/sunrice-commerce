<?php

declare(strict_types=1);

namespace Sunrice\Commerce\Seo;

use Illuminate\Database\Eloquent\Builder;
use Illuminate\Support\Facades\Route;
use Sunrice\Cms\Content as Cms;
use Sunrice\Cms\Models\EntryTranslation;
use Sunrice\Cms\Models\Taxonomy;
use Sunrice\Cms\Models\TermTranslation;
use Sunrice\Cms\Site\Site;
use Sunrice\Cms\Support\SiteCache;
use Sunrice\Commerce\Catalog\Models\Product;
use Sunrice\Commerce\Catalog\StorefrontStructure;
use Sunrice\Commerce\Settings\StoreSettings;
use Sunrice\Commerce\Storefront\StorefrontRoutes;

/**
 * One address for each category, brand and tag page, and no sold-out
 * products in the sitemap when they're hidden from search engines.
 *
 * The CMS gives a product taxonomy's terms a shared page
 * (/products/category/sofas, the taxonomy's route: the store's listing)
 * and a copy in each collection (/products/product-categories/sofas),
 * plus index pages (/products/brands). The store claims the shared page
 * for its category, tag and brand taxonomies (Cms::taxonomyUrlUsing()):
 * every link, canonical and the sitemap use it, and the copies 301 there.
 * The index pages go to the brands page (brands) or the shop. Other
 * taxonomies (a blog's) keep their pages. Off with
 * `commerce.seo.canonical_term_urls` (COMMERCE_CANONICAL_TERM_URLS).
 */
final class TermAddresses
{
    /** @var array<string, string|null> the shop's listing page per language */
    private array $shop = [];

    public static function register(): void
    {
        Cms::taxonomyUrlUsing(fn (Taxonomy $taxonomy, ?TermTranslation $term, string $locale): ?string => app(self::class)->claim($taxonomy, $term, $locale));
        Cms::sitemapEntriesUsing(function (Builder $query): void {
            /** @var Builder<EntryTranslation> $query */
            self::withoutHiddenSoldOut($query);
        });
    }

    public static function enabled(): bool
    {
        return (bool) config('commerce.seo.canonical_term_urls', true);
    }

    /** @return list<string> the store's category, tag and brand taxonomies' handles */
    public static function handles(): array
    {
        return array_values(array_filter(array_map(
            fn (string $key): string => (string) config("commerce.catalog.{$key}_taxonomy"),
            ['category', 'tag', 'brand'],
        ), fn (string $handle): bool => $handle !== ''));
    }

    /** The address the store claims for a term's page (or, term null, the taxonomy's index pages), or null. */
    public function claim(Taxonomy $taxonomy, ?TermTranslation $term, string $locale): ?string
    {
        if (! self::enabled() || ! in_array($taxonomy->handle, self::handles(), true)) {
            return null;
        }
        if ($term !== null) {
            // Inside the hook: the CMS's own shared page (the taxonomy's route), else its first collection's.
            return app(Site::class)->termUrl($term, $locale, followPage: false);
        }
        // An index page of its own (the taxonomy's shared one) stays.
        if (($shared = app(Site::class)->indexUrl($taxonomy, null, $locale)) !== null) {
            return $shared;
        }
        if ($taxonomy->handle === (string) config('commerce.catalog.brand_taxonomy') && commerce_feature('brands') && Route::has('commerce.brands')) {
            return StorefrontRoutes::url('commerce.brands', [], $locale);
        }

        return $this->shop($locale);
    }

    private function shop(string $locale): ?string
    {
        if (! array_key_exists($locale, $this->shop)) {
            $handle = (string) (config('commerce.catalog.collections', ['products'])[0] ?? 'products');
            $this->shop[$locale] = app(StorefrontStructure::class)->collection($handle)?->listingUrl($locale);
        }

        return $this->shop[$locale];
    }

    /**
     * Leave sold-out products out of the sitemap while the store hides them
     * from search engines (catalog.seo_noindex_out_of_stock), as their
     * pages say (noindex).
     *
     * @param  Builder<EntryTranslation>  $query
     */
    public static function withoutHiddenSoldOut(Builder $query): void
    {
        if (StoreSeo::enabled() && self::hidesSoldOut()) {
            $query->whereNotIn('entry_id', Product::query()->where('in_stock', false)->select('entry_id'));
        }
    }

    public static function hidesSoldOut(): bool
    {
        return (bool) app(StoreSettings::class)->get('catalog.seo_noindex_out_of_stock', false);
    }

    /** A product sold out or came back: the sitemap lists it again, or no longer, when sold-out products are hidden. */
    public static function stockChanged(): void
    {
        if (StoreSeo::enabled() && self::hidesSoldOut()) {
            app(SiteCache::class)->changed('commerce.stock', SiteCache::SITEMAP);
        }
    }
}
