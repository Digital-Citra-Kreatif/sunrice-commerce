<?php

declare(strict_types=1);

namespace Sunrice\Commerce\Orders\Actions;

use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;
use Sunrice\Commerce\Catalog\Bundles;
use Sunrice\Commerce\Catalog\Models\Variant;
use Sunrice\Commerce\Checkout\Actions\PlaceOrder;
use Sunrice\Commerce\Contracts\Inventory;
use Sunrice\Commerce\Inventory\OutOfStock;
use Sunrice\Commerce\Orders\Actor;
use Sunrice\Commerce\Orders\Events\OrderEdited;
use Sunrice\Commerce\Orders\Models\Order;
use Sunrice\Commerce\Orders\Models\OrderItem;
use Sunrice\Commerce\Orders\OrderStatus;
use Sunrice\Commerce\Orders\Timeline;
use Sunrice\Commerce\Payments\Actions\RecordPaymentResult;
use Sunrice\Commerce\Payments\Contracts\HandlesReturn;
use Sunrice\Commerce\Payments\Contracts\HandlesWebhooks;
use Sunrice\Commerce\Payments\Contracts\StartsCheckoutSession;
use Sunrice\Commerce\Payments\Contracts\SupportsCancel;
use Sunrice\Commerce\Payments\Models\Payment;
use Sunrice\Commerce\Payments\PaymentManager;
use Sunrice\Commerce\Payments\PaymentResult;
use Sunrice\Commerce\Support\MoneyFormatter;
use Throwable;

/**
 * Changes an unpaid order's lines (ARCHITECTURE.md §12.3): existing lines
 * keep their unit price, new lines get today's price, overrides need the
 * permission; the stock difference is reserved or released, the totals
 * and the open payment's amount follow, and the timeline gets the diff.
 */
class EditOrder
{
    public function __construct(protected StaffPricing $pricing, protected Timeline $timeline) {}

    public function editable(Order $order): bool
    {
        // Re-pricing drops what points paid (staff pricing takes no points): such orders are cancelled and placed again instead.
        return ! $order->isQuote() && $order->paid_total === 0 && $order->isUnpaid() && ! $order->trashed() && ! $order->adjustments()->where('kind', 'points')->exists()
            && in_array($order->status, [OrderStatus::PENDING, OrderStatus::ON_HOLD, OrderStatus::PROCESSING, OrderStatus::FAILED], true)
            && $order->fulfillment_status !== OrderStatus::SHIPPED && $order->fulfillment_status !== OrderStatus::PARTIALLY_SHIPPED;
    }

    /**
     * @param  array<int, array{variant_id: int|string, quantity: int|string, unit_price?: int|string|null, item_id?: int|string|null, frozen?: int, frozen_source?: string|array{type: string, id?: int|string|null, label?: string|null}}>  $lines
     * @param  array{label: string, cost: int}|null  $shipping
     * @param  array{label: string, amount: int}|null  $discount
     *
     * @throws ValidationException
     */
    public function handle(Order $order, array $lines, ?array $shipping, ?array $discount, Actor $actor, mixed $staff, bool $notify = false): Order
    {
        $changes = [];
        $cancelExternal = [];
        $updated = DB::transaction(function () use ($order, $lines, $shipping, $discount, $actor, $staff, &$changes, &$cancelExternal): Order {
            Payment::query()->where('order_id', $order->id)->orderBy('id')->lockForUpdate()->get();
            /** @var Order $locked */
            $locked = Order::withTrashed()->whereKey($order->id)->lockForUpdate()->firstOrFail();

            if (! $this->editable($locked)) {
                throw ValidationException::withMessages(['lines' => __('Only unpaid orders that haven\'t shipped can be edited.')]);
            }
            $existing = $locked->items()->whereNull('parent_id')->get()->keyBy('id');
            foreach ($lines as &$line) {
                $item = isset($line['item_id']) ? $existing->get((int) $line['item_id']) : null;
                if ($item !== null && (int) $line['variant_id'] === (int) $item->variant_id) {
                    // A bundle keeps the components chosen for it.
                    $line[Bundles::META] = Bundles::fromMeta((array) ($item->meta['line'] ?? []));
                }
                if ($item !== null && (! isset($line['unit_price']) || $line['unit_price'] === '')) {
                    $line['variant_id'] = (int) $item->variant_id;
                    $line['frozen'] = $item->unit_price;
                    $line['frozen_source'] = $item->price_source ?? 'base';
                }
            }
            unset($line);

            $existingShipping = $locked->shipping_method !== null
                ? ['label' => (string) ($locked->shipping_method['label'] ?? ''), 'cost' => $locked->shipping_total]
                : null;
            $existingDiscountAmount = (int) -$locked->adjustments()->where('kind', 'discount')->sum('amount');
            $existingDiscount = $existingDiscountAmount > 0
                ? ['label' => (string) __('commerce::checkout.manual_discount'), 'amount' => $existingDiscountAmount]
                : null;

            $shippingInput = $shipping !== null ? ['label' => (string) $shipping['label'], 'cost' => (int) $shipping['cost']] : null;
            $discountInput = $discount !== null ? ['label' => (string) $discount['label'], 'amount' => (int) $discount['amount']] : null;

            $shippingChanged = $shippingInput !== null && $shippingInput !== $existingShipping;
            $discountChanged = $discountInput !== null && (
                $discountInput['amount'] !== $existingDiscountAmount
                || ($discountInput['amount'] > 0 && ! in_array($discountInput['label'], ['', $existingDiscount['label']], true))
            );

            $effectiveShipping = $shippingInput ?? $existingShipping;
            $effectiveDiscount = $discountInput ?? $existingDiscount;
            $user = $locked->customer?->user();
            $state = $this->pricing->calculate(
                $lines,
                $user,
                $locked->shipping_address,
                array_filter(['shipping' => $effectiveShipping, 'discount' => $effectiveDiscount]),
                $staff,
                email: $locked->email,
                billing: $locked->billing_address,
                keptShipping: ! $shippingChanged,
                keptDiscount: ! $discountChanged,
            );
            if ($state->isEmpty()) {
                throw ValidationException::withMessages(['lines' => __('An order needs at least one product.')]);
            }

            // Stock: reserve what was added, give back what was removed.
            $before = [];
            foreach ($existing as $item) {
                if ($item->variant_id !== null) {
                    $before[$item->variant_id] = ($before[$item->variant_id] ?? 0) + $item->quantity;
                }
            }
            $after = [];
            foreach ($state->lines as $line) {
                $after[$line->variant->id] = ($after[$line->variant->id] ?? 0) + $line->quantity;
            }
            if ($locked->meta('reserved.stock')) {
                // Compared per stocked variant: lines already sold hold what they were
                // sold with (a bundle's own components), new lines what they hold today.
                $held = [];
                $add = function (Variant $variant, int $qty, int $sign, ?array $choices = null) use (&$held): void {
                    $parts = $variant->product->isBundle()
                        ? array_map(fn (array $c) => [$c['variant'], $c['quantity']], app(Bundles::class)->explode($variant->product, $qty, $choices))
                        : [[$variant, $qty]];
                    foreach ($parts as [$part, $partQty]) {
                        $held[$part->id] = [$part, ($held[$part->id][1] ?? 0) + $sign * $partQty];
                    }
                };
                foreach ($existing as $item) {
                    foreach ($item->stockLines($item->quantity) as [$variant, $qty]) {
                        $add($variant, $qty, -1);
                    }
                }
                foreach ($state->lines as $line) {
                    $add($line->variant->loadMissing('product'), $line->quantity, 1, Bundles::fromMeta($line->meta));
                }
                $more = array_values(array_filter($held, fn (array $h) => $h[1] > 0));
                $less = array_values(array_map(fn (array $h) => [$h[0], -$h[1]], array_filter($held, fn (array $h) => $h[1] < 0)));
                try {
                    if ($more !== []) {
                        app(Inventory::class)->reserve($more, $locked, 'order_edit');
                    }
                } catch (OutOfStock $e) {
                    throw ValidationException::withMessages(['lines' => $e->getMessage()]);
                }
                if ($less !== []) {
                    app(Inventory::class)->release($less, $locked, 'order_edit');
                }
            }

            $money = app(MoneyFormatter::class);
            $diff = [];
            foreach ($existing as $item) {
                $now = $after[$item->variant_id] ?? 0;
                if ($now !== $item->quantity) {
                    $diff[] = $now === 0 ? "− {$item->title()}" : "{$item->title()}: {$item->quantity} → {$now}";
                }
            }
            foreach ($state->lines as $line) {
                if (! isset($before[$line->variant->id])) {
                    $diff[] = "+ {$line->quantity} × ".($line->variant->sku ?? $line->variant->id);
                }
            }
            $oldTotal = $locked->total;

            $locked->adjustments()->delete();
            OrderItem::query()->where('order_id', $locked->id)->whereNotNull('parent_id')->delete();
            OrderItem::query()->where('order_id', $locked->id)->delete();
            app(PlaceOrder::class)->insertLines($locked, $state);
            app(PlaceOrder::class)->insertAdjustments($locked, $state);
            $locked->forceFill([
                'subtotal' => $state->totals['subtotal'],
                'discount_total' => $state->totals['discount'] + $state->totals['shipping_discount'],
                'shipping_total' => $state->totals['shipping'],
                'shipping_method' => $state->shipping['rate'] ?? $locked->shipping_method,
                'fee_total' => $state->totals['fee'],
                'tax_total' => $state->totals['tax'],
                'total' => $state->totals['total'],
                'version' => $locked->version + 1,
            ])->save();

            $managers = app(PaymentManager::class);
            $record = app(RecordPaymentResult::class);
            foreach ($locked->payments()->whereIn('status', ['pending', 'failed'])->get() as $openPayment) {
                /** @var Payment $openPayment */
                $driver = $managers->get($openPayment->method);
                $isGateway = $openPayment->reference !== null
                    || ! empty($openPayment->meta['checkout_session'] ?? null)
                    || $driver instanceof HandlesWebhooks
                    || $driver instanceof HandlesReturn
                    || $driver instanceof StartsCheckoutSession
                    || $driver instanceof SupportsCancel;
                if ($oldTotal !== $locked->total && $isGateway) {
                    if ($openPayment->status === 'pending' && ($driver instanceof SupportsCancel || $driver instanceof StartsCheckoutSession)) {
                        $cancelExternal[] = [$openPayment, $driver];
                    }
                    $record->handle($openPayment, PaymentResult::cancelled(), $actor);
                } else {
                    $openPayment->forceFill(['amount' => $locked->total])->save();
                }
            }

            if ($oldTotal !== $locked->total) {
                $diff[] = 'Total: '.$money->format($oldTotal).' → '.$money->format($locked->total);
            }
            $this->timeline->record($locked, 'edit', Timeline::text('commerce::orders.timeline.edited')->then($diff !== [] ? "\n".implode("\n", $diff) : ''), ['changes' => $diff], $actor);
            $changes = $diff;

            return $locked;
        });

        $order->setRawAttributes(($updated->fresh() ?? $updated)->getAttributes(), true);
        DB::afterCommit(function () use ($updated, $changes, $notify, $cancelExternal): void {
            foreach ($cancelExternal as [$stalePayment, $driver]) {
                try {
                    if ($driver instanceof SupportsCancel) {
                        $driver->cancel($stalePayment);
                    }
                    if ($driver instanceof StartsCheckoutSession) {
                        $driver->cancelCheckoutSession($stalePayment);
                    }
                } catch (Throwable $e) {
                    report($e);
                }
            }
            OrderEdited::dispatch($updated->fresh() ?? $updated, $changes, $notify);
        });

        return $order->refresh();
    }
}
