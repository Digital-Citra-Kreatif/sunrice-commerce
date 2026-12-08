<?php

declare(strict_types=1);

namespace Sunrice\Commerce\Loyalty\Listeners;

use Sunrice\Commerce\Loyalty\GiftCards;
use Sunrice\Commerce\Notifications\Notifier;
use Sunrice\Commerce\Orders\Events\OrderPaid;

/**
 * A paid order's gift card lines become codes: all of them emailed to the customer ("gift_card_issued"),
 * and each one with a recipient to that person too ("gift_card_received"). Once per line.
 */
class IssueGiftCards
{
    // Octane: the event dispatcher builds listeners in the worker's long-lived container, so per-request
    // services (settings, features, the cart …) are looked up when the listener runs, never kept.

    public function handle(OrderPaid $event): void
    {
        // Issued even when Loyalty points was switched off after the order was placed: the customer paid
        // for the card, and its code becomes points once the module is back (buying one needs it on).
        $cards = app(GiftCards::class)->issueFor($event->order);
        foreach ($cards as $card) {
            app(GiftCards::class)->send($card);
        }
        if ($cards !== []) {
            app(Notifier::class)->send('gift_card_issued', $event->order->fresh(), ['gift_cards' => $cards]);
        }
    }
}
