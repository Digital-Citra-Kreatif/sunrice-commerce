{{--
    One of the customer's orders. $order, $payment, $downloads, $canCancel, $invoiceUrl, $thumbnails
    (order item id => photo url), $returns (return requests) and $returnable (order item id => quantity, or null).
    0.6.141: a short header ("Order …"), what to do next (payment), then two columns once the account's content area
    is wide enough (container query, .commerce-account-order): the main one with the items and totals, the shipments
    (partials.order-shipments) and delivery; a side column with the summary (partials.order-facts: number, date,
    status, email; payment and delivery states), the loyalty points (partials.order-points) and the actions. One
    column when narrow. Then the returns. Slot account.order_side_after ends the side column.
--}}
@extends(\Sunrice\Commerce\Storefront\Layout::view('account.layout'))

@section('commerce-account')
    @php($L = \Sunrice\Commerce\Storefront\Layout::class)
    @php($S = \Sunrice\Commerce\Orders\OrderStatus::class)
    <a class="commerce-link commerce-link--action commerce-account__back"
       href="{{ commerce_url($order->isQuote() ? 'commerce.account.quotes' : 'commerce.account.orders') }}">
        <span aria-hidden="true">←</span> {{ __('commerce::account.orders.'.($order->isQuote() ? 'back_to_quotes' : 'back_to_orders')) }}
    </a>
    <header class="commerce-account-order__head">
        <h1>{{ $order->isQuote() ? __('commerce::checkout.order.quote_title', ['number' => $order->displayNumber()]) : __('commerce::checkout.order.title', ['number' => $order->displayNumber()]) }}</h1>
    </header>
    @include($L::view('partials.order-payment'))
    <div class="commerce-account-order">
        <div class="commerce-account-order__layout">
            <div class="commerce-account-order__main">
                <section class="commerce-account-order__box" aria-labelledby="account-order-items">
                    <h2 id="account-order-items">{{ __('commerce::account.orders.items') }}</h2>
                    @include($L::view('partials.order-items'), ['order' => $order, 'thumbnails' => $thumbnails ?? []])
                </section>
                {{-- 0.6.141: each parcel in full, in its own section: status, courier, tracking, dates and what is in it. --}}
                @php($parcels = $order->isPickup() || ! \Sunrice\Commerce\Storefront\Patterns::enabled('order-shipments') ? [] : app(\Sunrice\Commerce\Orders\ShipmentDetails::class)->for($order, false))
                @if ($parcels !== [])
                    @php($shipped = app(\Sunrice\Commerce\Orders\ShipmentDetails::class)->progress($order))
                    <section class="commerce-account-order__box commerce-account-order__shipments" data-commerce-order-shipments aria-labelledby="account-order-shipments">
                        <header class="commerce-order__box-head">
                            <h2 id="account-order-shipments">{{ __('commerce::checkout.order.shipments') }}</h2>
                            @if ($shipped)<p class="commerce-order__box-note">{{ __('commerce::checkout.order.units_shipped', ['shipped' => $shipped['shipped'], 'total' => $shipped['total']]) }}</p>@endif
                        </header>
                        @include($L::view('partials.order-shipments'), ['order' => $order, 'parcels' => $parcels])
                    </section>
                @endif
                @if ($order->shipping_address || $order->meta('pickup'))
                    <section class="commerce-account-order__box commerce-account-order__delivery" aria-labelledby="account-order-delivery">
                        <h2 id="account-order-delivery">{{ __('commerce::account.orders.delivery') }}</h2>
                        @if ($order->shipping_address)
                            <address class="commerce-account-order__address">{!! nl2br(e($order->shippingAddress()->format($order->locale))) !!}</address>
                            @include($L::view('partials.pin-thumbnail'), ['address' => $order->shipping_address])
                            @if ($order->shipping_method)<p class="commerce-muted">{{ $order->shipping_method['label'] ?? '' }}@if (! empty($order->shipping_method['eta'])) · {{ $order->shipping_method['eta'] }}@endif</p>@endif
                        @elseif ($order->meta('pickup'))
                            <p>{{ __('commerce::checkout.order.pickup') }}: {{ $order->meta('pickup.name') }}<br>{{ $order->meta('pickup.address') }}</p>
                        @endif
                    </section>
                @endif
            </div>

            <aside class="commerce-account-order__side" aria-labelledby="account-order-summary">
                <section class="commerce-account-order__box commerce-account-order__summary">
                    <h2 id="account-order-summary">{{ __('commerce::checkout.order.summary') }}</h2>
                    @include($L::view('partials.order-facts'), ['order' => $order])
                    @unless ($order->isQuote())
                        <dl class="commerce-order-facts commerce-order__states">
                            <div><dt>{{ __('commerce::checkout.order.payment') }}</dt><dd>{{ $S::shopperPayment($order) }}</dd></div>
                            @if ($delivery = $S::shopperFulfillment($order))
                                <div class="commerce-order__delivery commerce-order__delivery--{{ $delivery['state'] }}"><dt>{{ $delivery['label'] }}</dt><dd>{{ $delivery['text'] }}</dd></div>
                            @endif
                        </dl>
                    @endunless
                </section>
                @include($L::view('partials.order-points'), ['order' => $order])
                <div class="commerce-order__actions commerce-account-order__actions">
                    @if (! $order->isQuote() && commerce_feature('cart'))
                        <form method="POST" action="{{ commerce_url('commerce.account.orders.again', ['order' => $order->id]) }}">@csrf
                            <button type="submit" class="commerce-button commerce-button--primary">{{ __('commerce::account.orders.buy_again') }}</button></form>
                    @endif
                    <a href="{{ $order->url() }}" class="commerce-button commerce-button--secondary">{{ __('commerce::account.orders.details') }}</a>
                    @if ($invoiceUrl ?? null)
                        <a href="{{ $invoiceUrl }}" target="_blank" rel="noopener" class="commerce-link commerce-link--action">{{ __('commerce::documents.download') }}</a>
                    @endif
                    @if ($canCancel)
                        @include($L::view('partials.order-cancel'), ['cancelUrl' => commerce_url('commerce.account.orders.cancel', ['order' => $order->id])])
                    @endif
                </div>
                <x-commerce::slot name="account.order_side_after" :order="$order" />
            </aside>
        </div>
    </div>

    @include($L::view('account.order-returns'))

@endsection
