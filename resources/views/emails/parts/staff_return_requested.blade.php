{{-- To staff: a return request: the return, the customer, the order. --}}
<x-sunrice-mail::details :rows="[
    __('commerce::emails.labels.return', [], $lang) => $context['return'] ?? null,
    __('commerce::emails.labels.customer', [], $lang) => implode(' · ', array_filter([trim((string) $order?->customer_name), trim((string) $order?->email)])),
    __('commerce::emails.labels.order', [], $lang) => $order?->displayNumber(),
]" />
