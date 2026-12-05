<?php

declare(strict_types=1);

use Sunrice\Commerce\Cart\Actions\AddToCart;
use Sunrice\Commerce\Cart\Actions\UpdateCartItem;
use Sunrice\Commerce\Cart\CartException;
use Sunrice\Commerce\Cart\CartManager;
use Sunrice\Commerce\Cart\Models\Cart;
use Sunrice\Commerce\Customers\Models\Customer;

// Real parallel taps are in tests/Concurrency (MySQL); these pin what the cart lock decides.

beforeEach(function () {
    $this->mug = checkoutStore(['initial_stock' => 10]);
    $this->rina = buyer();
    $this->cart = Cart::query()->create(['token' => str_repeat('a', 64), 'status' => 'active', 'currency' => 'IDR', 'last_activity_at' => now(),
        'customer_id' => Customer::forUser($this->rina)->id]);
});

it('adds to a new cart when the one this request found was checked out meanwhile', function () {
    $carts = app(CartManager::class);
    expect($carts->current()?->id)->toBe($this->cart->id);
    // Another tab placed the order between finding the cart and adding to it.
    $this->cart->forceFill(['status' => 'converted'])->save();

    $item = app(AddToCart::class)->handle($this->mug->id, 2);

    expect($item->cart_id)->not->toBe($this->cart->id)
        ->and($this->cart->items()->count())->toBe(0)
        ->and(Cart::query()->whereKey($item->cart_id)->value('status'))->toBe('active')
        ->and($item->quantity)->toBe(2);
});

it('adds to the line that is in the cart now, not the one read before', function () {
    app(AddToCart::class)->handle($this->mug->id, 1);
    // Another request raised the line meanwhile.
    $this->cart->items()->sole()->forceFill(['quantity' => 4])->save();

    expect(app(AddToCart::class)->handle($this->mug->id, 1)->quantity)->toBe(5)
        ->and($this->cart->items()->count())->toBe(1);
});

it('sets a quantity under the cart lock and still caps it at the stock', function () {
    $item = app(AddToCart::class)->handle($this->mug->id, 1);

    expect(app(UpdateCartItem::class)->handle($item->id, 3)->quantity)->toBe(3)
        ->and(fn () => app(UpdateCartItem::class)->handle($item->id, 11))->toThrow(CartException::class);
});
