{{--
    An order's totals (0.6.111, out of partials.order-items so the order page can put them in its aside): subtotal,
    discounts, shipping (Free in words), fees, tax, points, total; with $balance (the order page) also what was paid
    and the balance while a deposit leaves some to pay. A quote awaiting prices shows "to be quoted". $order.
--}}
@php($money = app(\Sunrice\Commerce\Support\MoneyFormatter::class))
@php($awaiting = $order->awaitsPrices())
@if ($awaiting)
<dl class="commerce-totals">
    <div class="commerce-totals__total"><dt>{{ __('commerce::storefront.cart.total') }}</dt><dd>{{ __('commerce::storefront.quote.to_be_quoted') }}</dd></div>
</dl>
@else
<dl class="commerce-totals">
    <div><dt>{{ __('commerce::storefront.cart.subtotal') }}</dt><dd>{{ $money->format($order->subtotal) }}</dd></div>
    @foreach ($order->adjustments->whereIn('kind', ['discount', 'shipping_discount', 'manual']) as $adjustment)
        <div class="commerce-totals__discount"><dt>{{ $adjustment->label }}</dt><dd>{{ $adjustment->amount < 0 ? '-' : '' }}{{ $money->format(abs($adjustment->amount)) }}</dd></div>
    @endforeach
    @if ($order->needsShipping() && $order->shipping_method)
        <div @class(['commerce-totals__shipping', 'commerce-totals__shipping--free' => (int) $order->shipping_total === 0])>
            <dt>{{ __('commerce::storefront.cart.shipping') }}@if (filled($order->shipping_method['label'] ?? null))<small class="commerce-totals__method">{{ $order->shipping_method['label'] }}</small>@endif</dt>
            <dd>{{ (int) $order->shipping_total === 0 ? __('commerce::checkout.free') : $money->format($order->shipping_total) }}</dd>
        </div>
    @endif
    @foreach ($order->adjustments->whereIn('kind', ['fee', 'unique_code']) as $adjustment)
        <div><dt>{{ $adjustment->label }}</dt><dd>{{ $money->format($adjustment->amount) }}</dd></div>
    @endforeach
    @if ($order->tax_total > 0)
        <div><dt>{{ __('commerce::storefront.cart.tax') }}</dt><dd>{{ $order->prices_include_tax ? __('commerce::storefront.cart.tax_included', ['amount' => $money->format($order->tax_total)]) : $money->format($order->tax_total) }}</dd></div>
    @endif
    @foreach ($order->adjustments->where('kind', 'points') as $adjustment)
        <div class="commerce-totals__discount"><dt>{{ $adjustment->label }}</dt><dd>-{{ $money->format(abs($adjustment->amount)) }}</dd></div>
    @endforeach
    <div class="commerce-totals__total"><dt>{{ __('commerce::storefront.cart.total') }}</dt><dd>{{ $money->format($order->total) }}</dd></div>
    @if (($balance ?? false) && $order->paid_total > 0 && $order->balanceDue() > 0)
        <div class="commerce-totals__paid"><dt>{{ __('commerce::checkout.order.paid') }}</dt><dd>{{ $money->format($order->paid_total) }}</dd></div>
        <div class="commerce-totals__balance"><dt>{{ __('commerce::checkout.order.balance') }}</dt><dd>{{ $money->format($order->balanceDue()) }}</dd></div>
    @endif
</dl>
@endif
