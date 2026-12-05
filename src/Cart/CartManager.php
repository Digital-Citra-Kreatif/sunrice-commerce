<?php

declare(strict_types=1);

namespace Sunrice\Commerce\Cart;

use Illuminate\Contracts\Session\Session;
use Illuminate\Support\Facades\Cookie;
use Illuminate\Support\Str;
use Sunrice\Commerce\Cart\Models\Cart;
use Sunrice\Commerce\Contracts\Tracking;
use Sunrice\Commerce\Customers\Models\Customer;
use Sunrice\Commerce\Settings\StoreSettings;

/**
 * The visitor's cart: a signed-in customer's active cart, or the guest
 * cart of the `commerce_cart` cookie (created on the first write).
 *
 * A new cart's token comes from the browser session (a keyed hash of its
 * id and a counter), not from chance: parallel first adds of one visitor
 * (a guest tapping Add to cart several times before any cookie exists)
 * all name the same cart, insert it once (`INSERT IGNORE` on the unique
 * token) and fill it together, instead of each making a cart of its own
 * of which only the last cookie survived.
 */
class CartManager
{
    /** How many carts one session can make with tokens of its own before falling back to random ones. */
    private const SESSION_CARTS = 50;

    protected ?Cart $cart = null;

    protected bool $resolved = false;

    public function current(bool $create = false): ?Cart
    {
        if (! $this->resolved || ($create && $this->cart === null)) {
            $this->cart = $this->find() ?? ($create ? $this->create() : null);
            $this->resolved = true;
        }

        return $this->cart;
    }

    public function customer(): ?Customer
    {
        $user = commerce_customer();
        if ($user === null) {
            return null;
        }
        $customer = Customer::forUser($user);

        return $customer->exists ? $customer : null;
    }

    protected function find(): ?Cart
    {
        $customer = commerce_customer() !== null ? $this->customer() : null;
        if ($customer !== null) {
            $cart = Cart::query()->where('customer_id', $customer->id)->where('status', 'active')->latest('id')->first();
            if ($cart !== null) {
                return $cart;
            }
        }
        $token = request()->cookie($this->cookieName());
        if (! is_string($token) || strlen($token) !== 64) {
            return null;
        }
        $cart = Cart::query()->where('token', $token)->where('status', 'active')->first();
        // The cookie outlives the session: a customer's cart, with the contact details and
        // address typed at checkout, is theirs alone, and waits for them to sign in again.
        if ($cart !== null && $cart->customer_id !== null && $cart->customer_id !== $customer?->id) {
            return null;
        }
        // A guest cart found after signing in becomes the customer's.
        if ($cart !== null && $customer !== null && $cart->customer_id === null) {
            $cart->forceFill(['customer_id' => $customer->id])->save();
        }

        return $cart;
    }

    protected function create(): Cart
    {
        $customerId = $this->customer()?->id;
        $session = request()->hasSession() ? request()->session() : null;
        if ($session !== null && $session->getId() !== '') {
            foreach (range(0, self::SESSION_CARTS - 1) as $n) {
                $cart = $this->createForSession($session, $n, $customerId);
                if ($cart !== null) {
                    return $cart;
                }
            }
        }

        // No session (an API call), or its carts were all used: a token of chance.
        $cart = Cart::query()->create([...$this->attributes($customerId), 'token' => Str::random(64)]);
        $this->remember($cart);
        app(Tracking::class)->track('cart_created');

        return $cart;
    }

    /**
     * The session's n-th cart: inserted unless a parallel request of the
     * session did it first, then read with a locking read (the latest
     * committed row, whatever this transaction's snapshot). Null when that
     * cart is taken (ordered, or someone else's): try the next.
     */
    private function createForSession(Session $session, int $n, ?int $customerId): ?Cart
    {
        $key = config('app.key');
        $token = hash_hmac('sha256', 'commerce-cart|'.$session->getId().'|'.$n, is_string($key) ? $key : '');
        $now = now();
        $inserted = Cart::query()->insertOrIgnore([...$this->attributes($customerId), 'token' => $token, 'last_activity_at' => $now, 'created_at' => $now, 'updated_at' => $now]);
        $cart = Cart::query()->where('token', $token)->lockForUpdate()->first();
        $owner = $cart?->customer_id === null ? null : (int) $cart->customer_id;
        if ($cart === null || $cart->status !== 'active' || $owner !== $customerId) {
            return null;
        }
        $this->remember($cart);
        if ($inserted > 0) {
            app(Tracking::class)->track('cart_created');
        }

        return $cart;
    }

    /** @return array<string, mixed> */
    private function attributes(?int $customerId): array
    {
        return [
            'customer_id' => $customerId,
            'currency' => (string) app(StoreSettings::class)->get('general.currency.code', 'IDR'),
            'locale' => app()->getLocale(),
            'status' => 'active',
            'last_activity_at' => now(),
        ];
    }

    /** Keep this cart for the visitor (cookie for guests). */
    public function remember(Cart $cart): void
    {
        $this->cart = $cart;
        $this->resolved = true;
        $secure = is_bool($configured = config('session.secure')) ? $configured : request()->isSecure();
        Cookie::queue(Cookie::make($this->cookieName(), $cart->token, (int) config('commerce.cart.lifetime_days', 30) * 1440, secure: $secure, httpOnly: true, sameSite: 'lax'));
    }

    public function forget(): void
    {
        $this->cart = null;
        $this->resolved = true;
        Cookie::queue(Cookie::forget($this->cookieName()));
    }

    /** Forget what this request knows (after sign-in or out). */
    public function refresh(): void
    {
        $this->cart = null;
        $this->resolved = false;
    }

    public function cookieName(): string
    {
        return (string) config('commerce.cart.cookie', 'commerce_cart');
    }
}
