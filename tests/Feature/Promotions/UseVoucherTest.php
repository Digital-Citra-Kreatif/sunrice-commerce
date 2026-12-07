<?php

declare(strict_types=1);

use Dom\HTMLDocument;
use Illuminate\Foundation\Http\Middleware\ValidateCsrfToken;
use Illuminate\Support\Facades\Cache;
use Illuminate\Testing\TestResponse;
use Sunrice\Commerce\Cart\CartView;
use Sunrice\Commerce\Cart\Models\Cart;
use Sunrice\Commerce\Promotions\Vouchers\StoreVouchers;
use Sunrice\Commerce\Promotions\Vouchers\Voucher;

/*
| 0.6.92: Use on the product page's store vouchers (UseVoucher, CartController::useVoucher, POST
| /cart/vouchers with use=1). The code goes on the cart (created when there is none), applies now or
| is kept until the order qualifies, and the button shows "Used" once it is there.
| Mug: Rp50.000.
*/

beforeEach(function () {
    $this->withoutMiddleware(ValidateCsrfToken::class);
    config(['honeypot.enabled' => false]);
    Cache::forget(StoreVouchers::CACHE_KEY);
    $this->mug = checkoutStore(['initial_stock' => 50]);
});

function useListed(array $attributes): Voucher
{
    $voucher = Voucher::query()->create([...['type' => 'fixed_cart', 'value' => 5000, 'show_on_storefront' => true, 'combinable' => true], ...$attributes]);
    StoreVouchers::flush();

    return $voucher;
}

function useCode(string $code, bool $json = true): TestResponse
{
    app()->forgetScopedInstances();

    return $json
        ? test()->withCredentials()->postJson('/cart/vouchers', ['code' => $code, 'use' => '1'])
        : test()->from('/products/mug')->post('/cart/vouchers', ['code' => $code, 'use' => '1']);
}

/** @return array<string, array{0: string, 1: bool}> code => [button text, disabled] on the product page's vouchers */
function useButtons(): array
{
    app()->forgetScopedInstances();
    $doc = HTMLDocument::createFromString(test()->get('/products/mug?deferred=1')->assertOk()->getContent(), LIBXML_NOERROR);
    $buttons = [];
    foreach ($doc->querySelectorAll('form[data-commerce-voucher-use]') as $form) {
        $button = $form->querySelector('button[type=submit]');
        $buttons[$form->querySelector('input[name=code]')->getAttribute('value')] = [trim($button->textContent), $button->hasAttribute('disabled')];
    }

    return $buttons;
}

it('keeps a code used with an empty bag on a new cart and applies it once the order qualifies', function () {
    useListed(['name' => 'Ongkir', 'code' => 'ONGKIR', 'type' => 'free_shipping', 'value' => 0, 'min_subtotal' => 100000]);
    expect(Cart::query()->count())->toBe(0);

    useCode('ongkir')->assertOk()->assertJson(['applied' => false, 'error' => null, 'message' => 'Kode ONGKIR ditambahkan ke keranjang.']);
    $cart = Cart::query()->sole();
    expect($cart->vouchers)->toBe(['ONGKIR']);

    // One mug: below the minimum, the code waits on the cart (a pending chip with the reason), no error.
    $cart->items()->create(['variant_id' => $this->mug->id, 'quantity' => 1]);
    $this->withCookie((string) config('commerce.cart.cookie', 'commerce_cart'), $cart->token);
    app()->forgetScopedInstances();
    $page = HTMLDocument::createFromString($this->get('/cart')->assertOk()->getContent(), LIBXML_NOERROR);
    expect($page->querySelectorAll('.commerce-voucher-chip')->length)->toBe(1)
        ->and($page->querySelector('.commerce-voucher-chip--pending .commerce-voucher-chip__code')?->textContent)->toBe('ONGKIR')
        ->and($page->querySelector('.commerce-summary-vouchers__note')?->textContent)->toContain('Rp100.000');

    // Two: it applies by itself, once.
    $cart->items()->update(['quantity' => 2]);
    app()->forgetScopedInstances();
    $view = CartView::for($cart->fresh());
    expect($view->state->appliedCodes)->toBe(['ONGKIR']);
    $page = HTMLDocument::createFromString($this->get('/cart')->assertOk()->getContent(), LIBXML_NOERROR);
    expect(array_map(fn ($chip) => trim(preg_replace('/\s+/', ' ', $chip->textContent)), iterator_to_array($page->querySelectorAll('.commerce-voucher-chip'))))
        ->toBe(['ONGKIR Gratis ongkir']);
});

it('applies a code the cart qualifies for at once, and takes it off the codes the shopper removed', function () {
    useListed(['name' => 'Hemat', 'code' => 'HEMAT', 'value' => 20000]);
    $cart = cartWith([[$this->mug, 3]]);
    // Applied for the shopper, then removed: it stays out…
    app()->forgetScopedInstances();
    $this->withCredentials()->deleteJson('/cart/vouchers/HEMAT')->assertOk();
    expect($cart->fresh()->vouchers_declined)->toBe(['HEMAT'])->and(CartView::for($cart->fresh())->state->appliedCodes)->toBe([]);
    expect(useButtons())->toBe(['HEMAT' => ['Pakai', false]]);

    // …until Use puts it back.
    useCode('HEMAT')->assertOk()->assertJson(['applied' => true]);
    $cart->refresh();
    expect($cart->vouchers)->toBe(['HEMAT'])->and($cart->vouchers_declined)->toBeNull();
    app()->forgetScopedInstances();
    expect(CartView::for($cart)->state->totals['discount'])->toBe(20000)
        ->and(useButtons())->toBe(['HEMAT' => ['Dipakai', true]]);
});

it('shows Used for codes already on the cart, typed or applied for the shopper', function () {
    useListed(['name' => 'Hemat', 'code' => 'HEMAT', 'value' => 20000]);
    useListed(['name' => 'Lima', 'code' => 'LIMA', 'value' => 5000]);
    useListed(['name' => 'Besar', 'code' => 'BESAR', 'value' => 5000, 'min_subtotal' => 1000000]);
    // No cart: nothing is used (the answer every visitor without a cart shares).
    expect(useButtons())->toBe(['HEMAT' => ['Pakai', false], 'LIMA' => ['Pakai', false], 'BESAR' => ['Pakai', false]]);

    $cart = cartWith([[$this->mug, 3]]);
    $cart->forceFill(['vouchers' => ['BESAR']])->save();
    // HEMAT and LIMA combine and apply for the shopper; BESAR waits on the cart (kept by an earlier Use).
    expect(useButtons())->toBe(['HEMAT' => ['Dipakai', true], 'LIMA' => ['Dipakai', true], 'BESAR' => ['Dipakai', true]]);
});

it('refuses a code no cart change can fix, and one that is not listed', function () {
    useListed(['name' => 'Habis', 'code' => 'HABIS', 'usage_limit' => 1, 'times_used' => 1]);
    useListed(['name' => 'Rahasia', 'code' => 'RAHASIA', 'show_on_storefront' => false]);
    $cart = cartWith([[$this->mug, 1]]);

    useCode('HABIS')->assertStatus(422)->assertJson(['applied' => false])->assertJsonPath('error', fn ($error) => is_string($error) && $error !== '');
    useCode('RAHASIA')->assertStatus(422)->assertJsonPath('error', __('commerce::validation.voucher.not_found', ['code' => 'RAHASIA']));
    expect($cart->fresh()->vouchers)->toBeNull();
});

it('without JavaScript goes back to the product page with the answer', function () {
    useListed(['name' => 'Hemat', 'code' => 'HEMAT', 'value' => 20000]);
    cartWith([[$this->mug, 1]]);

    useCode('HEMAT', json: false)->assertRedirect('/products/mug')->assertSessionHas('commerce.success', 'Kode HEMAT ditambahkan ke keranjang.');
    useCode('NOPE', json: false)->assertRedirect('/products/mug')->assertSessionHas('commerce.error');
});
