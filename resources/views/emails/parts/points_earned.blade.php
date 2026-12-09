{{-- Points earned (0.6.130): $context points; the customer's balance (and what it's worth) and when these points expire, from the order's ledger. --}}
@php($money = app(\Sunrice\Commerce\Support\MoneyFormatter::class))
@php($lot = $order ? \Sunrice\Commerce\Loyalty\Models\LoyaltyTransaction::query()->where('order_id', $order->id)->where('kind', 'earn')->latest('id')->first() : null)
@php($balance = (int) ($order?->customer?->loyalty_points ?? 0))
<x-sunrice-mail::panel>
{!! __('commerce::emails.points_earned.balance', ['points' => number_format($balance, 0, ',', '.'), 'value' => $money->format($balance)], $lang) !!}
@if ($lot?->expires_at)
<br>{{ __('commerce::emails.points_earned.expires', ['date' => commerce_date($lot->expires_at, 'j F Y', $lang)], $lang) }}
@endif
</x-sunrice-mail::panel>

{{ __('commerce::emails.points_earned.how', [], $lang) }}

