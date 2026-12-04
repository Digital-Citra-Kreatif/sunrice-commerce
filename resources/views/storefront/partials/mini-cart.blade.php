{{--
    <x-commerce::mini-cart>: a link to the cart with the item count. With
    commerce.js the link opens a drawer (a <dialog>: focus stays inside,
    Escape closes it and focus returns to the link). It lists the first
    commerce.cart.preview_lines lines, then "and 3 more" to the cart page. $count,
    $drawer (commerce.storefront.mini_cart_drawer, or the component's :drawer="false"):
    without the drawer the link goes to the cart page and no <dialog> is rendered.
--}}
<a class="commerce-mini-cart" href="{{ commerce_url('commerce.cart') }}" data-commerce-mini-cart data-commerce-cart-api="{{ commerce_url('commerce.api.cart') }}" @if ($drawer) aria-haspopup="dialog" @else data-commerce-disable="mini-cart-drawer" @endif>
    @include(\Sunrice\Commerce\Storefront\Layout::view('partials.icon'), ['name' => 'bag'])
    <span class="commerce-mini-cart__label">{{ __('commerce::storefront.cart.title') }}</span>
    <span class="commerce-mini-cart__count" data-commerce-cart-count @if ($count === 0) hidden @endif>{{ $count }}</span>
</a>
@if ($drawer)
@once
    <dialog class="commerce-drawer" data-commerce-drawer aria-labelledby="commerce-drawer-title" data-commerce-drawer-side="{{ config('commerce.storefront.mini_cart_drawer_side') === 'left' ? 'left' : 'right' }}"
        data-commerce-drawer-lines="{{ max(1, (int) config('commerce.cart.preview_lines', 10)) }}" data-commerce-drawer-more="{{ __('commerce::storefront.cart.more_lines') }}">
        <div class="commerce-drawer__header">
            <h2 id="commerce-drawer-title">{{ __('commerce::storefront.cart.title') }}</h2>
            <button type="button" class="commerce-drawer__close" data-commerce-drawer-close aria-label="{{ __('commerce::storefront.cart.close') }}">@include(\Sunrice\Commerce\Storefront\Layout::view('partials.icon'), ['name' => 'close'])</button>
        </div>
        <div class="commerce-drawer__body" data-commerce-drawer-body aria-live="polite"></div>
        <template data-commerce-drawer-empty>
            @include(\Sunrice\Commerce\Storefront\Layout::view('cart.empty'))
        </template>
        <div class="commerce-drawer__footer" data-commerce-drawer-footer hidden>
            @php($hasCheckout = \Illuminate\Support\Facades\Route::has('commerce.checkout') && commerce_feature('checkout'))
            <div class="commerce-drawer__actions">
                <a @class(['commerce-link commerce-link--action' => $hasCheckout, 'commerce-button commerce-button--secondary' => ! $hasCheckout]) href="{{ commerce_url('commerce.cart') }}">{{ __('commerce::storefront.cart.view') }}</a>
                @if ($hasCheckout)
                    <a class="commerce-button commerce-button--primary" href="{{ commerce_url('commerce.checkout') }}">{{ __('commerce::storefront.cart.checkout') }}</a>
                @endif
            </div>
            <x-commerce::slot name="mini_cart.footer" />
        </div>
    </dialog>
@endonce
@endif
