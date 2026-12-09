{{--
    Order received (0.6.129): what happens next. To pay by transfer: the amount and deadline, the accounts, the
    unique code and "I have paid", in a panel; a gateway payment: the amount and deadline (the button pays). Paid:
    "We'll email you when it ships" (pickup: when it's ready to collect). $payment (StoreEmail::pendingPayment()), $states.
--}}
@if ($payment ?? null)
@php
    $money = app(\Sunrice\Commerce\Support\MoneyFormatter::class);
    $i = (array) $payment->instructions;
    $amount = $money->format((int) ($i['amount'] ?? $payment->amount));
    $deadline = $payment->expires_at ? commerce_time($payment->expires_at, 'j F Y, H:i', locale: $lang) : null;
    $accounts = (array) ($i['accounts'] ?? []);
    $how = $accounts !== [] ? 'pay_transfer' : 'pay_gateway';
@endphp
<x-sunrice-mail::panel>
**{{ __('commerce::checkout.order.how_to_pay', [], $lang) }}**

{!! __('commerce::emails.order_received.'.$how.($deadline ? '' : '_open'), ['amount' => $amount, 'deadline' => e((string) $deadline)], $lang) !!}

@foreach ($accounts as $account)
- {{ $account['bank'] }} **{{ $account['number'] }}** · {{ $account['holder'] }}
@endforeach

@if (! empty($i['unique_code']) && $accounts !== [])
{{ __('commerce::emails.order_received.unique_code', ['code' => (string) (int) $i['unique_code']], $lang) }}
@endif

@if (! empty($i['instructions']))
{{ $i['instructions'] }}
@endif
</x-sunrice-mail::panel>

@if ($accounts !== [] && in_array($i['confirmation'] ?? null, ['optional', 'required'], true))
{{ __('commerce::emails.order_received.confirm_'.$i['confirmation'], ['button' => __('commerce::payments.confirm_link', [], $lang)], $lang) }}

@endif
@elseif (in_array('paid', $states ?? [], true))
{{ \Sunrice\Commerce\Support\MailText::fill(fn (array $v): string => (string) __('commerce::emails.order_received.'.($order?->isPickup() ? 'next_pickup' : 'next_paid'), $v, $lang), ['location' => (string) $order?->meta('pickup.name')]) }}

@endif
