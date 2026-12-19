<?php

declare(strict_types=1);

namespace Sunrice\Commerce\Wishlist;

use Illuminate\Support\Facades\Cookie;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use Sunrice\Commerce\Cart\CartException;
use Sunrice\Commerce\Catalog\Models\Product;
use Sunrice\Commerce\Customers\Models\Customer;

/**
 * The visitor's wishlist: a customer's, or a guest's (cookie
 * `commerce_wishlist`), merged into the customer's at sign-in. Shared
 * read-only by its share link.
 *
 * Safe for parallel taps of the heart (CartManager's approach): a guest's
 * new wishlist takes its token from the browser session (a keyed hash of
 * its id and a counter), so parallel first taps name, insert once
 * (`INSERT IGNORE` on the unique token) and share one wishlist instead of
 * each making one of which only the last cookie survives. An account's
 * first wishlist is made under a lock on its customer row. Adding locks the
 * wishlist row, and `variant_key` makes (wishlist, product, variant) unique
 * even without a variant, so a double-tapped heart ends saved once or not
 * at all.
 */
class WishlistManager
{
    public const COOKIE = 'commerce_wishlist';

    /** How many wishlists one session can name before falling back to a random token. */
    private const SESSION_WISHLISTS = 20;

    protected ?Wishlist $wishlist = null;

    private ?string $owner = null;

    private bool $missing = false;

    public function current(bool $create = false): ?Wishlist
    {
        $user = commerce_customer();
        $owner = $user === null ? 'guest' : 'user:'.$user->getAuthIdentifier();
        if ($this->owner !== $owner) {
            $this->owner = $owner;
            $this->wishlist = null;
            $this->missing = false;
        }
        if ($this->wishlist !== null) {
            return $this->wishlist;
        }
        if ($user !== null) {
            $customer = Customer::forUser($user);
            if ($customer->exists) {
                $this->wishlist = Wishlist::query()->where('customer_id', $customer->id)->orderBy('id')->first()
                    ?? ($create ? $this->createForCustomer($customer) : null);

                return $this->wishlist;
            }
        }
        $token = request()->cookie(self::COOKIE);
        if (is_string($token) && strlen($token) === 64) {
            $this->wishlist = Wishlist::query()->where('token', $token)->whereNull('customer_id')->first();
        }
        if ($this->wishlist === null && $create) {
            $this->wishlist = $this->createForGuest();
            $secure = is_bool($configured = config('session.secure')) ? $configured : request()->isSecure();
            Cookie::queue(Cookie::make(self::COOKIE, (string) $this->wishlist->token, 60 * 24 * 365, secure: $secure, httpOnly: true, sameSite: 'lax'));
        }

        return $this->wishlist;
    }

    /** The account's wishlist, made once: parallel first taps wait on the customer row and find the first one's. */
    protected function createForCustomer(Customer $customer): Wishlist
    {
        return DB::transaction(function () use ($customer): Wishlist {
            Customer::query()->whereKey($customer->id)->lockForUpdate()->first();

            return Wishlist::query()->where('customer_id', $customer->id)->orderBy('id')->lockForUpdate()->first()
                ?? Wishlist::query()->create(['customer_id' => $customer->id, 'share_token' => Str::random(40)]);
        }, 3);
    }

    /** A guest's new wishlist, named after the session so parallel first taps share it. */
    protected function createForGuest(): Wishlist
    {
        $session = request()->hasSession() ? request()->session() : null;
        if ($session !== null && $session->getId() !== '') {
            $key = config('app.key');
            foreach (range(0, self::SESSION_WISHLISTS - 1) as $n) {
                $token = hash_hmac('sha256', 'commerce-wishlist|'.$session->getId().'|'.$n, is_string($key) ? $key : '');
                $now = now();
                Wishlist::query()->insertOrIgnore(['token' => $token, 'share_token' => Str::random(40), 'is_shared' => false, 'created_at' => $now, 'updated_at' => $now]);
                // A locking read: the latest committed row, whoever inserted it.
                $wishlist = Wishlist::query()->where('token', $token)->lockForUpdate()->first();
                if ($wishlist !== null && $wishlist->customer_id === null) {
                    return $wishlist;
                }
            }
        }

        // No session (an API call), or its names were all taken: a token of chance.
        return Wishlist::query()->create(['token' => Str::random(64), 'share_token' => Str::random(40)]);
    }

    public function add(int $productId, ?int $variantId = null): WishlistItem
    {
        $product = Product::query()->whereNull('removed_at')->find($productId);
        if ($product === null || ($variantId !== null && ! $product->variants()->whereKey($variantId)->exists())) {
            throw new CartException(__('commerce::storefront.availability.not_published'), 'not_published');
        }
        $wishlist = $this->current(create: true);
        $wishlist->unsetRelation('items');

        // One heart at a time per wishlist: the check, the limit and the insert see each other's rows.
        return DB::transaction(function () use ($wishlist, $productId, $variantId): WishlistItem {
            Wishlist::query()->whereKey($wishlist->id)->lockForUpdate()->first();
            $existing = $wishlist->items()->where('product_id', $productId)->where('variant_key', $variantId ?? 0)->first();
            if ($existing !== null) {
                return $existing;
            }
            if ($wishlist->items()->count() >= Wishlist::LIMIT) {
                throw new CartException(__('commerce::storefront.wishlist.full', ['count' => Wishlist::LIMIT]), 'limit');
            }

            return $wishlist->items()->create(['product_id' => $productId, 'variant_id' => $variantId]);
        }, 3);
    }

    public function remove(int $productId, ?int $variantId = null): void
    {
        $this->current()?->unsetRelation('items')->items()->where('product_id', $productId)->where('variant_key', $variantId ?? 0)->delete();
    }

    public function has(int $productId): bool
    {
        // Only card reads reuse a miss. Creation and removal still resolve current storage.
        $user = commerce_customer();
        if ($this->missing && $this->wishlist === null && $user !== null && $this->owner === 'user:'.$user->getAuthIdentifier()) {
            return false;
        }
        $wishlist = $this->current();
        $this->missing = $wishlist === null;

        return $wishlist?->items->contains('product_id', $productId) ?? false;
    }

    /** Turn the share link on or off; returns the wishlist. */
    public function share(bool $on): Wishlist
    {
        $wishlist = $this->current(create: true);
        $wishlist->forceFill(['is_shared' => $on])->save();

        return $wishlist;
    }

    /** At sign-in: the guest wishlist's items join the customer's (within the limit). */
    public function merge(Wishlist $guest, Customer $customer): Wishlist
    {
        $this->wishlist = null;
        $this->missing = false;
        $target = Wishlist::query()->where('customer_id', $customer->id)->first();
        if ($target === null) {
            $guest->forceFill(['customer_id' => $customer->id, 'token' => null])->save();

            return $guest;
        }
        DB::transaction(function () use ($guest, $target): void {
            Wishlist::query()->whereKey($target->id)->lockForUpdate()->first();
            $room = Wishlist::LIMIT - $target->items()->count();
            // Newest first within the room left; each keeps when it was saved, so "Recently added" stays true.
            foreach ($guest->items()->get() as $item) {
                if ($room <= 0) {
                    break;
                }
                if (! $target->items()->where('product_id', $item->product_id)->where('variant_key', $item->variant_id ?? 0)->exists()) {
                    $target->items()->create(['product_id' => $item->product_id, 'variant_id' => $item->variant_id, 'price_seen' => $item->price_seen, 'created_at' => $item->created_at ?? now()]);
                    $room--;
                }
            }
            $guest->delete();
        });

        return $target;
    }
}
