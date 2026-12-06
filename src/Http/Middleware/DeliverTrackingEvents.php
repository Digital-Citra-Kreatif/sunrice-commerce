<?php

declare(strict_types=1);

namespace Sunrice\Commerce\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Sunrice\Commerce\Tracking\Tracker;
use Sunrice\Commerce\Tracking\TrackingSettings;
use Symfony\Component\HttpFoundation\Response;

/**
 * Tracking on every web request (docs/tracking.md): adds the configured
 * connectors' origins to the site's Content-Security-Policy sources (none
 * while no connector is set), then hands the events this request recorded
 * to commerce.js (Tracker::deliver()).
 */
class DeliverTrackingEvents
{
    public function __construct(protected Tracker $tracker, protected TrackingSettings $settings) {}

    public function handle(Request $request, Closure $next): Response
    {
        if (($sources = $this->settings->cspSources()) !== []) {
            $current = config('sunrice-cms.site.csp.sources', []);
            $current = is_array($current) ? $current : [];
            foreach ($sources as $directive => $origins) {
                $have = $current[$directive] ?? [];
                $current[$directive] = array_values(array_unique([...(is_array($have) ? $have : [$have]), ...$origins]));
            }
            config(['sunrice-cms.site.csp.sources' => $current]);
        }

        $response = $next($request);

        return $this->tracker->deliver($request, $response);
    }
}
