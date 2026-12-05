<?php

declare(strict_types=1);

namespace Sunrice\Commerce\Orders\Actions;

use Illuminate\Support\Facades\DB;
use Sunrice\Commerce\Orders\Actor;
use Sunrice\Commerce\Orders\Events\PickupReady;
use Sunrice\Commerce\Orders\Models\Order;
use Sunrice\Commerce\Orders\OrderStatus;
use Sunrice\Commerce\Orders\Timeline;
use Sunrice\Commerce\Support\DomainException;

/**
 * Staff mark a pickup order ready to collect: order meta pickup.ready_at is set, the timeline
 * says so (visible to the customer) and PickupReady sends the "Ready for pickup" email. Shoppers
 * then see "Pickup: Ready for pickup · {location}" until the order is picked up (MarkPickedUp).
 */
class MarkReadyForPickup
{
    public function __construct(protected Timeline $timeline) {}

    /** Whether the order can be marked ready now. */
    public function allowed(Order $order): bool
    {
        return ! $order->isQuote() && ! $order->trashed() && $order->isPickup() && ! $order->readyForPickup()
            && in_array($order->status, [OrderStatus::PROCESSING, OrderStatus::ON_HOLD], true)
            && in_array($order->fulfillment_status, [OrderStatus::UNFULFILLED, OrderStatus::PARTIALLY_SHIPPED], true);
    }

    /** @throws DomainException */
    public function handle(Order $order, Actor $actor): Order
    {
        DB::transaction(function () use ($order, $actor): void {
            /** @var Order $locked */
            $locked = Order::withTrashed()->whereKey($order->id)->lockForUpdate()->firstOrFail();
            if (! $this->allowed($locked)) {
                throw new DomainException('Only paid pickup orders that are not picked up yet can be marked ready.');
            }
            $locked->setMeta('pickup.ready_at', now()->toIso8601String());
            $locked->forceFill(['version' => $locked->version + 1])->save();
            $this->timeline->record($locked, 'pickup_ready', Timeline::text('commerce::orders.timeline.pickup_ready', ['location' => (string) $locked->meta('pickup.name')]),
                [], $actor, 'customer');
        });
        $order->refresh();
        DB::afterCommit(fn () => PickupReady::dispatch($order));

        return $order;
    }
}
