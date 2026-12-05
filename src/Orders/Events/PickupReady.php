<?php

declare(strict_types=1);

namespace Sunrice\Commerce\Orders\Events;

use Illuminate\Foundation\Events\Dispatchable;
use Sunrice\Commerce\Orders\Models\Order;

/** Staff marked a pickup order ready to collect (MarkReadyForPickup). Sends the order_ready_for_pickup email. */
class PickupReady
{
    use Dispatchable;

    public function __construct(public Order $order) {}
}
