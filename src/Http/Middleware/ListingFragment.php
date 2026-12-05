<?php

declare(strict_types=1);

namespace Sunrice\Commerce\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

/**
 * The next page of a product listing for infinite scroll and Load more:
 * `?page=3&fragment=products` answers with only that page's products, its
 * count and its page links (what partials.listing-pager marks with
 * `<!--commerce:listing-page-->` … `<!--/commerce:listing-page-->`), not
 * the whole page. The parameter is taken off the request before the page
 * renders, so the page (and the whole-page cache, which keeps it under
 * the plain `?page=3` address) is the same one; this cuts it down on the
 * way out. A page without the marks (a theme's own products partial) is
 * sent whole, which commerce.js reads too. Never indexed.
 */
class ListingFragment
{
    public const PARAM = 'fragment';

    public const VALUE = 'products';

    public const START = '<!--commerce:listing-page-->';

    public const END = '<!--/commerce:listing-page-->';

    public function handle(Request $request, Closure $next): Response
    {
        if ($request->query(self::PARAM) !== self::VALUE || ! $request->isMethodSafe()) {
            return $next($request);
        }
        self::strip($request);
        $response = $next($request);
        if ($response->getStatusCode() !== 200 || ! str_contains((string) $response->headers->get('Content-Type', 'text/html'), 'html')) {
            return $response;
        }
        $content = (string) $response->getContent();
        $start = strpos($content, self::START);
        $end = $start === false ? false : strpos($content, self::END, $start);
        if ($start !== false && $end !== false) {
            $response->setContent(substr($content, $start, $end + strlen(self::END) - $start));
            $response->headers->remove('Content-Length');
            $response->headers->set('X-Commerce-Fragment', self::VALUE);
        }
        $response->headers->set('X-Robots-Tag', 'noindex, follow');

        return $response;
    }

    /** The request as the page itself sees it: without ?fragment=. */
    private static function strip(Request $request): void
    {
        $request->query->remove(self::PARAM);
        $pairs = array_filter(
            explode('&', (string) $request->server->get('QUERY_STRING', '')),
            fn (string $pair): bool => $pair !== '' && urldecode(explode('=', $pair, 2)[0]) !== self::PARAM,
        );
        $query = implode('&', $pairs);
        $request->server->set('QUERY_STRING', $query);
        $uri = (string) $request->server->get('REQUEST_URI', '');
        $request->server->set('REQUEST_URI', strtok($uri, '?').($query === '' ? '' : '?'.$query));
    }
}
