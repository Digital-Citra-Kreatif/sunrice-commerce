{{-- To staff: a customer asked to be deleted. --}}
@if ($customer)
<x-sunrice-mail::details :rows="[
    __('commerce::emails.labels.customer', [], $lang) => $customer->name,
    'Email' => $customer->email,
]" />
@endif
