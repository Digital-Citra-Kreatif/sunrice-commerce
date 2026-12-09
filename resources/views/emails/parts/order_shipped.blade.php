{{--
    Order shipped (0.6.128): the courier, service and tracking number, the delivery estimate and the address in label /
    value rows, then what to do at delivery. The button tracks the parcel when the courier has a tracking link.
--}}
@php($shipment = $context['shipment'] ?? null)
@php($label = fn (string $key): string => (string) __('commerce::emails.labels.'.$key, [], $lang))
@php($method = is_array($order?->shipping_method) ? $order->shipping_method : [])
@if ($shipment)
<x-sunrice-mail::details :rows="[
    $label('courier') => trim(($shipment->courier_name ?? $shipment->courier ?? '').' '.($shipment->service ?? '')),
    $label('tracking') => $shipment->tracking_number,
    $label('estimate') => filled($method['eta'] ?? null) ? (string) $method['eta'] : null,
    $label('deliver_to') => ! empty($order?->shipping_address) ? \Sunrice\Commerce\Support\Address::fromArray((array) $order->shipping_address)->format($lang, ', ') : null,
]" />

@endif
{{ __('commerce::emails.order_shipped.at_delivery', [], $lang) }}

