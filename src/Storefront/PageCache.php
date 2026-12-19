<?php

declare(strict_types=1);

namespace Sunrice\Commerce\Storefront;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Sunrice\Cms\Site\Page;
use Sunrice\Cms\Site\PageCache as SitePageCache;
use Sunrice\Cms\Support\SiteCache;
use Sunrice\Commerce\Cart\CompareList;
use Sunrice\Commerce\Catalog\FilterUrls;
use Sunrice\Commerce\Customers\CurrentCustomer;
use Sunrice\Commerce\Feeds\ProductFeed;
use Sunrice\Commerce\Http\Middleware\DeferredSections;
use Sunrice\Commerce\Promotions\FlashSales\FlashSaleSchedule;
use Sunrice\Commerce\Wishlist\WishlistManager;

/**
 * Store pages in the CMS's full-page cache. Commerce's own pages (cart,
 * checkout, account…) are never kept. Visitors with a cart, wishlist,
 * comparison or customer account always get fresh pages, so every kept
 * page is the one an anonymous visitor sees. Product, shop and product
 * term pages, and any page showing a product, are kept for those visitors
 * for commerce.cache.product_pages_ttl seconds, and cleared when a product
 * sells out or comes back, runs low, or prices change (pricing rules,
 * flash sales). Filtered listings are kept apart by their filters
 * (keyFilters()). No page is kept past the next flash sale start or end
 * (FlashSaleSchedule).
 */
final class PageCache
{
    /** Request attribute set when a page shows prices or stock. */
    public const DYNAMIC = 'commerce.dynamic';

    public static function register(): void
    {
        app(SitePageCache::class)
            ->skipWhen(function (Request $request, ?Page $page): bool {
                // Asked before the page's key is made: the listing filters tell kept pages apart.
                self::keyFilters();

                return ! self::cacheable($request, $page)
                    || ($page === null && ! self::currentLifetime());
            })
            ->lifetimeUsing(fn (Request $request, ?Page $page): ?int => self::showsProducts($request, $page) ? self::productPagesTtl() : null)
            // 0.6.43: no kept page outlives the next flash sale start or end, so prices, badges and the home
            // page's sale section flip on the second (any page can show a sale: <x-commerce::flash-sale>).
            ->lifetimeUsing(fn (): ?int => FlashSaleSchedule::secondsToNextChange());
    }

    /**
     * The listing filters' parameters (brand, color, min_price, in_stock,
     * sort, view…: Catalog\FilterUrls) and `variant` join `sunrice-cms.cache.query`, so a
     * filtered listing is kept apart from the unfiltered one. Listings
     * read() the ones they use; a clean address is the only one kept
     * (old and untidy ones redirect).
     */
    public static function keyFilters(): void
    {
        $query = config('sunrice-cms.cache.query', []);
        $query = is_array($query) ? $query : [];
        // 0.6.21: and `variant`, which product pages open on (?variant=<uid>, read by ProductView::defaultVariant()):
        // without it a kept product page would be served for every variant's link.
        // 0.6.36: and `deferred`, the address a page's deferred parts load from (Http\Middleware\DeferredSections).
        $missing = array_diff([...app(FilterUrls::class)->cacheParams(), 'variant', DeferredSections::PARAM], $query);
        if ($missing !== []) {
            config(['sunrice-cms.cache.query' => array_values([...$query, ...$missing])]);
        }
    }

    public static function cacheable(Request $request, ?Page $page): bool
    {
        if (str_starts_with((string) $request->route()?->getName(), 'commerce.') || self::personal($request)) {
            return false;
        }

        return ! self::showsProducts($request, $page) || self::productPagesTtl() > 0;
    }

    /**
     * A visitor whose pages show something of their own: a cart (the header
     * count), a wishlist or comparison (the buttons), a customer account
     * (the header link, their prices).
     */
    public static function personal(Request $request): bool
    {
        if ($request->cookies->has((string) config('commerce.cart.cookie', 'commerce_cart')) || $request->cookies->has(WishlistManager::COOKIE)) {
            return true;
        }
        if ($request->hasSession() && (array) $request->session()->get(CompareList::KEY, []) !== []) {
            return true;
        }

        return auth()->guard(CurrentCustomer::guard())->check();
    }

    /** Product, shop and product term pages, and any page that showed a product. */
    public static function showsProducts(Request $request, ?Page $page): bool
    {
        if ($request->attributes->get(self::DYNAMIC)) {
            return true;
        }
        $collections = (array) config('commerce.catalog.collections', ['products']);
        $taxonomies = array_filter([config('commerce.catalog.category_taxonomy'), config('commerce.catalog.brand_taxonomy'), config('commerce.catalog.tag_taxonomy')]);

        return match ($page?->type) {
            Page::ENTRY, Page::LISTING => in_array($page->collection?->handle, $collections, true),
            Page::TERM => in_array($page->term?->term?->taxonomy?->handle, $taxonomies, true),
            default => false,
        };
    }

    /**
     * Before lookup even a CMS home page could show a product. Retire the
     * previous pages once per policy change, including a switch back to a
     * former lifetime. Never mark the policy current before the version moves.
     */
    private static function currentLifetime(): bool
    {
        $cache = app(SiteCache::class);
        $store = $cache->store();
        $key = 'sunrice-commerce:product-pages-ttl';
        $ttl = 'seconds:'.self::productPagesTtl();
        if ($store->get($key) === $ttl) {
            return true;
        }

        $cache->changed('commerce.product_pages_ttl', SiteCache::PAGES);
        $current = false;
        DB::afterCommit(function () use ($store, $key, $ttl, &$current): void {
            $current = $store->forever($key, $ttl);
        });

        // Inside an outer transaction the old namespace may still be visible.
        return $current;
    }

    public static function productPagesTtl(): int
    {
        return max(0, (int) config('commerce.cache.product_pages_ttl', 300));
    }

    /** Marks the current page as showing prices or stock. */
    public static function markDynamic(): void
    {
        if (app()->bound('request')) {
            request()->attributes->set(self::DYNAMIC, true);
        }
    }

    /**
     * Clear the full-page cache and the product feed once the current
     * transaction commits: prices or availability shown on product pages changed.
     */
    public static function forget(string $reason): void
    {
        ProductFeed::forget();
        if (! SitePageCache::enabled()) {
            return;
        }
        // 0.6.21: a new version of the kept pages (SiteCache::changed() bumps it once the transaction commits, then
        // fires ContentChanged): kept pages are keyed by it (PageCacheProfile). ContentChanged alone only asked
        // for a preload, so a sold-out product kept its old page and cards until the product pages' lifetime ran out.
        app(SiteCache::class)->changed('commerce.'.$reason, SiteCache::PAGES);
    }
}
