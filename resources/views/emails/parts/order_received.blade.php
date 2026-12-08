{{-- Order received: how to pay (amount, deadline, accounts or the gateway link) in a panel, for a pending payment with instructions. --}}
@php($money = app(\Sunrice\Commerce\Support\MoneyFormatter::class))
@php($payment = $order?->payments()->where('status', 'pending')->latest('id')->first())
@if ($payment && $payment->instructions)
@php($i = (array) $payment->instructions)
<x-sunrice-mail::panel>
**{{ __('commerce::checkout.order.how_to_pay') }}**: {{ $money->format((int) ($i['amount'] ?? $payment->amount)) }}@if ($payment->expires_at) — {{ __('commerce::checkout.order.deadline', ['date' => commerce_time($payment->expires_at, 'j F Y, H:i')]) }}@endif

@foreach ((array) ($i['accounts'] ?? []) as $account)
- {{ $account['bank'] }} **{{ $account['number'] }}** · {{ $account['holder'] }}
@endforeach

@if (! empty($i['instructions']))
{{ $i['instructions'] }}
@endif

@if (! empty($i['url']))
[{{ __('commerce::payments.continue_gateway') }}]({{ $i['url'] }})
@endif
</x-sunrice-mail::panel>

@endif
