<?php

declare(strict_types=1);

namespace Sunrice\Commerce\Payments;

use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\DB;
use Sunrice\Commerce\Checkout\Actions\ResolveCheckoutSession;
use Sunrice\Commerce\Orders\Actor;
use Sunrice\Commerce\Payments\Actions\RecordPaymentResult;
use Sunrice\Commerce\Payments\Contracts\StartsCheckoutSession;
use Sunrice\Commerce\Payments\Contracts\SupportsStatusCheck;
use Sunrice\Commerce\Payments\Models\Payment;
use Throwable;

/**
 * commerce:tick's safety net for missed payment notifications: an unpaid
 * gateway payment (Midtrans, Xendit … any method with a status check) is
 * asked about again while it waits, so a webhook that never arrived (the
 * store was down, a firewall, a wrong notification URL) can't leave a paid
 * order stuck as unpaid.
 *
 * - First ask 2 minutes after the payment page was made (the webhook
 *   usually comes first), then backing off: 5, 10, 20, 30 minutes, then
 *   hourly (`commerce.payments.recheck.intervals`, minutes between asks).
 * - Stops at the payment's deadline (Expiry asks one last time and expires
 *   it) or, without one, after `max_hours` (72).
 * - What the gateway says goes through the same writers as its webhook:
 *   RecordPaymentResult (forward only, under a row lock) and, for a hosted
 *   checkout session, ResolveCheckoutSession::promote(). A webhook and a
 *   re-check reporting the same payment change it once.
 * - The next ask is written before asking, so an overlapping run or a
 *   gateway that hangs never asks twice in a row; one failing payment
 *   doesn't hold up the others. A scheduler that was down catches up on its
 *   next run (every due payment is asked once).
 *
 * Off with `commerce.payments.recheck.enabled` = false.
 */
class PaymentRecheck
{
    /** Minutes between asks: after the page was made, then after each ask (the last one repeats). */
    public const INTERVALS = [2, 5, 10, 20, 30, 60];

    public const MAX_HOURS = 72;

    /** Payments asked per run at most (the rest come next minute). */
    public const BATCH = 50;

    public function __construct(protected PaymentManager $payments) {}

    /** How many payments changed. */
    public function __invoke(): int
    {
        if (! (bool) config('commerce.payments.recheck.enabled', true)) {
            return 0;
        }
        $methods = array_keys(array_filter($this->payments->all(), fn ($method) => $method instanceof SupportsStatusCheck || $method instanceof StartsCheckoutSession));
        if ($methods === []) {
            return 0;
        }

        $changed = 0;
        $asked = 0;
        Payment::query()->whereIn('method', $methods)->where('status', 'pending')->whereNotNull('reference')
            ->where(fn ($q) => $q->whereNull('expires_at')->orWhere('expires_at', '>', now()))
            ->where('created_at', '>', now()->subHours($this->maxHours()))
            ->where('created_at', '<=', now()->subMinutes($this->intervals()[0]))
            ->orderBy('id')
            ->chunkById(200, function ($payments) use (&$changed, &$asked): bool {
                foreach ($payments as $payment) {
                    if ($asked >= self::BATCH) {
                        return false;
                    }
                    if (! $this->due($payment) || ! $this->claim($payment)) {
                        continue;
                    }
                    $asked++;
                    try {
                        $changed += $this->ask($payment) ? 1 : 0;
                    } catch (Throwable $e) {
                        report($e);
                    }
                }

                return true;
            });

        return $changed;
    }

    /** When the payment is next asked about (null: not asked yet, so due once the first interval has passed). */
    public static function nextAt(Payment $payment): ?Carbon
    {
        $next = $payment->meta['recheck']['next'] ?? null;

        return is_int($next) ? Carbon::createFromTimestamp($next) : null;
    }

    protected function due(Payment $payment): bool
    {
        $next = self::nextAt($payment);

        return $next === null || $next->lessThanOrEqualTo(now());
    }

    /** Writes the next ask (backing off) before asking; false when another run got there first. */
    protected function claim(Payment $payment): bool
    {
        return DB::transaction(function () use ($payment): bool {
            /** @var Payment|null $locked */
            $locked = Payment::query()->whereKey($payment->id)->lockForUpdate()->first();
            if ($locked === null || $locked->status !== 'pending' || ! $this->due($locked)) {
                return false;
            }
            $intervals = $this->intervals();
            $count = (int) ($locked->meta['recheck']['count'] ?? 0) + 1;
            $wait = $intervals[min($count, count($intervals) - 1)];
            $locked->forceFill(['meta' => [...(array) $locked->meta, 'recheck' => [
                'count' => $count, 'at' => now()->getTimestamp(), 'next' => now()->addMinutes($wait)->getTimestamp(),
            ]]])->save();
            $payment->setRawAttributes($locked->getAttributes(), true);

            return true;
        });
    }

    /** Asks the gateway and records what it says, as its webhook would. Whether anything changed. */
    protected function ask(Payment $payment): bool
    {
        $method = $this->payments->get($payment->method);
        $draft = DB::table('commerce_orders')->where('id', $payment->order_id)->where('type', ResolveCheckoutSession::TYPE)->exists();
        if ($draft) {
            // A hosted checkout whose order exists only once the shopper committed to paying (Midtrans Snap).
            if (! $method instanceof StartsCheckoutSession) {
                return false;
            }
            $result = $method->checkoutStatus($payment);
            $sessions = app(ResolveCheckoutSession::class);

            return $result !== null && $sessions->committed($result) && $sessions->promote($payment, $result) !== null;
        }
        if (! $method instanceof SupportsStatusCheck) {
            return false;
        }
        $result = $method->check($payment);
        if ($result->status === 'pending') {
            return false;
        }

        return app(RecordPaymentResult::class)->handle($payment, $result, Actor::gateway($payment->method));
    }

    /** @return non-empty-list<int> */
    protected function intervals(): array
    {
        $intervals = array_values(array_filter(array_map(intval(...), (array) config('commerce.payments.recheck.intervals', self::INTERVALS)), fn (int $m) => $m > 0));

        return $intervals === [] ? self::INTERVALS : $intervals;
    }

    protected function maxHours(): int
    {
        return max(1, (int) config('commerce.payments.recheck.max_hours', self::MAX_HOURS));
    }
}
