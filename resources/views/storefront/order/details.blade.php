{{--
    The order page's Delivery card (0.6.111): the shipping address, the delivery option and the pin picture; or the
    pickup place and its instructions. The billing address only when it differs from the shipping address, else one
    line "Billing address: same as delivery". $order.
--}}
@php($L = \Sunrice\Commerce\Storefront\Layout::class)
@php($shipping = $order->shippingAddress())
@php($billing = $order->billingAddress())
@php($billingDiffers = $billing !== null && ($shipping === null || $billing->format($order->locale) !== $shipping->format($order->locale)))
@if ($shipping || $order->meta('pickup') || $billingDiffers)
    <section class="commerce-order__card commerce-order__details" aria-labelledby="commerce-order-delivery-title">
        <h2 id="commerce-order-delivery-title">{{ $order->meta('pickup') && ! $shipping ? __('commerce::checkout.order.pickup') : __('commerce::checkout.order.delivery') }}</h2>
        <div class="commerce-order__details-grid">
            @if ($shipping)
                <div class="commerce-order__address">
                    <address>{!! nl2br(e($shipping->format($order->locale))) !!}</address>
                    @if ($order->shipping_method && filled($order->shipping_method['label'] ?? null))<p class="commerce-order__method">{{ $order->shipping_method['label'] }}@if (! empty($order->shipping_method['eta'])) · {{ $order->shipping_method['eta'] }}@endif</p>@endif
                </div>
                @include($L::view('partials.pin-thumbnail'), ['address' => $order->shipping_address])
            @elseif ($order->meta('pickup'))
                <div class="commerce-order__address">
                    <p><strong>{{ $order->meta('pickup.name') }}</strong><br>{{ $order->meta('pickup.address') }}</p>
                    @if ($order->meta('pickup.instructions'))<p class="commerce-order__method">{{ $order->meta('pickup.instructions') }}</p>@endif
                </div>
            @endif
        </div>
        @if ($billingDiffers)
            <div class="commerce-order__address commerce-order__billing">
                <h3>{{ __('commerce::checkout.order.billing') }}</h3>
                <address>{!! nl2br(e($billing->format($order->locale))) !!}</address>
            </div>
        @elseif ($shipping && $billing)
            <p class="commerce-order__billing-same">{{ __('commerce::checkout.order.billing_same') }}</p>
        @endif
    </section>
@endif
