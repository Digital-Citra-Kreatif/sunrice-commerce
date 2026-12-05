<?php

declare(strict_types=1);

use Illuminate\Foundation\Http\Middleware\ValidateCsrfToken;
use Sunrice\Commerce\Cart\Models\Cart;

// A guest's first taps of Add to cart, before any cart cookie exists. The real parallel taps are in
// tests/Concurrency (MySQL); here each request is one of them: same session cookie, no cart cookie.

beforeEach(function () {
    $this->mug = checkoutStore(['initial_stock' => 10]);
});

it('puts a guest\'s parallel first adds into one cart (no cart cookie yet in any of them)', function () {
    $this->withoutMiddleware(ValidateCsrfToken::class);
    $this->get('/cart');
    // Every tap carries the session cookie; none carries the cart cookie, which only the answers set.
    $this->withCookie((string) config('session.cookie'), session()->getId());
    $before = Cart::query()->count();

    $this->post('/cart/items', ['variant' => $this->mug->id])->assertSessionHasNoErrors();
    $this->post('/cart/items', ['variant' => $this->mug->id])->assertSessionHasNoErrors();
    $this->post('/cart/items', ['variant' => $this->mug->id])->assertSessionHasNoErrors();

    expect(Cart::query()->count())->toBe($before + 1);
    $cart = Cart::query()->latest('id')->firstOrFail();
    expect($cart->customer_id)->toBeNull()
        ->and($cart->items()->sole()->quantity)->toBe(3);
});

it('gives the same session a new cart once its cart was ordered', function () {
    $this->withoutMiddleware(ValidateCsrfToken::class);
    $this->get('/cart');
    $this->withCookie((string) config('session.cookie'), session()->getId());

    $this->post('/cart/items', ['variant' => $this->mug->id])->assertSessionHasNoErrors();
    $first = Cart::query()->latest('id')->firstOrFail();
    $first->forceFill(['status' => 'converted'])->save();
    $this->post('/cart/items', ['variant' => $this->mug->id])->assertSessionHasNoErrors();
    $second = Cart::query()->latest('id')->firstOrFail();

    expect($second->id)->not->toBe($first->id)
        ->and($second->status)->toBe('active')
        ->and($second->token)->not->toBe($first->token)
        ->and($second->items()->sole()->quantity)->toBe(1)
        ->and($first->items()->sole()->quantity)->toBe(1);
});
