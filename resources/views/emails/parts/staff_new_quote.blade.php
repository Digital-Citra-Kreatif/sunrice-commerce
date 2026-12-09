{{-- To staff (0.6.129): the request at a glance, then the next step. --}}
@if ($order)
@include('commerce::emails.parts.order-details')

{{ __('commerce::emails.staff_new_quote.next', [], $lang) }}

@endif
