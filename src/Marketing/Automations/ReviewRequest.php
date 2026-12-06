<?php

declare(strict_types=1);

namespace Sunrice\Commerce\Marketing\Automations;

use Carbon\CarbonInterface;
use Illuminate\Support\Collection;
use Sunrice\Cms\Support\Locales;
use Sunrice\Commerce\Customers\Models\Customer;
use Sunrice\Commerce\Features\Features;
use Sunrice\Commerce\Marketing\Consent;
use Sunrice\Commerce\Marketing\Recipient;
use Sunrice\Commerce\Orders\Models\Order;
use Sunrice\Commerce\Orders\Models\Shipment;
use Sunrice\Commerce\Orders\OrderStatus;
use Sunrice\Commerce\Reviews\Models\Review;

/**
 * N days after an order reached the customer — a shipment marked delivered,
 * a pickup order collected, or the order completed, whichever came first —
 * ask for a review of what they bought ({review_items}: each product with
 * a "Write a review" link). Only paid orders that can be reviewed; one
 * email per order; skipped when the order was cancelled or refunded since,
 * or every product already has their review.
 */
class ReviewRequest implements ChecksStillDue, HasSampleContext, Trigger
{
    public function key(): string
    {
        return 'review_request';
    }

    public function label(): string
    {
        return 'Review request';
    }

    public function description(): string
    {
        return 'Ask for a review a few days after the order was delivered or picked up.';
    }

    public function delay(): array
    {
        return ['unit' => 'days', 'label' => 'Days after delivery or pickup', 'default' => 5];
    }

    public function template(): string
    {
        return 'review_request';
    }

    public function recipients(int $delay, CarbonInterface $from, CarbonInterface $to): iterable
    {
        if (! app(Features::class)->active('reviews')) {
            return;
        }
        $start = $from->copy()->subDays($delay);
        $end = $to->copy()->subDays($delay);
        $ids = collect()
            // Delivered by a courier…
            ->merge(Shipment::query()->where('delivered_at', '>', $start)->where('delivered_at', '<=', $end)->pluck('order_id'))
            // …collected (a pickup order's shipment is the pickup)…
            ->merge(Shipment::query()->where('shipped_at', '>', $start)->where('shipped_at', '<=', $end)->pluck('order_id'))
            // …or completed by staff.
            ->merge(Order::query()->where('completed_at', '>', $start)->where('completed_at', '<=', $end)->pluck('id'))
            ->unique()->values();

        foreach ($ids->chunk(200) as $chunk) {
            /** @var Collection<int, Order> $orders */
            $orders = Order::query()->whereKey($chunk->all())->with('customer')->orderBy('id')->get();
            foreach ($orders as $order) {
                if (! $this->reviewable($order) || ($order->shipments()->exists() && ! $this->received($order, $start, $end))) {
                    continue;
                }
                $customer = $order->customer;
                if ($customer === null || ! filter_var($customer->email, FILTER_VALIDATE_EMAIL) || ! Consent::allows($customer)) {
                    continue;
                }
                yield new Recipient($customer, $customer->email, (string) ($order->locale ?? $customer->locale ?? Locales::default()), 'order:'.$order->id, ['order_id' => $order->id]);
            }
        }
    }

    /** @param  array<string, mixed>  $context */
    public function stillDue(?Customer $customer, string $dedupeKey, array $context): bool
    {
        $order = Order::query()->find((int) ($context['order_id'] ?? 0));
        if ($order === null || $customer === null || ! $this->reviewable($order)) {
            return false;
        }
        $products = $order->items()->whereNull('parent_id')->whereNotNull('product_id')->pluck('product_id')->unique();
        $reviewed = Review::query()->where('customer_id', $customer->id)->whereIn('product_id', $products->all())->pluck('product_id')->unique();

        return $products->diff($reviewed)->isNotEmpty();
    }

    /** @return array<string, mixed> */
    public function sampleContext(): array
    {
        $order = Order::query()->where('type', 'order')->where('payment_status', OrderStatus::PAID)
            ->whereIn('status', [OrderStatus::PROCESSING, OrderStatus::COMPLETED])->whereNotNull('customer_id')->latest('id')->first()
            ?? Order::query()->where('type', 'order')->whereNotNull('customer_id')->latest('id')->first();

        return $order === null ? [] : ['order_id' => $order->id];
    }

    /** A paid order, not cancelled or refunded, with products (what SubmitReview accepts). */
    protected function reviewable(Order $order): bool
    {
        return $order->type === 'order' && $order->deleted_at === null && $order->payment_status === OrderStatus::PAID
            && in_array($order->status, [OrderStatus::PROCESSING, OrderStatus::COMPLETED], true)
            && $order->items()->whereNotNull('product_id')->exists();
    }

    /**
     * Whether the order first reached the customer in the window: a courier
     * shipment's delivery or a pickup, else (never marked delivered) completing it.
     */
    protected function received(Order $order, CarbonInterface $start, CarbonInterface $end): bool
    {
        $shipments = $order->shipments()->where('status', '!=', 'cancelled')->get();
        $moments = $order->isPickup()
            ? $shipments->pluck('shipped_at')->filter()
            : $shipments->pluck('delivered_at')->filter();
        $first = $moments->sort()->first() ?? $order->completed_at;

        return $first !== null && $first->greaterThan($start) && $first->lessThanOrEqualTo($end);
    }
}
