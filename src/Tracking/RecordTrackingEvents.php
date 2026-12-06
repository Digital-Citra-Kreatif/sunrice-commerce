<?php

declare(strict_types=1);

namespace Sunrice\Commerce\Tracking;

use Illuminate\Support\Facades\Event;
use Sunrice\Account\Events\SignedIn;
use Sunrice\Commerce\Cart\Events\CartItemAdded;
use Sunrice\Commerce\Cart\Events\CartItemRemoved;
use Sunrice\Commerce\Cart\Events\CartItemUpdated;
use Sunrice\Commerce\Cart\Models\CartItem;
use Sunrice\Commerce\Orders\Events\OrderPlaced;
use Sunrice\Commerce\Orders\Events\QuoteRequested;
use Sunrice\Commerce\Orders\Models\Order;

/**
 * Turns the shopper's own actions into tracking events (docs/tracking.md):
 * cart adds/changes/removals, a placed order (add_shipping_info,
 * add_payment_info, purchase — or generate_lead for a quote request or a
 * WhatsApp order) and signing in (login / sign_up). Staff actions (admin
 * orders) and console work record nothing.
 */
final class RecordTrackingEvents
{
    public static function register(): void
    {
        Event::listen(CartItemAdded::class, function (CartItemAdded $event): void {
            $tracker = app(Tracker::class);
            $tracker->recordUsing(fn () => app(Events::class)->addToCart($event->item, self::added($event->item)));
        });
        Event::listen(CartItemUpdated::class, function (CartItemUpdated $event): void {
            $tracker = app(Tracker::class);
            $tracker->recordUsing(function () use ($event): ?array {
                $change = self::added($event->item);

                return $change >= 0 ? app(Events::class)->addToCart($event->item, $change) : app(Events::class)->removeFromCart($event->item, -$change);
            });
        });
        Event::listen(CartItemRemoved::class, function (CartItemRemoved $event): void {
            app(Tracker::class)->recordUsing(fn () => app(Events::class)->removeFromCart($event->item, (int) $event->item->quantity));
        });
        // Built when commerce.js asks for them (Events::deferred()), so placing an order costs no query per line.
        Event::listen(OrderPlaced::class, function (OrderPlaced $event): void {
            if (self::fromShopper($event->order)) {
                app(Tracker::class)->later(['later' => 'order', 'id' => $event->order->id]);
            }
        });
        Event::listen(QuoteRequested::class, function (QuoteRequested $event): void {
            if (self::fromShopper($event->order)) {
                app(Tracker::class)->later(['later' => 'quote', 'id' => $event->order->id]);
            }
        });
        if (class_exists(SignedIn::class)) {
            Event::listen(SignedIn::class, function (SignedIn $event): void {
                app(Tracker::class)->recordUsing(fn () => app(Events::class)->signedIn($event->method));
            });
        }
    }

    /** Units the save added to the line (negative: removed). */
    private static function added(CartItem $item): int
    {
        $before = $item->wasRecentlyCreated ? 0 : (int) ($item->getPrevious()['quantity'] ?? $item->quantity);

        return (int) $item->quantity - $before;
    }

    /** An order the shopper placed in this request on the storefront (not staff in the panel). */
    private static function fromShopper(Order $order): bool
    {
        $route = request()->route()?->getName() ?? '';

        return $order->channel === 'storefront' && str_starts_with($route, 'commerce.') && ! str_starts_with($route, 'commerce.admin');
    }
}
