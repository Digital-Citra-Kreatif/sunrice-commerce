{{--
    The first products of a live search, under the shop search box (from
    GET commerce/api/product-search/count; commerce.js puts this into
    [data-commerce-search-products]). $products: entries as shown. A small
    photo (the gallery's thumbnail size), the title and the price.
--}}
<ul class="commerce-search__products" role="list">
    @foreach ($products as $entry)
        @php
            $card = commerce_product($entry);
            $image = collect((commerce_values($entry)['gallery'] ?? null) ?? [])->first(fn ($image) => is_object($image));
        @endphp
        <li class="commerce-search__product">
            <a class="commerce-search__product-link" href="{{ $entry->url() }}">
                <span class="commerce-search__product-media">
                    @if ($image)
                        <img src="{{ method_exists($image, 'thumbnail') ? $image->thumbnail() : $image->url() }}" alt="" width="56" height="56" loading="lazy" decoding="async">
                    @endif
                </span>
                <span class="commerce-search__product-title">{{ $entry->title }}</span>
                @if ($card)
                    <span class="commerce-search__product-price">@include(\Sunrice\Commerce\Storefront\Layout::view('partials.price'), ['product' => $card, 'priceDisplay' => config('commerce.storefront.card_price')])</span>
                @endif
            </a>
        </li>
    @endforeach
</ul>
