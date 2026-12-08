<?php

declare(strict_types=1);

namespace Sunrice\Commerce\Orders\Actions;

use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;
use Sunrice\Commerce\Orders\Actor;
use Sunrice\Commerce\Orders\Events\ShipmentCreated;
use Sunrice\Commerce\Orders\Models\Order;
use Sunrice\Commerce\Orders\Models\OrderItem;
use Sunrice\Commerce\Orders\Models\Shipment;
use Sunrice\Commerce\Orders\OrderStatus;
use Sunrice\Commerce\Orders\Timeline;
use Sunrice\Commerce\Shipping\Couriers;

/**
 * A parcel for some or all of what's left to ship. Quantities can't
 * exceed what's left; the order's fulfilment status follows (partially
 * shipped, shipped). Items null = everything still to ship, worked out
 * here under the order lock (never from quantities a form sent).
 */
class CreateShipment
{
    public function __construct(protected Couriers $couriers, protected Timeline $timeline) {}

    /**
     * @param  array{courier?: string|null, courier_name?: string|null, service?: string|null, tracking_number?: string|null, cost?: int|null}  $details
     * @param  array<int, array{order_item_id: int, quantity: int}>|null  $items  null: all that's left
     *
     * @throws ValidationException
     */
    public function handle(Order $order, array $details, ?array $items, Actor $actor): Shipment
    {
        $shipment = DB::transaction(function () use ($order, $details, $items, $actor): Shipment {
            /** @var Order $locked */
            $locked = Order::withTrashed()->whereKey($order->id)->lockForUpdate()->firstOrFail();
            if ($locked->isQuote() || $locked->trashed() || ! $locked->needsShipping() || ! in_array($locked->status, [OrderStatus::PROCESSING, OrderStatus::COMPLETED, OrderStatus::ON_HOLD], true)) {
                throw ValidationException::withMessages(['items' => __('Only processing orders with something to ship can get a shipment.')]);
            }
            $lines = $locked->items()->whereNull('parent_id')->get()->keyBy('id');
            $items ??= self::remaining($lines->values()->all());
            $requestedQty = [];
            foreach ($items as $row) {
                $qty = (int) $row['quantity'];
                if ($qty <= 0) {
                    continue;
                }
                $id = (int) $row['order_item_id'];
                $requestedQty[$id] = ($requestedQty[$id] ?? 0) + $qty;
            }
            $rows = [];
            foreach ($requestedQty as $id => $qty) {
                /** @var OrderItem|null $item */
                $item = $lines->get($id);
                if ($item === null || $qty > $item->unfulfilled()) {
                    throw ValidationException::withMessages(['items' => __('A quantity is more than is left to ship.')]);
                }
                $rows[] = ['order_item_id' => $item->id, 'quantity' => $qty];
                $item->increment('fulfilled_quantity', $qty);
            }
            if ($rows === []) {
                throw ValidationException::withMessages(['items' => __('Choose what is in this parcel.')]);
            }
            $courier = $details['courier'] ?? null;
            $preset = $courier !== null && $courier !== '' ? $this->couriers->get($courier) : null;
            $tracking = isset($details['tracking_number']) ? trim((string) $details['tracking_number']) : null;
            $shipment = Shipment::query()->create([
                'order_id' => $locked->id,
                'courier' => $preset !== null ? $courier : null,
                'courier_name' => $preset['name'] ?? ($details['courier_name'] ?? null),
                'service' => $details['service'] ?? null,
                'tracking_number' => $tracking ?: null,
                'tracking_url' => $this->couriers->trackingUrl($preset !== null ? $courier : null, $tracking),
                'status' => 'shipped',
                'items' => $rows,
                'cost' => $details['cost'] ?? null,
                'shipped_at' => now(),
                'created_by' => $actor->userId,
            ]);
            $this->refreshStatus($locked);
            // A shipment on a pickup order is the hand-over at the counter (MarkPickedUp).
            $text = $locked->isPickup()
                ? Timeline::text('commerce::orders.timeline.picked_up', ['location' => $shipment->courier_name ?? '—'])
                : Timeline::text('commerce::orders.timeline.shipment', ['courier' => $shipment->courier_name ?? '—'])->then($tracking ? " ({$tracking})" : '');
            $this->timeline->record($locked, 'shipment', $text,
                ['shipment_id' => $shipment->id], $actor, 'customer');

            return $shipment;
        });
        $order->refresh();
        DB::afterCommit(fn () => ShipmentCreated::dispatch($order, $shipment));

        return $shipment;
    }

    /**
     * Every line's units still to ship, as shipment rows.
     *
     * @param  list<OrderItem>  $lines  top-level lines
     * @return list<array{order_item_id: int, quantity: int}>
     */
    public static function remaining(array $lines): array
    {
        $rows = [];
        foreach ($lines as $line) {
            if ($line->parent_id === null && $line->unfulfilled() > 0) {
                $rows[] = ['order_item_id' => (int) $line->id, 'quantity' => $line->unfulfilled()];
            }
        }

        return $rows;
    }

    /** Shipped when every shippable line is fully sent, partially when some is. */
    public function refreshStatus(Order $order): void
    {
        $lines = $order->items()->whereNull('parent_id')->where('requires_shipping', true)->get();
        $left = $lines->sum(fn (OrderItem $i) => $i->unfulfilled());
        $sent = $lines->sum('fulfilled_quantity');
        $order->forceFill([
            'fulfillment_status' => $lines->isEmpty() ? OrderStatus::NOT_REQUIRED : ($left === 0 ? OrderStatus::SHIPPED : ($sent > 0 ? OrderStatus::PARTIALLY_SHIPPED : OrderStatus::UNFULFILLED)),
            'version' => $order->version + 1,
        ])->save();
    }
}
