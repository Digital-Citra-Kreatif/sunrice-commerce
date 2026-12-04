{{--
    <x-commerce::mini-cart>: a link to the cart with the item count. With
    commerce.js the link opens a drawer (a <dialog>: focus stays inside,
    Escape closes it and focus returns to the link). Its lines and totals are
    server-rendered: the cart API (`?drawer=1`) returns partials.mini-cart-lines
    (one partials.mini-cart-line per line, the first commerce.cart.preview_lines)
    and partials.mini-cart-summary (subtotal, discounts, free-shipping progress),
    and commerce.js swaps them in. $count,
    $drawer (commerce.storefront.mini_cart_drawer, or the component's :drawer="false"):
    without the drawer the link goes to the cart page and no <dialog> is rendered.
--}}
@php($L = \Sunrice\Commerce\Storefront\Layout::class)
<a class="commerce-mini-cart" href="{{ commerce_url('commerce.cart') }}" data-commerce-mini-cart data-commerce-cart-api="{{ commerce_url('commerce.api.cart') }}" @if ($drawer) aria-haspopup="dialog" @else data-commerce-disable="mini-cart-drawer" @endif>
    @include($L::view('partials.icon'), ['name' => 'bag'])
    <span class="commerce-mini-cart__label">{{ __('commerce::storefront.cart.title') }}</span>
    <span class="commerce-mini-cart__count" data-commerce-cart-count @if ($count === 0) hidden @endif>{{ $count }}</span>
</a>
@if ($drawer)
@once
    <dialog class="commerce-drawer" data-commerce-drawer aria-labelledby="commerce-drawer-title" data-commerce-drawer-side="{{ config('commerce.storefront.mini_cart_drawer_side') === 'left' ? 'left' : 'right' }}"
        data-commerce-drawer-lines="{{ max(1, (int) config('commerce.cart.preview_lines', 10)) }}"
        data-commerce-drawer-item-api="{{ commerce_url('commerce.api.cart.update', ['item' => 0]) }}">
        <div class="commerce-drawer__header">
            <h2 id="commerce-drawer-title">{{ __('commerce::storefront.cart.title') }} <span class="commerce-drawer__count" data-commerce-cart-count @if ($count === 0) hidden @endif>{{ $count }}</span></h2>
            <button type="button" class="commerce-drawer__close" data-commerce-drawer-close aria-label="{{ __('commerce::storefront.cart.close') }}">@include($L::view('partials.icon'), ['name' => 'close'])</button>
        </div>
        <div class="commerce-drawer__body" data-commerce-drawer-body aria-live="polite"></div>
        <template data-commerce-drawer-empty>
            @include($L::view('cart.empty'))
        </template>
        <p class="commerce-visually-hidden" role="status" data-commerce-drawer-status></p>
        <div class="commerce-drawer__footer" data-commerce-drawer-footer hidden>
            <div class="commerce-drawer__summary" data-commerce-drawer-summary></div>
            @php($hasCheckout = \Illuminate\Support\Facades\Route::has('commerce.checkout') && commerce_feature('checkout'))
            <div class="commerce-drawer__actions">
                @if ($hasCheckout)
                    <a class="commerce-button commerce-button--primary" href="{{ commerce_url('commerce.checkout') }}">{{ __('commerce::storefront.cart.checkout') }}</a>
                @endif
                <a class="commerce-button commerce-button--secondary" href="{{ commerce_url('commerce.cart') }}">{{ __('commerce::storefront.cart.view') }}</a>
            </div>
            <x-commerce::slot name="mini_cart.footer" />
        </div>
    </dialog>
@endonce
@endif
