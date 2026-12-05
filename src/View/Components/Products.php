<?php

declare(strict_types=1);

namespace Sunrice\Commerce\View\Components;

use Illuminate\Contracts\View\View;
use Illuminate\Pagination\LengthAwarePaginator;
use Illuminate\View\Component;
use Sunrice\Cms\Models\EntryTranslation;
use Sunrice\Commerce\Catalog\FilterUrls;
use Sunrice\Commerce\Catalog\ProductQuery;
use Sunrice\Commerce\Storefront\Layout;
use Sunrice\Commerce\Storefront\Listing;
use Sunrice\Commerce\Storefront\ListingPagination;

/**
 * <x-commerce::products /> — a product grid with pagination, filtered by
 * the query string (and by attributes: category, brand, tag, featured,
 * on-sale, limit). Without `paginate`, shows the first `limit` products.
 *
 *     <x-commerce::products category="shirts" sort="newest" :limit="8" :paginate="false" />
 *
 * A paginated grid goes past its first page as `pagination` says:
 * 'infinite', 'load_more' or 'pages' (null: Storefront\ListingPagination
 * decides from the resolvers and config). `listing` names the kind of
 * listing for the resolvers ('shop', 'category', 'search'…; null: read
 * from the page). See docs/listing-pagination.md.
 *
 *     <x-commerce::products :query="$query" pagination="load_more" />
 */
class Products extends Component
{
    /** @var LengthAwarePaginator<int, EntryTranslation> */
    public LengthAwarePaginator $products;

    public ProductQuery $query;

    public function __construct(
        ?string $category = null,
        ?string $brand = null,
        ?string $tag = null,
        ?string $sort = null,
        bool $featured = false,
        bool $onSale = false,
        public int $limit = 24,
        public bool $paginate = true,
        public bool $filters = false,
        ?ProductQuery $query = null,
        public bool $table = false,
        ?string $pagination = null,
        ?string $listing = null,
    ) {
        $this->query = $query ?? ($paginate ? ProductQuery::fromRequest(request()) : ProductQuery::make());
        if ($category !== null) {
            $this->query->category($category);
        }
        if ($brand !== null) {
            $this->query->brand($brand);
        }
        if ($tag !== null) {
            $this->query->tag($tag);
        }
        $state = app(FilterUrls::class)->current();
        if ($sort !== null && $state->sort === null) {
            $this->query->sort($sort);
        }
        // A fixed block ("first 8 products") ignores the host page's ?page and ?on_sale.
        $this->query->featured($featured)->onSale($onSale || ($paginate && $state->onSale));
        // Page links keep the address's filters in their clean form (Catalog\FilterUrls), the page last.
        $this->products = $this->query->paginate($limit, page: $paginate ? null : 1)
            ->withPath(app(FilterUrls::class)->url($state->withoutOther(['page'])));
        // Infinite scroll and Load more page the grid (the table view keeps numbered pages).
        $this->pagination = ! $paginate ? ListingPagination::PAGES
            : ($table ? ListingPagination::PAGES : app(ListingPagination::class)->resolve(Listing::current($this->query, $listing), $pagination));
    }

    /** How the grid goes past its first page: 'infinite', 'load_more' or 'pages'. */
    public string $pagination;

    public function render(): View
    {
        return view(Layout::view('partials.products'));
    }
}
