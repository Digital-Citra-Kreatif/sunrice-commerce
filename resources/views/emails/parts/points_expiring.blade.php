{{-- Points expiring soon (promotional: only with marketing consent). $context: points, date, balance, unsubscribe_url. --}}
@php($money = app(\Sunrice\Commerce\Support\MoneyFormatter::class))
@php($balance = (int) ($context['balance'] ?? 0))
<x-mail::panel>
{!! __('commerce::emails.points_expiring.balance', ['points' => number_format($balance, 0, ',', '.'), 'value' => $money->format($balance)]) !!}
</x-mail::panel>

@if (! empty($context['unsubscribe_url']))
<small>{{ __('commerce::emails.points_expiring.why', ['store' => $store['name']]) }} [{{ __('commerce::emails.points_expiring.unsubscribe') }}]({{ $context['unsubscribe_url'] }})</small>
@endif
