<?php

declare(strict_types=1);

namespace Sunrice\Commerce\Http\Controllers\Admin;

use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Str;
use Illuminate\Validation\Rule;
use Inertia\Response;
use Sunrice\Cms\Models\Entry;
use Sunrice\Cms\Support\Access;
use Sunrice\Cms\Support\Locales;
use Sunrice\Commerce\Admin\StatusWords;
use Sunrice\Commerce\Admin\Tables\Column;
use Sunrice\Commerce\Admin\Tables\TableQuery;
use Sunrice\Commerce\Catalog\Models\StockMovement;
use Sunrice\Commerce\Catalog\Models\Variant;
use Sunrice\Commerce\Inventory\Actions\AdjustStock;
use Sunrice\Commerce\Settings\StoreSettings;
use Sunrice\Commerce\StockAlerts\Models\StockAlert;
use Sunrice\Commerce\Support\Staff;

/** Shop → Inventory: stock of every variant, adjustments and their history. */
class InventoryController extends Controller
{
    public function index(Request $request, StoreSettings $settings): Response
    {
        $this->authorizeFeature('inventory');
        $this->authorize('commerce.inventory.view');
        $threshold = (int) $settings->get('catalog.low_stock_threshold', 5);

        $query = Variant::query()
            ->select('commerce_variants.*', 't.title as product_title', 'commerce_products.entry_id', 'commerce_products.collection_id')
            ->join('commerce_products', 'commerce_products.id', '=', 'commerce_variants.product_id')
            ->leftJoin('sunrice_entry_translations as t', fn ($j) => $j->on('t.entry_id', '=', 'commerce_products.entry_id')->where('t.locale', Locales::default()))
            ->whereNull('commerce_products.removed_at')
            ->where('commerce_products.type', '!=', 'bundle');

        $table = TableQuery::for($query)
            ->searchable(['t.title', 'commerce_variants.sku', 'commerce_variants.title'])
            ->filter('stock', fn (Builder $q, mixed $value) => match ($value) {
                'out' => $q->where('commerce_variants.track_stock', true)->where('commerce_variants.stock_quantity', '<=', 0),
                'low' => $q->where('commerce_variants.track_stock', true)->where('commerce_variants.stock_quantity', '>', 0)
                    ->whereRaw('commerce_variants.stock_quantity <= COALESCE(commerce_variants.low_stock_threshold, ?)', [$threshold]),
                'untracked' => $q->where('commerce_variants.track_stock', false),
                default => $q,
            })
            ->filter('waiting', fn (Builder $q) => $q->whereExists(fn ($e) => $e->from('commerce_stock_alerts')->whereColumn('commerce_stock_alerts.variant_id', 'commerce_variants.id')->whereNull('notified_at')))
            ->sortable(['stock_quantity', 'sku', 'product_title'])
            ->apply($request);
        if ($table->meta()['sort'] === null) {
            $table->builder()->orderBy('t.title')->orderBy('commerce_variants.position');
        }
        $rows = $table->defaultPerPage(50)->paginate($request);
        $user = $request->user();
        $editUrls = Entry::query()->with('collection')->whereKey($rows->getCollection()->pluck('entry_id')->unique()->all())->get()
            ->filter(fn (Entry $entry) => Access::entries($user, 'view', $entry->collection, $entry, Locales::default())
                && Access::entries($user, 'update', $entry->collection, $entry, Locales::default()))
            ->mapWithKeys(fn (Entry $entry) => [$entry->id => route('sunrice.admin.cms.collections.entries.edit', [
                'collection' => $entry->collection->handle, 'entry' => $entry->id,
            ], false)]);
        // Customers waiting for each variant on the page (back-in-stock alerts): one query.
        $alerts = commerce_feature('stock_alerts');
        $waiting = $alerts ? StockAlert::query()->whereNull('notified_at')->whereIn('variant_id', $rows->getCollection()->modelKeys())
            ->groupBy('variant_id')->selectRaw('variant_id, count(*) as total')->pluck('total', 'variant_id') : collect();

        return $this->page('Commerce/Inventory/Index', [
            ...$this->tableProps('commerce-inventory', $table, [
                new Column('product_title', 'Product', sortable: true, wrap: true),
                new Column('sku', 'SKU', sortable: true),
                new Column('stock_quantity', 'Stock', sortable: true, type: 'number'),
                new Column('status', 'Status', type: 'badge'),
                ...($alerts ? [new Column('waiting', 'Waiting', type: 'number')] : []),
            ], $rows->through(fn (Model $v) => $v instanceof Variant ? [
                'id' => $v->id,
                'product_title' => trim($v->getAttribute('product_title').($v->title !== '' ? ' — '.$v->title : '')),
                'entry_id' => $v->getAttribute('entry_id'),
                'edit_url' => $editUrls->get((int) $v->getAttribute('entry_id')),
                'sku' => $v->sku,
                'track_stock' => $v->track_stock,
                'stock_quantity' => $v->stock_quantity,
                'backorders' => $v->backorders,
                'status' => $v->computedStockStatus(),
                'low' => $v->track_stock && (int) $v->stock_quantity > 0 && (int) $v->stock_quantity <= ($v->low_stock_threshold ?? $threshold),
                'waiting' => (int) ($waiting[$v->id] ?? 0),
            ] : throw new \LogicException('Expected a variant.')), [[
                'key' => 'stock', 'label' => 'Stock', 'type' => 'select', 'options' => [
                    ['value' => 'low', 'label' => 'Low stock'], ['value' => 'out', 'label' => 'Out of stock'], ['value' => 'untracked', 'label' => 'Not tracked'],
                ],
            ], ...($alerts ? [['key' => 'waiting', 'label' => 'Alerts', 'type' => 'select', 'options' => [['value' => 'yes', 'label' => 'Customers waiting']]]] : [])]),
            'can' => ['adjust' => $request->user()->can('commerce.inventory.adjust')],
            'reasons' => StatusWords::stockReasons(),
        ]);
    }

    public function adjust(Request $request, Variant $variant, AdjustStock $adjust): RedirectResponse|JsonResponse
    {
        $this->authorizeFeature('inventory');
        $this->authorize('commerce.inventory.adjust');
        $data = $request->validate([
            'mode' => ['required', Rule::in(['add', 'set'])],
            'quantity' => ['required', 'integer', 'between:-1000000,1000000'],
            'reason' => ['required', Rule::in(AdjustStock::REASONS)],
            'note' => ['nullable', 'string', 'max:255'],
        ], [
            'quantity.required' => __('Type a whole number.'),
            'quantity.integer' => __('Type a whole number.'),
        ]);
        $variant = $adjust->handle($variant, (int) $data['quantity'], $data['mode'] === 'set', $data['reason'], $data['note'] ?? null, (int) $request->user()->getAuthIdentifier());

        if ($request->expectsJson()) {
            return response()->json(['stock_quantity' => $variant->stock_quantity]);
        }

        return back()->with('success', __('Stock is now :count.', ['count' => $variant->stock_quantity]));
    }

    public function history(Variant $variant): JsonResponse
    {
        $this->authorizeFeature('inventory');
        $this->authorize('commerce.inventory.view');
        $users = Staff::userModel();
        $movements = StockMovement::query()->where('variant_id', $variant->id)->latest('id')->limit(100)->get();
        $names = $movements->pluck('user_id')->filter()->unique()->isEmpty() ? collect() : $users::query()->whereIn('id', $movements->pluck('user_id')->filter())->pluck('name', 'id');

        return response()->json(['data' => $movements->map(fn (StockMovement $m) => [
            'id' => $m->id, 'delta' => $m->delta, 'quantity_after' => $m->quantity_after, 'reason' => StatusWords::stockReason((string) $m->reason),
            'note' => $m->note, 'user' => $names[$m->user_id] ?? null, 'at' => $m->created_at?->toIso8601String(),
            'reference' => $m->reference_type ? ['type' => __(Str::headline(class_basename($m->reference_type))), 'id' => $m->reference_id] : null,
        ])]);
    }
}
