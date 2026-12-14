{{--
    The order page's Shipments section (0.6.141): its own card in the main column after the items, not under the step
    tracker, so parcels never pile up on the progress. A heading with "3 of 10 items shipped", then each parcel
    (partials.order-shipments; the address is in the Delivery card, so not repeated per parcel). Nothing for pickup
    orders or before the first parcel, or with the order-shipments pattern off (commerce.storefront.order_shipments).
    Slot order.after_shipments follows. $order.
--}}
@php($L = \Sunrice\Commerce\Storefront\Layout::class)
@php($parcels = $order->isPickup() || ! \Sunrice\Commerce\Storefront\Patterns::enabled('order-shipments') ? [] : app(\Sunrice\Commerce\Orders\ShipmentDetails::class)->for($order, false))
@if ($parcels !== [])
    @php($shipped = app(\Sunrice\Commerce\Orders\ShipmentDetails::class)->progress($order))
    <section class="commerce-order__box commerce-order__shipments-box" data-commerce-order-shipments aria-labelledby="commerce-order-shipments-title">
        <header class="commerce-order__box-head">
            <h2 id="commerce-order-shipments-title">{{ __('commerce::checkout.order.shipments') }}</h2>
            @if ($shipped)<p class="commerce-order__box-note">{{ __('commerce::checkout.order.units_shipped', ['shipped' => $shipped['shipped'], 'total' => $shipped['total']]) }}</p>@endif
        </header>
        @include($L::view('partials.order-shipments'), ['order' => $order, 'parcels' => $parcels])
        <x-commerce::slot name="order.after_shipments" :order="$order" />
    </section>
@endif
