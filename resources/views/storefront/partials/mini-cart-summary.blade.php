{{--
    The mini-cart drawer footer's totals: subtotal, each discount and the total after them,
    and the free-shipping progress (commerce.storefront.free_shipping_progress.mini_cart).
    $cart (CartView). Rendered by the cart API for commerce.js (`?drawer=1`).
--}}
@php
    $money = app(\Sunrice\Commerce\Support\MoneyFormatter::class);
    $state = $cart->state;
    $discounts = $state->adjustmentsOfType('discount');
@endphp
@unless ($cart->isEmpty())
    @if ($state->onRequest())
        <dl class="commerce-drawer__totals"><div class="commerce-drawer__total"><dt>{{ __('commerce::storefront.cart.total') }}</dt><dd>{{ __('commerce::storefront.cta.price_on_request') }}</dd></div></dl>
    @else
        <dl class="commerce-drawer__totals">
            <div><dt>{{ __('commerce::storefront.cart.subtotal') }}</dt><dd>{{ $money->format($state->totals['subtotal']) }}</dd></div>
            @foreach ($discounts as $adjustment)
                <div class="commerce-drawer__discount"><dt>{{ $adjustment->label }}</dt><dd>-{{ $money->format($adjustment->amount) }}</dd></div>
            @endforeach
            @if ($discounts !== [])
                <div class="commerce-drawer__total"><dt>{{ __('commerce::storefront.cart.total') }}</dt><dd>{{ $money->format($state->totals['total']) }}</dd></div>
            @endif
        </dl>
    @endif
    @if (config('commerce.storefront.free_shipping_progress.mini_cart', true))
        <x-commerce::free-shipping-progress :cart="$cart" />
    @endif
@endunless
