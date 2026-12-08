{{-- Points expiring soon (promotional: only with marketing consent). $context: points, date, balance, unsubscribe_url. --}}
@php($money = app(\Sunrice\Commerce\Support\MoneyFormatter::class))
@php($balance = (int) ($context['balance'] ?? 0))
<x-sunrice-mail::panel>
{!! __('commerce::emails.points_expiring.balance', ['points' => number_format($balance, 0, ',', '.'), 'value' => $money->format($balance)]) !!}
</x-sunrice-mail::panel>
{{-- Why it came and the unsubscribe link are in the footer (emails.store: the frame's note and unsubscribe link). --}}
