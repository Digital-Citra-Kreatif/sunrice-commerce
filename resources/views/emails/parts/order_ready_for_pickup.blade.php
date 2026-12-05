{{-- Ready for pickup (MarkReadyForPickup): where to collect the order and the location's instructions. --}}
@if ($order?->isPickup())
**{{ $order->meta('pickup.name') }}**
@if ($order->meta('pickup.address'))

{{ $order->meta('pickup.address') }}
@endif
@if ($order->meta('pickup.instructions'))

{{ $order->meta('pickup.instructions') }}
@endif
@endif
