{{-- To staff (0.6.129): the order at a glance, then the next step. --}}
@if ($order)
@include('commerce::emails.parts.order-details')

{{ __('commerce::emails.staff_balance_overdue.next', [], $lang) }}

@endif
