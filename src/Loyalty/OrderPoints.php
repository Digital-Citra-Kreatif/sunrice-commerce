<?php

declare(strict_types=1);

namespace Sunrice\Commerce\Loyalty;

use Sunrice\Commerce\Features\Features;
use Sunrice\Commerce\Loyalty\Models\LoyaltyTransaction;
use Sunrice\Commerce\Orders\Models\Order;
use Sunrice\Commerce\Orders\OrderStatus;
use Sunrice\Commerce\Support\MoneyFormatter;

/**
 * An order's loyalty points in one place, for the admin order page and the shopper's order pages
 * (partials.order-points): what it earned (or will earn once completed), the first order bonus,
 * the points it was paid with, what went back to the wallet (cancelled or refunded) and what a
 * refund took back. 1 point is worth 1 unit of the store's currency, so `*_value` is that amount.
 *
 * state: `earned` (credited at completion), `pending` (an open order of a customer with an account:
 * earns on completion), `none` (nothing to earn: a guest, a quote, a closed order, or 0 points).
 */
class OrderPoints
{
    protected const CLOSED = [OrderStatus::CANCELLED, OrderStatus::FAILED, OrderStatus::REFUNDED, OrderStatus::DECLINED, OrderStatus::EXPIRED];

    public function __construct(protected Features $features, protected Loyalty $loyalty, protected MoneyFormatter $money) {}

    /**
     * Null when there is nothing to say: the module is off and the order has no points history,
     * or the order neither earns nor used any.
     *
     * @return array{state: string, earn: int, earn_value: string, bonus: int, used: int, used_value: string,
     *     returned: int, revoked: int, guest: bool, balance: int|null}|null
     */
    public function for(Order $order): ?array
    {
        $sums = LoyaltyTransaction::query()->where('order_id', $order->id)
            ->selectRaw('kind, SUM(points) as total')->groupBy('kind')->pluck('total', 'kind')->map(fn ($v) => (int) $v);
        $active = $this->features->active('loyalty');
        if (! $active && $sums->isEmpty()) {
            return null;
        }
        $credited = $order->meta('loyalty.earned');
        $guest = $order->customer_id === null || $order->customer?->user_id === null;
        $state = 'none';
        $earn = 0;
        if ($credited !== null) {
            $state = 'earned';
            $earn = (int) $credited;
        } elseif ($active && ! $guest && ! $order->isQuote() && ! in_array($order->status, [...self::CLOSED, OrderStatus::COMPLETED], true)) {
            // A completed order without credited points (completed while loyalty was off) will never earn: no promise.
            $earn = $this->loyalty->earnable($order);
            $state = $earn > 0 ? 'pending' : 'none';
        }
        if ($state === 'earned' && $earn <= 0) {
            $state = 'none';
        }
        $used = -(int) ($sums['redeem'] ?? 0);
        $returned = (int) ($sums['release'] ?? 0) + (int) ($sums['refund'] ?? 0);
        $revoked = -(int) ($sums['revoke'] ?? 0);
        $bonus = (int) ($sums['bonus'] ?? 0);
        if ($state === 'none' && $used <= 0 && $bonus <= 0 && $revoked <= 0) {
            return null;
        }

        return [
            'state' => $state,
            'earn' => $earn,
            'earn_value' => $this->money->format($earn),
            'bonus' => $bonus,
            'used' => $used,
            'used_value' => $this->money->format($used),
            'returned' => $returned,
            'revoked' => $revoked,
            'guest' => $guest,
            'balance' => $guest ? null : (int) ($order->customer->loyalty_points ?? 0),
        ];
    }

    /** "1.250": points as the storefront writes them (the store's thousands separator). */
    public static function number(int $points): string
    {
        return number_format($points, 0, ',', '.');
    }
}
