{{--
    The order page's aside (0.6.111), sticky beside the items on desktop, after them on phones: the totals
    (partials.order-totals, with paid and balance due while a deposit leaves some to pay) and one Payment card
    (method, state, paid date), then (0.6.141) the Loyalty points card (partials.order-points). How to pay an unpaid order stays in the main column (partials.order-payment).
    $order.
--}}
@php($L = \Sunrice\Commerce\Storefront\Layout::class)
@php($S = \Sunrice\Commerce\Orders\OrderStatus::class)
<aside class="commerce-order__aside" aria-labelledby="commerce-order-summary-title">
    <section class="commerce-order__summary">
        <h2 id="commerce-order-summary-title">{{ __('commerce::checkout.order.summary') }}</h2>
        @include($L::view('partials.order-totals'), ['order' => $order, 'balance' => true])
    </section>
    @unless ($order->isQuote())
        <section class="commerce-order__card commerce-order__payment-card" aria-labelledby="commerce-order-payment-card-title">
            <h2 id="commerce-order-payment-card-title">{{ __('commerce::checkout.order.payment') }}</h2>
            @if (filled($order->payment_method_title))<p class="commerce-order__card-main">{{ $order->payment_method_title }}</p>@endif
            <p class="commerce-order__card-meta">
                <span class="commerce-status commerce-status--payment-{{ $order->payment_status }}">{{ $S::label((string) $order->payment_status, 'payment') }}</span>
                @if ($order->isPaid() && $order->paid_at)<span>{{ commerce_date($order->paid_at) }}</span>@endif
            </p>
        </section>
    @endunless
    @include($L::view('partials.order-points'), ['order' => $order])
</aside>
