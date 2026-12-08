{{--
    The order page's lines as the cart shows them (0.6.111): $lines (Orders\OrderLines: a line a flash sale's allowance
    split is one line again, with "1 × Rp… sale + 1 × Rp…" under it), each with its photo ($thumbnails, order item id
    => url), the name, the variant/details/sale on small lines of their own (Cart\LineSummary), a set's pieces, then
    "qty × unit price" (the regular price struck through when lower) and the line total. A quote awaiting prices shows
    "to be quoted". $order, $lines, $thumbnails.
--}}
@php($money = app(\Sunrice\Commerce\Support\MoneyFormatter::class))
@php($format = fn (int $amount): string => $money->format($amount))
@php($awaiting = $order->awaitsPrices())
<ul class="commerce-order-lines">
    @foreach ($lines as $line)
        @php($item = $line->items[0] ?? null)
        <li class="commerce-order-line">
            <span class="commerce-order-line__thumb">@if ($item && isset($thumbnails[$item->id]))<img src="{{ $thumbnails[$item->id] }}" alt="" width="64" height="80" loading="lazy" decoding="async">@endif</span>
            <div class="commerce-order-line__info">
                <p class="commerce-order-line__name">{{ $line->name }}</p>
                @foreach ($line->notes($format) as $note)<small class="commerce-order-line__note">{{ $note }}</small>@endforeach
                @if ($line->pieces !== [])
                    <ul class="commerce-order__components">@foreach ($line->pieces as $piece)<li>{{ \Sunrice\Commerce\Cart\LineSummary::pieceText($piece) }}</li>@endforeach</ul>
                @endif
            </div>
            <div class="commerce-order-line__price">
                @if ($awaiting)
                    <span class="commerce-order-line__unit">{{ $line->quantity }} ×</span>
                    <span class="commerce-order-line__total">{{ __('commerce::storefront.quote.to_be_quoted') }}</span>
                @else
                    @if ($line->split === null && $item)
                        <span class="commerce-order-line__unit">{{ $line->quantity }} × @if ((int) $item->regular_unit_price > (int) $item->unit_price)<del class="commerce-order__was">{{ $money->format($item->regular_unit_price) }}</del> @endif{{ $money->format($item->unit_price) }}</span>
                    @endif
                    <span class="commerce-order-line__total">{{ $money->format($line->subtotal) }}</span>
                @endif
            </div>
        </li>
    @endforeach
</ul>
