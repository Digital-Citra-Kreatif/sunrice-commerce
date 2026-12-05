{{--
    The All reviews dialog (pattern reviews-dialog, commerce.storefront.reviews_dialog): opened by
    "See all reviews" ([data-commerce-reviews-all]), it loads the pages of partials.reviews-page from
    $url (GET reviews/{product}/list?page=N) into [data-commerce-reviews-dialog-content]. Full screen
    on phones, a centred panel on wider screens. $url.
--}}
<x-commerce::dialog id="reviews-dialog" :title="__('commerce::storefront.reviews.all')" class="commerce-reviews-dialog" data-commerce-reviews-dialog="{{ $url }}">
    <div class="commerce-reviews-dialog__content" data-commerce-reviews-dialog-content>
        <p class="commerce-reviews-dialog__loading">{{ __('commerce::storefront.reviews.loading') }}</p>
    </div>
</x-commerce::dialog>
