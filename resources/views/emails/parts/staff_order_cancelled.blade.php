{{-- To staff: the cancelled order at a glance, with the reason and who cancelled it. --}}
@if ($order)
@include('commerce::emails.parts.order-details', ['extra' => [__('commerce::emails.labels.reason', [], $lang) => $context['reason'] ?? null]])
@endif
