<?php

declare(strict_types=1);

namespace Sunrice\Commerce\Documents;

use Sunrice\Commerce\Features\Features;
use Sunrice\Commerce\Orders\Events\OrderPaid;
use Sunrice\Commerce\Orders\Events\OrderPlaced;
use Sunrice\Commerce\Settings\StoreSettings;

/** Gives an order its invoice number when it is placed or paid (documents.invoice_assigned_on). */
class AssignInvoiceNumber
{
    // Octane: the event dispatcher builds listeners in the worker's long-lived container, so per-request
    // services (settings, features, the cart …) are looked up when the listener runs, never kept.

    public function handle(OrderPlaced|OrderPaid $event): void
    {
        $on = (string) app(StoreSettings::class)->get('documents.invoice_assigned_on', 'placed');
        if (! app(Features::class)->active('documents') || $event->order->isQuote() || ($on === 'paid') !== ($event instanceof OrderPaid)) {
            return;
        }
        app(Documents::class)->invoiceNumber($event->order);
    }
}
