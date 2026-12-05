<?php

declare(strict_types=1);

namespace Sunrice\Commerce\Orders;

/**
 * The three states of an order (status, payment, fulfilment) and the
 * quote statuses, with their labels (commerce::orders.status.*).
 */
final class OrderStatus
{
    // Order status
    public const PENDING = 'pending';

    public const ON_HOLD = 'on_hold';

    public const PROCESSING = 'processing';

    public const COMPLETED = 'completed';

    public const CANCELLED = 'cancelled';

    public const REFUNDED = 'refunded';

    public const FAILED = 'failed';

    // Quote status
    public const REQUESTED = 'requested';

    public const QUOTED = 'quoted';

    public const ACCEPTED = 'accepted';

    public const DECLINED = 'declined';

    public const EXPIRED = 'expired';

    // Payment status
    public const UNPAID = 'unpaid';

    public const AWAITING_CONFIRMATION = 'awaiting_confirmation';

    public const PAID = 'paid';

    /** A deposit was paid; the balance is still due. */
    public const PARTIALLY_PAID = 'partially_paid';

    public const PARTIALLY_REFUNDED = 'partially_refunded';

    public const PAYMENT_REFUNDED = 'refunded';

    public const PAYMENT_FAILED = 'failed';

    // Fulfilment status
    public const UNFULFILLED = 'unfulfilled';

    public const PARTIALLY_SHIPPED = 'partially_shipped';

    public const SHIPPED = 'shipped';

    public const NOT_REQUIRED = 'not_required';

    /** Not a fulfilment status: a pickup order staff marked ready (order meta pickup.ready_at), shown to shoppers. */
    public const READY_FOR_PICKUP = 'ready_for_pickup';

    public const ORDER_STATUSES = [self::PENDING, self::ON_HOLD, self::PROCESSING, self::COMPLETED, self::CANCELLED, self::REFUNDED, self::FAILED];

    public const QUOTE_STATUSES = [self::REQUESTED, self::QUOTED, self::ACCEPTED, self::DECLINED, self::EXPIRED, self::CANCELLED];

    public const PAYMENT_STATUSES = [self::UNPAID, self::AWAITING_CONFIRMATION, self::PARTIALLY_PAID, self::PAID, self::PARTIALLY_REFUNDED, self::PAYMENT_REFUNDED, self::PAYMENT_FAILED];

    public const FULFILLMENT_STATUSES = [self::UNFULFILLED, self::PARTIALLY_SHIPPED, self::SHIPPED, self::NOT_REQUIRED];

    public static function label(string $status, string $kind = 'status'): string
    {
        $key = "commerce::orders.{$kind}.{$status}";
        $label = __($key);

        return $label === $key ? ucfirst(str_replace('_', ' ', $status)) : (string) $label;
    }

    /**
     * The status a shopper sees: a pending order whose payment the store still has to check reads
     * "Awaiting confirmation" (the payment's state), not "Pending payment". Used for the status pill
     * class (commerce-status--{key}) and label on the order page, account order and order lists.
     */
    public static function shopperStatus(Models\Order $order): string
    {
        return $order->status === self::PENDING && $order->payment_status === self::AWAITING_CONFIRMATION
            ? self::AWAITING_CONFIRMATION
            : (string) $order->status;
    }

    public static function shopperLabel(Models\Order $order): string
    {
        $status = self::shopperStatus($order);

        return $status === self::AWAITING_CONFIRMATION ? self::label($status, 'payment') : self::label($status);
    }

    /**
     * The Payment row for shoppers: the payment method, preceded by the payment state only when it
     * says something the status doesn't (paid, deposit paid, refunded, failed). Unpaid and awaiting
     * confirmation are already in the status.
     */
    public static function shopperPayment(Models\Order $order): string
    {
        $method = trim((string) $order->payment_method_title);
        $state = (string) $order->payment_status;
        $quiet = in_array($state, [self::UNPAID, self::AWAITING_CONFIRMATION], true) || $order->payment_method === 'whatsapp';

        if ($method === '') {
            return self::label($state, 'payment');
        }

        return $quiet ? $method : self::label($state, 'payment').' · '.$method;
    }

    /**
     * The delivery row for shoppers, or null when there is nothing to tell (nothing ships, or the
     * order was cancelled, failed or refunded before anything left). Pickup orders (order meta
     * "pickup") get a Pickup row instead of "Shipping: Unfulfilled": preparing (after payment while
     * unpaid), ready for pickup (staff marked it, meta pickup.ready_at), partly / picked up; the
     * location name follows while it's still to collect. Shipping orders read not shipped yet,
     * preparing, partly shipped, shipped. Labels: commerce::orders.shopper_fulfillment.*.
     *
     * @return array{label: string, state: string, text: string}|null label: the row's title,
     *                                                                state: a CSS-friendly key
     */
    public static function shopperFulfillment(Models\Order $order): ?array
    {
        if ($order->isQuote() || ! $order->needsShipping()) {
            return null;
        }
        $status = (string) $order->status;
        $fulfillment = (string) $order->fulfillment_status;
        if ($fulfillment === self::UNFULFILLED && in_array($status, [self::CANCELLED, self::FAILED, self::REFUNDED, self::DECLINED, self::EXPIRED], true)) {
            return null;
        }

        $pickup = $order->isPickup();
        $state = match (true) {
            $fulfillment === self::SHIPPED => $pickup ? 'picked_up' : 'shipped',
            $fulfillment === self::PARTIALLY_SHIPPED => $pickup ? 'partly_picked_up' : 'partly_shipped',
            $pickup && $order->readyForPickup() => self::READY_FOR_PICKUP,
            $status === self::PENDING => $pickup ? 'pickup_after_payment' : 'not_shipped',
            default => $pickup ? 'pickup_preparing' : 'preparing',
        };
        $text = (string) __('commerce::orders.shopper_fulfillment.'.$state);
        $place = $pickup ? trim((string) $order->meta('pickup.name')) : '';
        if ($place !== '' && in_array($state, ['pickup_preparing', 'pickup_after_payment', self::READY_FOR_PICKUP], true)) {
            $text .= ' · '.$place;
        }

        return [
            'label' => (string) __($pickup ? 'commerce::checkout.order.pickup' : 'commerce::checkout.order.fulfillment'),
            'state' => $state,
            'text' => $text,
        ];
    }

    /**
     * @param  array<int, string>  $statuses
     * @return array<int, array{value: string, label: string}>
     */
    public static function options(array $statuses, string $kind = 'status'): array
    {
        return array_map(fn (string $s) => ['value' => $s, 'label' => self::label($s, $kind)], $statuses);
    }
}
