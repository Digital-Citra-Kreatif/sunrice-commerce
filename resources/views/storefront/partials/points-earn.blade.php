{{--
    "Earn 1.095 points" on the product page (loyalty module; Settings → Loyalty → Show "Earn N points"
    on product pages; pattern `points-earn`). $product: ProductView. data-points: points per unit by
    variant id; commerce.js follows the chosen variant and the quantity, up to data-max (0: no limit).
    "on orders from Rp…" when the store has an order minimum for earning.
--}}
@php($earn = app(\Sunrice\Commerce\Loyalty\ProductPoints::class)->for($product, isset($bundleOffer) && is_array($bundleOffer) ? $bundleOffer : null))
@if ($earn !== null)
    @php($default = $product->defaultVariant())
    @php($points = (int) ($earn['points'][$default?->id] ?? 0))
    {{-- With an order minimum (Settings → Loyalty → Minimum order) the line says so: a smaller order earns nothing. --}}
    @php($min = (int) ($earn['min'] ?? 0))
    @php([$before, $after] = array_pad(explode(':points', $min > 0 ? __('commerce::storefront.points.earn_min', ['amount' => app(\Sunrice\Commerce\Support\MoneyFormatter::class)->format($min)]) : __('commerce::storefront.points.earn')), 2, ''))
    <p class="commerce-points-earn" data-commerce-points-earn data-points="{{ json_encode($earn['points']) }}" @isset($earn['combinations']) data-combinations="{{ json_encode($earn['combinations']) }}" @endisset data-max="{{ $earn['max'] }}" title="{{ __('commerce::storefront.points.earn_note', ['value' => app(\Sunrice\Commerce\Support\MoneyFormatter::class)->format(1)]) }}" @if ($points <= 0) hidden @endif>
        <span class="commerce-points-earn__icon" aria-hidden="true"></span>
        <span>{{ $before }}<strong data-commerce-points-earn-amount>{{ number_format($earn['max'] > 0 ? min($points, $earn['max']) : $points, 0, ',', '.') }}</strong>{{ $after }}</span>
    </p>
@endif
