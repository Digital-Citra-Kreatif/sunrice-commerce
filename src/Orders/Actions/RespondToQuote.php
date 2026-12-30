<?php

declare(strict_types=1);

namespace Sunrice\Commerce\Orders\Actions;

use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;
use Sunrice\Commerce\Checkout\Actions\PlaceOrder;
use Sunrice\Commerce\Orders\Actor;
use Sunrice\Commerce\Orders\Events\QuoteSent;
use Sunrice\Commerce\Orders\Models\Order;
use Sunrice\Commerce\Orders\Models\OrderItem;
use Sunrice\Commerce\Orders\OrderStateMachine;
use Sunrice\Commerce\Orders\OrderStatus;
use Sunrice\Commerce\Orders\Timeline;
use Sunrice\Commerce\Settings\StoreSettings;
use Sunrice\Commerce\Support\StoreTime;

/**
 * Staff price a quote request (ARCHITECTURE.md §12.4): lines, unit
 * prices, shipping and discount, and how long it is valid. Sending it
 * makes it Quoted and emails the customer the quote page.
 */
class RespondToQuote
{
    public function __construct(protected StaffPricing $pricing, protected OrderStateMachine $states, protected Timeline $timeline) {}

    /**
     * @param  array<int, array{variant_id: int|string, quantity: int|string, unit_price?: int|string|null, item_id?: int|string|null, frozen?: int, frozen_source?: string|array{type: string, id?: int|string|null, label?: string|null}}>  $lines
     * @param  array{label: string, cost: int}|null  $shipping
     * @param  array{label: string, amount: int}|null  $discount
     *
     * @throws ValidationException
     */
    public function handle(Order $quote, array $lines, ?array $shipping, ?array $discount, ?Carbon $validUntil, Actor $actor, mixed $staff, bool $send = true): Order
    {
        $updated = DB::transaction(function () use ($quote, $lines, $shipping, $discount, $validUntil, $actor, $staff, $send): Order {
            /** @var Order $locked */
            $locked = Order::withTrashed()->whereKey($quote->id)->lockForUpdate()->firstOrFail();
            if (! $locked->isQuote() || $locked->trashed() || ! in_array($locked->status, [OrderStatus::REQUESTED, OrderStatus::QUOTED], true)) {
                throw ValidationException::withMessages(['lines' => __('Only open quote requests can be priced.')]);
            }
            $items = $locked->items()->whereNull('parent_id')->with('variant.product')->get()->keyBy('id');
            $unpriced = [];
            foreach ($lines as $i => &$line) {
                $item = isset($line['item_id']) ? $items->get((int) $line['item_id']) : null;
                // Asked for without a price (the product has none): it needs one before the quote goes out.
                if ($send && $item !== null && ! isset($line['unit_price']) && ($item->meta['on_request'] ?? false)
                    && $item->variant !== null && ! $item->variant->hasPrice() && ! $item->variant->product->isBundle()) {
                    $unpriced["lines.{$i}.unit_price"] = __('Set a price for :item before sending.', ['item' => $item->title()]);
                }
                if ($item !== null && ! isset($line['unit_price'])) {
                    $line['variant_id'] = (int) $item->variant_id;
                    $line['frozen'] = $item->unit_price;
                    $line['frozen_source'] = $item->price_source ?? 'base';
                }
            }
            unset($line);
            if ($unpriced !== []) {
                throw ValidationException::withMessages($unpriced);
            }
            $state = $this->pricing->calculate($lines, $locked->customer?->user(), $locked->shipping_address, array_filter(['shipping' => $shipping, 'discount' => $discount]),
                $staff, channel: 'quote', email: $locked->email, pricesAllowed: true, billing: $locked->billing_address);
            if ($state->isEmpty()) {
                throw ValidationException::withMessages(['lines' => __('A quote needs at least one product.')]);
            }
            $validUntil ??= StoreTime::endOfDay(StoreTime::local(now()->addDays((int) app(StoreSettings::class)->get('checkout.quote_valid_days', 14))));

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
                'fulfillment_status' => $state->shipping['needed'] ? OrderStatus::UNFULFILLED : OrderStatus::NOT_REQUIRED,
                'quote_valid_until' => $validUntil,
                'version' => $locked->version + 1,
            ])->save();
            if ($send && $locked->status === OrderStatus::REQUESTED) {
                $this->states->transition($locked, OrderStatus::QUOTED, $actor);
            }
            if ($send) {
                $this->timeline->record($locked, 'email', Timeline::text('commerce::orders.timeline.quote_sent'), [], $actor, 'customer');
            }

            return $locked;
        });

        $quote->setRawAttributes($updated->getAttributes(), true);
        if ($send) {
            DB::afterCommit(fn () => QuoteSent::dispatch($updated->fresh() ?? $updated));
        }

        return $quote->refresh();
    }
}
