<?php

declare(strict_types=1);

namespace Sunrice\Commerce\Marketing;

use Illuminate\Support\Facades\Route;
use Sunrice\Account\Routing\AccountRoutes;
use Sunrice\Commerce\Cart\LineSummary;
use Sunrice\Commerce\Cart\Models\Cart;
use Sunrice\Commerce\Catalog\Models\Product;
use Sunrice\Commerce\Catalog\Models\Variant;
use Sunrice\Commerce\Customers\Models\Customer;
use Sunrice\Commerce\Orders\Models\Order;
use Sunrice\Commerce\Support\MoneyFormatter;
use Sunrice\Commerce\Support\StoreTime;

/**
 * Smart tags in a marketing email's subject, text and button: {first_name},
 * {cart_items}… replaced for each recipient. A fallback follows a bar,
 * for when the value is empty: {first_name|there}. Unknown tags are left
 * as they are, so a typo shows up in the test email.
 */
class SmartTags
{
    /** Tags whose value is HTML (left unescaped in the body; text elsewhere). */
    public const HTML = ['cart_items', 'review_items', 'wishlist_items'];

    /** @return array<string, string> tag => description */
    public static function all(): array
    {
        return [
            'first_name' => 'First name',
            'name' => 'Full name',
            'email' => 'Email address',
            'store_name' => 'Store name',
            'store_url' => 'Store home page',
            'account_url' => 'My Account page',
            'orders_count' => 'Number of orders',
            'total_spent' => 'Total spent',
            'last_order_number' => 'Last order number',
            'last_order_date' => 'Last order date',
            'days_since_last_order' => 'Days since the last order',
            'cart_url' => 'Link that brings back their cart',
            'cart_items' => 'Products in their cart',
            'cart_total' => 'Cart subtotal',
            'order_number' => 'The order the email is about (review requests)',
            'review_items' => 'Products of the order, each with a review link',
            'wishlist_items' => 'Wishlist products that got cheaper, with the old price',
            'wishlist_url' => 'Their wishlist page',
            'voucher_code' => 'The email\'s voucher code',
            'unsubscribe_url' => 'Unsubscribe link',
        ];
    }

    /**
     * The values for one recipient.
     *
     * @param  array<string, mixed>  $extra  voucher_code, cart, order, wishlist_items, unsubscribe_url…
     * @return array<string, string>
     */
    public function values(?Customer $customer, string $email, string $locale, array $extra = []): array
    {
        $money = app(MoneyFormatter::class);
        $name = (string) $customer?->realName();
        $last = $customer !== null && $customer->orders_count > 0
            ? Order::query()->where('customer_id', $customer->id)->where('type', 'order')->latest('placed_at')->first()
            : null;
        $cart = $extra['cart'] ?? null;
        $order = $extra['order'] ?? null;

        return [
            'first_name' => $name === '' ? '' : explode(' ', $name)[0],
            'name' => $name,
            'email' => $email,
            'store_name' => commerce_store_name(),
            'store_url' => url('/'),
            'account_url' => AccountRoutes::url('sunrice.account.dashboard', [], $locale),
            'orders_count' => (string) ($customer->orders_count ?? 0),
            'total_spent' => $money->format((int) ($customer->total_spent ?? 0)),
            'last_order_number' => $last?->displayNumber() ?? '',
            'last_order_date' => StoreTime::date($last?->placed_at, 'j F Y', $locale),
            'days_since_last_order' => $customer?->last_order_at !== null ? (string) (int) $customer->last_order_at->diffInDays(now()) : '',
            'cart_url' => (string) ($extra['cart_url'] ?? ''),
            'cart_items' => $cart instanceof Cart ? $this->cartItems($cart, $locale) : '',
            'cart_total' => $cart instanceof Cart ? $money->format($this->cartSubtotal($cart)) : '',
            'order_number' => $order instanceof Order ? $order->displayNumber() : '',
            'review_items' => $order instanceof Order ? $this->reviewItems($order, $locale) : '',
            'wishlist_items' => is_array($extra['wishlist_items'] ?? null) ? $this->wishlistItems($extra['wishlist_items'], $locale) : '',
            'wishlist_url' => Route::has('commerce.wishlist') ? commerce_url('commerce.wishlist', [], $locale) : url('/'),
            'voucher_code' => (string) ($extra['voucher_code'] ?? ''),
            'unsubscribe_url' => (string) ($extra['unsubscribe_url'] ?? ''),
        ];
    }

    /**
     * Replace the tags in $template. In HTML, values are escaped (except
     * {cart_items}); in text, HTML values become plain lines.
     *
     * @param  array<string, string>  $values
     */
    public function render(string $template, array $values, bool $html = false): string
    {
        // Editors encode braces in link addresses: href="%7Bcart_url%7D".
        $template = preg_replace('/%7B([a-z_]+)(?:%7C([^%]*))?%7D/i', '{$1|$2}', $template) ?? $template;

        return preg_replace_callback('/\{([a-z_]+)(?:\|([^{}]*))?\}/', function (array $m) use ($values, $html): string {
            if (! array_key_exists($m[1], $values)) {
                return $m[0];
            }
            $value = $values[$m[1]];
            if ($value === '') {
                $fallback = rawurldecode($m[2] ?? '');

                return $html ? e($fallback) : $fallback;
            }
            if (in_array($m[1], self::HTML, true)) {
                return $html ? $value : trim(html_entity_decode(strip_tags(str_replace(['</li>', '</tr>', '<br>'], ["\n", "\n", ' · '], $value))));
            }

            return $html ? e($value) : $value;
        }, $template) ?? $template;
    }

    protected function cartItems(Cart $cart, string $locale): string
    {
        $money = app(MoneyFormatter::class);
        $rows = [];
        foreach ($cart->items()->with('variant.product')->limit(10)->get() as $item) {
            $variant = $item->variant;
            $product = $variant->product;
            $rows[] = [
                'title' => ProductBlock::title($product, $locale) ?: (string) $variant->sku,
                // The variant as the cart names it (Cart\LineSummary), then the quantity.
                'details' => implode(' · ', array_filter([LineSummary::variant($variant->title), __('commerce::marketing.quantity', ['count' => $item->quantity], $locale)])),
                'url' => ProductBlock::url($product, $variant, $locale),
                'image' => ProductBlock::image($product, $variant, $locale),
                'price' => $item->unit_price_seen !== null ? $money->format((int) $item->unit_price_seen * $item->quantity) : '',
            ];
        }

        return ProductBlock::html($rows);
    }

    /** The order's products, each with a link to its reviews (signed-in buyers can write one there). */
    protected function reviewItems(Order $order, string $locale): string
    {
        $rows = [];
        $seen = [];
        foreach ($order->items()->whereNull('parent_id')->whereNotNull('product_id')->get() as $item) {
            $product = Product::query()->find($item->product_id);
            if ($product === null || isset($seen[$product->id])) {
                continue;
            }
            $seen[$product->id] = true;
            $variant = $item->variant_id !== null ? Variant::query()->find($item->variant_id) : null;
            $url = ProductBlock::url($product, $variant, $locale);
            $rows[] = [
                'title' => ProductBlock::title($product, $locale) ?: $item->name,
                'details' => (string) LineSummary::variant($item->variant_title),
                'url' => $url,
                'image' => ProductBlock::image($product, $variant, $locale),
                'action' => $url !== null ? ['label' => __('commerce::marketing.write_review', [], $locale), 'url' => $url.'#reviews'] : null,
            ];
            if (count($rows) >= 10) {
                break;
            }
        }

        return ProductBlock::html($rows);
    }

    /** @param  array<int, array<string, mixed>>  $items  PriceDrop's: product_id, variant_id, price, was */
    protected function wishlistItems(array $items, string $locale): string
    {
        $money = app(MoneyFormatter::class);
        $rows = [];
        foreach (array_slice($items, 0, 10) as $i) {
            $product = Product::query()->find((int) ($i['product_id'] ?? 0));
            if ($product === null) {
                continue;
            }
            $variant = ! empty($i['variant_id']) ? Variant::query()->find((int) $i['variant_id']) : null;
            $rows[] = [
                'title' => ProductBlock::title($product, $locale),
                'details' => $variant !== null ? (string) $variant->title : '',
                'url' => ProductBlock::url($product, $variant, $locale),
                'image' => ProductBlock::image($product, $variant, $locale),
                'price' => $money->format((int) $i['price']),
                'old_price' => (int) ($i['was'] ?? 0) > (int) $i['price'] ? $money->format((int) $i['was']) : null,
            ];
        }

        return ProductBlock::html($rows);
    }

    protected function cartSubtotal(Cart $cart): int
    {
        return (int) $cart->items()->get()->sum(fn ($i) => (int) $i->unit_price_seen * (int) $i->quantity);
    }
}
