{{--
    A product listing with its filters: the filter column (a drawer on
    small screens, opened by the "Filters" button, from the side set in
    commerce.storefront.filters.drawer_side), the sort (joined to the filter
    form with form="commerce-filters", so it updates the listing in place),
    the active filters as chips, the products and their pages; every link
    is a clean filter address (Catalog\FilterUrls). Used by the
    shop, category, brand and tag pages. $query (Catalog\ProductQuery),
    $without (the page's own facet: category, brand, tag or '').
--}}
@php($L = \Sunrice\Commerce\Storefront\Layout::class)
@php($table = request('view') === 'table')
@php($urls = app(\Sunrice\Commerce\Catalog\FilterUrls::class))
@php($state = $urls->current()->withoutOther(['page', 'view']))
@php($currentSort = $state->sort ?? 'featured')
@php($pricesVisible = app(\Sunrice\Commerce\Catalog\PriceVisibility::class)->visible())
@php($side = config('commerce.storefront.filters.drawer_side') === 'left' ? 'left' : 'right')
{{-- .commerce-listing--drawer: the filters are a drawer on small screens (commerce.storefront.filter_drawer). --}}
<div @class(['commerce-listing', 'commerce-listing--drawer' => \Sunrice\Commerce\Storefront\Patterns::enabled('filter-drawer')]) data-commerce-listing data-commerce-filters-side="{{ $side }}">
    <span class="commerce-visually-hidden" role="status" data-commerce-listing-status
        data-loading="{{ __('commerce::storefront.listing.updating') }}"></span>
    <aside class="commerce-listing__filters" data-commerce-filter-panel>
        <x-commerce::product-filter :query="$query" :without="$without" :sort="false" />
    </aside>
    <div class="commerce-listing__main" data-commerce-listing-results tabindex="-1">
        <div class="commerce-listing__toolbar">
            <button type="button" class="commerce-button commerce-button--secondary commerce-listing__filter-button" data-commerce-filters-open aria-controls="commerce-filters" aria-expanded="false" hidden>
                @include($L::view('partials.icon'), ['name' => 'filter'])
                <span>{{ __('commerce::storefront.theme.filters') }}</span>
                <span class="commerce-listing__filter-count" data-commerce-filters-count data-label="{{ __('commerce::storefront.listing.active_count') }}" hidden></span>
            </button>
            <div class="commerce-listing__sort">
                <label for="commerce-listing-sort">{{ __('commerce::storefront.listing.sort') }}</label>
                <select id="commerce-listing-sort" name="{{ $urls->param('sort') }}" form="commerce-filters" data-commerce-sort>
                    @foreach (\Sunrice\Commerce\Catalog\ProductQuery::SORTS as $option)
                        @continue(! $pricesVisible && str_contains($option, 'price'))
                        <option value="{{ $option }}" @selected($currentSort === $option)>{{ __('commerce::storefront.listing.sorts.'.$option) }}</option>
                    @endforeach
                </select>
                <button type="submit" form="commerce-filters" class="commerce-button commerce-button--secondary commerce-listing__sort-apply" data-commerce-sort-apply>{{ __('commerce::storefront.listing.apply') }}</button>
            </div>
            <nav class="commerce-listing__views" aria-label="{{ __('commerce::storefront.listing.view') }}">
                <a href="{{ $urls->url($state) }}" aria-label="{{ __('commerce::storefront.listing.grid') }}"
                    title="{{ __('commerce::storefront.listing.grid') }}" @unless ($table) aria-current="true" @endunless>
                    <svg class="commerce-icon" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true" focusable="false">
                        <path d="M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h6v6h-6z"/>
                    </svg>
                </a>
                <a href="{{ $urls->url($state, extra: ['view' => 'table']) }}" aria-label="{{ __('commerce::storefront.listing.table') }}"
                    title="{{ __('commerce::storefront.listing.table') }}" @if ($table) aria-current="true" @endif>
                    <svg class="commerce-icon" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true" focusable="false">
                        <path d="M4 5h16v14H4zM4 10h16M4 15h16M10 5v14"/>
                    </svg>
                </a>
            </nav>
            @include($L::view('partials.active-filters'), ['query' => $query, 'without' => $without])
        </div>
        <x-commerce::products :query="$query" :table="$table" :pagination="$pagination ?? null" :listing="$listingType ?? null" />
    </div>
</div>
