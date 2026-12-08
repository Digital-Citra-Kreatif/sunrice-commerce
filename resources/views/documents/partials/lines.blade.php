<table class="lines">
    <thead><tr>
        <th>{{ __('commerce::documents.item') }}</th><th>SKU</th><th class="num">{{ __('commerce::documents.qty') }}</th>
        @if ($prices)<th class="num">{{ __('commerce::documents.price') }}</th><th class="num">{{ __('commerce::documents.amount') }}</th>@endif
    </tr></thead>
    <tbody>
        @foreach ($order->items->whereNull('parent_id') as $item)
            <tr>
                {{-- 0.6.108: the name, then the variant, details and flash sale on lines of their own (Cart\LineSummary, as in the cart and emails). --}}
                @php($summary = \Sunrice\Commerce\Cart\LineSummary::fromOrderItem($item))
                <td>{{ $summary->name }}
                    @foreach ($summary->notes() as $note)<br><span class="small muted">{{ $note }}</span>@endforeach
                    @foreach ($item->children as $child)<br><span class="small muted">{{ $child->quantity }} × {{ implode(' · ', array_filter([$child->name, \Sunrice\Commerce\Cart\LineSummary::variant($child->variant_title)])) }}</span>@endforeach
                </td>
                <td>{{ $item->sku }}</td>
                <td class="num">{{ $item->quantity }}</td>
                @if ($prices)<td class="num">{{ $money->format($item->unit_price) }}</td><td class="num">{{ $money->format($item->subtotal) }}</td>@endif
            </tr>
        @endforeach
    </tbody>
</table>
