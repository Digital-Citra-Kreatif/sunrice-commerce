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
@include(\Sunrice\Commerce\Storefront\Layout::view('partials.order-totals'), ['order' => $order])
