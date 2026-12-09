{{-- Order cancelled (0.6.128): who cancelled it and when (as the order page says it), the customer's reason, and what to do if they already paid. --}}
@php($line = $order ? \Sunrice\Commerce\Orders\OrderStatus::shopperCancellationText($order) : null)
@if ($line)
{{ $line }}

@endif
@if (! empty($context['reason']) && ! str_contains((string) $line, (string) $context['reason']))
> {{ commerce_mail_text($context['reason']) }}

@endif
{{ __('commerce::emails.order_cancelled.'.(in_array('paid', $states ?? [], true) ? 'next_paid' : 'next'), [], $lang) }}

