<?php

declare(strict_types=1);

namespace Sunrice\Commerce\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

/**
 * The parts a page defers (<x-commerce::deferred>): `?deferred=1` renders the
 * page with each of them between `<!--commerce:deferred:NAME-->` and
 * `<!--/commerce:deferred-->`, and this answers with only those parts (an
 * empty body when the page has none). The parameter stays on the request, so
 * the whole-page cache keeps the answer apart from the page itself
 * (Storefront\PageCache::keyFilters()). Never indexed.
 */
class DeferredSections
{
    public const PARAM = 'deferred';

    public const VALUE = '1';

    public const END = '<!--/commerce:deferred-->';

    public static function start(string $name): string
    {
        return '<!--commerce:deferred:'.preg_replace('/[^A-Za-z0-9_.-]/', '', $name).'-->';
    }

    /** The address a placeholder loads its part from: this page's, with ?deferred=1. */
    public static function url(Request $request): string
    {
        $query = $request->query();
        unset($query[self::PARAM]);
        ksort($query);
        $query[self::PARAM] = self::VALUE;

        return $request->url().'?'.http_build_query($query);
    }

    public function handle(Request $request, Closure $next): Response
    {
        $response = $next($request);
        if ($request->query(self::PARAM) !== self::VALUE || ! $request->isMethodSafe()) {
            return $response;
        }
        $response->headers->set('X-Robots-Tag', 'noindex, nofollow');
        if ($response->getStatusCode() !== 200 || ! str_contains((string) $response->headers->get('Content-Type', 'text/html'), 'html')) {
            return $response;
        }
        $content = (string) $response->getContent();
        preg_match_all('/<!--commerce:deferred:[A-Za-z0-9_.-]+-->.*?'.preg_quote(self::END, '/').'/s', $content, $parts);
        $response->setContent(implode("\n", $parts[0]));
        $response->headers->remove('Content-Length');
        $response->headers->set('X-Commerce-Fragment', 'deferred');

        return $response;
    }
}
