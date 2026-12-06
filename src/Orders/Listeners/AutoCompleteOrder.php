<?php

declare(strict_types=1);

namespace Sunrice\Commerce\Orders\Listeners;

use Sunrice\Commerce\Orders\Actor;
use Sunrice\Commerce\Orders\Events\OrderPaid;
use Sunrice\Commerce\Orders\Events\ShipmentCreated;
use Sunrice\Commerce\Orders\OrderStateMachine;
use Sunrice\Commerce\Orders\OrderStatus;
use Sunrice\Commerce\Settings\StoreSettings;

/**
 * Completes orders by the settings: paid orders with nothing to ship
 * (checkout.auto_complete_digital), and fully shipped paid orders
 * (checkout.auto_complete_shipped).
 */
class AutoCompleteOrder
{
    // Octane: the event dispatcher builds listeners in the worker's long-lived container, so per-request
    // services (settings, features, the cart …) are looked up when the listener runs, never kept.

    public function handle(OrderPaid|ShipmentCreated $event): void
    {
        $order = $event->order->fresh();
        if ($order === null || $order->status !== OrderStatus::PROCESSING) {
            return;
        }
        $complete = ($order->fulfillment_status === OrderStatus::NOT_REQUIRED && app(StoreSettings::class)->get('checkout.auto_complete_digital', true))
            || ($order->fulfillment_status === OrderStatus::SHIPPED && app(StoreSettings::class)->get('checkout.auto_complete_shipped', false));
        if ($complete && app(OrderStateMachine::class)->can($order, OrderStatus::COMPLETED)) {
            app(OrderStateMachine::class)->transition($order, OrderStatus::COMPLETED, Actor::system());
        }
    }
}
