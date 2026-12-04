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

/**
 * <x-commerce::products /> — a product grid with pagination, filtered by
 * the query string (and by attributes: category, brand, tag, featured,
 * on-sale, limit). Without `paginate`, shows the first `limit` products.
 *
 *     <x-commerce::products category="shirts" sort="newest" :limit="8" :paginate="false" />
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
    }

    public function render(): View
    {
        return view(Layout::view('partials.products'));
    }
}
