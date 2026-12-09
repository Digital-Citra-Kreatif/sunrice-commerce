{{--
    The order page's header (0.6.111): a small status icon inline with "Order ORD-…", a muted line with the date and
    where the details went, a short thank-you only on the first view after checkout ($justPlaced, order.thanks), and
    the actions (order.actions) on the right on desktop, under the heading on phones. Quotes keep their intro and
    Accept/Decline. $order and $cancelled.
--}}
@php($L = \Sunrice\Commerce\Storefront\Layout::class)
@php($S = \Sunrice\Commerce\Orders\OrderStatus::class)
<header @class(['commerce-order__hero', 'commerce-order__hero--cancelled' => $cancelled])>
    <div class="commerce-order__heading">
        <h1 class="commerce-order__title">
            <span class="commerce-order__check" aria-hidden="true">@include($L::view('partials.icon'), ['name' => $cancelled ? 'close' : 'check'])</span>
            <span>{{ $order->isQuote() ? __('commerce::checkout.order.quote_title', ['number' => $order->displayNumber()]) : __('commerce::checkout.order.title', ['number' => $order->displayNumber()]) }}</span>
        </h1>
        <p class="commerce-order__meta">
            @if ($order->placed_at)<span>{{ __('commerce::checkout.order.placed_on', ['date' => commerce_time($order->placed_at, 'j F Y, H:i')]) }}</span>@endif
            @if (! $order->isQuote() && ! $cancelled && filled($order->email))<span>{{ __('commerce::storefront.theme.email_sent', ['email' => $order->email]) }}</span>@endif
        </p>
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
