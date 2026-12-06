@php($money = app(\Sunrice\Commerce\Support\MoneyFormatter::class))
@php($awaiting = $order->awaitsPrices())
<x-mail::table>
| {{ __('commerce::documents.item') }} | {{ __('commerce::documents.qty') }} | {{ __('commerce::documents.amount') }} |
|:--|:-:|--:|
@foreach ($order->items()->whereNull('parent_id')->with('children')->get() as $item)
| {{ commerce_mail_text($item->title()) }}@foreach ($item->details() as $detail)<br>{{ commerce_mail_text($detail) }}@endforeach @foreach ($item->children as $child)<br><small>{{ $child->quantity }} × {{ commerce_mail_text($child->title()) }}</small>@endforeach | {{ $item->quantity }} | {{ $awaiting ? __('commerce::storefront.quote.to_be_quoted') : $money->format($item->subtotal) }} |
@endforeach
@if ($awaiting)
| **{{ __('commerce::documents.total') }}** | | **{{ __('commerce::storefront.quote.to_be_quoted') }}** |
@else
@if ($order->discount_total > 0)
| {{ __('commerce::documents.subtotal') }} | | {{ $money->format($order->subtotal) }} |
| {{ __('commerce::checkout.manual_discount') }} | | -{{ $money->format($order->discount_total) }} |
@endif
@if ($order->shipping_method)
| {{ __('commerce::documents.shipping') }} ({{ $order->shipping_method['label'] ?? '' }}) | | {{ (int) $order->shipping_total === 0 ? __('commerce::checkout.free') : $money->format($order->shipping_total) }} |
@endif
@foreach ($order->adjustments()->whereIn('kind', ['fee', 'unique_code'])->get() as $a)
| {{ $a->label }} | | {{ $money->format($a->amount) }} |
@endforeach
| **{{ __('commerce::documents.total') }}** | | **{{ $money->format($order->total) }}** |
@if ($order->deposit_total > 0 && $order->balanceDue() > 0)
| {{ __('commerce::payments.paid_so_far') }} | | {{ $money->format($order->paid_total) }} |
| {{ $order->balance_due_at ? __('commerce::payments.balance_due_by', ['date' => commerce_date($order->balance_due_at)]) : __('commerce::payments.balance_later') }} | | {{ $money->format($order->balanceDue()) }} |
@endif
@endif
</x-mail::table>
