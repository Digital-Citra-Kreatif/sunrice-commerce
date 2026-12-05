{{--
    One page of a product's approved reviews, as the All reviews dialog shows it: the HTML that
    GET reviews/{product}/list?page=N answers, swapped into [data-commerce-reviews-dialog-content].
    $reviews: a paginator (10 a page). Previous and Next carry data-commerce-reviews-page (the page
    they load); commerce.js focuses [data-commerce-reviews-list] after a page change.
--}}
@php($L = \Sunrice\Commerce\Storefront\Layout::class)
@php($pageLabel = __('commerce::storefront.reviews.page', ['page' => $reviews->currentPage(), 'pages' => max(1, $reviews->lastPage())]))
<div class="commerce-reviews-dialog__list" data-commerce-reviews-list data-page="{{ $reviews->currentPage() }}" data-pages="{{ max(1, $reviews->lastPage()) }}" tabindex="-1" aria-label="{{ __('commerce::storefront.reviews.all') }}, {{ $pageLabel }}">
    @forelse ($reviews as $review)
        @include($L::view('partials.review'))
    @empty
        <p class="commerce-reviews__empty">{{ __('commerce::storefront.reviews.none') }}</p>
    @endforelse
</div>
@if ($reviews->hasPages())
    <nav class="commerce-reviews-dialog__pages" aria-label="{{ __('commerce::storefront.reviews.pages') }}">
        <button type="button" class="commerce-reviews-dialog__step commerce-button commerce-button--secondary commerce-reviews-dialog__step--previous" data-commerce-reviews-page="{{ max(1, $reviews->currentPage() - 1) }}" @disabled($reviews->onFirstPage())>{{ __('commerce::storefront.theme.previous') }}</button>
        <p class="commerce-reviews-dialog__status">{{ $pageLabel }}</p>
        <button type="button" class="commerce-reviews-dialog__step commerce-button commerce-button--secondary commerce-reviews-dialog__step--next" data-commerce-reviews-page="{{ min($reviews->lastPage(), $reviews->currentPage() + 1) }}" @disabled(! $reviews->hasMorePages())>{{ __('commerce::storefront.theme.next') }}</button>
    </nav>
@endif
