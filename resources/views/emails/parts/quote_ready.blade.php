{{-- Quote ready (0.6.128): until when the prices hold, then how to accept. --}}
@if ($order?->quote_valid_until)
{{ __('commerce::checkout.quote.valid_until', ['date' => commerce_date($order->quote_valid_until, 'j F Y', $lang)], $lang) }}

@endif
{{ __('commerce::emails.quote_ready.next', [], $lang) }}

