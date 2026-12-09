{{-- Points expiring (promotional, with unsubscribe): the balance and what it's worth, then how to use them. --}}
@php($money = app(\Sunrice\Commerce\Support\MoneyFormatter::class))
@php($balance = (int) ($context['balance'] ?? 0))
<x-sunrice-mail::panel>
{!! __('commerce::emails.points_expiring.balance', ['points' => number_format($balance, 0, ',', '.'), 'value' => $money->format($balance)], $lang) !!}
</x-sunrice-mail::panel>

{{ __('commerce::emails.points_earned.how', [], $lang) }}

