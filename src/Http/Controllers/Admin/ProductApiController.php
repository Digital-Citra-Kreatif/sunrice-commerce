<?php

declare(strict_types=1);

namespace Sunrice\Commerce\Http\Controllers\Admin;

use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Sunrice\Cms\Models\Entry;
use Sunrice\Cms\Models\EntryTranslation;
use Sunrice\Cms\Support\Locales;
use Sunrice\Commerce\Catalog\Models\Product;
use Sunrice\Commerce\Catalog\Models\Variant;
use Sunrice\Commerce\Catalog\ProductDefaults;
use Sunrice\Commerce\Inventory\Actions\AdjustStock;
use Sunrice\Commerce\Reviews\Models\Review;

/** JSON for the product editor control. */
class ProductApiController extends Controller
{
    /** GET commerce/api/sku-check?sku=…&entry=… — whether another product uses the SKU. */
    public function skuCheck(Request $request): JsonResponse
    {
        $this->authorizeProductEditing($request->user());
        $sku = trim((string) $request->query('sku', ''));
        if ($sku === '') {
            return response()->json(['available' => true]);
        }
        $entryId = (int) $request->query('entry', 0);
        $taken = Variant::query()->with('product:id,entry_id')
            ->where(DB::raw('lower(sku)'), mb_strtolower($sku))
            ->whereHas('product', fn ($q) => $q->where('entry_id', '!=', $entryId))
            ->first();
        if ($taken === null) {
            return response()->json(['available' => true]);
        }
        $title = EntryTranslation::query()->where('entry_id', $taken->product->entry_id)->where('locale', Locales::default())->value('title');

        return response()->json(['available' => false, 'product' => $title]);
    }

    /** GET commerce/api/products/{entry} — sync state and live stock of the entry's product. */
    public function show(Request $request, int $entry): JsonResponse
    {
        $model = Entry::query()->findOrFail($entry);
        $this->authorize('view', $model);
        $product = Product::query()->where('entry_id', $entry)->first();
        $preview = app(ProductDefaults::class)->purchasePreview($model);
        if ($product === null) {
            return response()->json(['data' => null, 'purchase_default' => $preview]);
        }

        return response()->json(['purchase_default' => $preview, 'data' => [
            'id' => $product->id,
            'sync_status' => $product->sync_status,
            'sync_error' => $product->sync_error,
            'synced_at' => $product->synced_at?->toIso8601String(),
            'sales_count' => $product->sales_count,
            // The editor's "Reviews (n)" link to Shop → Reviews for this product.
            'reviews_count' => commerce_feature('reviews') && $request->user()->can('commerce.reviews.manage')
                ? Review::query()->where('product_id', $product->id)->count() : null,
            'stock_adjustment' => commerce_feature('inventory') && $request->user()->can('commerce.inventory.adjust')
                ? ['reasons' => AdjustStock::REASONS] : null,
            'variants' => $product->variants()->get()->mapWithKeys(fn (Variant $v) => [$v->uid => [
                'id' => $v->id,
                'stock_quantity' => $v->stock_quantity,
                'stock_status' => $v->stock_status,
                'track_stock' => $v->track_stock,
            ]]),
        ]]);
    }

    /** GET commerce/api/variants?q=…&ids[]=… — sellable variants for bundle components. */
    public function variants(Request $request): JsonResponse
    {
        // The bundle tab of the product editor, and the order editor.
        $references = $request->boolean('bundle_components');
        if ($references || (! $request->user()?->can('commerce.orders.create') && ! $request->user()?->can('commerce.orders.edit'))) {
            $this->authorizeProductEditing($request->user());
        }
        $q = trim((string) $request->query('q', ''));
        $like = '%'.str_replace(['%', '_'], ['\%', '\_'], $q).'%';
        $ids = array_filter(array_map('intval', (array) $request->query('ids', [])));
        if ($references && $ids === []) {
            return response()->json(['data' => []]);
        }
        $variants = Variant::query()
            ->withTrashed()
            ->join('commerce_products', 'commerce_products.id', '=', 'commerce_variants.product_id')
            ->leftJoin('sunrice_entry_translations as t', fn ($join) => $join->on('t.entry_id', '=', 'commerce_products.entry_id')->where('t.locale', Locales::default()))
            ->when(! $request->boolean('bundles'), fn ($query) => $query->where('commerce_products.type', '!=', 'bundle'))
            ->when(! $references, fn ($query) => $query->where('commerce_variants.active', true)->whereNull('commerce_variants.deleted_at')
                ->whereNull('commerce_products.removed_at')->whereNotNull('t.id'))
            ->when($ids !== [], fn ($query) => $query->whereIn('commerce_variants.id', $ids))
            ->when($q !== '', fn ($query) => $query->where(fn ($w) => $w->whereLike('t.title', $like)->orWhereLike('commerce_variants.sku', $like)))
            ->orderBy('t.title')->orderBy('commerce_variants.position')
            ->limit(30)
            ->get(['commerce_variants.id', 'commerce_variants.sku', 'commerce_variants.title as variant', 'commerce_variants.price', 'commerce_variants.active',
                'commerce_variants.deleted_at', 'commerce_products.removed_at', 't.title as product', 't.draft_title as draft']);

        return response()->json(['data' => $variants->map(fn ($v) => [
            'id' => $v->id,
            'label' => implode(' — ', array_filter([$v->getAttribute('product') ?: $v->getAttribute('draft') ?: $v->sku, $v->getAttribute('variant')])),
            'sku' => $v->sku,
            'price' => (int) $v->price,
            'available' => $v->active && ! $v->trashed() && $v->getAttribute('removed_at') === null,
        ])]);
    }
}
