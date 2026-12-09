{{-- To staff (0.6.129): the order at a glance (emails.parts.order-details), then the next step (wait for the transfer, or prepare it), the button and the items. --}}
@if ($order)
@include('commerce::emails.parts.order-details')

{{ \Sunrice\Commerce\Support\MailText::fill(fn (array $v): string => (string) __('commerce::emails.staff_new_order.'.(in_array('paid', $states ?? [], true) ? ($order->isPickup() ? 'next_paid_pickup' : 'next_paid') : (in_array('to_pay', $states ?? [], true) ? 'next_to_pay' : 'next')), $v, $lang), ['deadline' => (string) ($replace['deadline'] ?? '')]) }}

@endif
