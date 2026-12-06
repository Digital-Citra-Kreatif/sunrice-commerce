{{--
    A bundle's deal under its price (Commerce 0.6.46): what the set saves against buying its
    components separately. $product: ProductView; $bundleOffer: BundleOffers::for() (or null).
    commerce.js keeps the amounts current when the shopper picks a component (data-commerce-bundle-*).
    Hidden when the set saves nothing; nothing at all when prices are hidden.
--}}
@if (($bundleOffer ?? null) !== null && $bundleOffer['price'] !== null && $bundleOffer['worth'] !== null)
    @php($money = app(\Sunrice\Commerce\Support\MoneyFormatter::class))
    <p class="commerce-bundle-deal" data-commerce-bundle-deal @if ($bundleOffer['savings'] <= 0) hidden @endif>
        <strong class="commerce-bundle-deal__save">{!! __('commerce::storefront.bundle.save', [
            'amount' => '<span data-commerce-bundle-savings>'.e($money->format($bundleOffer['savings'])).'</span>',
            'percent' => '<span data-commerce-bundle-percent>'.e($bundleOffer['percent']).'</span>',
        ]) !!}</strong>
        <span class="commerce-bundle-deal__versus">{{ __('commerce::storefront.bundle.versus') }}</span>
        <span class="commerce-bundle-deal__worth">{!! __('commerce::storefront.bundle.separately', [
            'amount' => '<del data-commerce-bundle-worth>'.e($money->format($bundleOffer['worth'])).'</del>',
        ]) !!}</span>
    </p>
@endif
