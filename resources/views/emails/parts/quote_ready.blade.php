@if ($order?->quote_valid_until)
{{ __('commerce::checkout.quote.valid_until', ['date' => commerce_date($order->quote_valid_until)]) }}
@endif
