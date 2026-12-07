<?php

declare(strict_types=1);

namespace Sunrice\Commerce\Cart;

use Sunrice\Commerce\Cart\Models\Cart;
use Sunrice\Commerce\Cart\Models\CartItem;

/**
 * The count the mini cart and the bottom navigation show: the quantities of
 * lines that can be bought now (what the cart page counts). Scoped to the
 * request: a CartView already built for the same cart and lines is reused, so
 * a page that renders the cart doesn't price it a second time for a badge.
 */
final class CartCount
{
    /** @var array<string, int> */
    private array $counts = [];

    public function remember(Cart $cart, int $count): void
    {
        $this->counts[$this->key($cart)] = $count;
    }

    public function of(?Cart $cart): int
    {
        if ($cart === null) {
            return 0;
        }
        $cart->loadMissing('items');
        if ($cart->items->isEmpty()) {
            return 0;
        }

        return $this->counts[$this->key($cart)] ?? CartView::for($cart, autoVouchers: false)->count();
    }

    /** The cart and its lines as they are now: a change to a line is a different key. */
    private function key(Cart $cart): string
    {
        return $cart->id.':'.$cart->items->map(fn (CartItem $item) => $item->id.'x'.$item->quantity)->implode(',');
    }
}
