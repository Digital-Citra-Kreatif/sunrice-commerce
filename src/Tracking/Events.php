<?php

declare(strict_types=1);

namespace Sunrice\Commerce\Tracking;

use Illuminate\Support\Str;
use Sunrice\Commerce\Cart\CartManager;
use Sunrice\Commerce\Cart\CartView;
use Sunrice\Commerce\Cart\Models\CartItem;
use Sunrice\Commerce\Catalog\Bundles;
use Sunrice\Commerce\Catalog\ProductView;
use Sunrice\Commerce\Catalog\ProductViewFactory;
use Sunrice\Commerce\Orders\Models\Order;
use Sunrice\Commerce\Orders\Models\OrderItem;
use Sunrice\Commerce\Settings\StoreSettings;

/**
 * The tracking events the server knows best, as commerce.js pushes them to
 * window.dataLayer (docs/tracking.md): GA4's name, an `event_id` (shared
 * with Meta/TikTok for deduplication with a later Conversions API), and
 * `ecommerce` {currency, value, items, …} for shopping events or the GA4
 * parameters at the top level for the others (login, sign_up,
 * generate_lead). No names, emails, phone numbers or addresses.
 *
 * @phpstan-type TrackingEvent array<string, mixed>
 */
class Events
{
    public function __construct(protected Items $items) {}

    /** @return TrackingEvent|null */
    public function addToCart(CartItem $line, int $quantity): ?array
    {
        return $this->cartChange('add_to_cart', $line, $quantity);
    }

    /** @return TrackingEvent|null */
    public function removeFromCart(CartItem $line, int $quantity): ?array
    {
        return $this->cartChange('remove_from_cart', $line, $quantity);
    }

    /** @return TrackingEvent|null */
    protected function cartChange(string $event, CartItem $line, int $quantity): ?array
    {
        if ($quantity < 1) {
            return null;
        }
        $variant = $line->variant;
        $product = $variant->product;
        $entry = $product->entry();
        $view = $entry !== null ? app(ProductViewFactory::class)->forEntry($entry) : null;
        $row = $view !== null ? collect($view->variants)->firstWhere('id', $variant->id) : null;
        $price = is_array($row) && isset($row['price']) ? (int) $row['price'] : null;
        $regular = is_array($row) && isset($row['regular']) ? (int) $row['regular'] : null;
        // 0.6.75: a set at the pieces the shopper chose (the line's meta), not at its default pieces.
        $choices = Bundles::fromMeta($line->meta);
        if ($price !== null && $choices !== null && $product->isBundle()) {
            $price = app(ProductViewFactory::class)->currentPrice($product, $variant, $choices);
            $regular = $regular !== null && $regular > $price ? $regular : null;
        }
        $item = $this->items->fromVariant($variant, $quantity, $price, $regular);

        return $this->ecommerce($event, [$item], $price !== null ? $price * $quantity : null);
    }

    /** @return TrackingEvent|null */
    public function addToWishlist(ProductView $view): ?array
    {
        $item = $this->items->fromView($view);
        if ($item === null) {
            return null;
        }
        $minor = isset($item['price']) ? (int) round((float) $item['price'] * $this->scale()) : null;

        return $this->ecommerce('add_to_wishlist', [$item], $minor);
    }

    /**
     * view_cart (the cart page) or begin_checkout (the checkout page).
     *
     * @return TrackingEvent|null
     */
    public function cart(string $event, CartView $cart): ?array
    {
        if ($cart->isEmpty()) {
            return null;
        }
        $items = [];
        foreach (array_values($cart->lines) as $i => $row) {
            $items[] = $this->items->fromLine($row['line'], ['index' => $i]);
        }
        $codes = array_values(array_filter(array_map('strval', (array) $cart->state->appliedCodes)));
        $totals = $cart->state->totals;
        $value = $cart->state->onRequest() ? null : max(0, (int) $totals['subtotal'] - (int) $totals['discount']);

        return $this->ecommerce($event, $items, $value, $codes !== [] ? ['coupon' => implode(',', $codes)] : []);
    }

    /**
     * The events a Tracker::later() marker stands for, built now.
     *
     * @param  array<string, mixed>  $marker
     * @return list<TrackingEvent>
     */
    public function deferred(array $marker): array
    {
        $kind = $marker['later'] ?? null;
        if ($kind === 'cart') {
            $cart = app(CartManager::class)->current();
            $event = $cart !== null ? $this->cart((string) ($marker['event'] ?? 'view_cart'), CartView::for($cart)) : null;

            return $event !== null ? [$event] : [];
        }
        $order = isset($marker['id']) ? Order::query()->with(['items.product', 'adjustments'])->find((int) $marker['id']) : null;
        if ($order === null) {
            return [];
        }
        if ($kind === 'quote') {
            return [$this->lead('quote', $order)];
        }
        if ($order->payment_method === 'whatsapp') {
            return [$this->lead('whatsapp_order', $order)];
        }

        return [$this->addShippingInfo($order), $this->addPaymentInfo($order), $this->purchase($order)];
    }

    /** @return TrackingEvent */
    public function addShippingInfo(Order $order): array
    {
        $tier = $order->isPickup() ? 'Pickup' : (string) ($order->shipping_method['label'] ?? $order->shipping_method['title'] ?? '');

        return $this->order('add_shipping_info', $order, array_filter(['shipping_tier' => $tier]));
    }

    /** @return TrackingEvent */
    public function addPaymentInfo(Order $order): array
    {
        return $this->order('add_payment_info', $order, array_filter(['payment_type' => (string) ($order->payment_method_title ?: $order->payment_method)]));
    }

    /**
     * purchase: once per order, its event_id the order number (a Conversions API
     * event sent later for the same order deduplicates against it).
     *
     * @return TrackingEvent
     */
    public function purchase(Order $order): array
    {
        $event = $this->order('purchase', $order, [
            'transaction_id' => (string) $order->number,
            'shipping' => $this->items->money((int) $order->shipping_total),
            'tax' => $this->items->money((int) $order->tax_total),
        ]);
        $event['event_id'] = 'purchase.'.$order->number;

        return $event;
    }

    /**
     * generate_lead: a quote request or a WhatsApp order (with its value), a
     * WhatsApp chat or an inquiry form (commerce.js, without).
     *
     * @return TrackingEvent
     */
    public function lead(string $source, ?Order $order = null): array
    {
        $params = ['lead_source' => $source];
        if ($order !== null) {
            $params['currency'] = $order->currency ?: $this->items->currency();
            $params['value'] = $this->items->money(max(0, (int) $order->subtotal - (int) $order->discount_total));
        }

        return ['event' => 'generate_lead', 'event_id' => $this->id('generate_lead'), ...$params];
    }

    /**
     * login or sign_up (a new account), with how: email_code, password, google…
     *
     * @return TrackingEvent
     */
    public function signedIn(string $method): array
    {
        $event = $method === 'registration' ? 'sign_up' : 'login';
        $how = match ($method) {
            'registration', 'code', 'verification' => 'email_code',
            default => Str::limit(Str::slug($method, '_'), 20, ''),
        };

        return ['event' => $event, 'event_id' => $this->id($event), 'method' => $how];
    }

    /**
     * @param  array<string, mixed>  $extra
     * @return TrackingEvent
     */
    protected function order(string $event, Order $order, array $extra = []): array
    {
        $codes = $order->relationLoaded('adjustments') ? $order->adjustments : $order->adjustments()->get();
        $coupon = $codes->pluck('code')->filter()->unique()->implode(',');
        $items = $order->items->whereNull('parent_id')->values()
            ->map(fn (OrderItem $item, int $i) => $this->items->fromOrderItem($item, ['index' => $i, 'coupon' => $coupon !== '' ? $coupon : null]))->all();
        $value = max(0, (int) $order->subtotal - (int) $order->discount_total);

        return $this->ecommerce($event, $items, $value, [...($coupon !== '' ? ['coupon' => $coupon] : []), ...$extra], $order->currency ?: null);
    }

    /**
     * @param  list<array<string, mixed>>  $items
     * @param  array<string, mixed>  $extra
     * @return TrackingEvent
     */
    public function ecommerce(string $event, array $items, ?int $valueMinor, array $extra = [], ?string $currency = null): array
    {
        $ecommerce = ['currency' => $currency ?? $this->items->currency()];
        if ($valueMinor !== null) {
            $ecommerce['value'] = $this->items->money($valueMinor);
        }

        return ['event' => $event, 'event_id' => $this->id($event), 'ecommerce' => [...$ecommerce, ...$extra, 'items' => $items]];
    }

    protected function id(string $event): string
    {
        return $event.'.'.Str::lower(Str::random(16));
    }

    protected function scale(): int
    {
        return 10 ** max(0, (int) app(StoreSettings::class)->get('general.currency.decimals', 0));
    }
}
