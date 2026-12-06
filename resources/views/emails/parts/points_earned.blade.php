{{-- Points earned: $context points; the customer's balance and when these points expire come from the order's ledger. --}}
@php($money = app(\Sunrice\Commerce\Support\MoneyFormatter::class))
@php($lot = $order ? \Sunrice\Commerce\Loyalty\Models\LoyaltyTransaction::query()->where('order_id', $order->id)->where('kind', 'earn')->latest('id')->first() : null)
@php($balance = (int) ($order?->customer?->loyalty_points ?? 0))
<x-mail::panel>
{!! __('commerce::emails.points_earned.balance', ['points' => number_format($balance, 0, ',', '.'), 'value' => $money->format($balance)]) !!}
@if ($lot?->expires_at)
<br>{{ __('commerce::emails.points_earned.expires', ['date' => $lot->expires_at->locale($lang)->translatedFormat('j F Y')]) }}
@endif
</x-mail::panel>
