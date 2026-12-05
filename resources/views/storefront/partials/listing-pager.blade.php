{{--
    The page links of a product grid and, for infinite scroll and Load more, the pager commerce.js
    drives (docs/listing-pagination.md). Include it twice around the grid in a theme's products partial:

        @include($L::view('partials.listing-pager'), ['position' => 'start'])   (before the count and grid)
        @include($L::view('partials.listing-pager'), ['position' => 'end'])     (after the grid)

    $products (the paginator), $pagination ('infinite', 'load_more' or 'pages'; from <x-commerce::products>),
    $position. Start: the mark ?fragment=products cuts from (Http\Middleware\ListingFragment) and, past page 1,
    a "Show previous products" link. End: the numbered page links (always: crawlers and visitors without
    JavaScript), then the pager: a "Load more products" link to the next page (works as a plain link without
    JavaScript), the progress ("Showing 12 of 48 products"), the loading and error states and a live region,
    and the end mark. The grid commerce.js appends to is [data-commerce-products-grid] (else .commerce-grid).
--}}
@php
    $pagination = \Sunrice\Commerce\Storefront\ListingPagination::normalize($pagination ?? null) ?? \Sunrice\Commerce\Storefront\ListingPagination::configured();
    $paged = $pagination !== \Sunrice\Commerce\Storefront\ListingPagination::PAGES && $products->hasPages();
    $fragmentMarks = $products->hasPages();
    // Page 1 is the listing's own address (no ?page=1).
    $pageUrl = fn (int $page): string => $page <= 1 ? (string) $products->path() : $products->url($page);
@endphp
@if (($position ?? 'end') === 'start')
    @if ($fragmentMarks){!! \Sunrice\Commerce\Http\Middleware\ListingFragment::START !!}@endif
    @if ($paged && $products->currentPage() > 1)
        <div class="commerce-pager commerce-pager--previous" data-commerce-pager-previous>
            <a class="commerce-button commerce-button--secondary commerce-pager__button" href="{{ $pageUrl($products->currentPage() - 1) }}" rel="prev" data-commerce-pager-previous-link>{{ __('commerce::storefront.listing.load_previous') }}</a>
        </div>
    @endif
@else
    @if ($products->hasPages())
        <nav class="commerce-pagination" aria-label="{{ __('commerce::storefront.listing.pages') }}" data-commerce-pages>
            {{ $products->onEachSide(1)->links(\Sunrice\Commerce\Storefront\Layout::view('partials.pagination')) }}
        </nav>
    @endif
    @if ($paged)
        @php($total = $products->total())
        <div class="commerce-pager commerce-pager--{{ str_replace('_', '-', $pagination) }}" data-commerce-pager="{{ $pagination }}"
            data-page="{{ $products->currentPage() }}" data-last-page="{{ $products->lastPage() }}" data-per-page="{{ $products->perPage() }}"
            data-total="{{ $total }}" data-first-item="{{ $products->firstItem() }}" data-last-item="{{ $products->lastItem() }}"
            data-url="{{ $pageUrl($products->currentPage()) }}" data-next-url="{{ $products->nextPageUrl() }}" data-previous-url="{{ $products->onFirstPage() ? '' : $pageUrl($products->currentPage() - 1) }}"
            data-auto-pages="{{ \Sunrice\Commerce\Storefront\ListingPagination::maxAutoPages() }}"
            data-label-progress="{{ trans_choice('commerce::storefront.listing.progress', $total, ['shown' => ':shown', 'count' => $total]) }}"
            data-label-showing="{{ trans_choice('commerce::storefront.listing.showing', $total, ['range' => ':range', 'count' => $total]) }}"
            data-label-loaded-one="{{ trans_choice('commerce::storefront.listing.loaded', 1, ['count' => ':count']) }}"
            data-label-loaded-many="{{ trans_choice('commerce::storefront.listing.loaded', 2, ['count' => ':count']) }}"
            data-label-loaded-previous-one="{{ trans_choice('commerce::storefront.listing.loaded_previous', 1, ['count' => ':count']) }}"
            data-label-loaded-previous-many="{{ trans_choice('commerce::storefront.listing.loaded_previous', 2, ['count' => ':count']) }}">
            <p class="commerce-pager__progress" data-commerce-pager-progress>{{ trans_choice('commerce::storefront.listing.progress', $total, ['shown' => $products->count(), 'count' => $total]) }}</p>
            @if ($products->hasMorePages())
                <a class="commerce-button commerce-button--secondary commerce-pager__button commerce-pager__more" href="{{ $products->nextPageUrl() }}" rel="next" data-commerce-pager-more>{{ __('commerce::storefront.listing.load_more') }}</a>
            @endif
            <p class="commerce-pager__loading" data-commerce-pager-loading hidden>
                <span class="commerce-pager__spinner" aria-hidden="true"></span>
                <span>{{ __('commerce::storefront.listing.loading_more') }}</span>
            </p>
            <p class="commerce-pager__error" data-commerce-pager-error hidden>
                <span>{{ __('commerce::storefront.listing.load_failed') }}</span>
                <button type="button" class="commerce-button commerce-button--secondary commerce-pager__retry" data-commerce-pager-retry>{{ __('commerce::storefront.listing.retry') }}</button>
            </p>
            <span class="commerce-visually-hidden" role="status" aria-live="polite" data-commerce-pager-status></span>
        </div>
    @endif
    @if ($fragmentMarks){!! \Sunrice\Commerce\Http\Middleware\ListingFragment::END !!}@endif
@endif
