{{--
    $product: Sunrice\Commerce\Catalog\ProductView. Optional $priceDisplay
    (`range` or `from`) overrides the store's catalog.price_range for a
    product whose variants cost different amounts; product cards pass
    commerce.storefront.card_price.
--}}
<div class="commerce-price" data-commerce-price>
    @if ($product->price['hidden'])
        @if ($product->price['signIn'])
            <a class="commerce-price__signin" href="{{ \Sunrice\Account\Facades\Account::signInUrl(portal: \Sunrice\Commerce\Storefront\StoreAccount::portal()) }}">{{ __('commerce::storefront.cta.sign_in_for_price') }}</a>
        @else
            <span class="commerce-price__hidden">{{ __('commerce::storefront.cta.price_on_request') }}</span>
        @endif
    @else
        @php($compare = isset($variantPrice) ? $variantPrice['compare_at'] : $product->price['compareFormatted'])
        @if ($compare || ($updateVariantPrice ?? false))
            <del class="commerce-price__compare" data-commerce-compare @unless ($compare) hidden @endunless>{{ $compare }}</del>
        @endif
        <span class="commerce-price__amount" data-commerce-amount>{{ $variantPrice['price_formatted'] ?? $product->priceLabel($priceDisplay ?? null) }}</span>
        @php($taxSuffix = $product->price['taxSuffix'] ?? null)
        @if ($taxSuffix && (! ($hideIncludedTax ?? false) || $taxSuffix !== __('commerce::storefront.price.incl_tax')))
            <small class="commerce-price__tax">{{ $taxSuffix }}</small>
        @endif
    @endif
</div>
