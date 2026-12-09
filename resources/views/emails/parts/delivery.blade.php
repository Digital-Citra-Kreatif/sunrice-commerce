{{--
    Where a delivery order goes (0.6.128, after the summary of order received, payment received, order changed and
    payment link): the name and address, the delivery option and its estimate, as label / value rows. Pickup orders
    and orders without an address show nothing (their part says where to collect). $order, $lang.
--}}
@if (! $order->isPickup() && ! empty($order->shipping_address))
@php
    $address = (array) $order->shipping_address;
    $label = fn (string $key): string => (string) __('commerce::emails.labels.'.$key, [], $lang);
    $method = is_array($order->shipping_method) ? $order->shipping_method : [];
    $rows = [
        $label('deliver_to') => trim(\Sunrice\Commerce\Support\Address::fromArray($address)->format($lang, ', ')),
        $label('delivery') => filled($method['label'] ?? null) ? (string) $method['label'] : null,
        $label('estimate') => filled($method['eta'] ?? null) ? (string) $method['eta'] : null,
    ];
@endphp
<x-sunrice-mail::details :rows="$rows" />

@endif
