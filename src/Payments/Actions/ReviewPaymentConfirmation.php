<?php

declare(strict_types=1);

namespace Sunrice\Commerce\Payments\Actions;

use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\DB;
use Sunrice\Commerce\Orders\Actor;
use Sunrice\Commerce\Orders\Models\Order;
use Sunrice\Commerce\Payments\Events\PaymentConfirmationApproved;
use Sunrice\Commerce\Payments\Events\PaymentConfirmationRejected;
use Sunrice\Commerce\Payments\Models\Payment;
use Sunrice\Commerce\Payments\Models\PaymentConfirmation;
use Sunrice\Commerce\Payments\PaymentResult;
use Sunrice\Commerce\Support\DomainException;
use Sunrice\Commerce\Support\MoneyFormatter;

/**
 * Staff approve a confirmation (the payment is recorded paid; a lower
 * amount than expected needs "approve anyway") or reject it with a reason
 * (the payment is unpaid again and its deadline resumes, extended by the
 * time it spent in review).
 */
class ReviewPaymentConfirmation
{
    public function __construct(protected RecordPaymentResult $record) {}

    /** @throws DomainException */
    public function approve(PaymentConfirmation $confirmation, Actor $actor, bool $anyway = false): PaymentConfirmation
    {
        $approved = DB::transaction(function () use ($confirmation, $actor, $anyway): PaymentConfirmation {
            $payment = Payment::query()->whereKey($confirmation->payment_id)->lockForUpdate()->first();
            if ($payment !== null) {
                Order::withTrashed()->whereKey($payment->order_id)->lockForUpdate()->first();
            }
            /** @var PaymentConfirmation $locked */
            $locked = PaymentConfirmation::query()->whereKey($confirmation->id)->lockForUpdate()->firstOrFail();

            if ($locked->status !== 'submitted' || $payment === null || ! in_array($payment->status, ['awaiting_confirmation', 'pending'], true)) {
                throw new DomainException('This confirmation was already reviewed.');
            }
            if ($locked->amount < $payment->amount && ! $anyway) {
                throw new DomainException('The amount sent ('.app(MoneyFormatter::class)->format($locked->amount).') is less than expected ('
                    .app(MoneyFormatter::class)->format($payment->amount).'). Approve anyway to accept it.');
            }

            $locked->forceFill(['status' => 'approved', 'reviewed_by' => $actor->userId, 'reviewed_at' => now()])->save();
            $this->record->handle($payment, PaymentResult::paid($payment->amount, 'confirmation:'.$locked->id,
                $locked->transferred_at !== null ? Carbon::instance($locked->transferred_at) : null), $actor);

            return $locked;
        });

        $confirmation->setRawAttributes($approved->getAttributes(), true);
        DB::afterCommit(fn () => PaymentConfirmationApproved::dispatch($approved));

        return $confirmation;
    }

    /** @throws DomainException */
    public function reject(PaymentConfirmation $confirmation, string $reason, Actor $actor): PaymentConfirmation
    {
        $rejected = DB::transaction(function () use ($confirmation, $reason, $actor): PaymentConfirmation {
            $payment = Payment::query()->whereKey($confirmation->payment_id)->lockForUpdate()->first();
            $order = $payment !== null ? Order::withTrashed()->whereKey($payment->order_id)->lockForUpdate()->first() : null;
            /** @var PaymentConfirmation $locked */
            $locked = PaymentConfirmation::query()->whereKey($confirmation->id)->lockForUpdate()->firstOrFail();

            if ($locked->status !== 'submitted' || $payment === null || $order === null || ! in_array($payment->status, ['awaiting_confirmation', 'pending'], true)) {
                throw new DomainException('This confirmation was already reviewed.');
            }

            $locked->forceFill(['status' => 'rejected', 'review_note' => $reason, 'reviewed_by' => $actor->userId, 'reviewed_at' => now()])->save();
            $since = isset($payment->meta['awaiting_since']) ? Carbon::parse($payment->meta['awaiting_since']) : null;
            if ($payment->expires_at !== null && $since !== null) {
                $deadline = $payment->expires_at->copy()->addSeconds((int) $since->diffInSeconds(now()));
                $payment->forceFill(['expires_at' => $deadline])->save();
                $order->forceFill(['expires_at' => $deadline])->save();
            }
            $this->record->handle($payment, PaymentResult::pending('confirmation:'.$locked->id), $actor);

            return $locked;
        });

        $confirmation->setRawAttributes($rejected->getAttributes(), true);
        DB::afterCommit(fn () => PaymentConfirmationRejected::dispatch($rejected));

        return $confirmation;
    }
}
