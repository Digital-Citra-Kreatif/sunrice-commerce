{{--
    Every approved review of a product (GET reviews/{product}, ?page=2…), 10 a page, newest first:
    where "See all reviews" on the product page goes without JavaScript (or with the reviews-dialog
    pattern off). $product, $entry (the product's page in this language), $productUrl, $reviews (a
    paginator). Marked noindex (followed): the product page is the reviews' page in search results.
--}}
@extends(\Sunrice\Commerce\Storefront\Layout::name())

@section('content')
    @include(\Sunrice\Commerce\Storefront\Layout::view('partials.assets'))
    @php($L = \Sunrice\Commerce\Storefront\Layout::class)
    <section class="commerce-reviews commerce-reviews--all" id="reviews" aria-labelledby="reviews-title">
        <p class="commerce-reviews__back"><a href="{{ $productUrl }}">{{ __('commerce::storefront.reviews.back', ['product' => $entry->title]) }}</a></p>
        <h1 id="reviews-title" class="commerce-page-title">{{ __('commerce::storefront.reviews.all_for', ['product' => $entry->title]) }}</h1>
        @if ($product->rating_count > 0)
            @php($average = number_format((float) $product->rating_average, 1, app()->getLocale() === 'id' ? ',' : '.', ''))
            <p class="commerce-reviews__average">{{ __('commerce::storefront.reviews.average', ['rating' => $average, 'count' => $product->rating_count]) }}</p>
        @endif
        <div class="commerce-reviews__content">
            @forelse ($reviews as $review)
                @include($L::view('partials.review'))
            @empty
                <p class="commerce-reviews__empty">{{ __('commerce::storefront.reviews.none') }}</p>
            @endforelse
            {{ $reviews->onEachSide(1)->links($L::view('partials.pagination')) }}
        </div>
    </section>
@endsection
