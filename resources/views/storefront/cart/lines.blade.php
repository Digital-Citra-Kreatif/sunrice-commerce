{{--
    The cart page's lines column: lines that had to go, the lines (cart.items), the cart.after_items
    slot and the continue link. $cart (CartView), $lines (this page of the lines, a paginator),
    $continueShopping. The inside of [data-commerce-cart-lines]: after a quantity change or a removal,
    commerce.js swaps in the server's render of this partial (CartController's JSON `lines`).
--}}
@php($L = \Sunrice\Commerce\Storefront\Layout::class)
@include($L::view('partials.cart-removed-lines'))
@include($L::view('cart.items'))
<x-commerce::slot name="cart.after_items" :cart="$cart" />
<p class="commerce-cart__continue"><a href="{{ $continueShopping ?? app(\Sunrice\Commerce\Storefront\ShoppingDestination::class)->url() }}">← {{ __('commerce::storefront.cart.continue') }}</a></p>
