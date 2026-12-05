<?php

declare(strict_types=1);

namespace Sunrice\Commerce\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

/** Private store pages (cart, checkout, account…) stay out of search engines. */
class NoIndex
{
    public function handle(Request $request, Closure $next): Response
    {
        $request->attributes->set('commerce.noindex', true);
        // Private (Seo\StoreSeo): robots "noindex, nofollow" in the head too, whatever the layout passes.
        $request->attributes->set('commerce.private', true);
        $response = $next($request);
        $response->headers->set('X-Robots-Tag', 'noindex, nofollow');
        $response->headers->set('Cache-Control', 'private, no-store');
        $response->headers->set('Referrer-Policy', 'no-referrer');

        return $response;
    }
}
