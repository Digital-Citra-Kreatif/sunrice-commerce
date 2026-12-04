<?php

declare(strict_types=1);

namespace Sunrice\Commerce\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Sunrice\Commerce\Catalog\FilterUrls;
use Symfony\Component\HttpFoundation\Response;

/**
 * Site pages with listing filters in the address: `X-Robots-Tag: noindex,
 * follow` for a combination of filters, or a `Link: rel=canonical` to the
 * page itself for a single indexable one (commerce.catalog.filter_urls).
 * From the address alone, so pages served from the cache get it too.
 */
class FilterRobots
{
    public function handle(Request $request, Closure $next): Response
    {
        $response = $next($request);
        if ((string) $request->server->get('QUERY_STRING', '') === '' || $response->getStatusCode() !== 200
            || ! in_array($request->route()?->getName(), ['sunrice.cms.page', 'sunrice.cms.home'], true)
            || $response->headers->has('X-Robots-Tag')) {
            return $response;
        }
        $robots = app(FilterUrls::class)->robots($request);
        if ($robots['noindex']) {
            $response->headers->set('X-Robots-Tag', 'noindex, follow');
        } elseif ($robots['canonical'] !== null) {
            $response->headers->set('Link', '<'.$robots['canonical'].'>; rel="canonical"', false);
        }

        return $response;
    }
}
