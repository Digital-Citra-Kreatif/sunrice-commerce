<?php

declare(strict_types=1);

namespace Sunrice\Commerce\Storefront;

use Closure;
use Illuminate\Http\Request;

/**
 * How product listings move past their first page: `infinite` (the next
 * page loads as the shopper nears the end, the default), `load_more` (a
 * "Load more products" button) or `pages` (numbered page links only).
 * Every mode renders the real numbered pagination (?page=N links) on the
 * server; commerce.js upgrades it, so crawlers and visitors without
 * JavaScript always get plain pages. See docs/listing-pagination.md.
 *
 * Which mode a listing uses, first answer wins:
 *  1. the template's own choice (`<x-commerce::products pagination="load_more">`,
 *     or `pagination` passed to partials.listing);
 *  2. the request attribute `commerce.listing_pagination` (a middleware or
 *     controller: `$request->attributes->set(ListingPagination::ATTRIBUTE, 'pages')`);
 *  3. the resolvers (Commerce::listingPagination()), the latest first;
 *  4. config `commerce.storefront.listing_pagination` (COMMERCE_LISTING_PAGINATION);
 *  5. `infinite`.
 *
 * @api
 */
final class ListingPagination
{
    public const INFINITE = 'infinite';

    public const LOAD_MORE = 'load_more';

    public const PAGES = 'pages';

    public const MODES = [self::INFINITE, self::LOAD_MORE, self::PAGES];

    /** The request attribute a middleware or controller sets to choose the mode for this request. */
    public const ATTRIBUTE = 'commerce.listing_pagination';

    /** @var list<Closure(Listing): (string|null)> */
    private array $resolvers = [];

    /**
     * Choose the mode per listing in code: return 'infinite', 'load_more'
     * or 'pages', or null to leave it to the next resolver and the config.
     *
     * @param  Closure(Listing): (string|null)  $resolver
     */
    public function using(Closure $resolver): void
    {
        $this->resolvers[] = $resolver;
    }

    /** Forget the resolvers (tests). */
    public function flush(): void
    {
        $this->resolvers = [];
    }

    /** The mode for a listing; $explicit is the template's own choice (null: none). */
    public function resolve(?Listing $listing = null, ?string $explicit = null, ?Request $request = null): string
    {
        if (($mode = self::normalize($explicit)) !== null) {
            return $mode;
        }
        $request ??= request();
        if (($mode = self::normalize($request->attributes->get(self::ATTRIBUTE))) !== null) {
            return $mode;
        }
        $listing ??= Listing::current();
        foreach (array_reverse($this->resolvers) as $resolver) {
            if (($mode = self::normalize($resolver($listing))) !== null) {
                return $mode;
            }
        }

        return self::configured();
    }

    /** The store's default: config `commerce.storefront.listing_pagination`, else infinite. */
    public static function configured(): string
    {
        return self::normalize(config('commerce.storefront.listing_pagination')) ?? self::INFINITE;
    }

    /**
     * How many pages infinite scroll loads by itself before it shows a
     * "Load more products" button (so the footer stays reachable); 0: no limit.
     */
    public static function maxAutoPages(): int
    {
        $pages = config('commerce.storefront.infinite_max_auto_pages', 3);

        return is_numeric($pages) ? max(0, (int) $pages) : 3;
    }

    /**
     * A mode from config or a template, or null when it isn't one. Accepts
     * 'load-more' / 'loadmore' / 'button' for load_more, 'numbered' /
     * 'paginate' (and false) for pages and 'scroll' for infinite.
     */
    public static function normalize(mixed $mode): ?string
    {
        if ($mode === false) {
            return self::PAGES; // 'listing_pagination' => false: switched off
        }
        if (! is_string($mode)) {
            return null;
        }

        return match (strtolower(trim(str_replace('-', '_', $mode)))) {
            'infinite', 'scroll', 'infinite_scroll' => self::INFINITE,
            'load_more', 'loadmore', 'button' => self::LOAD_MORE,
            'pages', 'numbered', 'paginate', 'pagination' => self::PAGES,
            default => null,
        };
    }
}
