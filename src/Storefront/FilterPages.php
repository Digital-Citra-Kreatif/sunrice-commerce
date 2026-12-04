<?php

declare(strict_types=1);

namespace Sunrice\Commerce\Storefront;

use Illuminate\Http\Exceptions\HttpResponseException;
use Illuminate\Http\Request;
use Sunrice\Cms\Site\Page;
use Sunrice\Commerce\Catalog\FilterUrls;

/**
 * Filtered product listings (the shop, category, brand and tag pages,
 * published templates included) before they render: an old or untidy
 * filter address 301s to the clean one (FilterUrls::tidyUrl(): GET only,
 * other parameters such as utm_* kept), and a combination of filters is
 * marked noindex (FilterUrls::robots(); Http\Middleware\FilterRobots
 * sends the header, also for pages served from the cache).
 */
final class FilterPages
{
    public static function handle(Page $page, ?Request $request = null): void
    {
        $request ??= request();
        if ($request->server->get('QUERY_STRING', '') === '' || ! self::listing($page)) {
            return;
        }
        $urls = app(FilterUrls::class);
        if (($target = $urls->tidyUrl($request)) !== null) {
            throw new HttpResponseException(redirect()->to($target, 301));
        }
        if ($urls->robots($request)['noindex']) {
            $request->attributes->set('commerce.noindex', true);
        }
    }

    /** The shop page and product term pages: what lists products with filters. */
    public static function listing(Page $page): bool
    {
        $taxonomies = array_filter([config('commerce.catalog.category_taxonomy'), config('commerce.catalog.brand_taxonomy'), config('commerce.catalog.tag_taxonomy')]);

        return match ($page->type) {
            Page::LISTING => in_array($page->collection?->handle, (array) config('commerce.catalog.collections', ['products']), true),
            Page::TERM => in_array($page->term?->term?->taxonomy?->handle, $taxonomies, true),
            default => false,
        };
    }
}
