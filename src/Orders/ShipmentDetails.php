<?php

declare(strict_types=1);

namespace Sunrice\Commerce\Orders;

use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\Lang;
use Sunrice\Commerce\Orders\Models\Order;
use Sunrice\Commerce\Orders\Models\OrderItem;
use Sunrice\Commerce\Orders\Models\Shipment;
use Sunrice\Commerce\Shipping\Couriers;
use Sunrice\Commerce\Support\Address;
use Sunrice\Commerce\Support\MoneyFormatter;

/**
 * Everything known about an order's parcels, in one shape for the admin order page, the storefront order page and
 * My Account (partials.order-shipments): courier and service, tracking (number, link, the carrier's last status),
 * status and dates, the cost, who receives it and where, and which items (and how many of each) are in it.
 * Recipient and address come from the order (a parcel has none of its own); a pickup hand-over has neither.
 */
class ShipmentDetails
{
    public const STATUSES = ['shipped', 'in_transit', 'delivered', 'returned', 'cancelled'];

    public function __construct(protected Couriers $couriers, protected MoneyFormatter $money) {}

    /**
     * @param  bool  $withCancelled  false: leave cancelled parcels out (the shopper's view)
     * @return list<array{id: int, position: int, courier: string|null, courier_key: string|null, service: string|null,
     *     tracking_number: string|null, tracking_url: string|null, tracking_status: string|null, tracking_checked_at: Carbon|null,
     *     tracking_history: list<array{at: string, status: string, location: string|null}>,
     *     status: string, status_label: string, cost: int|null, cost_formatted: string|null,
     *     shipped_at: Carbon|null, delivered_at: Carbon|null, pickup: bool,
     *     recipient: array{name: string|null, phone: string|null}|null, address: string|null, method: string|null,
     *     items: list<array{order_item_id: int, name: string, variant: string|null, sku: string|null, quantity: int, ordered: int|null}>,
     *     units: int}>
     */
    public function for(Order $order, bool $withCancelled = true): array
    {
        $order->loadMissing(['shipments', 'items']);
        $lines = $order->items->keyBy('id');
        $presets = $this->couriers->all();
        $pickup = $order->isPickup();
        $address = $pickup ? null : $order->shippingAddress();
        $method = filled($order->shipping_method['label'] ?? null) ? (string) $order->shipping_method['label'] : null;
        $rows = [];
        foreach ($order->shipments->sortBy('id')->values() as $index => $shipment) {
            /** @var Shipment $shipment */
            if (! $withCancelled && $shipment->status === 'cancelled') {
                continue;
            }
            $items = [];
            foreach ((array) $shipment->items as $row) {
                $id = (int) $row['order_item_id'];
                $line = $lines->get($id);
                $items[] = [
                    'order_item_id' => $id,
                    'name' => $line instanceof OrderItem ? $line->name : __('commerce::orders.shipment.removed_item'),
                    'variant' => $line?->variant_title,
                    'sku' => $line?->sku,
                    'quantity' => (int) $row['quantity'],
                    'ordered' => $line?->quantity,
                ];
            }
            $tracking = (array) (((array) $shipment->meta)['tracking'] ?? []);
            $history = array_values(array_map(fn (array $event): array => [
                'at' => (string) ($event['at'] ?? ''), 'status' => (string) ($event['status'] ?? ''), 'location' => isset($event['location']) ? (string) $event['location'] : null,
            ], array_filter((array) ($tracking['history'] ?? []), 'is_array')));
            $rows[] = [
                'id' => $shipment->id,
                'position' => $index + 1,
                'courier' => $shipment->courier_name ?? ($presets[$shipment->courier]['name'] ?? $shipment->courier),
                'courier_key' => $shipment->courier,
                'service' => $shipment->service,
                'tracking_number' => $shipment->tracking_number,
                'tracking_url' => $shipment->tracking_url,
                'tracking_status' => filled($tracking['status'] ?? null) ? self::carrierStatus((string) $tracking['status']) : null,
                'tracking_checked_at' => filled($tracking['checked_at'] ?? null) ? Carbon::parse((string) $tracking['checked_at']) : null,
                'tracking_history' => $history,
                'status' => $shipment->status,
                'status_label' => self::statusLabel($shipment->status, $pickup),
                'cost' => $shipment->cost,
                'cost_formatted' => $shipment->cost !== null ? $this->money->format((int) $shipment->cost) : null,
                'shipped_at' => $shipment->shipped_at,
                'delivered_at' => $shipment->delivered_at,
                'pickup' => $pickup,
                'recipient' => $address !== null ? ['name' => $address->get('name'), 'phone' => $address->get('phone')] : null,
                'address' => $address !== null ? self::street($address, $order->locale) : null,
                'method' => $method,
                'items' => $items,
                'units' => array_sum(array_column($items, 'quantity')),
            ];
        }

        return $rows;
    }

    /**
     * Units shipped and still to ship over the lines that need shipping ("3 of 10 shipped").
     *
     * @return array{shipped: int, total: int, left: int}
     */
    public function progress(Order $order): array
    {
        $order->loadMissing('items');
        $lines = $order->items->whereNull('parent_id')->where('requires_shipping', true);
        // Refunded units are neither shipped nor left: "2 of 2" after one of three was refunded before dispatch.
        $total = (int) $lines->sum(fn (OrderItem $line) => max(0, $line->quantity - $line->refunded_quantity));
        $shipped = (int) $lines->sum('fulfilled_quantity');

        return ['shipped' => $shipped, 'total' => max($total, $shipped), 'left' => (int) $lines->sum(fn (OrderItem $line) => $line->unfulfilled())];
    }

    /** A parcel status in words ("In transit"); a pickup hand-over says "Picked up". */
    /** A carrier's status as people read it: our own words for the statuses we know, "dropping_off" as "Dropping off". */
    public static function carrierStatus(string $status): string
    {
        $key = 'commerce::orders.shipment_status.'.strtolower($status);
        if (preg_match('/^[a-z_]+$/i', $status) === 1 && Lang::has($key)) {
            return __($key);
        }

        return preg_match('/^[a-z]+(_[a-z]+)+$/', $status) === 1 ? ucfirst(str_replace('_', ' ', $status)) : $status;
    }

    public static function statusLabel(string $status, bool $pickup = false): string
    {
        if ($pickup && in_array($status, ['shipped', 'delivered'], true)) {
            return __('commerce::orders.shipment_status.picked_up');
        }

        return in_array($status, self::STATUSES, true) ? __('commerce::orders.shipment_status.'.$status) : ucfirst(str_replace('_', ' ', $status));
    }

    /** The address without the recipient's name and phone (they are shown apart). */
    protected static function street(Address $address, ?string $locale): string
    {
        return Address::fromArray([...$address->toArray(), 'name' => null, 'phone' => null])->format($locale);
    }
}
