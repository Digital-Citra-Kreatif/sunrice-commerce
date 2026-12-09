{{-- Order refunded (0.6.129): the amount and the reason, then when to expect it. --}}
@if (isset($context['refund']))
@php($money = app(\Sunrice\Commerce\Support\MoneyFormatter::class))
<x-sunrice-mail::details :rows="[
    __('commerce::emails.labels.refund', [], $lang) => $money->format((int) $context['refund']->amount),
    __('commerce::emails.labels.reason', [], $lang) => $context['refund']->reason ? (string) $context['refund']->reason : null,
]" />

@endif
{{ __('commerce::emails.order_refunded.next', [], $lang) }}

