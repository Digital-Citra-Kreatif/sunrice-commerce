{{-- Order changed (0.6.128): what staff changed, then "check the new total". --}}
@foreach ((array) ($context['changes'] ?? []) as $change)
- {{ $change }}
@endforeach

{{ __('commerce::emails.order_updated.next', [], $lang) }}

