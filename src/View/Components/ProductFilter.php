<?php

declare(strict_types=1);

namespace Sunrice\Commerce\View\Components;

use Illuminate\Contracts\View\View;
use Illuminate\Support\Collection;
use Illuminate\View\Component;
use Sunrice\Cms\Models\Taxonomy;
use Sunrice\Cms\Models\Term;
use Sunrice\Commerce\Catalog\FilterState;
use Sunrice\Commerce\Catalog\FilterUrls;
use Sunrice\Commerce\Catalog\PriceVisibility;
use Sunrice\Commerce\Catalog\ProductQuery;
use Sunrice\Commerce\Catalog\StorefrontStructure;
use Sunrice\Commerce\Storefront\Layout;

/**
 * <x-commerce::product-filter /> — the filter form (a GET form on the
 * current page): facets with counts, price range, stock, sale and sort.
 * Pass `without="brand"` on a brand page to leave out its own facet,
 * `:sort="false"` when the sort select sits elsewhere (the listing toolbar
 * joins the form with `form="commerce-filters"`) and `:open="2"` for how many
 * sections start open. Content between the tags leads the panel as extra
 * sections (category links, a note).
 */
class ProductFilter extends Component
{
    /** @var array<string, mixed> */
    public array $facets;

    /** @var array<string, string> taxonomy handle => title */
    public array $titles;

    public bool $prices;

    /** How many sections start open; sections with an active filter always do. */
    public int $openSections;

    /** Whether a change applies at once on wide screens (with commerce.js). */
    public bool $instant;

    /** The number of filters in use (sort and search aside). */
    public int $activeCount;

    /** The address's filters (Catalog\FilterUrls). */
    public FilterState $state;

    public FilterUrls $urls;

    public function __construct(
        ?ProductQuery $query = null,
        public string $without = '',
        public bool $sort = true,
        ?int $open = null,
        ?bool $instant = null,
    ) {
        $query ??= ProductQuery::fromRequest(request());
        $this->urls = app(FilterUrls::class);
        $this->state = $this->urls->current();
        $this->facets = $query->facets(includeCategoryAncestors: $this->without !== 'category');
        $this->titles = Taxonomy::query()->whereIn('handle', array_keys($this->facets['terms']))->pluck('title', 'handle')->all();
        $this->prices = app(PriceVisibility::class)->visible();
        $this->openSections = max(0, $open ?? (int) config('commerce.storefront.filters.open_sections', 3));
        $this->instant = $instant ?? (bool) config('commerce.storefront.filters.instant', true);
        $this->activeCount = $this->countActive();
    }

    private function countActive(): int
    {
        $terms = 0;
        foreach ((array) $this->facets['terms'] as $taxonomy => $facet) {
            if ($this->leavesOut((string) $taxonomy)) {
                continue;
            }
            foreach ((array) $facet as $term) {
                $terms += ($term['selected'] ?? false) === true ? 1 : 0;
            }
        }
        $price = $this->prices && ($this->state->minPrice !== null || $this->state->maxPrice !== null) ? 1 : 0;

        return $terms + $price + ($this->state->inStock ? 1 : 0) + ($this->prices && $this->state->onSale ? 1 : 0);
    }

    /** The query-string parameter of a taxonomy's terms or a filter (min_price, in_stock…): FilterUrls::param(). */
    public function param(string $taxonomy): string
    {
        return $this->urls->param($taxonomy);
    }

    /** Whether a taxonomy is the page's own facet ($without: category, brand, tag, or its parameter). */
    public function leavesOut(string $taxonomy): bool
    {
        return $this->without !== '' && (($this->urls->taxonomies()[$taxonomy] ?? null) === $this->without || $this->param($taxonomy) === $this->without);
    }

    /** Whether a taxonomy is one of the store's attributes (colors, sizes), not category, brand or tag. */
    public function isAttribute(string $taxonomy): bool
    {
        return $this->urls->isAttribute($taxonomy);
    }

    /**
     * A facet term's value in the form and in addresses: its slug, or its id.
     *
     * @param  array{id: int, slug?: string}  $term
     */
    public function value(array $term): string
    {
        return $this->urls->value((int) $term['id'], $term['slug'] ?? null);
    }

    /**
     * @param  Collection<int, Term>  $categories
     * @param  array<int, array{id: int, name: string, count: int, selected: bool}>  $facets
     * @return array<int, mixed>
     */
    public function categoryTree(Collection $categories, array $facets): array
    {
        $paths = app(StorefrontStructure::class)->categoryPaths($categories);
        $tree = [];
        foreach ($facets as $facet) {
            $tree = $this->insertFacet($tree, $paths[$facet['id']] ?? [$facet['id'] => $facet['name']], $facet);
        }

        return $tree;
    }

    /**
     * @param  array<int, mixed>  $tree
     * @param  array<int, string>  $path
     * @param  array{id: int, name: string, count: int, selected: bool}  $facet
     * @return array<int, mixed>
     */
    private function insertFacet(array $tree, array $path, array $facet): array
    {
        $id = array_key_first($path);
        if ($id === null) {
            return $tree;
        }

        $node = $tree[$id] ?? ['label' => $path[$id], 'term' => null, 'selected' => false, 'children' => []];
        $node['selected'] = $node['selected'] || $facet['selected'];
        if ($id === $facet['id']) {
            $node['term'] = $facet;
        }
        unset($path[$id]);
        $node['children'] = $this->insertFacet($node['children'], $path, $facet);
        $tree[$id] = $node;

        return $tree;
    }

    public function render(): View
    {
        return view(Layout::view('partials.filters'));
    }
}
