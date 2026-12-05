<?php

declare(strict_types=1);

namespace Sunrice\Commerce\Http\Controllers\Api;

use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Sunrice\Commerce\Catalog\ProductQuery;
use Sunrice\Commerce\Catalog\ProductSearch;
use Sunrice\Commerce\Storefront\Layout;

/**
 * The live search under a shop search box: how many products match, the
 * first few as a list (partials.product-search-results; how many:
 * storefront.live_search_products, 0 for none) and, when nothing matches,
 * a corrected search that finds something (`suggestion`). Queries shorter
 * than ProductSearch::minChars() get an empty answer without a lookup.
 */
final class ProductSearchCountController
{
    public function __invoke(Request $request, ProductSearch $search): JsonResponse
    {
        $data = $request->validate(['q' => ['required', 'string', 'max:100']]);
        // Shorter than the store's minimum (storefront.live_search_min_chars): no lookup at all.
        if (! ProductSearch::longEnough($data['q'])) {
            return response()->json(['count' => 0, 'message' => '', 'html' => '', 'suggestion' => null, 'suggestion_message' => null,
                'min_chars' => ProductSearch::minChars()]);
        }
        // The listing's filters too, read as the listing reads them (Catalog\FilterUrls): ?q=kaos&brand=acme,nusa.
        $query = ProductQuery::fromRequest($request)->search($data['q']);
        $count = $query->count();
        $limit = max(0, min(8, (int) config('commerce.storefront.live_search_products', 4)));
        $products = $count > 0 && $limit > 0 ? $query->get($limit) : collect();
        $suggestion = $count === 0 ? $search->suggest($data['q']) : null;

        return response()->json([
            'count' => $count,
            'message' => trans_choice('commerce::storefront.theme.search_matches', $count),
            'html' => $products->isEmpty() ? '' : view(Layout::view('partials.product-search-results'), ['products' => $products])->render(),
            'suggestion' => $suggestion,
            'suggestion_message' => $suggestion === null ? null : __('commerce::storefront.theme.search_did_you_mean', ['query' => $suggestion]),
        ]);
    }
}
