<?php

declare(strict_types=1);

namespace Sunrice\Commerce\Http\Controllers\Api;

use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Sunrice\Commerce\Catalog\LiveEntries;
use Sunrice\Commerce\Catalog\Models\Product;
use Sunrice\Commerce\Catalog\Models\Variant;
use Sunrice\Commerce\Catalog\ProductViewFactory;
use Sunrice\Commerce\Tracking\Items;
use Sunrice\Commerce\Tracking\Tracker;
use Sunrice\Commerce\Tracking\TrackingSettings;

/**
 * commerce.js's tracking data (docs/tracking.md), so pages carry none:
 *
 * - items: GA4 items of live products for view_item, view_item_list,
 *   select_item (?p=product ids, ?v=variant ids, ?s=page slugs; 48 at most),
 *   keyed "p1", "v12", "s<slug>", at the price this visitor sees.
 * - events: the events the server kept for this browser's next page
 *   (Tracker), once; the `commerce_track` cookie is cleared.
 */
class TrackingController
{
    public const MAX = 48;

    public function items(Request $request, Items $items, ProductViewFactory $views, TrackingSettings $settings): JsonResponse
    {
        if (! $settings->enabled()) {
            return response()->json(['items' => (object) []])->header('Cache-Control', 'no-store');
        }
        $list = fn (string $key): array => array_slice(array_values(array_unique(array_filter(
            explode(',', (string) $request->query($key, '')), fn (string $v) => $v !== ''))), 0, self::MAX);
        $productIds = array_map('intval', array_filter($list('p'), 'ctype_digit'));
        $variantIds = array_map('intval', array_filter($list('v'), 'ctype_digit'));
        $slugs = array_filter($list('s'), fn (string $s) => preg_match('/^[\pL\pN_-]{1,190}$/u', $s) === 1);

        // Wanted entry id => keys answered with it (and the variant each key names).
        $wanted = [];
        foreach (Product::query()->whereIn('id', $productIds)->whereNull('removed_at')->pluck('entry_id', 'id') as $id => $entryId) {
            $wanted[(int) $entryId][] = ['p'.$id, null];
        }
        if ($variantIds !== []) {
            foreach (Variant::query()->whereIn('commerce_variants.id', $variantIds)->join('commerce_products as p', 'p.id', '=', 'commerce_variants.product_id')
                ->whereNull('p.removed_at')->pluck('p.entry_id', 'commerce_variants.id') as $id => $entryId) {
                $wanted[(int) $entryId][] = ['v'.$id, (int) $id];
            }
        }
        if ($slugs !== []) {
            foreach (DB::table('sunrice_entry_translations')->whereIn('slug', $slugs)->whereIn('entry_id', Product::query()->whereNull('removed_at')->select('entry_id'))
                ->pluck('entry_id', 'slug') as $slug => $entryId) {
                $wanted[(int) $entryId][] = ['s'.$slug, null];
            }
        }

        $out = [];
        foreach ((array) config('commerce.catalog.collections', ['products']) as $collection) {
            if (! is_string($collection) || $wanted === []) {
                continue;
            }
            $shown = LiveEntries::shown($collection, array_keys($wanted));
            foreach ($views->forEntries($shown) as $entryId => $view) {
                foreach ($wanted[$entryId] ?? [] as [$key, $variantId]) {
                    $item = $items->fromView($view, $variantId);
                    if ($item !== null) {
                        $out[$key] = $item;
                    }
                }
                unset($wanted[$entryId]);
            }
        }

        // Prices can depend on the visitor (role prices), so only their own browser keeps the answer.
        return response()->json(['currency' => $items->currency(), 'items' => (object) $out])->header('Cache-Control', 'private, max-age=300');
    }

    public function events(Request $request, Tracker $tracker): JsonResponse
    {
        $events = $request->hasSession() ? $tracker->pullPending($request) : [];

        return response()->json(['track' => $events])
            ->header('Cache-Control', 'no-store')
            ->withoutCookie(Tracker::COOKIE);
    }
}
