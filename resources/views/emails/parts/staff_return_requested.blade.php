{{-- To staff (0.6.130): the return, the customer and the order, then the next step. --}}
<x-sunrice-mail::details :rows="[
    __('commerce::emails.labels.return', [], $lang) => $context['return'] ?? null,
    __('commerce::emails.labels.customer', [], $lang) => implode(' · ', array_filter([trim((string) $order?->customer_name), trim((string) $order?->email)])),
    __('commerce::emails.labels.order', [], $lang) => $order?->displayNumber(),
]" />

{{ __('commerce::emails.staff_return_requested.next', [], $lang) }}

