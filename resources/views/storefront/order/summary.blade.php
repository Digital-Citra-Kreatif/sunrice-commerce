{{--
    The order page's side column (0.6.111; 0.6.141 regrouped), sticky beside the main column on desktop, after it on
    phones. One Summary card with the order's facts (partials.order-facts: number, date, status, where the details
    went) over the totals (partials.order-totals, with paid and balance due while a deposit leaves some to pay); then
    the Payment card (method, state, paid date) and the Loyalty points card (partials.order-points). How to pay an
    unpaid order stays in the main column (partials.order-payment). Slot order.aside_after closes it. $order.
--}}
@php($L = \Sunrice\Commerce\Storefront\Layout::class)
@php($S = \Sunrice\Commerce\Orders\OrderStatus::class)
<aside class="commerce-order__aside" aria-labelledby="commerce-order-summary-title">
    <section class="commerce-order__summary" aria-labelledby="commerce-order-summary-title">
        <h2 id="commerce-order-summary-title">{{ __('commerce::checkout.order.summary') }}</h2>
        @include($L::view('partials.order-facts'), ['order' => $order])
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
    <x-commerce::slot name="order.aside_after" :order="$order" />
</aside>
