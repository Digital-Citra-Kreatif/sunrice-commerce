{{-- To staff: a payment arrived for a cancelled order: the order at a glance (the intro says what to do). --}}
@if ($order)
@include('commerce::emails.parts.order-details')
@endif
