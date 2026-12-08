<?php

declare(strict_types=1);

namespace Sunrice\Commerce\Loyalty\Listeners;

use Sunrice\Commerce\Loyalty\GiftCards;
use Sunrice\Commerce\Orders\Events\OrderCancelled;
use Sunrice\Commerce\Orders\Events\OrderRefunded;

/**
 * An order cancelled or refunded: the gift cards it bought for what came back stop working (all of them
 * for a cancellation or a full refund). A card already redeemed is taken back too: its points come off
 * the redeemer's wallet (GiftCards::takeBack()), so a refund can't pay out the money and leave the points.
 */
class DisableGiftCards
{
    // Octane: the event dispatcher builds listeners in the worker's long-lived container, so per-request
    // services (settings, features, the cart …) are looked up when the listener runs, never kept.

    public function handle(OrderCancelled|OrderRefunded $event): void
    {
        $order = $event->order->fresh() ?? $event->order;
        if ($event instanceof OrderRefunded) {
            if ($order->refunded_total >= $order->total) {
                app(GiftCards::class)->disableFor($order);

                return;
            }
            foreach ((array) ($event->refund->items ?? []) as $row) {
                if ($row['quantity'] > 0) {
                    app(GiftCards::class)->disableForItem((int) $row['order_item_id'], (int) $row['quantity']);
                }
            }

            return;
        }
        app(GiftCards::class)->disableFor($order);
    }
}
