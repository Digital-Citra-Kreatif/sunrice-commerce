<?php

declare(strict_types=1);

use Dom\HTMLDocument;
use Illuminate\Foundation\Http\Middleware\ValidateCsrfToken;
use Illuminate\Http\Request;
use Sunrice\Commerce\Catalog\Actions\ScaffoldStore;
use Sunrice\Commerce\Catalog\Models\Variant;
use Sunrice\Commerce\Catalog\ProductViewFactory;
use Sunrice\Commerce\Storefront\PageCache;

/*
 * 0.6.5: the product page's quantity limit counts what the cart already holds of the variant, as
 * the add endpoint checks it, so the page never offers a quantity the server refuses.
 */

beforeEach(function () {
    app(ScaffoldStore::class)->handle();
    // A chair in two finishes: 6 ivory left (no backorders, 10 per order), 50 sage (10 per order).
    publishProduct([
        'type' => 'variable',
        'options' => [['id' => 'finish', 'name' => 'Finish', 'values' => [['id' => 'ivory', 'label' => 'Ivory Bouclé'], ['id' => 'sage', 'label' => 'Sage']]]],
        'variants' => [
            ['id' => 'ivory', 'options' => ['finish' => 'ivory'], 'sku' => 'KALA-IVORY', 'price' => 4000000, 'track_stock' => true, 'initial_stock' => 6, 'max_qty' => 10],
            ['id' => 'sage', 'options' => ['finish' => 'sage'], 'sku' => 'KALA-SAGE', 'price' => 4000000, 'track_stock' => true, 'initial_stock' => 50, 'max_qty' => 10],
        ],
    ], title: 'Kala Lounge Chair');
    $this->ivory = Variant::query()->where('sku', 'KALA-IVORY')->firstOrFail();
    $this->sage = Variant::query()->where('sku', 'KALA-SAGE')->firstOrFail();
});

function limitPage(string $url = '/products/kala-lounge-chair'): HTMLDocument
{
    app(ProductViewFactory::class)->flush();

    return HTMLDocument::createFromString(test()->get($url)->assertOk()->getContent(), LIBXML_NOERROR);
}

it('leaves the limit as it was when the cart holds none of the product', function () {
    $page = limitPage();
    $limit = $page->querySelector('[data-commerce-buy-controls] + [data-commerce-quantity-limit]');

    expect($page->querySelector('[data-commerce-buy-controls] input[name="quantity"]')?->getAttribute('max'))->toBe('6')
        ->and($limit->getAttribute('data-in-cart'))->toBe('{}')
        ->and($limit->getAttribute('data-variant'))->toBe((string) $this->ivory->id)
        ->and($limit->getAttribute('data-order-max'))->toBe('6')
        ->and($limit->getAttribute('data-message-in-cart'))->toContain(':in_cart')->toContain(':count')
        ->and($limit->getAttribute('data-message-all-in-cart'))->toContain(':count')
        ->and($limit->getAttribute('data-cart-state'))->toEndWith('/commerce/api/cart')
        ->and($limit->hasAttribute('hidden'))->toBeTrue()
        ->and($page->querySelector('button.commerce-add__button')?->hasAttribute('disabled'))->toBeFalse();
});

it('exposes what the cart holds per variant and lowers the max by it', function () {
    // Two lines of the ivory chair (other meta) count together, as AddToCart counts them.
    $cart = cartWith([[$this->ivory, 1], [$this->sage, 3]]);
    $cart->items()->create(['variant_id' => $this->ivory->id, 'quantity' => 1, 'meta' => ['note' => 'gift']]);

    $page = limitPage();
    $limit = $page->querySelector('[data-commerce-quantity-limit]');
    $quantity = $page->querySelector('[data-commerce-buy-controls] input[name="quantity"]');

    // The database returns the variants in any order.
    expect(collect(json_decode((string) $limit->getAttribute('data-in-cart'), true))->sortKeys()->all())
        ->toBe(collect([$this->ivory->id => 2, $this->sage->id => 3])->sortKeys()->all())
        ->and($quantity->getAttribute('max'))->toBe('4')
        ->and($limit->hasAttribute('hidden'))->toBeFalse()
        ->and(trim($limit->textContent))->toBe('Sudah ada 2 di keranjang · tersisa 4 lagi')
        ->and($page->querySelector('button.commerce-add__button')?->hasAttribute('disabled'))->toBeFalse();
    // The picker rows stay the product's own (kept with the product, never per visitor).
    $rows = collect(json_decode((string) $page->querySelector('[data-commerce-picker]')->getAttribute('data-commerce-picker'), true)['variants'])->keyBy('sku');
    expect($rows['KALA-IVORY']['max'])->toBe(6)->and($rows['KALA-IVORY'])->not->toHaveKey('in_cart');

    // English.
    app()->setLocale('en');
    expect(__('commerce::storefront.product.quantity_in_cart', ['in_cart' => 2, 'count' => 4]))->toBe('You have 2 in your bag · 4 more available')
        ->and(__('commerce::storefront.product.quantity_all_in_cart', ['count' => 6]))->toBe('You already have all 6 in your bag');
});

it('turns Add to cart off with a reason when the cart already holds all there is', function () {
    cartWith([[$this->ivory, 6]]);

    $page = limitPage();
    $limit = $page->querySelector('[data-commerce-quantity-limit]');
    $quantity = $page->querySelector('[data-commerce-buy-controls] input[name="quantity"]');

    expect($page->querySelector('button.commerce-add__button')?->hasAttribute('disabled'))->toBeTrue()
        ->and(trim($limit->textContent))->toBe('Semua 6 sudah ada di keranjang')
        ->and($limit->hasAttribute('hidden'))->toBeFalse()
        ->and($quantity->getAttribute('max'))->toBe($quantity->getAttribute('min'));

    // The sage chair is still free to add.
    expect(limitPage('/products/kala-lounge-chair?variant=sage')->querySelector('[data-commerce-buy-controls] input[name="quantity"]')?->getAttribute('max'))->toBe('10');
});

it('offers exactly what the add endpoint accepts', function () {
    $this->withoutMiddleware(ValidateCsrfToken::class)->withCredentials();
    $cart = cartWith([[$this->ivory, 2]]);
    $max = (int) limitPage()->querySelector('[data-commerce-buy-controls] input[name="quantity"]')?->getAttribute('max');
    expect($max)->toBe(4);

    $cookie = ['commerce_cart' => $cart->token];
    $this->withCookies($cookie)->postJson('/commerce/api/cart/items', ['variant' => $this->ivory->id, 'quantity' => $max + 1])
        ->assertStatus(422)->assertJsonPath('reason', 'out_of_stock')
        // The refusal carries the cart: the page corrects its limit from it.
        ->assertJsonPath('cart.lines.0.variant_id', $this->ivory->id)->assertJsonPath('cart.lines.0.quantity', 2);
    $this->withCookies($cookie)->postJson('/commerce/api/cart/items', ['variant' => $this->ivory->id, 'quantity' => $max])
        ->assertOk()->assertJsonPath('cart.lines.0.quantity', 6);
});

it('mirrors the per-order maximum and the step once some are in the cart', function () {
    $this->sage->update(['min_qty' => 2, 'max_qty' => 8, 'qty_step' => 2]);
    cartWith([[$this->sage, 4]]);

    $quantity = limitPage('/products/kala-lounge-chair?variant=sage')->querySelector('[data-commerce-buy-controls] input[name="quantity"]');

    // 8 per order, 4 in the cart: 4 more, in steps of 2 from 2 (the minimum is met already).
    expect($quantity->getAttribute('max'))->toBe('4')
        ->and($quantity->getAttribute('min'))->toBe('2')
        ->and($quantity->getAttribute('value'))->toBe('2');
});

it('is cache-safe: a page with a cart is never kept, and a kept page knows no cart', function () {
    $cart = cartWith([[$this->ivory, 2]]);
    $request = Request::create('/products/kala-lounge-chair', cookies: ['commerce_cart' => $cart->token]);

    expect(PageCache::personal($request))->toBeTrue()
        ->and(PageCache::personal(Request::create('/products/kala-lounge-chair')))->toBeFalse();
});
