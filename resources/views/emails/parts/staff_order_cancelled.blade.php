{{-- To staff (0.6.130): the cancelled order at a glance with the reason, then whether anything is left to do. --}}
@if ($order)
@include('commerce::emails.parts.order-details', ['extra' => [__('commerce::emails.labels.reason', [], $lang) => $context['reason'] ?? null]])

{{ __('commerce::emails.staff_order_cancelled.next', [], $lang) }}

@endif
