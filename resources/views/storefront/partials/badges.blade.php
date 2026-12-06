{{--
    Sale, new, stock and featured badges. $product: ProductView. Optional $variantPrice: the picker
    row of the variant shown (product pages). A bundle that saves against its components bought
    separately also says so ("Set · Save 12%", 0.6.46).
    0.6.43: the sale badge says how much is off ("-20%", ProductView::percentOff()) when the price is
    one amount; "Sale" otherwise. data-commerce-percent lets commerce.js update it when another variant
    is chosen (data-sale holds the word for a variant without a whole percent off).
--}}
@php($bundleSavings = $product->bundleSavings())
@if ($product->badges !== [] || $bundleSavings !== null)
    <ul class="commerce-badges">
        @if ($bundleSavings !== null)
            <li class="commerce-badge commerce-badge--bundle">{{ $bundleSavings['percent'] > 0 ? __('commerce::storefront.bundle.badge', ['percent' => $bundleSavings['percent']]) : __('commerce::storefront.bundle.badge_plain') }}</li>
        @endif
        @foreach ($product->badges as $badge)
            @if ($badge === 'sale')
                @php($percentOff = $product->percentOff($variantPrice ?? null))
                <li class="commerce-badge commerce-badge--sale" data-commerce-percent data-sale="{{ __('commerce::storefront.price.sale') }}">{{ $percentOff !== null ? __('commerce::storefront.price.percent_off', ['percent' => $percentOff]) : __('commerce::storefront.price.sale') }}</li>
            @else
                <li class="commerce-badge commerce-badge--{{ $badge }}">
                    {{ in_array($badge, ['out_of_stock', 'backorder'], true) ? __('commerce::storefront.stock.'.$badge) : __('commerce::storefront.price.'.$badge) }}
                </li>
            @endif
        @endforeach
    </ul>
@endif
