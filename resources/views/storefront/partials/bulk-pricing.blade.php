{{--
    The product page's bulk prices ("Buy more, pay less"). $tiers: the default variant's bulk rows
    (ProductView::$tiers). Since 0.6.37 the table is the variant's whole quantity ladder
    ($product->tierLadder($default)): "1–3 pcs Rp1.950.000", "4–5 pcs Rp1.852.500 -5%",
    "6+ pcs Rp1.755.000 -10%", with the row for the starting quantity marked (aria-current).

    With the bulk-pricing pattern (commerce.storefront.bulk_pricing) commerce.js follows the quantity
    and the variant: it marks the row reached, shows that unit price in the price block (the regular
    price struck through) and says what the next step needs ("Add 2 more to pay Rp1.755.000 each"). Since
    0.6.44 nothing is said once the last step is reached: the marked row and the live subtotal under Add to
    cart (partials.buy-subtotal) show it.
    Quantities already in the cart count as checkout counts them (data-commerce-tiers: basis
    `product` adds every variant of the product, `variant` only the chosen one). Rows for another
    variant are cloned from <template data-commerce-tier-row>.
--}}
@php
    $ladder = isset($product) && $product instanceof \Sunrice\Commerce\Catalog\ProductView ? $product->tierLadder($default ?? null) : [];
    if ($ladder === [] && $tiers !== []) {
        // A view built without the ladder (an extender, an older ProductView): the rows as given.
        $ladder = $tiers;
    }
    $live = \Sunrice\Commerce\Storefront\Patterns::enabled('bulk-pricing');
    $startQty = isset($default) && $default ? max(1, $default->minOrderQuantity()) : 1;
    $rowLabel = function (array $step): string {
        $max = $step['max_qty'] ?? null;
        if ($max === null) {
            return __('commerce::storefront.price.tier_from', ['min' => $step['min_qty']]);
        }

        return $max === $step['min_qty']
            ? trans_choice('commerce::storefront.price.tier_one', $max, ['count' => $max])
            : __('commerce::storefront.price.tier_range', ['min' => $step['min_qty'], 'max' => $max]);
    };
    $basis = collect($ladder)->pluck('basis')->filter()->contains(fn ($b) => $b !== 'variant') ? 'product' : 'variant';
    $variantIds = isset($product) && $product instanceof \Sunrice\Commerce\Catalog\ProductView ? $product->product->variants->where('active', true)->pluck('id')->values()->all() : [];
@endphp
<div class="commerce-quantity-offer" data-commerce-bulk @if ($ladder === []) hidden @endif
    @if ($live) data-commerce-tiers="{{ json_encode(['basis' => $basis, 'variants' => $variantIds, 'steps' => $ladder]) }}"
        data-message-next="{{ __('commerce::storefront.price.tier_next') }}" data-message-next-any="{{ __('commerce::storefront.price.tier_next_any') }}" data-message-best="{{ __('commerce::storefront.price.tier_best') }}"
        data-label-range="{{ __('commerce::storefront.price.tier_range') }}" data-label-from="{{ __('commerce::storefront.price.tier_from') }}" data-label-one="{{ __('commerce::storefront.price.tier_one') }}" @endif>
    <table class="commerce-tiers">
        <caption>{{ __('commerce::storefront.price.tiers') }}</caption>
        <thead class="commerce-visually-hidden">
            <tr><th scope="col">{{ __('commerce::storefront.product.quantity') }}</th><th scope="col">{{ __('commerce::storefront.price.tier_unit_price') }}</th><th scope="col">{{ __('commerce::storefront.price.tier_saving') }}</th></tr>
        </thead>
        <tbody data-commerce-tier-rows>
            @foreach ($ladder as $step)
                @php($active = $startQty >= $step['min_qty'] && (($step['max_qty'] ?? null) === null || $startQty <= $step['max_qty']))
                <tr @class(['commerce-tiers__row', 'is-active' => $active]) data-min="{{ $step['min_qty'] }}" @if (($step['max_qty'] ?? null) !== null) data-max="{{ $step['max_qty'] }}" @endif @if ($active) aria-current="true" @endif>
                    <th scope="row" data-commerce-tier-qty>{{ $rowLabel($step) }}</th>
                    <td class="commerce-tiers__price"><strong data-commerce-tier-price>{{ $step['price'] ?? '' }}</strong> <span>{{ __('commerce::storefront.price.tier_unit') }}</span></td>
                    <td class="commerce-tiers__saving" data-commerce-tier-saving>{{ $step['label'] ?? '' }}</td>
                </tr>
            @endforeach
        </tbody>
    </table>
    @if ($live)
        <template data-commerce-tier-row>
            <tr class="commerce-tiers__row">
                <th scope="row" data-commerce-tier-qty></th>
                <td class="commerce-tiers__price"><strong data-commerce-tier-price></strong> <span>{{ __('commerce::storefront.price.tier_unit') }}</span></td>
                <td class="commerce-tiers__saving" data-commerce-tier-saving></td>
            </tr>
        </template>
        <p class="commerce-tiers__next" data-commerce-tier-next aria-live="polite" hidden></p>
    @endif
</div>
