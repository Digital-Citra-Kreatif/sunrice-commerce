<?php

declare(strict_types=1);

namespace Sunrice\Commerce\Http\Controllers\Admin;

use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use Inertia\Response;
use Sunrice\Cms\Models\Collection;
use Sunrice\Cms\Models\Entry;
use Sunrice\Cms\Models\Taxonomy;
use Sunrice\Cms\Models\Term;
use Sunrice\Cms\Support\Access;
use Sunrice\Cms\Support\Locales;
use Sunrice\Commerce\Admin\PanelNumber;
use Sunrice\Commerce\Admin\StatusWords;
use Sunrice\Commerce\Admin\Tables\Column;
use Sunrice\Commerce\Admin\Tables\TableQuery;
use Sunrice\Commerce\Catalog\Actions\UpdateProductValues;
use Sunrice\Commerce\Catalog\Models\Variant;
use Sunrice\Commerce\Support\MoneyFormatter;

/** Shop → Products: product entries with their commerce data; rows open Sunrice's entry editor. */
class ProductsController extends Controller
{
    public function index(Request $request, MoneyFormatter $money): Response
    {
        $collections = $this->collections($request);
        abort_if($collections->isEmpty(), 403);

        $query = Entry::query()->withTrashed()
            ->select('sunrice_entries.*', 't.draft_title as product_title', 't.status as main_status', 't.published_at as main_published_at', 'p.type', 'p.min_price', 'p.max_price', 'p.in_stock', 'p.featured', 'p.sync_status', 'p.sync_error', 'p.id as product_id')
            ->whereIn('sunrice_entries.collection_id', $collections->pluck('id'))
            ->leftJoin('sunrice_entry_translations as t', fn ($j) => $j->on('t.entry_id', '=', 'sunrice_entries.id')->where('t.locale', Locales::default()))
            ->leftJoin('commerce_products as p', 'p.entry_id', '=', 'sunrice_entries.id')
            ->with(['terms.translations', 'collection:id,handle', 'translations' => fn ($q) => $q->where('locale', Locales::default())]);

        $table = TableQuery::for($query)
            // Title or SKU.
            ->searchUsing(function (Builder $q, string $term): void {
                $like = '%'.str_replace(['%', '_'], ['\%', '\_'], $term).'%';
                $q->where(fn (Builder $w) => $w->whereLike('t.draft_title', $like)
                    ->orWhereIn('p.id', fn ($s) => $s->from('commerce_variants')->select('product_id')->whereLike('sku', $like)));
            })
            ->filter('type', fn (Builder $q, mixed $v) => $q->where('p.type', $v))
            ->filter('stock', fn (Builder $q, mixed $v) => $q->where('p.in_stock', $v === 'in'))
            ->filter('sync', fn (Builder $q, mixed $v) => $q->where('p.sync_status', 'failed'))
            ->filter('state', fn (Builder $q, mixed $v) => match ($v) {
                'published' => $q->whereNull('sunrice_entries.deleted_at')->where('t.status', 'published')->where('t.published_at', '<=', now()),
                'scheduled' => $q->whereNull('sunrice_entries.deleted_at')->where('t.status', 'published')->where('t.published_at', '>', now()),
                'draft' => $q->whereNull('sunrice_entries.deleted_at')->where('t.status', '!=', 'published'),
                'trashed' => $q->whereNotNull('sunrice_entries.deleted_at'),
                default => $q,
            })
            ->filter('category', fn (Builder $q, mixed $v) => $q->whereHas('terms', fn ($t) => $t->where('sunrice_terms.id', (int) $v)))
            ->filter('brand', fn (Builder $q, mixed $v) => $q->whereHas('terms', fn ($t) => $t->where('sunrice_terms.id', (int) $v)))
            ->sortable(['product_title', 'min_price', 'main_published_at'])
            ->apply($request);
        if (! $request->filled('filters.state')) {
            $table->builder()->whereNull('sunrice_entries.deleted_at');
        }
        if ($table->meta()['sort'] === null) {
            $table->builder()->orderBy('sunrice_entries.sort_order')->orderByDesc('sunrice_entries.id');
        }
        $rows = $table->defaultPerPage(25)->paginate($request);
        $variantsByProduct = Variant::query()
            ->whereIn('product_id', $rows->getCollection()->pluck('product_id')->filter())
            ->orderBy('position')->get(['product_id', 'sku', 'track_stock', 'stock_quantity'])->groupBy('product_id');

        $categories = $this->termOptions((string) config('commerce.catalog.category_taxonomy'));
        $brands = $this->termOptions((string) config('commerce.catalog.brand_taxonomy'));
        $categoryTaxonomy = Taxonomy::query()->where('handle', config('commerce.catalog.category_taxonomy'))->value('id');
        $user = $request->user();

        return $this->page('Commerce/Products/Index', [
            ...$this->tableProps('commerce-products', $table, [
                new Column('product_title', 'Product', sortable: true),
                new Column('type', 'Type', type: 'badge'),
                new Column('sku', 'SKU'),
                new Column('min_price', 'Price', sortable: true, type: 'number'),
                new Column('stock', 'Stock', type: 'number'),
                new Column('state', 'Status', type: 'badge'),
                new Column('categories', 'Categories'),
            ], $rows->through(function (Model $entry) use ($money, $categoryTaxonomy, $user, $variantsByProduct) {
                if (! $entry instanceof Entry) {
                    throw new \LogicException('Expected an entry.');
                }
                $variants = $variantsByProduct->get($entry->getAttribute('product_id')) ?? collect();
                $min = $entry->getAttribute('min_price');
                $max = $entry->getAttribute('max_price');

                $state = match (true) {
                    $entry->trashed() => 'trashed',
                    $entry->getAttribute('main_status') !== 'published' => 'draft',
                    $entry->getAttribute('main_published_at') !== null && now()->lt($entry->getAttribute('main_published_at')) => 'scheduled',
                    default => 'published',
                };

                return [
                    'id' => $entry->id,
                    'product_title' => $entry->getAttribute('product_title') ?: "Entry #{$entry->id}",
                    'href' => "cms/collections/{$entry->collection->handle}/entries/{$entry->id}/edit",
                    'type' => StatusWords::productType($entry->getAttribute('type')),
                    'sku' => $variants->count() > 1 ? __(':count variants', ['count' => $variants->count()]) : $variants->first()?->sku,
                    'min_price' => $min === null ? null : ($min === $max ? $money->format((int) $min) : $money->format((int) $min).' – '.$money->format((int) $max)),
                    'stock' => $variants->contains('track_stock', true) ? PanelNumber::format((int) $variants->sum('stock_quantity')) : ($entry->getAttribute('in_stock') === null ? null : __($entry->getAttribute('in_stock') ? 'In stock' : 'Out of stock')),
                    'in_stock' => $entry->getAttribute('in_stock') === null ? null : (bool) $entry->getAttribute('in_stock'),
                    'featured' => (bool) $entry->getAttribute('featured'),
                    'state' => $state,
                    'state_label' => StatusWords::productState($state),
                    'sync_failed' => $entry->getAttribute('sync_status') === 'failed',
                    'sync_error' => $entry->getAttribute('sync_error'),
                    'categories' => $entry->terms->where('taxonomy_id', $categoryTaxonomy)->map(fn ($t) => $t->translations->firstWhere('locale', Locales::default())->title ?? '')->values()->implode(', '),
                    'can_edit' => Access::entries($user, 'update', $entry->collection, $entry),
                ];
            }), [
                ['key' => 'type', 'label' => 'Type', 'type' => 'select', 'options' => [['value' => 'simple', 'label' => 'Simple'], ['value' => 'variable', 'label' => 'Variable'], ['value' => 'bundle', 'label' => 'Bundle']]],
                ['key' => 'stock', 'label' => 'Stock', 'type' => 'select', 'options' => [['value' => 'in', 'label' => 'In stock'], ['value' => 'out', 'label' => 'Out of stock']]],
                ['key' => 'state', 'label' => 'Status', 'type' => 'select', 'options' => [['value' => 'published', 'label' => 'Published'], ['value' => 'draft', 'label' => 'Draft'], ['value' => 'scheduled', 'label' => 'Scheduled'], ['value' => 'trashed', 'label' => 'In the trash']]],
                ['key' => 'sync', 'label' => 'Problems', 'type' => 'select', 'options' => [['value' => 'failed', 'label' => "Can't be bought (sync failed)"]]],
                ...($categories !== [] ? [['key' => 'category', 'label' => 'Category', 'type' => 'select', 'options' => $categories]] : []),
                ...($brands !== [] ? [['key' => 'brand', 'label' => 'Brand', 'type' => 'select', 'options' => $brands]] : []),
            ], [
                ['key' => 'featured', 'label' => 'Mark as featured'],
                ['key' => 'unfeatured', 'label' => 'Remove from featured'],
                ['key' => 'in_stock', 'label' => 'Set in stock'],
                ['key' => 'out_of_stock', 'label' => 'Set out of stock', 'confirm' => 'Mark the selected products out of stock? Variants that track stock keep their counts.'],
            ]),
            'canExport' => $user->can('commerce.products.export'),
            'canImport' => $collections->contains(fn (Collection $collection) => Access::entries($user, 'update', $collection)),
            'bulkUrl' => route('sunrice.admin.commerce.products.bulk', [], false),
            // Every product collection the user may add to: Content no longer lists them (ShopNavigation::collections()).
            'create' => $collections->filter(fn (Collection $c) => Access::entries($request->user(), 'create', $c))
                ->map(fn (Collection $c) => ['label' => (string) $c->title, 'url' => "cms/collections/{$c->handle}/entries/create"])->values()->all(),
        ]);
    }

    public function bulk(Request $request, UpdateProductValues $update): RedirectResponse
    {
        $data = $request->validate([
            'action' => ['required', Rule::in(['featured', 'unfeatured', 'in_stock', 'out_of_stock'])],
            'ids' => ['required', 'array', 'max:200'],
            'ids.*' => ['integer'],
        ]);
        $collections = $this->collections($request)->pluck('id');
        $entries = Entry::query()->whereIn('collection_id', $collections)->whereIn('id', $data['ids'])->with('translations')->get();
        $done = 0;
        foreach ($entries as $entry) {
            if (! Access::entries($request->user(), 'update', $entry->collection, $entry)) {
                continue;
            }
            $update->handle($entry, fn (array $value) => match ($data['action']) {
                'featured', 'unfeatured' => [...$value, 'featured' => $data['action'] === 'featured'],
                default => [...$value, 'variants' => array_map(fn (array $v) => $v['track_stock'] ? $v : [...$v, 'stock_status' => $data['action']], $value['variants'])],
            });
            $done++;
        }

        return back()->with('success', trans_choice(':count product updated.|:count products updated.', $done, ['count' => $done]));
    }

    /**
     * Product collections whose entries the user may see.
     *
     * @return \Illuminate\Support\Collection<int, Collection>
     */
    protected function collections(Request $request): \Illuminate\Support\Collection
    {
        $handles = (array) config('commerce.catalog.collections', ['products']);

        return Collection::query()->whereIn('handle', $handles)->get()
            ->filter(fn (Collection $c) => Access::entries($request->user(), 'view', $c))
            ->sortBy(fn (Collection $c) => array_search($c->handle, $handles, true))->values();
    }

    /** @return array<int, array{value: string, label: string}> */
    protected function termOptions(string $taxonomy): array
    {
        $model = Taxonomy::query()->where('handle', $taxonomy)->first();

        return $model === null ? [] : Term::query()->where('taxonomy_id', $model->id)->with('translations')->get()
            ->map(fn ($t) => ['value' => (string) $t->id, 'label' => (string) ($t->translations->firstWhere('locale', Locales::default())->title ?? $t->id)])
            ->sortBy('label')->values()->all();
    }
}
