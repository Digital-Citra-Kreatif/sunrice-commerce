<?php

declare(strict_types=1);

namespace Sunrice\Commerce\Http\Controllers\Api;

use Illuminate\Http\JsonResponse;
use Sunrice\Commerce\Catalog\BundleOffers;
use Sunrice\Commerce\Catalog\Catalog;
use Sunrice\Commerce\Catalog\LiveEntries;
use Sunrice\Commerce\Catalog\Models\Product;
use Sunrice\Commerce\Catalog\ProductViewFactory;

/**
 * 0.6.75: what each set holding a piece goes into the bag as, for every variant of the piece
 * (BundleOffers::rowOffers()), keyed by the set's product id. A piece's page renders the row for
 * the variant it shows and commerce.js asks here once the shopper picks another, which keeps the
 * product page's first HTML small (docs/catalog.md#bundles).
 */
final class BundleSetsController
{
    public function __invoke(int $product, BundleOffers $offers, ProductViewFactory $views): JsonResponse
    {
        $piece = Product::query()->whereNull('removed_at')->find($product);
        $entry = $piece?->entry();
        $translation = $entry !== null ? LiveEntries::translation($entry) : null;
        abort_if($piece === null || $translation === null || ! app(Catalog::class)->isPublished($piece), 404);

        $sets = [];
        foreach ($offers->containing($piece) as $set) {
            $buy = $set->canAddToCart() ? $offers->forPiece($set, $piece) : null;
            if ($buy !== null) {
                $sets[$set->id()] = $offers->rowOffers($buy);
            }
        }

        return response()->json(['sets' => (object) $sets])->header('Cache-Control', 'no-store');
    }
}
