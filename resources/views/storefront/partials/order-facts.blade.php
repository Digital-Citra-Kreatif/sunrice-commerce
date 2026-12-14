{{--
    An order's facts for the shopper (0.6.141): number, when it was placed, its status, and where the confirmation went.
    The first thing in the order page's summary and in My Account → order's side column, so the page header can stay a
    short confirmation. $order. Restyle with .commerce-order-facts; hide a row with
    .commerce-order-facts__{number,placed,status,email} { display: none }.
--}}
@php($S = \Sunrice\Commerce\Orders\OrderStatus::class)
<dl class="commerce-order-facts">
    <div class="commerce-order-facts__number"><dt>{{ $order->isQuote() ? __('commerce::checkout.order.quote_number') : __('commerce::checkout.order.number') }}</dt><dd>{{ $order->displayNumber() }}</dd></div>
    @if ($order->placed_at)
        <div class="commerce-order-facts__placed"><dt>{{ __('commerce::checkout.order.placed') }}</dt><dd>{{ commerce_time($order->placed_at, 'j F Y, H:i') }}</dd></div>
    @endif
    <div class="commerce-order-facts__status"><dt>{{ __('commerce::checkout.order.status') }}</dt>
        <dd><span class="commerce-status commerce-status--{{ $S::shopperStatus($order) }}">{{ $S::shopperLabel($order) }}</span>@if ($cancelledText = $S::shopperCancellationText($order))<small class="commerce-order__cancelled">{{ $cancelledText }}</small>@endif</dd></div>
    @if (! $order->isQuote() && filled($order->email))
        <div class="commerce-order-facts__email"><dt>{{ __('commerce::checkout.order.email') }}</dt><dd>{{ $order->email }}</dd></div>
    @endif
</dl>
