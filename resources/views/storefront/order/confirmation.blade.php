{{--
    The order page's header: short, a confirmation rather than the order's facts (0.6.141). A small status icon with
    "Thank you for your order" and one line (order.thanks) on the first view after checkout ($justPlaced), else
    "Order ORD-…"; the actions (order.actions) on the right on desktop, under the heading on phones. The number, date
    and where the details went are in the summary (order.summary → partials.order-facts). Quotes keep their intro and
    Accept/Decline. $order and $cancelled.
--}}
@php($L = \Sunrice\Commerce\Storefront\Layout::class)
@php($S = \Sunrice\Commerce\Orders\OrderStatus::class)
<header @class(['commerce-order__hero', 'commerce-order__hero--cancelled' => $cancelled])>
    <div class="commerce-order__heading">
        <h1 class="commerce-order__title">
            <span class="commerce-order__check" aria-hidden="true">@include($L::view('partials.icon'), ['name' => $cancelled ? 'close' : 'check'])</span>
            @php($thanking = ! $order->isQuote() && ! $cancelled && ! empty($justPlaced))
            <span>{{ $order->isQuote() ? __('commerce::checkout.order.quote_title', ['number' => $order->displayNumber()]) : ($thanking ? __('commerce::checkout.order.thanks_title') : __('commerce::checkout.order.title', ['number' => $order->displayNumber()])) }}</span>
        </h1>
        @if ($order->isQuote() && $order->status === $S::QUOTED)
            <p class="commerce-order__thanks">{{ __('commerce::checkout.quote.intro') }}
                @if ($order->quote_valid_until) {{ __('commerce::checkout.quote.valid_until', ['date' => commerce_date($order->quote_valid_until)]) }}@endif</p>
            @if (! $order->quote_valid_until?->isPast() && empty($staffPreview))
                <div class="commerce-order__quote-actions">
                    <form method="POST" action="{{ commerce_url('commerce.quote.accept', ['key' => $order->order_key]) }}">@csrf
                        <button type="submit" class="commerce-button commerce-button--primary">{{ __('commerce::checkout.quote.accept') }}</button></form>
                    <form method="POST" action="{{ commerce_url('commerce.quote.decline', ['key' => $order->order_key]) }}" data-commerce-confirm>@csrf
                        <button type="submit" class="commerce-link commerce-link--action" data-commerce-confirm-open aria-haspopup="dialog">{{ __('commerce::checkout.quote.decline') }}</button>
                        @include($L::view('partials.confirm-dialog'), ['id' => 'decline', 'title' => __('commerce::checkout.quote.decline_confirm'), 'text' => __('commerce::checkout.quote.decline_text'), 'confirm' => __('commerce::checkout.quote.decline_button')])</form>
                </div>
            @endif
        @elseif ($order->isQuote() && $order->status === $S::REQUESTED)
            <p class="commerce-order__thanks">{{ session('commerce.success') ? __('commerce::checkout.order.quote_thanks') : __('commerce::checkout.quote.requested') }}</p>
        @elseif (! $order->isQuote() && ! $cancelled && ! empty($justPlaced))
            @include($L::view('order.thanks'))
        @endif
    </div>
    @include($L::view('order.actions'))
</header>
