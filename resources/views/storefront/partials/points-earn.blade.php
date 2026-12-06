{{--
    "Earn 1.095 points" on the product page (loyalty module; Settings → Loyalty → Show "Earn N points"
    on product pages; pattern `points-earn`). $product: ProductView. data-points: points per unit by
    variant id; commerce.js follows the chosen variant and the quantity, up to data-max (0: no limit).
--}}
@php($earn = app(\Sunrice\Commerce\Loyalty\ProductPoints::class)->for($product, isset($bundleOffer) && is_array($bundleOffer) ? $bundleOffer : null))
@if ($earn !== null)
    @php($default = $product->defaultVariant())
    @php($points = (int) ($earn['points'][$default?->id] ?? 0))
    @php([$before, $after] = array_pad(explode(':points', __('commerce::storefront.points.earn')), 2, ''))
    <p class="commerce-points-earn" data-commerce-points-earn data-points="{{ json_encode($earn['points']) }}" @isset($earn['combinations']) data-combinations="{{ json_encode($earn['combinations']) }}" @endisset data-max="{{ $earn['max'] }}" title="{{ __('commerce::storefront.points.earn_note') }}" @if ($points <= 0) hidden @endif>
        <svg class="commerce-points-earn__icon" viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" focusable="false"><circle cx="12" cy="12" r="8.5" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M12 7.5v9M9.5 9.5h3.75a1.75 1.75 0 0 1 0 3.5h-2.5a1.75 1.75 0 0 0 0 3.5H14.5" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" transform="scale(.82) translate(2.6 2.6)"/></svg>
        <span>{{ $before }}<strong data-commerce-points-earn-amount>{{ number_format($earn['max'] > 0 ? min($points, $earn['max']) : $points, 0, ',', '.') }}</strong>{{ $after }}</span>
    </p>
@endif
