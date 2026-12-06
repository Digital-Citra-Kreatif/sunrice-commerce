<?php

declare(strict_types=1);

namespace Sunrice\Commerce\Loyalty;

use Carbon\CarbonInterface;
use Illuminate\Support\Facades\DB;
use Sunrice\Commerce\Customers\Models\Customer;
use Sunrice\Commerce\Loyalty\Models\LoyaltyTransaction;
use Sunrice\Commerce\Orders\Models\Order;
use Sunrice\Commerce\Settings\StoreSettings;
use Sunrice\Commerce\Support\StoreTime;

/**
 * Customers' points wallets: the balance on the customer
 * (`loyalty_points`) and the ledger behind it. Every change goes through
 * credit() or debit(), in a transaction with the customer row locked, so
 * the balance always equals the sum of the ledger.
 */
class Wallet
{
    public function __construct(protected StoreSettings $settings) {}

    /**
     * Adds points as a lot; they expire at $expiresAt, else (unless $noExpiry) after
     * `loyalty.expiry_days` (0: never), as earned and given-back points do. With a $reference (a bonus:
     * "signup", "review:12"), a customer gets it once: a second credit with it adds nothing.
     *
     * @return int the points added
     */
    public function credit(Customer|int $customer, int $points, string $kind, ?Order $order = null, ?string $note = null, ?int $userId = null, ?CarbonInterface $expiresAt = null, bool $noExpiry = false, ?string $reference = null): int
    {
        if ($points <= 0) {
            return 0;
        }
        $days = $noExpiry ? 0 : (int) $this->settings->get('loyalty.expiry_days', 0);

        return DB::transaction(function () use ($customer, $points, $kind, $order, $note, $userId, $expiresAt, $days, $reference): int {
            [$id] = $this->lock($customer);
            // Checked with the customer row locked: two credits with one reference can't both pass (the unique key backs it up).
            if ($reference !== null && LoyaltyTransaction::query()->where('customer_id', $id)->where('reference', $reference)->exists()) {
                return 0;
            }
            DB::table('commerce_customers')->where('id', $id)->increment('loyalty_points', $points);
            LoyaltyTransaction::query()->create([
                'customer_id' => $id, 'order_id' => $order?->id, 'kind' => $kind, 'points' => $points, 'remaining' => $points,
                'expires_at' => $expiresAt ?? ($days > 0 ? StoreTime::endOfDay(StoreTime::local(now()->addDays($days))) : null), 'note' => $note, 'user_id' => $userId,
                'reference' => $reference,
            ]);

            return $points;
        });
    }

    /**
     * Takes up to $points (all of them, or none when $all and the balance is short), from the lots that expire first.
     *
     * @return int the points taken
     */
    public function debit(Customer|int $customer, int $points, string $kind, ?Order $order = null, ?string $note = null, ?int $userId = null, bool $all = true): int
    {
        if ($points <= 0) {
            return 0;
        }

        return DB::transaction(function () use ($customer, $points, $kind, $order, $note, $userId, $all): int {
            [$id, $balance] = $this->lock($customer);
            $take = min($points, max(0, $balance));
            if ($take === 0 || ($all && $take < $points)) {
                return 0;
            }
            $this->consume($id, $take);
            DB::table('commerce_customers')->where('id', $id)->decrement('loyalty_points', $take);
            LoyaltyTransaction::query()->create(['customer_id' => $id, 'order_id' => $order?->id, 'kind' => $kind, 'points' => -$take, 'note' => $note, 'user_id' => $userId]);

            return $take;
        });
    }

    /** @return int points that expired */
    public function expireDue(): int
    {
        $expired = 0;
        LoyaltyTransaction::query()->where('remaining', '>', 0)->whereNotNull('expires_at')->where('expires_at', '<=', now())
            ->orderBy('id')->chunkById(200, function ($lots) use (&$expired): void {
                foreach ($lots as $lot) {
                    /** @var LoyaltyTransaction $lot */
                    DB::transaction(function () use ($lot, &$expired): void {
                        $this->lock($lot->customer_id);
                        $left = (int) LoyaltyTransaction::query()->whereKey($lot->id)->lockForUpdate()->value('remaining');
                        if ($left <= 0) {
                            return;
                        }
                        LoyaltyTransaction::query()->whereKey($lot->id)->update(['remaining' => 0]);
                        DB::table('commerce_customers')->where('id', $lot->customer_id)->decrement('loyalty_points', $left);
                        LoyaltyTransaction::query()->create(['customer_id' => $lot->customer_id, 'kind' => 'expire', 'points' => -$left]);
                        $expired += $left;
                    });
                }
            });

        return $expired;
    }

    /**
     * Locks the customer row: changes to one wallet happen one at a time. The balance comes from that
     * locking read: inside a longer transaction (placing an order) a plain read would return the MySQL
     * snapshot taken before the lock, without points spent meanwhile.
     *
     * @return array{0: int, 1: int} customer id, current balance
     */
    protected function lock(Customer|int $customer): array
    {
        $id = $customer instanceof Customer ? $customer->id : $customer;
        $row = DB::table('commerce_customers')->where('id', $id)->lockForUpdate()->first(['loyalty_points']);

        return [$id, (int) ($row->loyalty_points ?? 0)];
    }

    /** Takes $points from the lots, the ones that expire first (then the oldest). */
    protected function consume(int $customerId, int $points): void
    {
        // Locking read (the customer row is already locked): the lots as they are now, not as an older snapshot saw them.
        $lots = LoyaltyTransaction::query()->where('customer_id', $customerId)->where('remaining', '>', 0)->lockForUpdate()
            ->orderByRaw('case when expires_at is null then 1 else 0 end')->orderBy('expires_at')->orderBy('id')->get();
        foreach ($lots as $lot) {
            if ($points <= 0) {
                break;
            }
            $part = min($points, $lot->remaining);
            LoyaltyTransaction::query()->whereKey($lot->id)->update(['remaining' => $lot->remaining - $part]);
            $points -= $part;
        }
    }
}
