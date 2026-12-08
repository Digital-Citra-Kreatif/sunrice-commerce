{{--
    Staff emails about an order (0.6.110): the order at a glance, as label / value rows (x-sunrice-mail::details):
    number, customer, when, total, payment (state · method), delivery. $order, $lang; $extra: more rows (label => value).
--}}
@php
    $money = app(\Sunrice\Commerce\Support\MoneyFormatter::class);
    $label = fn (string $key): string => (string) __('commerce::emails.labels.'.$key, [], $lang);
    $method = trim((string) $order->payment_method_title);
    $delivery = $order->isPickup()
        ? $label('pickup').(filled($order->meta('pickup.name')) ? ' · '.$order->meta('pickup.name') : '')
        : (is_array($order->shipping_method) && filled($order->shipping_method['label'] ?? null) ? (string) $order->shipping_method['label'] : null);
    $rows = [
        $label($order->isQuote() ? 'quote' : 'order') => $order->displayNumber(),
        $label('customer') => implode(' · ', array_filter([trim((string) $order->customer_name), trim((string) $order->email)])),
        $label('placed') => commerce_time($order->created_at, 'j F Y, H:i', locale: $lang),
        $label('total') => $order->awaitsPrices() ? __('commerce::storefront.quote.to_be_quoted', [], $lang) : $money->format($order->total),
        $label('payment') => \Sunrice\Commerce\Orders\OrderStatus::label((string) $order->payment_status, 'payment').($method !== '' ? ' · '.$method : ''),
        $label('delivery') => $delivery,
        ...($extra ?? []),
    ];
@endphp
<x-sunrice-mail::details :rows="$rows" />
