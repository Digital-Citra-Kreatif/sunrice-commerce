<?php

declare(strict_types=1);

namespace Sunrice\Commerce\Orders;

use Illuminate\Support\Carbon;
use Sunrice\Commerce\Orders\Models\Order;
use Sunrice\Commerce\Orders\Models\Shipment;

/**
 * The order page's step tracker (0.6.111): where an order is, in the shopper's words.
 *
 * - delivery: Placed → Paid → Preparing → Shipped → Delivered
 * - pickup: Placed → Paid → Preparing → Ready for pickup → Picked up
 * - nothing to ship (digital): Placed → Paid → Completed
 * - pay on delivery (cod) has no Paid step before delivery.
 *
 * Each step is done, current or todo; done steps carry their date when the order knows it.
 * Cancelled, failed, expired and refunded orders get no tracker (null): their state is the
 * news, shown as a status line (OrderStatus::shopperLabel() + shopperCancellationText()).
 * Quotes get none either.
 */
final class OrderProgress
{
    public const DONE = 'done';

    public const CURRENT = 'current';

    public const TODO = 'todo';

    /**
     * @return list<array{key: string, label: string, state: string, date: Carbon|null}>|null
     */
    public static function steps(Order $order): ?array
    {
        if ($order->isQuote() || in_array($order->status, [OrderStatus::CANCELLED, OrderStatus::FAILED, OrderStatus::REFUNDED, OrderStatus::DECLINED, OrderStatus::EXPIRED], true)) {
            return null;
        }

        $completed = $order->status === OrderStatus::COMPLETED;
        $paid = $order->isPaid();
        $cod = $order->payment_method === 'cod' && ! $paid;
        $shipments = $order->relationLoaded('shipments') ? $order->shipments : $order->shipments()->get();
        $live = $shipments->filter(fn (Shipment $s): bool => $s->status !== 'cancelled');
        $fulfillment = (string) $order->fulfillment_status;
        $shipped = in_array($fulfillment, [OrderStatus::SHIPPED, OrderStatus::PARTIALLY_SHIPPED], true);
        $allShipped = $fulfillment === OrderStatus::SHIPPED;

        $steps = [['placed', true, $order->placed_at]];
        if (! $cod) {
            $steps[] = ['paid', $paid || $completed, $order->paid_at];
        }

        if (! $order->needsShipping()) {
            $steps[] = ['completed', $completed, $order->completed_at];
        } elseif ($order->isPickup()) {
            $ready = $order->readyForPickup() || $allShipped || $completed;
            $steps[] = ['preparing', $ready, null];
            $steps[] = ['ready', $ready, self::date($order->meta('pickup.ready_at'))];
            $steps[] = ['picked_up', $allShipped || $completed, $allShipped ? self::latest($live->pluck('shipped_at')->all()) : null];
        } else {
            $delivered = $completed || ($allShipped && $live->isNotEmpty() && $live->every(fn (Shipment $s): bool => $s->status === 'delivered'));
            $steps[] = ['preparing', $shipped || $completed, null];
            $steps[] = ['shipped', $allShipped || $completed, $allShipped ? self::latest($live->pluck('shipped_at')->all()) : null];
            $steps[] = ['delivered', $delivered, $delivered ? (self::latest($live->pluck('delivered_at')->all()) ?? $order->completed_at) : null];
        }

        // Paid before placing is impossible: a later step can't be done while an earlier one isn't (a
        // shipped but unpaid order shows Paid as current, not done). The first step not done is current.
        $out = [];
        $current = false;
        foreach ($steps as [$key, $done, $date]) {
            $state = self::DONE;
            if (! $done || $current) {
                $state = $current ? self::TODO : self::CURRENT;
                $current = true;
            }
            $label = (string) __('commerce::checkout.order.progress.'.$key);
            if ($state === self::CURRENT && $key === 'shipped' && $fulfillment === OrderStatus::PARTIALLY_SHIPPED) {
                $label = (string) __('commerce::checkout.order.progress.partly_shipped');
            } elseif ($state === self::CURRENT && $key === 'picked_up' && $fulfillment === OrderStatus::PARTIALLY_SHIPPED) {
                $label = (string) __('commerce::checkout.order.progress.partly_picked_up');
            } elseif ($state === self::CURRENT && $key === 'paid' && $order->status === OrderStatus::PENDING) {
                // "Pending payment" / "Awaiting confirmation": the shopper's status, where the order waits.
                $label = OrderStatus::shopperLabel($order);
            } elseif ($state === self::CURRENT && $key === 'paid' && $order->isPartiallyPaid()) {
                $label = OrderStatus::label(OrderStatus::PARTIALLY_PAID, 'payment');
            }
            $out[] = ['key' => $key, 'label' => $label, 'state' => $state, 'date' => $state === self::DONE && $date instanceof Carbon ? $date : null];
        }

        return $out;
    }

    private static function date(mixed $value): ?Carbon
    {
        if ($value instanceof Carbon) {
            return $value;
        }
        if (! is_string($value) || $value === '') {
            return null;
        }
        try {
            return Carbon::parse($value);
        } catch (\Throwable) {
            return null;
        }
    }

    /** @param  array<int, mixed>  $dates */
    private static function latest(array $dates): ?Carbon
    {
        $dates = array_values(array_filter($dates, fn (mixed $d): bool => $d instanceof Carbon));
        if ($dates === []) {
            return null;
        }
        usort($dates, fn (Carbon $a, Carbon $b): int => $b <=> $a);

        return $dates[0];
    }
}
