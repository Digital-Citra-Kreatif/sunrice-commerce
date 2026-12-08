{{--
    An order's lines and totals. $order; $thumbnails (optional, order item id => photo url,
    Orders\OrderThumbnails): each line then starts with its photo. A quote awaiting prices shows none yet.
--}}
@php($money = app(\Sunrice\Commerce\Support\MoneyFormatter::class))
@php($awaiting = $order->awaitsPrices())
@php($withPhotos = isset($thumbnails))
<table @class(['commerce-order__items', 'commerce-order__items--photos' => $withPhotos])>
    <tbody>
        @foreach ($order->items->whereNull('parent_id') as $item)
            <tr>
                @if ($withPhotos)
                    <td class="commerce-order__thumb">@if (isset($thumbnails[$item->id]))<img src="{{ $thumbnails[$item->id] }}" alt="" width="64" height="64" loading="lazy" decoding="async">@endif</td>
                @endif
                {{-- 0.6.108: the name, then the variant, details and flash sale on lines of their own (Cart\LineSummary, as in the cart and emails). --}}
                @php($summary = \Sunrice\Commerce\Cart\LineSummary::fromOrderItem($item))
                <td>{{ $summary->name }}
                    @foreach ($summary->notes() as $note)<small class="commerce-order__detail">{{ $note }}</small>@endforeach
                    @if ($item->children->isNotEmpty())
                        <ul class="commerce-order__components">@foreach ($summary->pieces as $piece)<li>{{ \Sunrice\Commerce\Cart\LineSummary::pieceText($piece) }}</li>@endforeach</ul>
                    @endif
                </td>
                @if ($awaiting)
                    <td>{{ $item->quantity }} ×</td>
                    <td>{{ __('commerce::storefront.quote.to_be_quoted') }}</td>
                @else
                    {{-- 0.6.37: a lower unit price (a bulk price, a pricing rule, a sale) shows the regular price struck through, as in the cart. --}}
                    <td>{{ $item->quantity }} × @if ((int) $item->regular_unit_price > (int) $item->unit_price)<del class="commerce-order__was">{{ $money->format($item->regular_unit_price) }}</del> @endif{{ $money->format($item->unit_price) }}</td>
                    <td>{{ $money->format($item->subtotal) }}</td>
                @endif
            </tr>
        @endforeach
    </tbody>
</table>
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
</dl>
@endif
