<?php

declare(strict_types=1);

namespace Sunrice\Commerce\Http\Controllers\Api;

use Illuminate\Http\Request;
use Illuminate\Http\Response;
use Sunrice\Commerce\Analytics\SearchLog;
use Sunrice\Commerce\Catalog\ProductSearch;

/**
 * POST commerce/api/search-log: the beacon commerce.js sends (navigator.sendBeacon)
 * for the search log (Analytics\SearchLog, docs/analytics.md#searches).
 *
 * - `kind=live`: a live search under a search box, once, with the term the
 *   shopper stopped on (they clicked a result, left the box or the page, or
 *   moved on to another search); `clicked=1` when they opened one of its
 *   products. Shorter than storefront.live_search_min_chars: not counted.
 *   The product count is the server's own, not the browser's.
 * - `kind=click`: the shopper opened a result on a search page (?q=), which
 *   the page itself counted as a search.
 *
 * Always 204 and written after the response; nothing about the visitor is kept.
 */
final class SearchLogController
{
    public function __invoke(Request $request, SearchLog $log): Response
    {
        $data = $request->validate([
            'q' => ['required', 'string', 'max:200'], 'kind' => ['required', 'in:live,click'], 'clicked' => ['nullable', 'boolean'],
        ]);
        if ($log->counts($request) && ($term = SearchLog::normalize($data['q'])) !== null) {
            $locale = app()->getLocale();
            if ($data['kind'] === 'click') {
                $log->later(fn () => $log->click($term, $locale));
            } elseif (ProductSearch::longEnough($term)) {
                $clicked = (bool) ($data['clicked'] ?? false);
                $log->later(fn () => $log->record($term, $locale, SearchLog::results($term), $clicked));
            }
        }

        return response()->noContent();
    }
}
