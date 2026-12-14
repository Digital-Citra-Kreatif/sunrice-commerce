{{--
    One of the customer's orders. $order, $payment, $downloads, $canCancel, $invoiceUrl, $thumbnails
    (order item id => photo url), $returns (return requests) and $returnable (order item id => quantity, or null).
    A header (number, date), the states, what to do next (payment), the items with their photos and
    the totals, the loyalty points (partials.order-points), delivery with each parcel (partials.order-shipments), then the
    actions and returns.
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
        @if ($order->placed_at)
            <p class="commerce-account-order__date commerce-muted">{{ __('commerce::account.orders.placed_on', ['date' => commerce_time($order->placed_at, 'j F Y, H:i')]) }}</p>
        @endif
    </header>
    <dl class="commerce-order__states">
        <div><dt>{{ __('commerce::checkout.order.status') }}</dt><dd><span class="commerce-status commerce-status--{{ $S::shopperStatus($order) }}">{{ $S::shopperLabel($order) }}</span>@if ($cancelledText = $S::shopperCancellationText($order))<small class="commerce-order__cancelled">{{ $cancelledText }}</small>@endif</dd></div>
        @unless ($order->isQuote())
            <div><dt>{{ __('commerce::checkout.order.payment') }}</dt><dd>{{ $S::shopperPayment($order) }}</dd></div>
            @if ($delivery = $S::shopperFulfillment($order))
                <div class="commerce-order__delivery commerce-order__delivery--{{ $delivery['state'] }}"><dt>{{ $delivery['label'] }}</dt><dd>{{ $delivery['text'] }}</dd></div>
            @endif
        @endunless
    </dl>
    @include($L::view('partials.order-payment'))
    <section class="commerce-account-order__box" aria-labelledby="account-order-items">
        <h2 id="account-order-items">{{ __('commerce::account.orders.items') }}</h2>
        @include($L::view('partials.order-items'), ['order' => $order, 'thumbnails' => $thumbnails ?? []])
    </section>
    @include($L::view('partials.order-points'), ['order' => $order])
    @if ($order->shipping_address || $order->meta('pickup') || $order->shipments->isNotEmpty())
        <section class="commerce-account-order__box" aria-labelledby="account-order-delivery">
            <h2 id="account-order-delivery">{{ __('commerce::account.orders.delivery') }}</h2>
            @if ($order->shipping_address)
                <address class="commerce-account-order__address">{!! nl2br(e($order->shippingAddress()->format($order->locale))) !!}</address>
                @include($L::view('partials.pin-thumbnail'), ['address' => $order->shipping_address])
                @if ($order->shipping_method)<p class="commerce-muted">{{ $order->shipping_method['label'] ?? '' }}@if (! empty($order->shipping_method['eta'])) · {{ $order->shipping_method['eta'] }}@endif</p>@endif
            @elseif ($order->meta('pickup'))
                <p>{{ __('commerce::checkout.order.pickup') }}: {{ $order->meta('pickup.name') }}<br>{{ $order->meta('pickup.address') }}</p>
            @endif
            {{-- 0.6.141: each parcel in full: status, courier, tracking, dates and what is in it. --}}
            @unless ($order->isPickup())
                @include($L::view('partials.order-shipments'), ['order' => $order])
            @endunless
        </section>
    @endif
    <div class="commerce-order__actions">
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

    @include($L::view('account.order-returns'))

@endsection
