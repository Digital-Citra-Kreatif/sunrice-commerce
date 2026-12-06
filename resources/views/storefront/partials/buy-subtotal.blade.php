{{--
    0.6.44: the product page's live subtotal, right under the quantity and Add to cart (product.buy-controls).
    $product: ProductView, $default: the variant shown first, $inCart: variant id => quantity in the cart.
    "Subtotal Rp1.950.000" for one; "Subtotal 7 × Rp1.755.000 = Rp12.285.000" for more, then "You save
    Rp1.365.000" (against the variant's own price × the quantity) when a bulk price, flash sale or pricing rule
    lowers it. The numbers are the cart's (ProductView::subtotal()); commerce.js follows the quantity (stepper and
    typing), the variant (commerce:variant: its picker row's price, base and tiers) and the cart (commerce:cart),
    and announces the result politely, debounced. Nothing when prices are hidden or on request; the saving's
    line keeps its room on products that can save (commerce-subtotal--saving), so nothing shifts.
--}}
@php
    $subtotal = $product->subtotal($default, null, $inCart);
@endphp
@if ($subtotal !== null)
    @php
        $money = app(\Sunrice\Commerce\Support\MoneyFormatter::class);
        $format = \Illuminate\Support\Arr::only($money->settings(), ['symbol', 'position', 'space', 'thousands', 'decimal', 'decimals']);
        $value = $subtotal['quantity'] > 1
            ? __('commerce::storefront.product.subtotal_many', ['count' => $subtotal['quantity'], 'price' => $money->format($subtotal['unit']), 'total' => $money->format($subtotal['total'])])
            : $money->format($subtotal['total']);
    @endphp
    <div @class(['commerce-subtotal', 'commerce-subtotal--saving' => $product->subtotalCanSave()]) data-commerce-subtotal="{{ json_encode([
        'basis' => $subtotal['basis'], 'variants' => $subtotal['variants'], 'price' => collect($product->variants)->firstWhere('id', $default->id)['price'] ?? null,
        'base' => $subtotal['base'], 'steps' => $product->tierLadder($default), 'money' => $format,
    ]) }}" data-message-many="{{ __('commerce::storefront.product.subtotal_many') }}" data-message-saving="{{ __('commerce::storefront.product.subtotal_saving') }}">
        <p class="commerce-subtotal__line"><span class="commerce-subtotal__label">{{ __('commerce::storefront.product.subtotal') }}</span> <span class="commerce-subtotal__value" data-commerce-subtotal-value>{{ $value }}</span></p>
        <p class="commerce-subtotal__saving" data-commerce-subtotal-saving>{{ $subtotal['saving'] > 0 ? __('commerce::storefront.product.subtotal_saving', ['amount' => $money->format($subtotal['saving'])]) : '' }}</p>
        <p class="commerce-visually-hidden" data-commerce-subtotal-live aria-live="polite"></p>
    </div>
@endif
