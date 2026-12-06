<?php

declare(strict_types=1);

namespace Sunrice\Commerce\Orders\Actions;

use Illuminate\Database\Eloquent\Collection;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;
use Sunrice\Commerce\Contracts\Inventory;
use Sunrice\Commerce\Loyalty\Loyalty;
use Sunrice\Commerce\Orders\Actor;
use Sunrice\Commerce\Orders\Events\OrderRefunded;
use Sunrice\Commerce\Orders\Models\Order;
use Sunrice\Commerce\Orders\Models\OrderItem;
use Sunrice\Commerce\Orders\Models\Refund;
use Sunrice\Commerce\Orders\OrderStateMachine;
use Sunrice\Commerce\Orders\OrderStatus;
use Sunrice\Commerce\Orders\Timeline;
use Sunrice\Commerce\Payments\Actions\RecordPaymentResult;
use Sunrice\Commerce\Payments\Contracts\SupportsRefunds;
use Sunrice\Commerce\Payments\Models\Payment;
use Sunrice\Commerce\Payments\PaymentManager;
use Sunrice\Commerce\Payments\PaymentResult;
use Sunrice\Commerce\Support\MoneyFormatter;
use Throwable;

/**
 * Money returned to the customer (ARCHITECTURE.md §12.3): up to what was
 * paid and not yet refunded (beyond the money paid, the loyalty points the
 * order paid with go back onto the wallet), with returned quantities and an optional
 * restock. Payment totals change through RecordPaymentResult; once the
 * refunds reach the amount paid the order becomes Refunded. A gateway
 * method that supports refunds is asked first when $viaGateway, outside
 * database row locks.
 *
 * While the provider is asked the refund is kept as pending, and another
 * refund of the order waits for it. One left pending (the request died
 * before the answer was recorded) is settled by staff once it's
 * STALE_AFTER_MINUTES old, after checking with the provider: settle().
 */
class RecordRefund
{
    /** How long a pending refund may wait for the provider's answer before staff may settle it. */
    public const STALE_AFTER_MINUTES = 15;

    public function __construct(protected RecordPaymentResult $payments, protected OrderStateMachine $states, protected Timeline $timeline) {}

    /**
     * @param  array<int, array{order_item_id: int, quantity: int}>  $items
     *
     * @throws ValidationException
     */
    public function handle(Order $order, int $amount, array $items, ?string $reason, bool $restock, Actor $actor, bool $viaGateway = false): Refund
    {
        // Phase 1: lock, validate aggregated bounds, plan capped per-payment allocations, and reserve a pending refund when calling external gateways.
        /** @var array{done: bool, refund: Refund, rows: list<array{order_item_id: int, quantity: int}>, allocations: list<array{payment_id: int, amount: int, gateway: bool}>, to_money: int, gateway_plan: list<array{payment_id: int, amount: int, driver: SupportsRefunds}>} $plan */
        $plan = DB::transaction(function () use ($order, $amount, $items, $reason, $restock, $actor, $viaGateway): array {
            // Payments first, then the order: the order RecordPaymentResult (and payment webhooks) lock them in, so the two can't deadlock.
            Payment::query()->where('order_id', $order->id)->orderBy('id')->lockForUpdate()->get();
            /** @var Order $locked */
            $locked = Order::withTrashed()->whereKey($order->id)->lockForUpdate()->firstOrFail();

            if (Refund::query()->where('order_id', $locked->id)->where('status', 'pending')->exists()) {
                throw ValidationException::withMessages(['amount' => __('Another refund of this order is waiting for the payment provider. If it\'s been more than :minutes minutes, check with the provider and settle it under Refunds.', ['minutes' => self::STALE_AFTER_MINUTES])]);
            }

            // Money paid first, then the points the order paid with (back onto the wallet).
            $money = max(0, $locked->paid_total - $locked->refunded_total);
            $refundable = $money + app(Loyalty::class)->refundable($locked);
            if ($amount <= 0 || $amount > $refundable) {
                throw ValidationException::withMessages(['amount' => __('The refund must be more than zero and at most :amount.', ['amount' => app(MoneyFormatter::class)->format(max(0, $refundable))])]);
            }
            $toMoney = min($amount, $money);
            $lines = $locked->items()->whereNull('parent_id')->get()->keyBy('id');

            $requestedQty = [];
            foreach ($items as $row) {
                $qty = (int) $row['quantity'];
                if ($qty <= 0) {
                    continue;
                }
                $id = (int) $row['order_item_id'];
                $requestedQty[$id] = ($requestedQty[$id] ?? 0) + $qty;
            }
            $rows = [];
            foreach ($requestedQty as $id => $qty) {
                /** @var OrderItem|null $item */
                $item = $lines->get($id);
                if ($item === null || $qty > $item->quantity - $item->refunded_quantity) {
                    throw ValidationException::withMessages(['items' => __('A quantity is more than was bought.')]);
                }
                $rows[] = ['order_item_id' => $item->id, 'quantity' => $qty];
            }

            $managers = app(PaymentManager::class);
            $left = $toMoney;
            $allocations = [];
            $gatewayPlan = [];
            foreach ($locked->payments()->whereIn('status', ['paid', 'partially_refunded'])->reorder('id', 'desc')->get() as $payment) {
                /** @var Payment $payment */
                $available = max(0, $payment->amount - $payment->refunded_amount);
                $part = min($left, $available);
                if ($part <= 0) {
                    continue;
                }
                $driver = $managers->get($payment->method);
                $usesGateway = $viaGateway && $driver instanceof SupportsRefunds;
                $allocations[] = ['payment_id' => $payment->id, 'amount' => $part, 'gateway' => $usesGateway];
                if ($usesGateway) {
                    $gatewayPlan[] = ['payment_id' => $payment->id, 'amount' => $part, 'driver' => $driver];
                }
                $left -= $part;
            }

            if ($gatewayPlan === []) {
                $refund = Refund::query()->create([
                    'order_id' => $locked->id, 'amount' => $amount, 'reason' => $reason, 'items' => $rows ?: null, 'restock' => $restock,
                    'method' => 'manual', 'reference' => null, 'status' => 'completed', 'created_by' => $actor->userId,
                ]);
                $this->applyCompleted($locked, $lines, $refund, $rows, $restock, $amount, $toMoney, $allocations, [], $reason, $actor);

                return ['done' => true, 'refund' => $refund, 'rows' => $rows, 'allocations' => $allocations, 'to_money' => $toMoney, 'gateway_plan' => []];
            }

            $refund = Refund::query()->create([
                'order_id' => $locked->id, 'amount' => $amount, 'reason' => $reason, 'items' => $rows ?: null, 'restock' => $restock,
                'method' => 'gateway', 'reference' => null, 'status' => 'pending', 'created_by' => $actor->userId,
            ]);

            return ['done' => false, 'refund' => $refund, 'rows' => $rows, 'allocations' => $allocations, 'to_money' => $toMoney, 'gateway_plan' => $gatewayPlan];
        });

        if ($plan['done']) {
            $refund = $plan['refund'];
            DB::afterCommit(fn () => OrderRefunded::dispatch($order->fresh() ?? $order, $refund));

            return $refund;
        }

        // Phase 2: execute external gateway refund HTTP calls outside any DB lock, capped per payment.
        /** @var array<int, string|null> $succeededGateway */
        $succeededGateway = [];
        $gatewayError = null;
        foreach ($plan['gateway_plan'] as $step) {
            /** @var Payment $stepPayment */
            $stepPayment = Payment::query()->findOrFail($step['payment_id']);
            /** @var SupportsRefunds $driver */
            $driver = $step['driver'];
            try {
                $result = $driver->refund($stepPayment, $step['amount'], (string) $reason);
            } catch (Throwable $e) {
                report($e);
                $gatewayError = 'The payment provider could not complete the refund.';
                break;
            }
            if (! $result->ok) {
                $gatewayError = $result->error ?? 'The payment provider refused the refund.';
                break;
            }
            $succeededGateway[$stepPayment->id] = $result->reference;
        }

        // Phase 3: lock again to reconcile gateway results and persist local ledgers atomically.
        $outcome = DB::transaction(function () use ($order, $plan, $succeededGateway, $gatewayError, $amount, $reason, $restock, $actor): array {
            Payment::query()->where('order_id', $order->id)->orderBy('id')->lockForUpdate()->get();
            /** @var Order $locked */
            $locked = Order::withTrashed()->whereKey($order->id)->lockForUpdate()->firstOrFail();
            /** @var Refund $refund */
            $refund = Refund::query()->whereKey($plan['refund']->id)->lockForUpdate()->firstOrFail();

            // Settled by staff meanwhile (settle()): what they recorded stands, and what the provider answered is noted for them to check.
            if ($refund->status !== 'pending') {
                $money = app(MoneyFormatter::class);
                $this->timeline->record($locked, 'note', Timeline::text($succeededGateway !== [] ? 'commerce::orders.timeline.refund_late_success' : 'commerce::orders.timeline.refund_late_failure', [
                    'amount' => $money->format($refund->amount), 'status' => $refund->status === 'completed' ? 'made' : 'not made',
                    'refunded' => $money->format(array_sum(array_column(array_filter($plan['allocations'], fn (array $alloc): bool => array_key_exists($alloc['payment_id'], $succeededGateway)), 'amount'))),
                ]), array_filter(['refund_id' => $refund->id, 'references' => array_values(array_filter($succeededGateway)), 'error' => $gatewayError]), $actor);

                return ['status' => 'settled', 'refund' => $refund];
            }

            if ($gatewayError !== null && $succeededGateway === []) {
                $refund->forceFill(['status' => 'failed'])->save();

                return ['status' => 'failed', 'refund' => $refund];
            }

            $lines = $locked->items()->whereNull('parent_id')->get()->keyBy('id');
            $nonNullRefs = array_values(array_filter($succeededGateway, fn (?string $r): bool => $r !== null && $r !== ''));
            $firstRef = $nonNullRefs[0] ?? null;

            if ($gatewayError !== null) {
                // Partial failure across multiple gateway payments: record only the gateway refunds that succeeded.
                $succeededAllocations = array_values(array_filter(
                    $plan['allocations'],
                    fn (array $alloc): bool => array_key_exists($alloc['payment_id'], $succeededGateway),
                ));
                $actualAmount = array_sum(array_column($succeededAllocations, 'amount'));
                $refund->forceFill([
                    'amount' => $actualAmount, 'items' => null, 'restock' => false,
                    'reference' => $firstRef ?: null, 'status' => 'completed',
                ])->save();
                $this->applyCompleted($locked, $lines, $refund, [], false, $actualAmount, $actualAmount, $succeededAllocations, $succeededGateway, $reason, $actor);

                return ['status' => 'partial_error', 'refund' => $refund];
            }

            $refund->forceFill(['status' => 'completed', 'reference' => $firstRef ?: null])->save();
            $this->applyCompleted(
                $locked,
                $lines,
                $refund,
                $plan['rows'],
                $restock,
                $amount,
                $plan['to_money'],
                $plan['allocations'],
                $succeededGateway,
                $reason,
                $actor,
            );

            return ['status' => 'completed', 'refund' => $refund];
        });

        $refund = $outcome['refund'];
        if ($outcome['status'] === 'settled') {
            throw ValidationException::withMessages(['amount' => __('This refund was settled by hand while the payment provider was asked: check the provider\'s answer against what was recorded.')]);
        }
        if ($outcome['status'] === 'failed') {
            throw ValidationException::withMessages(['amount' => $gatewayError ?? __('The payment provider refused the refund.')]);
        }
        if ($outcome['status'] === 'partial_error') {
            OrderRefunded::dispatch($order->fresh() ?? $order, $refund);
            throw ValidationException::withMessages(['amount' => $gatewayError ?? __('The payment provider refused the refund.')]);
        }

        DB::afterCommit(fn () => OrderRefunded::dispatch($order->fresh() ?? $order, $refund));

        return $refund;
    }

    /**
     * Settles a refund left pending (the request asking the provider died
     * before its answer was recorded), once it's STALE_AFTER_MINUTES old:
     * staff check with the provider, then record it as $refunded (counted
     * as any refund: payments, quantities, restock, the order's status) or
     * as failed (nothing changes but the refund's status). Either way the
     * order's other refunds can go ahead.
     *
     * @throws ValidationException
     */
    public function settle(Refund $refund, bool $refunded, Actor $actor): Refund
    {
        $refund = DB::transaction(function () use ($refund, $refunded, $actor): Refund {
            Payment::query()->where('order_id', $refund->order_id)->orderBy('id')->lockForUpdate()->get();
            /** @var Order $locked */
            $locked = Order::withTrashed()->whereKey($refund->order_id)->lockForUpdate()->firstOrFail();
            /** @var Refund $pending */
            $pending = Refund::query()->whereKey($refund->id)->lockForUpdate()->firstOrFail();
            if (! $pending->isStale()) {
                throw ValidationException::withMessages(['refund' => $pending->status === 'pending'
                    ? __('This refund is still waiting for the payment provider. Try again in a few minutes.')
                    : __('This refund is already settled.')]);
            }
            if (! $refunded) {
                $pending->forceFill(['status' => 'failed'])->save();
                $this->timeline->record($locked, 'refund_failed', Timeline::text('commerce::orders.timeline.refund_failed', ['amount' => app(MoneyFormatter::class)->format($pending->amount)]), ['refund_id' => $pending->id], $actor);

                return $pending;
            }

            // As it would have been recorded: within what's still refundable, money first, then points.
            $money = max(0, $locked->paid_total - $locked->refunded_total);
            if ($pending->amount > $money + app(Loyalty::class)->refundable($locked)) {
                throw ValidationException::withMessages(['refund' => __('This refund is more than is left to refund on the order: mark it as failed and record what was refunded.')]);
            }
            $toMoney = min($pending->amount, $money);
            $lines = $locked->items()->whereNull('parent_id')->get()->keyBy('id');
            // Its lines, as far as they can still be refunded.
            $rows = [];
            foreach ($pending->items ?? [] as $row) {
                $item = $lines->get($row['order_item_id']);
                if ($item instanceof OrderItem && $row['quantity'] > 0 && $row['quantity'] <= $item->quantity - $item->refunded_quantity) {
                    $rows[] = ['order_item_id' => $item->id, 'quantity' => $row['quantity']];
                }
            }
            $left = $toMoney;
            $allocations = [];
            foreach ($locked->payments()->whereIn('status', ['paid', 'partially_refunded'])->reorder('id', 'desc')->get() as $payment) {
                /** @var Payment $payment */
                $part = min($left, max(0, $payment->amount - $payment->refunded_amount));
                if ($part > 0) {
                    $allocations[] = ['payment_id' => $payment->id, 'amount' => $part, 'gateway' => true];
                    $left -= $part;
                }
            }
            $pending->forceFill(['status' => 'completed', 'items' => $rows ?: null])->save();
            $this->applyCompleted($locked, $lines, $pending, $rows, (bool) $pending->restock, $pending->amount, $toMoney, $allocations, [], $pending->reason, $actor);

            return $pending;
        });

        if ($refund->status === 'completed') {
            DB::afterCommit(fn () => OrderRefunded::dispatch($refund->order()->withTrashed()->firstOrFail(), $refund));
        }

        return $refund;
    }

    /**
     * @param  Collection<int, OrderItem>  $lines
     * @param  list<array{order_item_id: int, quantity: int}>  $rows
     * @param  list<array{payment_id: int, amount: int, gateway: bool}>  $allocations
     * @param  array<int, string|null>  $gatewayRefs
     */
    protected function applyCompleted(
        Order $locked,
        Collection $lines,
        Refund $refund,
        array $rows,
        bool $restock,
        int $amount,
        int $toMoney,
        array $allocations,
        array $gatewayRefs,
        ?string $reason,
        Actor $actor,
    ): void {
        $restockLines = [];
        foreach ($rows as $row) {
            /** @var OrderItem $item */
            $item = $lines->get($row['order_item_id']);
            $item->increment('refunded_quantity', $row['quantity']);
            if ($restock && ($stock = $item->stockLines((int) $row['quantity'])) !== []) {
                array_push($restockLines, ...$stock);
                $item->forceFill(['meta' => [...(array) $item->meta, 'restocked' => (int) ($item->meta['restocked'] ?? 0) + $row['quantity']]])->save();
            }
        }
        if ($restockLines !== []) {
            app(Inventory::class)->release($restockLines, $locked, 'refund');
        }

        if ($amount > $toMoney) {
            app(Loyalty::class)->refund($locked, $amount - $toMoney, $actor->userId);
        }

        $left = $toMoney;
        foreach ($allocations as $alloc) {
            /** @var Payment $payment */
            $payment = Payment::query()->findOrFail($alloc['payment_id']);
            $ref = $gatewayRefs[$payment->id] ?? $refund->reference ?? 'refund:'.$refund->id;
            $this->payments->handle($payment, PaymentResult::refunded($alloc['amount'], $ref), $actor);
            $left -= $alloc['amount'];
        }
        if ($left > 0) {
            // Paid without a payment row (zero-total orders never get here): count it on the order.
            $locked->refresh();
            $locked->forceFill(['refunded_total' => $locked->refunded_total + $left])->save();
        }

        $locked->refresh();
        $this->timeline->record(
            $locked,
            'refund',
            Timeline::text('commerce::orders.timeline.refund', ['amount' => app(MoneyFormatter::class)->format($amount)])->then($reason ? " — {$reason}" : ''),
            ['refund_id' => $refund->id, 'restock' => $restock],
            $actor,
        );
        if ($locked->refunded_total >= $locked->paid_total && app(Loyalty::class)->refundable($locked) === 0 && $this->states->can($locked, OrderStatus::REFUNDED)) {
            $this->states->transition($locked, OrderStatus::REFUNDED, $actor);
        }
    }
}
