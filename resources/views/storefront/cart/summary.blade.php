{{--
    $cart: the cart view with its calculation state. The voucher block (codes,
    their errors and the "applied" announcement; commerce.storefront.cart_vouchers),
    the cart.summary_before_totals slot (the free-shipping progress,
    commerce.storefront.free_shipping_progress.cart) and the totals. commerce.js swaps the whole summary ([data-commerce-summary])
    after a code is applied or removed.
--}}
@php($L = \Sunrice\Commerce\Storefront\Layout::class)
<aside class="commerce-cart__summary" aria-labelledby="commerce-cart-summary" data-commerce-summary>
    <h2 class="commerce-cart__summary-title" id="commerce-cart-summary">{{ __('commerce::storefront.theme.order_summary') }}</h2>
    @if (commerce_feature('vouchers') && config('commerce.storefront.cart_vouchers', true) && \Illuminate\Support\Facades\Route::has('commerce.cart.voucher') && ! $cart->state->onRequest())
        @include($L::view('cart.vouchers'))
    @endif
    <x-commerce::slot name="cart.summary_before_totals" :cart="$cart" />
    @include($L::view('partials.totals'), ['state' => $cart->state])
    <x-commerce::slot name="cart.totals_after" :cart="$cart" />

    @if (\Illuminate\Support\Facades\Route::has('commerce.checkout') && commerce_feature('checkout'))
        <a class="commerce-button commerce-button--primary commerce-button--block commerce-cart__checkout" href="{{ commerce_url('commerce.checkout') }}">{{ __('commerce::storefront.cart.checkout') }}</a>
        @if (! commerce_customer() && \Sunrice\Commerce\Storefront\StoreAccount::registrationOpen())
            <a class="commerce-link commerce-link--action" href="{{ \Sunrice\Account\Facades\Account::registerUrl(commerce_url('commerce.checkout'), portal: 'store') }}">{{ __('account::auth.register.title') }}</a>
        @endif
    @endif
    <ul class="commerce-cart__assurances">
        <li>@include($L::view('partials.icon'), ['name' => 'truck']) {{ __('commerce::storefront.theme.shipping_estimate') }}</li>
        <li>@include($L::view('partials.icon'), ['name' => 'check']) {{ __('commerce::storefront.theme.secure_checkout') }}</li>
    </ul>
</aside>
