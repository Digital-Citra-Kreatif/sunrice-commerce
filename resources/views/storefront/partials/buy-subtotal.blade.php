{{--
    0.6.44: the product page's live subtotal, right under the quantity and Add to cart (product.buy-controls).
    $product: ProductView, $default: the variant shown first, $inCart: variant id => quantity in the cart.
    "Subtotal Rp1.950.000" for one; "Subtotal 7 × Rp1.755.000 = Rp12.285.000" for more, then "You save
    Rp1.365.000" (against the variant's own price × the quantity) when a bulk price, flash sale or pricing rule
    lowers it. The numbers are the cart's (ProductView::subtotal()); commerce.js follows the quantity (stepper and
    typing), the variant (commerce:variant: its picker row's price, base and tiers) and the cart (commerce:cart),
    and announces the result politely, debounced. Nothing when prices are hidden or on request; the saving's
    line keeps its room on products that can save (commerce-subtotal--saving), so nothing shifts.
    0.6.77: past the flash sale allowance (ProductView::flashAllowance(): the visitor's orders and bag counted),
    "2 × Rp2.137.500 + 1 × Rp2.850.000 = Rp7.125.000" and, on its own line, "2 at the sale price, 1 at the regular
    price" (or "You've used your sale limit — more will be at the regular price."); that line keeps its room on
    products with a limit (commerce-subtotal--flash). commerce.js recounts it with the bag after each add.
--}}
@php
    $subtotal = $product->subtotal($default, null, $inCart);
@endphp
@if ($subtotal !== null)
    @php
        $money = app(\Sunrice\Commerce\Support\MoneyFormatter::class);
        $format = \Illuminate\Support\Arr::only($money->settings(), ['symbol', 'position', 'space', 'thousands', 'decimal', 'decimals']);
        $value = match (true) {
            $subtotal['regular_quantity'] > 0 => __('commerce::storefront.product.subtotal_split', ['sale_count' => $subtotal['sale_quantity'], 'sale_price' => $money->format($subtotal['unit']),
                'regular_count' => $subtotal['regular_quantity'], 'regular_price' => $money->format($subtotal['regular_unit']), 'total' => $money->format($subtotal['total'])]),
            $subtotal['quantity'] > 1 => __('commerce::storefront.product.subtotal_many', ['count' => $subtotal['quantity'], 'price' => $money->format($subtotal['unit']), 'total' => $money->format($subtotal['total'])]),
            default => $money->format($subtotal['total']),
        };
        $flashAllowance = $product->flashAllowance($inCart);
        $flashNote = match (true) {
            $subtotal['allowance'] === null => '',
            $subtotal['allowance'] === 0 => __('commerce::storefront.flash.limit_used'),
            $subtotal['regular_quantity'] > 0 => __('commerce::storefront.flash.split', ['sale' => $subtotal['sale_quantity'], 'regular' => $subtotal['regular_quantity']]),
            default => '',
        };
    @endphp
    <div @class(['commerce-subtotal', 'commerce-subtotal--saving' => $product->subtotalCanSave(), 'commerce-subtotal--flash' => $flashAllowance !== null]) data-commerce-subtotal="{{ json_encode([
        'basis' => $subtotal['basis'], 'variants' => $subtotal['variants'], 'price' => collect($product->variants)->firstWhere('id', $default->id)['price'] ?? null,
        'base' => $subtotal['base'], 'steps' => $product->tierLadder($default), 'money' => $format,
        'flash' => $flashAllowance !== null ? ['items' => $flashAllowance['items'], 'item_of' => $flashAllowance['item_of'], 'regular' => (object) $flashAllowance['regular']] : null,
    ]) }}" data-message-many="{{ __('commerce::storefront.product.subtotal_many') }}" data-message-saving="{{ __('commerce::storefront.product.subtotal_saving') }}"
        @if ($flashAllowance !== null) data-message-split="{{ __('commerce::storefront.product.subtotal_split') }}" data-message-flash-split="{{ __('commerce::storefront.flash.split') }}" data-message-flash-used="{{ __('commerce::storefront.flash.limit_used') }}" @endif>
        <p class="commerce-subtotal__line"><span class="commerce-subtotal__label">{{ __('commerce::storefront.product.subtotal') }}</span> <span class="commerce-subtotal__value" data-commerce-subtotal-value>{{ $value }}</span></p>
        <p class="commerce-subtotal__saving" data-commerce-subtotal-saving>{{ $subtotal['saving'] > 0 ? __('commerce::storefront.product.subtotal_saving', ['amount' => $money->format($subtotal['saving'])]) : '' }}</p>
        @if ($flashAllowance !== null)<p class="commerce-subtotal__flash" data-commerce-subtotal-flash>{{ $flashNote }}</p>@endif
        <p class="commerce-visually-hidden" data-commerce-subtotal-live aria-live="polite"></p>
    </div>
@endif
