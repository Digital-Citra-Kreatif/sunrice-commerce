<?php

declare(strict_types=1);

namespace Sunrice\Commerce\Orders\Actions;

use Sunrice\Commerce\Orders\Actor;
use Sunrice\Commerce\Orders\Models\Order;
use Sunrice\Commerce\Orders\Models\OrderItem;
use Sunrice\Commerce\Orders\Models\Shipment;
use Sunrice\Commerce\Orders\OrderStatus;
use Sunrice\Commerce\Support\DomainException;

/**
 * The customer collected a pickup order: one shipment (named after the pickup location) for
 * everything left, so the fulfilment status becomes shipped and shoppers read "Picked up".
 * No "on its way" email goes out for pickup orders.
 */
class MarkPickedUp
{
    public function __construct(protected CreateShipment $shipments) {}

    public function allowed(Order $order): bool
    {
        return ! $order->isQuote() && ! $order->trashed() && $order->isPickup()
            && in_array($order->status, [OrderStatus::PROCESSING, OrderStatus::ON_HOLD, OrderStatus::COMPLETED], true)
            && in_array($order->fulfillment_status, [OrderStatus::UNFULFILLED, OrderStatus::PARTIALLY_SHIPPED], true);
    }

    /** @throws DomainException */
    public function handle(Order $order, Actor $actor): Shipment
    {
        if (! $this->allowed($order)) {
            throw new DomainException('Only paid pickup orders that are not picked up yet can be marked picked up.');
        }
        $items = $order->items()->whereNull('parent_id')->where('requires_shipping', true)->get()
            ->filter(fn (OrderItem $item) => $item->unfulfilled() > 0)
            ->map(fn (OrderItem $item) => ['order_item_id' => $item->id, 'quantity' => $item->unfulfilled()])
            ->values()->all();

        return $this->shipments->handle($order, ['courier_name' => (string) ($order->meta('pickup.name') ?: __('commerce::checkout.order.pickup'))], $items, $actor);
    }
}
