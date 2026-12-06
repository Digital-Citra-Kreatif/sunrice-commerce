<?php

declare(strict_types=1);

namespace Sunrice\Commerce\Marketing\Automations;

use Carbon\CarbonInterface;
use Illuminate\Support\Facades\DB;
use Sunrice\Cms\Support\Locales;
use Sunrice\Commerce\Catalog\Models\Product;
use Sunrice\Commerce\Catalog\Models\Variant;
use Sunrice\Commerce\Catalog\PriceIndex;
use Sunrice\Commerce\Customers\Models\Customer;
use Sunrice\Commerce\Marketing\Audience;
use Sunrice\Commerce\Marketing\Recipient;
use Sunrice\Commerce\Wishlist\WishlistItem;

/**
 * Products in a customer's wishlist now cost at least N% less than when
 * they saved them (a sale, a flash sale, a lower price), and are in stock:
 * one email listing them ({wishlist_items}, the old price struck through).
 * One email per product and price, so the same sale isn't announced twice;
 * a deeper cut is news again. Skipped at sending when nothing is cheaper
 * any more (the sale ended, they bought it or took it out of the wishlist).
 *
 * Unlike the other triggers it doesn't look back to a moment: each run
 * compares today's prices, so turning it on mails drops already running.
 */
class PriceDrop implements ChecksStillDue, HasSampleContext, Trigger
{
    public function key(): string
    {
        return 'price_drop';
    }

    public function label(): string
    {
        return 'Wishlist price drop';
    }

    public function description(): string
    {
        return 'Products in their wishlist went on sale or got cheaper.';
    }

    public function delay(): array
    {
        return ['unit' => 'percent', 'label' => 'At least this much cheaper (%)', 'default' => 5];
    }

    public function template(): string
    {
        return 'price_drop';
    }

    public function recipients(int $delay, CarbonInterface $from, CarbonInterface $to): iterable
    {
        // Only customers with a candidate (the product's lowest price fell below what they saw): one query a run.
        $customers = Audience::reachable()->whereIn('commerce_customers.id', DB::table('commerce_wishlist_items as wi')
            ->join('commerce_wishlists as w', 'w.id', '=', 'wi.wishlist_id')
            ->join('commerce_products as p', 'p.id', '=', 'wi.product_id')
            ->whereNotNull('w.customer_id')->whereNull('p.removed_at')->where('p.in_stock', true)
            ->whereNotNull('wi.price_seen')->whereColumn('p.min_price', '<', 'wi.price_seen')
            ->select('w.customer_id'));
        foreach ($customers->lazyById(200, 'commerce_customers.id', 'id') as $customer) {
            $items = $this->dropped($customer, $delay);
            if ($items === []) {
                continue;
            }
            $key = collect($items)->map(fn (array $i) => $i['item_id'].'@'.$i['price'])->sort()->implode(',');
            yield new Recipient($customer, $customer->email, (string) ($customer->locale ?? Locales::default()), 'price_drop:'.md5($key), [
                'wishlist_items' => $items, 'percent' => $delay,
            ]);
        }
    }

    /** @param  array<string, mixed>  $context */
    public function stillDue(?Customer $customer, string $dedupeKey, array $context): bool
    {
        if ($customer === null) {
            return false;
        }
        $now = collect($this->dropped($customer, (int) ($context['percent'] ?? 0)))->keyBy('item_id');

        // At least one of the emailed products is still that cheap (or cheaper).
        return collect((array) ($context['wishlist_items'] ?? []))
            ->contains(fn (array $i) => isset($now[$i['item_id']]) && $now[$i['item_id']]['price'] <= $i['price']);
    }

    /** @return array<string, mixed> */
    public function sampleContext(): array
    {
        $item = WishlistItem::query()->whereHas('product', fn ($q) => $q->whereNull('removed_at'))->latest('id')->first();
        if ($item === null) {
            return [];
        }
        $now = WishlistItem::priceNow($item->product_id, $item->variant_id) ?? 0;

        return ['wishlist_items' => [[
            'item_id' => $item->id, 'product_id' => $item->product_id, 'variant_id' => $item->variant_id,
            'price' => $now, 'was' => max((int) $item->price_seen, (int) round($now * 1.2)),
        ]], 'percent' => 0];
    }

    /**
     * The customer's wishlist items now at least $percent cheaper than when saved, in stock.
     *
     * @return array<int, array{item_id: int, product_id: int, variant_id: int|null, price: int, was: int}>
     */
    public function dropped(Customer $customer, int $percent): array
    {
        $factor = max(0, 100 - max(0, $percent)) / 100;
        // Cheap first pass on the listing columns: the lowest price is at most the variant's.
        $items = WishlistItem::query()->select('commerce_wishlist_items.*')
            ->join('commerce_wishlists as w', 'w.id', '=', 'commerce_wishlist_items.wishlist_id')
            ->join('commerce_products as p', 'p.id', '=', 'commerce_wishlist_items.product_id')
            ->where('w.customer_id', $customer->id)->whereNull('p.removed_at')->where('p.in_stock', true)
            ->whereNotNull('commerce_wishlist_items.price_seen')->whereNotNull('p.min_price')
            ->whereColumn('p.min_price', '<', 'commerce_wishlist_items.price_seen')
            // Bought since they saved it: no news for them.
            ->whereNotExists(fn ($q) => $q->from('commerce_order_items as oi')->join('commerce_orders as o', 'o.id', '=', 'oi.order_id')
                ->whereColumn('oi.product_id', 'commerce_wishlist_items.product_id')->where('o.customer_id', $customer->id)
                ->whereNotIn('o.status', ['cancelled', 'failed'])->whereColumn('o.created_at', '>=', 'commerce_wishlist_items.created_at'))
            ->orderBy('commerce_wishlist_items.id')->limit(50)->get();
        $out = [];
        foreach ($items as $item) {
            $product = Product::query()->find($item->product_id);
            if ($product === null) {
                continue;
            }
            $variant = $item->variant_id !== null ? Variant::query()->find($item->variant_id) : null;
            if ($variant !== null) {
                if (! $variant->active || ! $variant->hasPrice() || $variant->computedStockStatus() === 'out_of_stock') {
                    continue;
                }
                $variant->setRelation('product', $product);
                $price = app(PriceIndex::class)->currentPrice($product, $variant);
            } else {
                $price = (int) $product->min_price;
            }
            if ($price <= (int) floor((int) $item->price_seen * $factor) && $price < (int) $item->price_seen) {
                $out[] = ['item_id' => (int) $item->id, 'product_id' => (int) $item->product_id, 'variant_id' => $item->variant_id, 'price' => $price, 'was' => (int) $item->price_seen];
            }
        }

        return $out;
    }
}
