{{-- To staff: a payment confirmation to check: who sent what, against the order. --}}
@php($c = $context['confirmation'] ?? null)
@php($money = app(\Sunrice\Commerce\Support\MoneyFormatter::class))
@if ($c && $order)
@include('commerce::emails.parts.order-details', ['extra' => [
    __('commerce::payments.confirm.sender_name', [], $lang) => trim($c->sender_name.($c->sender_bank ? ' ('.$c->sender_bank.')' : '')),
    __('commerce::payments.confirm.amount', [], $lang) => $money->format($c->amount).' / '.$money->format($order->total),
]])
@endif
