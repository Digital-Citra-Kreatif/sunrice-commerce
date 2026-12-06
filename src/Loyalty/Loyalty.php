<?php

declare(strict_types=1);

namespace Sunrice\Commerce\Loyalty;

use Carbon\CarbonInterface;
use Illuminate\Support\Facades\DB;
use Sunrice\Commerce\Catalog\Models\Variant;
use Sunrice\Commerce\Checkout\CheckoutRefused;
use Sunrice\Commerce\Customers\Models\Customer;
use Sunrice\Commerce\Features\Features;
use Sunrice\Commerce\Loyalty\Models\LoyaltyTransaction;
use Sunrice\Commerce\Notifications\Notifier;
use Sunrice\Commerce\Orders\Models\Order;
use Sunrice\Commerce\Orders\Models\OrderItem;
use Sunrice\Commerce\Orders\Models\Refund;
use Sunrice\Commerce\Pricing\Adjustment;
use Sunrice\Commerce\Pricing\CalculationState;
use Sunrice\Commerce\Pricing\Contracts\CalculationStage;
use Sunrice\Commerce\Pricing\Contracts\ReservesDiscounts;
use Sunrice\Commerce\Settings\StoreSettings;
use Sunrice\Commerce\Support\Allocator;

/**
 * Loyalty points (the `loyalty` module): customers with an account earn
 * points when an order is completed and spend their balance at checkout.
 * 1 point is 1 unit of the store's currency.
 *
 * Earning: each product line earns its rate (EarnRules: earning rules,
 * else the default from Settings → Loyalty) of its price after discounts,
 * without the tax it includes. The order's minimum and maximum apply to
 * the whole order; the share paid with points earns nothing. The rates
 * are kept on the order's lines when it is placed, so what checkout
 * promised is what completion credits, even after a rule has ended.
 *
 * Spending is the last stage of the calculation (after Totals): points
 * pay part or all of what is left, after tax, like store credit, within
 * the spending rules (Redemption). PlaceOrder takes them from the wallet
 * (commit); a cancelled order gives them back (release) and refunds
 * beyond the money paid go back onto the wallet.
 */
class Loyalty implements CalculationStage, ReservesDiscounts
{
    public function __construct(protected Features $features, protected StoreSettings $settings, protected Wallet $wallet, protected EarnRules $rules, protected Redemption $redemption) {}

    public function run(CalculationState $state): void
    {
        $state->totals['points'] = 0;
        if ($state->ctx->isStaff() || ! $this->features->active('loyalty')) {
            return;
        }
        $user = $state->ctx->customer;
        $customer = $user === null ? null : Customer::query()->where('user_id', $user->getAuthIdentifier())->first(['id', 'loyalty_points']);
        $balance = (int) ($customer->loyalty_points ?? 0);
        $info = ['signed_in' => $user !== null, 'balance' => $balance, 'used' => 0, 'max' => 0, 'blocked' => null, 'limits' => []];
        if ($customer !== null && $balance > 0) {
            $limits = $this->redemption->limits($state, $balance);
            $info = [...$info, ...$limits];
            $points = $state->ctx->usePoints ? $this->redemption->choose($limits, $state->ctx->pointsAmount) : 0;
            if ($points > 0) {
                $state->addAdjustment(new Adjustment('points', Adjustment::POINTS, __('commerce::storefront.cart.points_used'), $points, ['type' => 'points', 'id' => $customer->id]));
                $state->totals['points'] = $points;
                $state->totals['total'] -= $points;
                $info['used'] = $points;
            }
        }
        // What the order will earn once completed (the cart and checkout say so), and the rates PlaceOrder keeps.
        $lines = [];
        $included = (bool) ($state->data['prices_include_tax'] ?? true);
        foreach ($state->lines as $key => $line) {
            $lines[$key] = ['variant' => $line->variant, 'net' => max(0, $line->net() - ($included ? $line->tax() : 0))];
        }
        $rates = $this->rates($lines, $state->ctx->now(), $state->ctx->roles);
        $earn = $this->calculate($lines, $rates, (int) $state->totals['total'], (int) $state->totals['points']);
        $state->data['loyalty'] = [...$info, 'earn' => $earn['points'], 'rates' => $rates];
    }

    /** Takes the points from the wallet, or refuses the order when the balance is short now (spent elsewhere meanwhile). */
    public function commit(Order $order, CalculationState $state): void
    {
        foreach ($state->adjustmentsOfType(Adjustment::POINTS) as $adjustment) {
            if ($this->wallet->debit((int) $adjustment->source['id'], $adjustment->amount, 'redeem', $order) !== $adjustment->amount) {
                throw new CheckoutRefused(__('commerce::checkout.errors.points'));
            }
        }
    }

    /** The order was cancelled: the points it took and that weren't refunded yet go back. Runs once per order. */
    public function release(Order $order): void
    {
        if (($left = $this->refundable($order)) > 0 && $order->customer_id !== null) {
            $this->wallet->credit($order->customer_id, $left, 'release', $order);
        }
    }

    /** Points this order paid with, given back or not. */
    public function paid(Order $order): int
    {
        return -(int) LoyaltyTransaction::query()->where('order_id', $order->id)->where('kind', 'redeem')->sum('points');
    }

    /** Points this order paid with that haven't gone back to the wallet (refunded or released). */
    public function refundable(Order $order): int
    {
        return max(0, -(int) LoyaltyTransaction::query()->where('order_id', $order->id)->whereIn('kind', ['redeem', 'release', 'refund'])->sum('points'));
    }

    /** @return int points that went back onto the wallet, at most what the order paid with */
    public function refund(Order $order, int $points, ?int $userId = null): int
    {
        $back = min($points, $this->refundable($order));
        if ($back > 0 && $order->customer_id !== null) {
            $this->wallet->credit($order->customer_id, $back, 'refund', $order, userId: $userId);
        }

        return max(0, $back);
    }

    /**
     * The rate of each line (basis points), from the earning rules at that moment for those roles.
     *
     * @param  array<array-key, array{variant: Variant|null, net: int}>  $lines
     * @param  array<int, string>  $roles
     * @return array<array-key, int>
     */
    public function rates(array $lines, CarbonInterface $at, array $roles): array
    {
        $this->rules->preload(array_values(array_filter(array_map(fn (array $l) => $l['variant'] === null ? null : (int) $l['variant']->product->entry_id, $lines))));

        return array_map(fn (array $l) => $this->rules->rate($l['variant'], $at, $roles), $lines);
    }

    /**
     * Points for lines at their rates: the order's minimum on the products, the share paid with points
     * left out (`$total` is what is paid otherwise, `$paidWithPoints` the rest), at most the order
     * maximum. The points are shared over the lines (what each line earned, for refunds).
     *
     * @param  array<array-key, array{variant: Variant|null, net: int}>  $lines  net: after discounts, without included tax
     * @param  array<array-key, int>  $rates  basis points by line
     * @return array{points: int, items: array<array-key, int>}
     */
    public function calculate(array $lines, array $rates, int $total, int $paidWithPoints): array
    {
        $products = 0;
        $weights = [];
        foreach ($lines as $key => $line) {
            // A gift card turns into points itself: it neither earns nor counts towards the minimum.
            if ($line['variant']?->product->gift_card ?? false) {
                continue;
            }
            $products += $line['net'];
            $weights[$key] = intdiv($line['net'] * ($rates[$key] ?? 0), 10000);
        }
        $none = array_map(fn () => 0, $lines);
        $points = array_sum($weights);
        // The minimum is on the products after their discounts (a shipping discount doesn't count against it).
        if ($points <= 0 || $products < (int) $this->settings->get('loyalty.min_subtotal', 0)) {
            return ['points' => 0, 'items' => $none];
        }
        // Points don't earn points: only the share paid otherwise.
        if ($paidWithPoints > 0) {
            $points = intdiv($points * max(0, $total), max(1, $total + $paidWithPoints));
        }
        $max = (int) $this->settings->get('loyalty.max_points', 0);
        if ($max > 0) {
            $points = min($points, $max);
        }

        return ['points' => $points, 'items' => array_replace($none, Allocator::proportional($points, $weights))];
    }

    /**
     * What an order earns, by order line: at the rates kept when it was placed (else the earning rules
     * at that moment), for a customer with an account. Quotes and guests earn nothing.
     *
     * @return array{points: int, items: array<int, int>}
     */
    public function earning(Order $order): array
    {
        if ($order->isQuote() || $order->customer_id === null || $order->customer?->user_id === null) {
            return ['points' => 0, 'items' => []];
        }
        $items = $order->items()->whereNull('parent_id')->with('variant.product')->get()->keyBy('id');
        $lines = $items->map(fn (OrderItem $item) => [
            'variant' => $item->variant,
            // Products after their own discounts, without tax: included tax sits inside the line's total.
            'net' => max(0, (int) $item->total - ($order->prices_include_tax ? (int) $item->tax_total : 0)),
        ])->all();
        $kept = fn (OrderItem $item): ?int => is_int($rate = ((array) $item->meta)['points_rate'] ?? null) ? $rate : null;
        $missing = $items->filter(fn (OrderItem $item) => $kept($item) === null);
        $computed = [];
        if ($missing->isNotEmpty()) {
            $user = $order->customer->user();
            $roles = $user !== null && method_exists($user, 'getRoleNames') ? $user->getRoleNames()->all() : [];
            $computed = $this->rates(array_intersect_key($lines, $missing->all()), $order->placed_at ?? $order->created_at ?? now(), $roles);
        }
        $rates = $items->map(fn (OrderItem $item) => $kept($item) ?? (int) ($computed[$item->id] ?? 0))->all();

        return $this->calculate($lines, $rates, (int) $order->total, $this->paid($order));
    }

    /** What an order earns when completed. */
    public function earnable(Order $order): int
    {
        return $this->earning($order)['points'];
    }

    /** Credits what a completed order earns, once (the order locked, so two completions can't both credit it), and the first order bonus. */
    public function earn(Order $order): int
    {
        if (! $this->features->active('loyalty')) {
            return 0;
        }

        $points = DB::transaction(function () use ($order): int {
            /** @var Order $locked */
            $locked = Order::withTrashed()->whereKey($order->id)->lockForUpdate()->firstOrFail();
            if ($locked->meta('loyalty.earned') !== null) {
                return 0;
            }
            $earning = $this->earning($locked);
            $points = $earning['points'];
            $locked->setMeta('loyalty.earned', $points);
            $locked->setMeta('loyalty.items', array_filter($earning['items']) ?: null);
            $locked->save();
            if ($points > 0 && $locked->customer_id !== null) {
                $this->wallet->credit($locked->customer_id, $points, 'earn', $locked);
            }
            if (! $locked->isQuote() && $locked->customer?->user_id !== null) {
                app(Bonuses::class)->firstOrder($locked);
            }
            // Refunded before it was completed: their share comes off at once.
            $this->revokeLocked($locked);

            return $points;
        });
        if ($points > 0) {
            DB::afterCommit(function () use ($order, $points): void {
                if (($fresh = Order::query()->find($order->id)) !== null) {
                    app(Notifier::class)->send('points_earned', $fresh, ['points' => $points]);
                }
            });
        }

        return $points;
    }

    /** A refund takes back the share of the points the order earned (as far as the balance allows). */
    public function revoke(Order $order): int
    {
        // The order locked: two refunds' listeners can't both take the same share.
        return DB::transaction(fn (): int => $this->revokeLocked(Order::withTrashed()->whereKey($order->id)->lockForUpdate()->firstOrFail()));
    }

    /**
     * What the refunds of an order take back of the points it earned. A refund of order lines takes
     * what those lines earned (less when it returns less than their value); a refund of an amount
     * (or one the payment provider reported) takes the same share of the order's points as of its
     * total. A full refund takes them all.
     */
    public function due(Order $order): int
    {
        $earned = (int) $order->meta('loyalty.earned', 0);
        $gross = $order->total + $this->paid($order);
        if ($earned <= 0 || $gross <= 0) {
            return 0;
        }
        $refunded = $this->refundedTotal($order);
        if ($refunded >= $gross) {
            return $earned;
        }
        $byItem = array_map('intval', (array) $order->meta('loyalty.items', []));
        $items = $byItem === [] ? collect() : $order->items()->whereNull('parent_id')->get(['id', 'quantity', 'total'])->keyBy('id');
        $due = 0;
        $accounted = 0;
        foreach (Refund::query()->where('order_id', $order->id)->where('status', 'completed')->orderBy('id')->get() as $refund) {
            $accounted += $refund->amount;
            $points = 0;
            $value = 0;
            foreach ($byItem === [] ? [] : (array) $refund->items as $row) {
                $item = $items->get((int) $row['order_item_id']);
                if (! $item instanceof OrderItem || $item->quantity <= 0) {
                    continue;
                }
                $qty = min((int) $row['quantity'], $item->quantity);
                $points += intdiv(($byItem[$item->id] ?? 0) * $qty, $item->quantity);
                $value += intdiv((int) $item->total * $qty, $item->quantity);
            }
            $due += $value > 0 ? min($points, intdiv($points * $refund->amount, $value)) : intdiv($earned * $refund->amount, $gross);
        }
        // Refunds the payment provider reported, with no refund recorded here.
        $due += intdiv($earned * max(0, $refunded - $accounted), $gross);

        return min($earned, $due);
    }

    /** Money and points refunded on an order. */
    protected function refundedTotal(Order $order): int
    {
        return $order->refunded_total + (int) LoyaltyTransaction::query()->where('order_id', $order->id)->where('kind', 'refund')->sum('points');
    }

    /** revoke() on an order row this transaction has locked. */
    protected function revokeLocked(Order $order): int
    {
        if ($order->customer_id === null) {
            return 0;
        }
        $taken = 0;
        $due = $this->due($order);
        $done = (int) $order->meta('loyalty.revoked', 0);
        if ($due > $done) {
            $order->setMeta('loyalty.revoked', $due);
            $order->save();
            $taken = $this->wallet->debit($order->customer_id, $due - $done, 'revoke', $order, all: false);
        }
        // Refunded in full: its first order bonus goes too.
        $gross = $order->total + $this->paid($order);
        if ($gross > 0 && $this->refundedTotal($order) >= $gross && $order->meta('loyalty.bonus_revoked') === null) {
            $bonus = (int) LoyaltyTransaction::query()->where('order_id', $order->id)->where('kind', 'bonus')->sum('points');
            if ($bonus > 0) {
                $order->setMeta('loyalty.bonus_revoked', $bonus);
                $order->save();
                $taken += $this->wallet->debit($order->customer_id, $bonus, 'revoke', $order, all: false);
            }
        }

        return $taken;
    }
}
