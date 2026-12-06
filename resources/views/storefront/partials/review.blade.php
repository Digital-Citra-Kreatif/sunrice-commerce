{{--
    One approved review: its stars, date, title, name, "Verified purchase", text and the store's reply.
    $review (Reviews\Models\Review). Shared by partials.reviews (the product page), the reviews page
    (reviews) and the All reviews dialog's pages (partials.reviews-page).
--}}
@php($reviewStars = fn (int $rating) => new \Illuminate\Support\HtmlString(str_repeat('★', $rating).'<span class="commerce-rating__empty">'.str_repeat('☆', 5 - $rating).'</span>'))
<article class="commerce-review">
    <header>
        <div class="commerce-review__rating-row">
            <p class="commerce-rating"><span class="commerce-visually-hidden">{{ trans_choice('commerce::storefront.reviews.stars', $review->rating) }}</span><span aria-hidden="true">{{ $reviewStars($review->rating) }}</span></p>
            <time datetime="{{ commerce_date($review->created_at, 'Y-m-d') }}">{{ commerce_date($review->created_at, 'j M Y') }}</time>
        </div>
        @if ($review->title)<h3>{{ $review->title }}</h3>@endif
        <p class="commerce-review__meta">
            <strong>{{ $review->name }}</strong>
            @if ($review->verified()) <span class="commerce-review__verified">{{ __('commerce::storefront.reviews.verified') }}</span>@endif
        </p>
    </header>
    <p class="commerce-review__body">{!! nl2br(e($review->body)) !!}</p>
    @if ($review->reply)
        <div class="commerce-review__reply">
            <p><strong>{{ __('commerce::storefront.reviews.reply', ['store' => commerce_store_name()]) }}</strong></p>
            <p>{!! nl2br(e($review->reply)) !!}</p>
        </div>
    @endif
</article>
