<?php

declare(strict_types=1);

namespace Sunrice\Commerce\Loyalty\Listeners;

use Sunrice\Commerce\Loyalty\Loyalty;
use Sunrice\Commerce\Orders\Events\OrderCompleted;

/** A completed order earns its points (once). */
class EarnPoints
{
    // Octane: the event dispatcher builds listeners in the worker's long-lived container, so per-request
    // services (settings, features, the cart …) are looked up when the listener runs, never kept.

    public function handle(OrderCompleted $event): void
    {
        app(Loyalty::class)->earn($event->order->fresh() ?? $event->order);
    }
}
