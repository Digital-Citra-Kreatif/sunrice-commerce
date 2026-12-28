<?php

declare(strict_types=1);

namespace Sunrice\Commerce\Notifications;

use Illuminate\Events\Dispatcher;
use Sunrice\Commerce\Catalog\Models\StockMovement;
use Sunrice\Commerce\Digital\Events\DownloadsGranted;
use Sunrice\Commerce\Inventory\Events\StockLow;
use Sunrice\Commerce\Inventory\Events\StockOut;
use Sunrice\Commerce\Orders\Events\DepositPaid;
use Sunrice\Commerce\Orders\Events\OrderCancelled;
use Sunrice\Commerce\Orders\Events\OrderCompleted;
use Sunrice\Commerce\Orders\Events\OrderEdited;
use Sunrice\Commerce\Orders\Events\OrderFailed;
use Sunrice\Commerce\Orders\Events\OrderNoteAdded;
use Sunrice\Commerce\Orders\Events\OrderPaid;
use Sunrice\Commerce\Orders\Events\OrderPlaced;
use Sunrice\Commerce\Orders\Events\OrderRefunded;
use Sunrice\Commerce\Orders\Events\PaymentLinkRequested;
use Sunrice\Commerce\Orders\Events\PickupReady;
use Sunrice\Commerce\Orders\Events\QuoteRequested;
use Sunrice\Commerce\Orders\Events\QuoteSent;
use Sunrice\Commerce\Orders\Events\ShipmentCreated;
use Sunrice\Commerce\Payments\Events\PaymentAfterCancellation;
use Sunrice\Commerce\Payments\Events\PaymentConfirmationRejected;
use Sunrice\Commerce\Payments\Events\PaymentConfirmationSubmitted;

/** Which event sends which email (each one can be switched off in Settings → Emails). */
class SendStoreEmails
{
    // Octane: the event dispatcher builds listeners in the worker's long-lived container, so per-request
    // services (settings, features, the cart …) are looked up when the listener runs, never kept.

    public function subscribe(Dispatcher $events): void
    {
        $events->listen(OrderPlaced::class, function (OrderPlaced $e): void {
            app(Notifier::class)->send('order_received', $e->order, ['occurrence_id' => 'order:'.$e->order->id]);
            app(Notifier::class)->send('staff_new_order', $e->order, ['occurrence_id' => 'order:'.$e->order->id]);
        });
        $events->listen(QuoteRequested::class, function (QuoteRequested $e): void {
            app(Notifier::class)->send('quote_received', $e->order, ['occurrence_id' => 'order:'.$e->order->id]);
            app(Notifier::class)->send('staff_new_quote', $e->order, ['occurrence_id' => 'order:'.$e->order->id]);
        });
        $events->listen(QuoteSent::class, fn (QuoteSent $e) => app(Notifier::class)->send('quote_ready', $e->order));
        $events->listen(OrderPaid::class, function (OrderPaid $e): void {
            // An order that costs nothing was "paid" when placed: the order email says it all.
            if ($e->order->total > 0) {
                app(Notifier::class)->send('payment_received', $e->order, ['occurrence_id' => 'paid:'.$e->order->id]);
            }
        });
        // A deposit is a payment received too (the summary shows the balance and its due date).
        $events->listen(DepositPaid::class, fn (DepositPaid $e) => app(Notifier::class)->send('payment_received', $e->order, ['occurrence_id' => 'deposit:'.$e->payment->id]));
        $events->listen(PaymentAfterCancellation::class, fn (PaymentAfterCancellation $e) => app(Notifier::class)->send('staff_paid_after_cancel', $e->order, ['occurrence_id' => 'payment:'.$e->payment->id]));
        $events->listen(PaymentConfirmationSubmitted::class, function (PaymentConfirmationSubmitted $e): void {
            app(Notifier::class)->send('payment_confirmation_received', $e->confirmation->order, ['occurrence_id' => 'confirmation:'.$e->confirmation->id]);
            app(Notifier::class)->send('staff_payment_confirmation', $e->confirmation->order, ['confirmation' => $e->confirmation, 'occurrence_id' => 'confirmation:'.$e->confirmation->id]);
        });
        $events->listen(PaymentConfirmationRejected::class, fn (PaymentConfirmationRejected $e) => app(Notifier::class)->send('payment_rejected', $e->confirmation->order,
            ['reason' => $e->confirmation->review_note, 'occurrence_id' => 'confirmation:'.$e->confirmation->id]));
        $events->listen(ShipmentCreated::class, function (ShipmentCreated $e): void {
            // A pickup order's "shipment" is the customer collecting it: nothing is on its way.
            if (! $e->order->isPickup()) {
                app(Notifier::class)->send('order_shipped', $e->order, ['shipment' => $e->shipment, 'occurrence_id' => 'shipment:'.$e->shipment->id]);
            }
        });
        $events->listen(PickupReady::class, fn (PickupReady $e) => app(Notifier::class)->send('order_ready_for_pickup', $e->order));
        $events->listen(OrderCompleted::class, fn (OrderCompleted $e) => app(Notifier::class)->send('order_completed', $e->order, ['occurrence_id' => 'order:'.$e->order->id]));
        $events->listen(OrderCancelled::class, function (OrderCancelled $e): void {
            app(Notifier::class)->send('order_cancelled', $e->order, ['reason' => $e->reason]);
            app(Notifier::class)->send('staff_order_cancelled', $e->order, ['reason' => $e->reason, 'by' => $e->actor->source]);
        });
        $events->listen(OrderRefunded::class, fn (OrderRefunded $e) => app(Notifier::class)->send('order_refunded', $e->order, ['refund' => $e->refund, 'occurrence_id' => 'refund:'.$e->refund->id]));
        $events->listen(OrderNoteAdded::class, function (OrderNoteAdded $e): void {
            if ($e->note->visibility === 'customer' && $e->note->type === 'note') {
                app(Notifier::class)->send('customer_note', $e->order, ['note' => $e->note->message, 'occurrence_id' => 'note:'.$e->note->id]);
            }
        });
        $events->listen(OrderEdited::class, function (OrderEdited $e): void {
            if ($e->notify) {
                app(Notifier::class)->send('order_updated', $e->order, ['changes' => $e->changes]);
            }
        });
        $events->listen(OrderFailed::class, fn (OrderFailed $e) => app(Notifier::class)->send('payment_failed', $e->order));
        $events->listen(PaymentLinkRequested::class, fn (PaymentLinkRequested $e) => app(Notifier::class)->send('payment_link', $e->order));
        $events->listen(DownloadsGranted::class, fn (DownloadsGranted $e) => app(Notifier::class)->send('downloads_ready', $e->order, [
            'grants' => $e->grants,
            'occurrence_id' => $e->resent ? null : 'grants:'.implode(',', collect($e->grants)->pluck('id')->sort()->all()),
        ]));
        // The stock movement that crossed the line (0.6.130): the email names the order or the staff change behind it.
        $events->listen(StockLow::class, fn (StockLow $e) => app(Notifier::class)->send('staff_low_stock', $e->variant, self::stockContext($e->variant->id, $e->after)));
        $events->listen(StockOut::class, fn (StockOut $e) => app(Notifier::class)->send('staff_out_of_stock', $e->variant, self::stockContext($e->variant->id, $e->after)));
    }

    /** @return array{quantity?: int, movement?: int} */
    protected static function stockContext(int $variantId, ?int $after): array
    {
        $movement = StockMovement::query()->where('variant_id', $variantId)->latest('id')->value('id');

        return array_filter(['quantity' => $after, 'movement' => is_numeric($movement) ? (int) $movement : null], fn ($v) => $v !== null);
    }
}
