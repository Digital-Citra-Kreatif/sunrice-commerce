{{--
    <x-commerce::cart>: $cart (Sunrice\Commerce\Cart\CartView), $lines (this page of $cart->lines, a paginator).
    The lines on the left, the summary and checkout on the right, and cross-sells
    below. Every form posts without JavaScript. Messages about the summary (voucher
    codes, their refusals) show in its voucher block (cart.vouchers), and messages about
    one line under that line (partials.cart-line-messages) or, for a line that had to go,
    above the lines (partials.cart-removed-lines), not up here. With commerce.js a line's
    quantity and Remove are sent in the background and the server's cart.lines (inside
    [data-commerce-cart-lines]) and cart.summary are swapped in; once the last line goes,
    this whole partial is.
--}}
@php($L = \Sunrice\Commerce\Storefront\Layout::class)
@php($continueShopping = app(\Sunrice\Commerce\Storefront\ShoppingDestination::class)->url())
<div class="commerce-cart" data-commerce-cart>
    @include($L::view('partials.messages'))
    @foreach ($cart->pageNotices() as $notice)
        <p class="commerce-notice commerce-notice--{{ $notice['code'] }}">{{ $notice['message'] }}</p>
    @endforeach

    @if ($cart->isEmpty())
        @include($L::view('partials.cart-removed-lines'))
        <div class="commerce-cart__empty">
            @include($L::view('cart.empty'))
        </div>
    @else
        <div class="commerce-cart__layout">
            {{-- commerce.js swaps the inside (cart.lines) and the summary after a line changes (commerce.storefront.cart_in_place). --}}
            <div class="commerce-cart__items" data-commerce-cart-lines>
                @include($L::view('cart.lines'))
            </div>

            @include($L::view('cart.summary'))
        </div>

        @include($L::view('cart.remove-dialog'))

        @include($L::view('cart.cross-sells'))
    @endif
</div>
