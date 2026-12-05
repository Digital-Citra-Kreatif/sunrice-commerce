{{--
    Under a shop search box with data-commerce-product-search: the live
    count, the first matching products (partials.product-search-results,
    filled in by commerce.js), a "Did you mean" link when nothing matches,
    and a link to all results.
--}}
<div class="commerce-search__feedback">
    <div class="commerce-search__result" data-commerce-search-result hidden>
        <div class="commerce-search__products-wrap" data-commerce-search-products hidden></div>
        <div class="commerce-search__summary">
            <span data-commerce-search-count></span>
            {{-- Real addresses until commerce.js sets them (the search page; $searchUrl when the including form has one): crawlers and Lighthouse flag links without href. --}}
            @php($commerceSearchHref = isset($searchUrl) && is_string($searchUrl) && $searchUrl !== '' ? $searchUrl : url()->current())
            <a class="commerce-link commerce-search__suggestion" href="{{ $commerceSearchHref }}" data-commerce-search-suggestion hidden></a>
            <a class="commerce-link commerce-link--action" href="{{ $commerceSearchHref }}" data-commerce-search-link hidden>{{ __('commerce::storefront.theme.search_view_results') }}</a>
        </div>
    </div>
    {{-- Screen readers hear the count (and the suggestion), not the whole list. --}}
    <span class="commerce-visually-hidden" role="status" data-commerce-search-status></span>
</div>
