{{--
    Ready for pickup (MarkReadyForPickup, 0.6.129): where to collect the order, the location's instructions (hours…),
    and what to bring.
--}}
@if ($order?->isPickup())
<x-sunrice-mail::panel>
**{{ $order->meta('pickup.name') }}**
@if ($order->meta('pickup.address'))

{{ $order->meta('pickup.address') }}
@endif
@if ($order->meta('pickup.instructions'))

{{ $order->meta('pickup.instructions') }}
@endif
</x-sunrice-mail::panel>

{{ __('commerce::emails.order_ready_for_pickup.bring', ['number' => $order->displayNumber()], $lang) }}

@endif
