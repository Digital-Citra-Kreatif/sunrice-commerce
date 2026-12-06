<?php

declare(strict_types=1);

namespace Sunrice\Commerce\Orders\Actions;

use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;
use Sunrice\Commerce\Orders\Actor;
use Sunrice\Commerce\Orders\Events\ShipmentDelivered;
use Sunrice\Commerce\Orders\Models\Order;
use Sunrice\Commerce\Orders\Models\OrderItem;
use Sunrice\Commerce\Orders\Models\Shipment;
use Sunrice\Commerce\Orders\Timeline;
use Sunrice\Commerce\Shipping\Couriers;

/** Correct a shipment's courier or tracking, or mark it delivered. */
class UpdateShipment
{
    public function __construct(protected Couriers $couriers, protected Timeline $timeline) {}

    /** @param  array{courier?: string|null, courier_name?: string|null, service?: string|null, tracking_number?: string|null, status?: string|null}  $details */
    public function handle(Shipment $shipment, array $details, Actor $actor): Shipment
    {
        $updated = DB::transaction(function () use ($shipment, $details, $actor): Shipment {
            /** @var Order $lockedOrder */
            $lockedOrder = Order::withTrashed()->whereKey($shipment->order_id)->lockForUpdate()->firstOrFail();
            /** @var Shipment $locked */
            $locked = Shipment::query()->whereKey($shipment->id)->lockForUpdate()->firstOrFail();

            if (in_array($locked->status, ['delivered', 'cancelled'], true)) {
                throw ValidationException::withMessages(['status' => __('A delivered or cancelled shipment can\'t be changed.')]);
            }

            $courier = array_key_exists('courier', $details) ? $details['courier'] : $locked->courier;
            $preset = $courier ? $this->couriers->get($courier) : null;
            $tracking = array_key_exists('tracking_number', $details) ? (trim((string) $details['tracking_number']) ?: null) : $locked->tracking_number;
            $nextStatus = in_array($details['status'] ?? null, ['shipped', 'in_transit', 'returned', 'cancelled'], true) ? (string) $details['status'] : $locked->status;

            if ($nextStatus === 'cancelled') {
                $orderItems = $lockedOrder->items()->whereNull('parent_id')->get()->keyBy('id');
                foreach ((array) ($locked->items ?? []) as $row) {
                    /** @var OrderItem|null $item */
                    $item = $orderItems->get($row['order_item_id']);
                    $qty = $row['quantity'];
                    if ($item !== null && $qty > 0) {
                        $item->forceFill(['fulfilled_quantity' => max(0, $item->fulfilled_quantity - $qty)])->save();
                    }
                }
                app(CreateShipment::class)->refreshStatus($lockedOrder);
            }

            $locked->fill([
                'courier' => $preset !== null ? $courier : null,
                'courier_name' => $preset['name'] ?? ($details['courier_name'] ?? $locked->courier_name),
                'service' => $details['service'] ?? $locked->service,
                'tracking_number' => $tracking,
                'tracking_url' => $this->couriers->trackingUrl($preset !== null ? $courier : null, $tracking),
                'status' => $nextStatus,
            ])->save();

            $this->timeline->record($lockedOrder, 'shipment', Timeline::text('commerce::orders.timeline.shipment_updated')->then($tracking ? " ({$tracking})" : ''), ['shipment_id' => $locked->id], $actor);

            return $locked;
        });

        $shipment->setRawAttributes($updated->getAttributes(), true);

        return $shipment;
    }

    public function delivered(Shipment $shipment, Actor $actor): Shipment
    {
        $saved = DB::transaction(function () use ($shipment, $actor): ?Shipment {
            /** @var Order $lockedOrder */
            $lockedOrder = Order::withTrashed()->whereKey($shipment->order_id)->lockForUpdate()->firstOrFail();
            /** @var Shipment $locked */
            $locked = Shipment::query()->whereKey($shipment->id)->lockForUpdate()->firstOrFail();

            if ($locked->status === 'cancelled') {
                throw ValidationException::withMessages(['status' => __('A cancelled shipment can\'t be marked delivered.')]);
            }
            if ($locked->status === 'delivered') {
                $shipment->setRawAttributes($locked->getAttributes(), true);

                return null;
            }

            $locked->forceFill(['status' => 'delivered', 'delivered_at' => now()])->save();
            $this->timeline->record($lockedOrder, 'shipment', Timeline::text('commerce::orders.timeline.delivered'), ['shipment_id' => $locked->id], $actor, 'customer');

            return $locked;
        });

        if ($saved !== null) {
            $shipment->setRawAttributes($saved->getAttributes(), true);
            DB::afterCommit(fn () => ShipmentDelivered::dispatch($saved->order, $saved));
        }

        return $shipment;
    }
}
