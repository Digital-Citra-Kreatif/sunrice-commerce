{{--
    $product, $default and $action: quantity and add-to-cart controls inside the form. The quantity's
    max is what one add can take ($product->addMax(): the per-order maximum, or less when tracked
    stock without backorders runs lower, less what the cart already holds of the variant, as the add
    endpoint counts it); the variant picker and commerce.js update it for the chosen variant.
    data-commerce-quantity-limit (0.6.4): commerce.js shows "Only N available" there while the quantity
    is at that max, so a greyed-out + always comes with a reason. Since 0.6.5 it also carries the cart:
    data-in-cart (variant id => quantity in the cart), data-variant and data-order-max (the default
    variant's max before the cart, and its minimum: data-min), data-message-in-cart ("You have 2 in your bag · 4 more available")
    and data-message-all-in-cart ("You already have all 6 in your bag", Add to cart off); commerce.js
    keeps them current from every commerce:cart event (the add response's cart). The cart is read on
    every render: a page kept in the full-page cache is one rendered for a visitor without a cart.
--}}
@php($inCart = $default ? $product->inCart() : [])
@php($orderMax = $default ? $product->orderMax($default) : null)
@php($addMax = $default ? $product->addMax($default, $inCart) : null)
@php($addMin = $default ? $product->addMin($default, $inCart) : 1)
@php($have = $default ? ($inCart[$default->id] ?? 0) : 0)
@php($limitMessages = ['in_cart' => __('commerce::storefront.product.quantity_in_cart'), 'all_in_cart' => __('commerce::storefront.product.quantity_all_in_cart')])
@php($limitText = $have > 0 && $addMax !== null ? ($addMax > 0 ? strtr($limitMessages['in_cart'], [':in_cart' => $have, ':count' => $addMax]) : strtr($limitMessages['all_in_cart'], [':count' => $have])) : '')
<div class="commerce-add__controls" data-commerce-buy-controls>
    <label class="commerce-add__qty">
        <span>{{ __('commerce::storefront.product.quantity') }}</span>
        <span class="commerce-stepper" data-commerce-stepper>
            @include(\Sunrice\Commerce\Storefront\Layout::view('partials.stepper-button'), ['step' => -1, 'label' => __('commerce::storefront.product.quantity')])
            <input type="number" name="quantity" value="{{ $addMin }}" min="{{ $addMin }}" step="{{ $default?->qty_step ?? 1 }}" @if ($addMax !== null) max="{{ max($addMax, $addMin) }}" @endif inputmode="numeric" required aria-label="{{ __('commerce::storefront.product.quantity') }}">
            @include(\Sunrice\Commerce\Storefront\Layout::view('partials.stepper-button'), ['step' => 1, 'label' => __('commerce::storefront.product.quantity')])
        </span>
    </label>
    @if ($action !== null && $product->canAddToCart() && commerce_feature('cart'))
        <button type="submit" class="commerce-add__button" @disabled($addMax === 0)>{{ $product->cta['label'] }}</button>
    @elseif ($product->price['signIn'])
        <a class="commerce-add__button" href="{{ \Sunrice\Account\Facades\Account::signInUrl(portal: \Sunrice\Commerce\Storefront\StoreAccount::portal()) }}">{{ __('commerce::storefront.cta.sign_in_for_price') }}</a>
    @endif
</div>
<p class="commerce-add__limit" data-commerce-quantity-limit data-message="{{ __('commerce::storefront.product.quantity_limit') }}"
    data-message-in-cart="{{ $limitMessages['in_cart'] }}" data-message-all-in-cart="{{ $limitMessages['all_in_cart'] }}"
    data-in-cart="{{ json_encode((object) $inCart) }}" @if ($default) data-variant="{{ $default->id }}" data-min="{{ $default->minOrderQuantity() }}" @endif @if ($orderMax !== null) data-order-max="{{ $orderMax }}" @endif
    @if (Route::has('commerce.api.cart')) data-cart-state="{{ commerce_url('commerce.api.cart') }}" @endif
    aria-live="polite" @if ($limitText === '') hidden @endif>{{ $limitText }}</p>
{{-- 0.6.77: why an add was refused, under the buy row (commerce.js), in place of a toast that could cover it. --}}
<p class="commerce-add__error" data-commerce-add-error hidden></p>
{{-- 0.6.44: "Subtotal 7 × Rp1.755.000 = Rp12.285.000 · You save Rp1.365.000", following the quantity and variant;
     after the limit line, which stays the controls' next sibling. --}}
@include(\Sunrice\Commerce\Storefront\Layout::view('partials.buy-subtotal'))
