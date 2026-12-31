<?php

declare(strict_types=1);

namespace Sunrice\Commerce\Http\Controllers\Admin;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Response;
use Sunrice\Commerce\Admin\FormVersion;
use Sunrice\Commerce\Admin\SchemaForm;
use Sunrice\Commerce\Admin\Tables\Column;
use Sunrice\Commerce\Admin\Tables\TableQuery;
use Sunrice\Commerce\Promotions\Actions\SaveFlashSale;
use Sunrice\Commerce\Promotions\FlashSales\FlashSale;
use Sunrice\Commerce\Promotions\FlashSales\FlashSaleBoundaries;
use Sunrice\Commerce\Storefront\PageCache;
use Sunrice\Commerce\Support\ActivityRecorder;
use Sunrice\Commerce\Support\StoreTime;

/** Shop → Flash sales. */
class FlashSalesController extends Controller
{
    public function index(Request $request): Response
    {
        $this->guard();
        $table = TableQuery::for(FlashSale::query()->withCount('items')->withSum('items', 'sold_quantity'))->searchable(['name'])
            ->sortable(['name', 'starts_at', 'ends_at'])->apply($request);
        if ($table->meta()['sort'] === null) {
            $table->builder()->orderByDesc('starts_at');
        }
        $rows = $table->defaultPerPage(25)->paginate($request);

        return $this->page('Commerce/Shared/ResourceIndex', [
            'title' => 'Flash sales',
            'description' => 'Time-boxed sale prices with countdowns and quantity caps.',
            'createUrl' => 'commerce/flash-sales/create',
            'createLabel' => 'New flash sale',
            ...$this->tableProps('commerce-flash-sales', $table, [
                new Column('name', 'Name', sortable: true),
                new Column('starts_at', 'Starts', sortable: true, type: 'datetime'),
                new Column('ends_at', 'Ends', sortable: true, type: 'datetime'),
                new Column('items_count', 'Products', type: 'number'),
                new Column('sold', 'Sold', type: 'number'),
                new Column('status', 'Status', type: 'badge'),
            ], $rows->through(fn (Model $sale) => $sale instanceof FlashSale ? [
                'id' => $sale->id,
                'href' => "commerce/flash-sales/{$sale->id}/edit",
                'name' => $sale->name,
                // 0.6.43: with the store's timezone ("12 Dec 2026 00:00 WIB"): the form shows the browser's.
                'starts_at' => StoreTime::panel($sale->starts_at),
                'ends_at' => StoreTime::panel($sale->ends_at),
                'items_count' => $sale->getAttribute('items_count'),
                'sold' => (int) $sale->getAttribute('items_sum_sold_quantity'),
                'status' => __($status = match (true) {
                    ! $sale->active => 'Off', $sale->starts_at->isFuture() => 'Scheduled', $sale->ends_at->isPast() => 'Ended', default => 'Running'
                }),
                'status_tone' => ['Running' => 'ok', 'Scheduled' => 'info'][$status] ?? 'neutral',
            ] : []), [], []),
        ]);
    }

    public function create(): Response
    {
        $this->guard();

        return $this->form(app(SaveFlashSale::class)->blank());
    }

    public function edit(FlashSale $sale): Response
    {
        $this->guard();

        return $this->form($sale->load('items'));
    }

    public function store(Request $request): RedirectResponse
    {
        $this->guard();
        $sale = $this->save(new FlashSale, $request);

        return redirect()->route('sunrice.admin.commerce.flash-sales.edit', $sale)->with('success', 'Flash sale created.');
    }

    public function update(Request $request, FlashSale $sale): RedirectResponse
    {
        $this->guard();
        FormVersion::guard($request, "flash-sale:{$sale->id}", fn (): array => app(SaveFlashSale::class)->values($sale->fresh() ?? abort(404)),
            fn (): FlashSale => $this->save($sale, $request));

        return back()->with('success', 'Flash sale saved.');
    }

    /** The editor's "End now" for a running sale (0.6.50): it ends this moment and keeps its results. */
    public function end(FlashSale $sale): RedirectResponse
    {
        $this->guard();
        app(SaveFlashSale::class)->endNow($sale);
        PageCache::forget('flash_sale_ended');

        return back()->with('success', 'Flash sale ended. Prices are back to normal.');
    }

    public function destroy(FlashSale $sale): RedirectResponse
    {
        $this->guard();
        // 0.6.43: re-indexed after the sale is gone; before, its products kept the sale price on listings.
        // reorder(): items() sorts by position, which MySQL 8 and PostgreSQL reject beside DISTINCT.
        $productIds = $sale->items()->reorder()->distinct()->pluck('product_id')->all();
        $sale->delete();
        FlashSaleBoundaries::refreshProducts($productIds);
        PageCache::forget('flash_sale_deleted');
        app(ActivityRecorder::class)->record('deleted', "Flash sale: {$sale->name}", [], 'flash_sale');

        return redirect()->route('sunrice.admin.commerce.flash-sales')->with('success', 'Flash sale deleted.');
    }

    protected function guard(): void
    {
        $this->authorizeFeature('flash_sales');
        $this->authorize('commerce.flash-sales.manage');
    }

    /** @return array<int, array<string, mixed>> */
    protected function fields(): array
    {
        return app(SaveFlashSale::class)->fields();
    }

    protected function form(FlashSale $sale): Response
    {
        $values = app(SaveFlashSale::class)->values($sale);
        $form = SchemaForm::make($this->fields(), $values)->action(
            $sale->exists ? route('sunrice.admin.commerce.flash-sales.update', $sale, false) : route('sunrice.admin.commerce.flash-sales.store', [], false),
            $sale->exists ? 'put' : 'post',
        );

        return $this->page('Commerce/Shared/SchemaForm', [
            'title' => $sale->exists ? $sale->name : __('New flash sale'),
            'description' => $sale->exists ? __('Sold so far: :count units.', ['count' => $sale->items->sum('sold_quantity')]) : null,
            'form' => $form,
            'breadcrumbs' => [['label' => 'Shop', 'href' => 'commerce'], ['label' => 'Flash sales', 'href' => 'commerce/flash-sales']],
            'deleteUrl' => $sale->exists ? "commerce/flash-sales/{$sale->id}" : null,
            'deleteConfirm' => $sale->exists ? "Delete \"{$sale->name}\"? Its products go back to their normal price and its results are lost. To stop it but keep the results, use End now or switch it off." : null,
            // A running sale can end early, keeping its results (0.6.50).
            'actions' => $sale->exists && $sale->active && ! $sale->starts_at->isFuture() && $sale->ends_at->isFuture() ? [[
                'label' => 'End now', 'url' => "commerce/flash-sales/{$sale->id}/end", 'method' => 'post',
                'confirm' => "End \"{$sale->name}\" now? Its products go back to their normal price straight away.",
            ]] : [],
        ]);
    }

    protected function save(FlashSale $sale, Request $request): FlashSale
    {
        return app(SaveFlashSale::class)->handle($sale, (array) $request->input('values', []));
    }
}
