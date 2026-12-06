<?php

declare(strict_types=1);

namespace Sunrice\Commerce\Payments\Actions;

use Illuminate\Support\Facades\DB;
use Sunrice\Commerce\Orders\Actor;
use Sunrice\Commerce\Orders\Models\Order;
use Sunrice\Commerce\Orders\OrderStatus;
use Sunrice\Commerce\Orders\Timeline;
use Sunrice\Commerce\Payments\Contracts\AddsUniqueCode;
use Sunrice\Commerce\Payments\Contracts\PaymentMethod;
use Sunrice\Commerce\Payments\Methods\GatewayMethod;
use Sunrice\Commerce\Payments\Models\Payment;
use Sunrice\Commerce\Payments\PaymentContext;
use Sunrice\Commerce\Payments\PaymentManager;
use Sunrice\Commerce\Payments\PaymentResult;
use Sunrice\Commerce\Payments\PaymentStart;
use Sunrice\Commerce\Payments\UniqueCodes;
use Sunrice\Commerce\Support\DomainException;

/**
 * The pay page's action: pay an unpaid order (again, or with another
 * available method). An open payment with a different method is
 * cancelled, the method's fee replaces the old one in the totals, and a
 * new payment is started.
 *
 * After a deposit, the balance is paid here too: a payment for what is
 * left, with the chosen method. The totals stay as they are (no fee or
 * unique code changes once part is paid), and the order keeps its status.
 */
class PayWithMethod
{
    public function __construct(protected PaymentManager $payments, protected Timeline $timeline) {}

    public function payable(Order $order): bool
    {
        if ($order->meta('checkout_cart_id') !== null) {
            $payment = $order->payment();
            if ($payment !== null && ($payment->meta['checkout_session'] ?? false)
                && in_array($payment->status, ['pending', 'awaiting_confirmation'], true)) {
                return false;
            }
        }

        return $this->firstPayment($order) || $this->balancePayment($order);
    }

    /** Nothing is paid yet. */
    protected function firstPayment(Order $order): bool
    {
        return ! $order->isQuote() && $order->total > 0 && $order->paid_total === 0
            && in_array($order->status, [OrderStatus::PENDING, OrderStatus::FAILED], true)
            && in_array($order->payment_status, [OrderStatus::UNPAID, OrderStatus::PAYMENT_FAILED], true);
    }

    /** A deposit is paid and the balance is due (while the order is open). */
    protected function balancePayment(Order $order): bool
    {
        return ! $order->isQuote() && $order->isPartiallyPaid() && $order->balanceDue() > 0
            && in_array($order->status, [OrderStatus::PENDING, OrderStatus::ON_HOLD, OrderStatus::PROCESSING], true);
    }

    /** @throws DomainException */
    public function handle(Order $order, string $key): PaymentStart
    {
        /** @var array{0: Order, 1: Payment} $result */
        $result = DB::transaction(function () use ($order, $key): array {
            // Payments first, then the order: matches RecordPaymentResult and RecordRefund lock order.
            Payment::query()->where('order_id', $order->id)->orderBy('id')->lockForUpdate()->get();
            /** @var Order $locked */
            $locked = Order::query()->whereKey($order->id)->lockForUpdate()->firstOrFail();

            if (! $this->payable($locked)) {
                throw new DomainException(__('commerce::payments.not_payable'));
            }

            if ($this->balancePayment($locked)) {
                $method = $this->payments->available(PaymentContext::fromOrder($locked))[$key] ?? null;
                if ($method === null) {
                    throw new DomainException(__('commerce::checkout.errors.payment'));
                }

                return [$locked, $this->balanceLocked($locked, $key, $method)];
            }

            ['base' => $baseTotal, 'fee' => $nonPaymentFee] = $this->baseTotals($locked);
            $baseOrder = (clone $locked)->forceFill(['total' => $baseTotal, 'fee_total' => $nonPaymentFee]);
            $method = $this->payments->available(PaymentContext::fromOrder($baseOrder))[$key] ?? null;
            if ($method === null) {
                throw new DomainException(__('commerce::checkout.errors.payment'));
            }

            $open = $locked->payments()->whereIn('status', ['pending', 'failed'])->reorder('id', 'desc')->first();
            if ($open !== null && $open->method === $key && $open->status === 'pending') {
                return [$locked, $open];
            }
            if ($open !== null) {
                app(RecordPaymentResult::class)->handle($open, PaymentResult::cancelled(), Actor::customer());
            }

            // Recompute from immutable order components so concurrent method switches cannot compound deltas.
            $oldCode = (int) $locked->adjustments()->where('source_type', 'unique_code')->sum('amount');
            $locked->adjustments()->whereIn('source_type', ['payment_fee', 'unique_code'])->delete();

            $fee = $method->fee(PaymentContext::fromOrder($baseOrder));
            $newFee = $fee !== null ? max(0, $fee->amount) : 0;
            if ($fee !== null && $newFee > 0) {
                $locked->adjustments()->create([
                    'kind' => 'fee', 'source_type' => 'payment_fee', 'source_id' => $key,
                    'label' => $fee->label, 'amount' => $newFee, 'created_at' => now(),
                ]);
            }

            // Unique transfer code follows the method (kept when staying with the same method).
            $withFee = $baseTotal + $newFee;
            $code = $method instanceof AddsUniqueCode && ($range = $method->uniqueCodeRange()) !== null
                ? ($key === $locked->payment_method && $oldCode !== 0 ? $oldCode : app(UniqueCodes::class)->pick($withFee, $range, $key))
                : 0;
            if ($code !== 0) {
                $locked->adjustments()->create([
                    'kind' => 'unique_code', 'source_type' => 'unique_code',
                    'label' => __('commerce::payments.unique_code'), 'amount' => $code, 'created_at' => now(),
                ]);
            }

            $deadline = $method->deadline($locked);
            $locked->forceFill([
                'fee_total' => $nonPaymentFee + $newFee,
                'total' => max(0, $withFee + $code),
                'payment_method' => $key,
                'payment_method_title' => PaymentManager::titleOf($method),
                'expires_at' => $deadline,
                'version' => $locked->version + 1,
            ])->save();

            $this->timeline->record($locked, 'payment', Timeline::text('commerce::payments.method_chosen', ['method' => $locked->payment_method_title]), ['method' => $key], Actor::customer());

            $payment = Payment::query()->create([
                'order_id' => $locked->id, 'method' => $key, 'method_title' => $locked->payment_method_title, 'amount' => $locked->total,
                'currency' => $locked->currency, 'status' => 'pending', 'expires_at' => $deadline,
            ]);

            return [$locked, $payment];
        });

        [$locked, $payment] = $result;
        $order->setRawAttributes($locked->getAttributes(), true);

        $start = app(StartPayment::class)->handle($locked, $payment);
        if ($start === null && $this->payments->get($payment->method) instanceof GatewayMethod) {
            // The gateway didn't answer: the payment stays open (paying again retries it), and the shopper is told.
            throw new DomainException(__('commerce::checkout.errors.payment_unavailable', ['method' => (string) $payment->method_title]));
        }

        return $start ?? PaymentStart::instructions();
    }

    /** A payment for the balance on an already-locked order; an open one with the same method is kept. */
    protected function balanceLocked(Order $locked, string $key, PaymentMethod $method): Payment
    {
        $open = $locked->payments()->whereIn('status', ['pending', 'failed'])->reorder('id', 'desc')->first();
        if ($open !== null && $open->method === $key && $open->status === 'pending' && $open->amount === $locked->balanceDue()) {
            return $open;
        }
        if ($open !== null) {
            app(RecordPaymentResult::class)->handle($open, PaymentResult::cancelled(), Actor::customer());
        }
        $title = PaymentManager::titleOf($method);
        $this->timeline->record($locked, 'payment', Timeline::text('commerce::payments.method_chosen', ['method' => $title]), ['method' => $key, 'part' => 'balance'], Actor::customer());

        return Payment::query()->create([
            'order_id' => $locked->id, 'method' => $key, 'method_title' => $title, 'amount' => $locked->balanceDue(),
            'currency' => $locked->currency, 'status' => 'pending', 'expires_at' => $method->deadline($locked), 'meta' => ['part' => 'balance'],
        ]);
    }

    /**
     * Recompute the order total before payment fees and unique transfer codes.
     *
     * @return array{base: int, fee: int}
     */
    protected function baseTotals(Order $order): array
    {
        $nonPaymentFee = (int) $order->adjustments()->where('kind', 'fee')
            ->where(fn ($q) => $q->whereNull('source_type')->orWhere('source_type', '!=', 'payment_fee'))
            ->sum('amount');
        $points = (int) $order->adjustments()->where('kind', 'points')->sum('amount');
        $addedTax = $order->prices_include_tax ? 0 : (int) $order->tax_total;
        $base = max(0, $order->subtotal - $order->discount_total + $order->shipping_total + $nonPaymentFee + $addedTax + $points);

        return ['base' => $base, 'fee' => $nonPaymentFee];
    }

    /**
     * The methods offered on the pay page.
     *
     * @return list<array{key: string, title: string, description: string|null, logos: list<array{url: string, alt: string}>}>
     */
    public function options(Order $order): array
    {
        // Offer methods by the amount before any payment fee.
        ['base' => $base, 'fee' => $fee] = $this->baseTotals($order);
        $baseOrder = (clone $order)->forceFill(['total' => $base, 'fee_total' => $fee]);

        return $this->payments->displayOptions($this->payments->available(PaymentContext::fromOrder($baseOrder)));
    }
}
