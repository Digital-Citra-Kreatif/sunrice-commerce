<?php

declare(strict_types=1);

namespace Sunrice\Commerce\Http\Controllers\Storefront;

use Illuminate\Contracts\View\View;
use Sunrice\Admin\Media\Media;
use Sunrice\Cms\Models\Term;
use Sunrice\Commerce\Catalog\ProductQuery;
use Sunrice\Commerce\Seo\StoreSeo;
use Sunrice\Commerce\Storefront\Layout;

/** GET /brands — every brand with live products. */
class BrandsController
{
    public function __invoke(): View
    {
        abort_unless(commerce_feature('brands'), 404);
        $handle = (string) config('commerce.catalog.brand_taxonomy', 'brands');
        $facet = ProductQuery::make()->facets()['terms'][$handle] ?? [];
        $terms = Term::query()->with(['translations', 'taxonomy'])->whereIn('id', array_column($facet, 'id'))->get()->keyBy('id');

        $brands = [];
        foreach ($facet as $row) {
            $term = $terms->get($row['id']);
            if ($term === null) {
                continue;
            }
            $logo = commerce_values($term)['logo'] ?? null;
            $brands[] = ['name' => $row['name'], 'count' => $row['count'], 'url' => $term->url(), 'logo' => $logo instanceof Media ? $logo->url() : null];
        }

        if ($brands !== []) {
            $names = array_column(array_slice($brands, 0, 6), 'name');
            StoreSeo::describe(__('commerce::seo.brands', ['store' => commerce_store_name(), 'items' => implode(', ', array_map(strval(...), $names))]));
        }

        return view(Layout::view('brands'), ['brands' => $brands, 'seoTitle' => __('commerce::storefront.listing.brands')]);
    }
}
