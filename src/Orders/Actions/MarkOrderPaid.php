<?php

declare(strict_types=1);

namespace Sunrice\Commerce\Orders\Actions;

use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\DB;
use Sunrice\Commerce\Orders\Actor;
use Sunrice\Commerce\Orders\Models\Order;
use Sunrice\Commerce\Orders\OrderStatus;
use Sunrice\Commerce\Payments\Actions\RecordPaymentResult;
use Sunrice\Commerce\Payments\Models\Payment;
use Sunrice\Commerce\Payments\PaymentResult;
use Sunrice\Commerce\Support\DomainException;

/**
 * Staff mark an order paid without a confirmation (a transfer seen in the
 * bank app, cash on delivery collected): the open payment, or a new
 * manual one, is recorded paid with the reference, date and account.
 */
class MarkOrderPaid
{
    public function __construct(protected RecordPaymentResult $record) {}

    /** @throws DomainException */
    public function handle(Order $order, Actor $actor, ?string $reference = null, ?Carbon $paidAt = null, ?string $account = null): Payment
    {
        $payment = DB::transaction(function () use ($order, $actor, $reference, $paidAt, $account): Payment {
            Payment::query()->where('order_id', $order->id)->orderBy('id')->lockForUpdate()->get();
            /** @var Order $locked */
            $locked = Order::withTrashed()->whereKey($order->id)->lockForUpdate()->firstOrFail();

            if (
                $locked->isQuote()
                || $locked->trashed()
                || $locked->status === OrderStatus::CANCELLED
                || (! $locked->isUnpaid() && ! $locked->isPartiallyPaid())
                || $locked->total <= 0
                || $locked->balanceDue() <= 0
            ) {
                throw new DomainException('This order has nothing left to pay.');
            }

            $payment = $locked->payments()->whereIn('status', ['pending', 'awaiting_confirmation', 'failed', 'expired'])->reorder('id', 'desc')->first()
                ?? Payment::query()->create([
                    'order_id' => $locked->id, 'method' => $locked->payment_method ?? 'manual', 'method_title' => $locked->payment_method_title ?? 'Manual payment',
                    'amount' => $locked->balanceDue(), 'currency' => $locked->currency, 'status' => 'pending',
                ]);
            if ($account !== null) {
                $payment->forceFill(['meta' => [...(array) $payment->meta, 'account' => $account]])->save();
            }
            $this->record->handle($payment, PaymentResult::paid($payment->amount, $reference, $paidAt), $actor);

            $order->setRawAttributes(($locked->fresh() ?? $locked)->getAttributes(), true);

            return $payment->refresh();
        });

        return $payment;
    }
}
