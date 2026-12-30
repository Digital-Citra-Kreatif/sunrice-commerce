<?php

declare(strict_types=1);

namespace Sunrice\Commerce\Orders;

use Illuminate\Support\Carbon;
use Sunrice\Commerce\Support\StoreTime;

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

    /**
     * The badge tone of every order, payment and shipping status: `ok` for good or done, `warning` while someone
     * at the store has something to do or the money is awaited, `error` for what failed. The rest is neutral: it waits
     * for the customer (a sent quote), or ended the way someone chose (cancelled, refunded, declined, expired).
     */
    public const TONES = [
        self::COMPLETED => 'ok', self::PAID => 'ok', self::SHIPPED => 'ok', self::ACCEPTED => 'ok',
        self::PENDING => 'warning', self::ON_HOLD => 'warning', self::PROCESSING => 'warning', self::REQUESTED => 'warning',
        self::UNPAID => 'warning', self::PARTIALLY_PAID => 'warning', self::AWAITING_CONFIRMATION => 'warning',
        self::UNFULFILLED => 'warning', self::PARTIALLY_SHIPPED => 'warning',
        self::FAILED => 'error',
    ];

    public static function tone(string $status): string
    {
        return self::TONES[$status] ?? 'neutral';
    }

    /**
     * An order's three tones. Once it is over (cancelled, refunded…) nobody waits for its payment or shipping any more.
     *
     * @return array{status: string, payment: string, fulfillment: string}
     */
    public static function tonesOf(Models\Order $order): array
    {
        $over = in_array($order->status, [self::CANCELLED, self::REFUNDED, self::FAILED, self::DECLINED, self::EXPIRED], true);
        $rest = fn (string $status): string => $over && self::tone($status) === 'warning' ? 'neutral' : self::tone($status);

        return ['status' => self::tone($order->status), 'payment' => $rest($order->payment_status), 'fulfillment' => $rest($order->fulfillment_status)];
    }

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
    /**
     * Who cancelled the order, for shoppers: by = customer, store (staff or an AI tool on their behalf) or
     * automatic (the system or a payment gateway, e.g. payment not received in time), at, and reason: the
     * customer's own reason only (staff reasons can be internal). Null unless the order is cancelled.
     *
     * @return array{by: string, at: Carbon|null, reason: string|null, unpaid: bool}|null
     */
    public static function shopperCancellation(Models\Order $order): ?array
    {
        if ($order->status !== self::CANCELLED) {
            return null;
        }
        $event = Models\OrderEvent::query()->where('order_id', $order->id)->where('type', 'status')
            ->latest('id')->get()->first(fn (Models\OrderEvent $e): bool => (($e->data ?? [])['to'] ?? null) === self::CANCELLED);
        $source = $event === null ? 'system' : (string) ($event->source ?? 'system');
        $by = match ($source) {
            // Actor::customer() records the shopper's own actions as `storefront`.
            'customer', 'storefront' => 'customer',
            'admin', 'ai' => 'store',
            default => 'automatic',
        };
        $reason = $by === 'customer' && $event !== null ? trim((string) (($event->data ?? [])['reason'] ?? '')) : '';
        $defaults = [__('commerce::orders.timeline.customer_cancelled', [], 'en'), __('commerce::orders.timeline.customer_cancelled', [], 'id'), __('commerce::orders.timeline.customer_cancelled')];

        return [
            'by' => $by,
            'at' => $event === null ? null : $event->created_at,
            'reason' => $reason !== '' && ! in_array($reason, $defaults, true) ? $reason : null,
            'unpaid' => in_array($order->payment_status, [self::UNPAID, self::AWAITING_CONFIRMATION, self::PAYMENT_FAILED], true),
        ];
    }

    /** One line for shoppers: "Cancelled by you on 5 December 2026", or null. */
    public static function shopperCancellationText(Models\Order $order): ?string
    {
        $c = self::shopperCancellation($order);
        if ($c === null) {
            return null;
        }
        $key = $c['by'] === 'automatic' && $c['unpaid'] ? 'automatic_unpaid' : $c['by'];
        $text = (string) __("commerce::orders.cancellation.{$key}", ['date' => StoreTime::date($c['at'])]);
        if ($c['at'] === null) {
            $text = (string) __("commerce::orders.cancellation.{$key}_undated");
        }

        return $c['reason'] !== null ? $text.' '.__('commerce::orders.cancellation.reason', ['reason' => $c['reason']]) : $text;
    }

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
