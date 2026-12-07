<?php

declare(strict_types=1);

use Dom\HTMLDocument;
use Illuminate\Foundation\Http\Middleware\ValidateCsrfToken;
use Illuminate\Testing\TestResponse;
use Sunrice\Commerce\Cart\CartView;
use Sunrice\Commerce\Cart\Models\Cart;
use Sunrice\Commerce\Orders\Actor;
use Sunrice\Commerce\Orders\Models\Order;
use Sunrice\Commerce\Orders\OrderStateMachine;
use Sunrice\Commerce\Pricing\PricingContext;
use Sunrice\Commerce\Promotions\Actions\GenerateVoucherCodes;
use Sunrice\Commerce\Promotions\Vouchers\Voucher;
use Sunrice\Commerce\Promotions\Vouchers\VoucherRedemptions;
use Sunrice\Commerce\Promotions\Vouchers\VoucherUsage;
use Sunrice\Commerce\Settings\StoreSettings;
use Sunrice\Commerce\Shipping\Models\ShippingMethod;

/*
| Listed codes applied for the shopper (AutoVouchers, Settings → Store → Checkout → "Apply the best
| listed voucher automatically"): which codes, the best combination, picking again as the cart changes,
| codes the shopper entered or removed, guests, and a code that runs out while the order is placed.
| Mug: Rp50.000, flat shipping Rp10.000.
*/

beforeEach(function () {
    $this->withoutMiddleware(ValidateCsrfToken::class);
    config(['honeypot.enabled' => false]);
    $this->mug = checkoutStore(['initial_stock' => 50]);
});

function autoListed(array $attributes): Voucher
{
    return Voucher::query()->create([...['type' => 'fixed_cart', 'value' => 5000, 'show_on_storefront' => true, 'combinable' => false], ...$attributes]);
}

/** @return array{0: CartView, 1: HTMLDocument} the cart as the cart page shows it */
function autoCart(Cart $cart): array
{
    app()->forgetScopedInstances();
    $page = HTMLDocument::createFromString(test()->get('/cart')->assertOk()->getContent(), LIBXML_NOERROR);
    app()->forgetScopedInstances();

    return [CartView::for($cart->fresh()), $page];
}

function autoChips(HTMLDocument $page): array
{
    return array_map(fn ($chip) => trim(preg_replace('/\s+/', ' ', $chip->textContent)), iterator_to_array($page->querySelectorAll('.commerce-voucher-chip')));
}

function placeAuto(array $input, string $hash): TestResponse
{
    return test()->post('/checkout', [...$input, 'action' => 'place', 'totals_hash' => $hash]);
}

it('applies the listed code that saves the most, never a private code or a batch code', function () {
    autoListed(['name' => 'Hemat', 'code' => 'HEMAT']);
    autoListed(['name' => 'Sepuluh', 'code' => 'SEPULUH', 'type' => 'percent', 'value' => 1000]);
    autoListed(['name' => 'Private', 'code' => 'PRIVATE', 'value' => 40000, 'show_on_storefront' => false]);
    $batch = autoListed(['name' => 'VIP', 'code' => 'VIP', 'value' => 30000]);
    app(GenerateVoucherCodes::class)->handle($batch, 2);
    $cart = cartWith([[$this->mug, 3]]);

    [$view, $page] = autoCart($cart);
    expect($view->autoCodes)->toBe(['SEPULUH'])
        ->and($view->state->totals['discount'])->toBe(15000)
        ->and((array) $cart->fresh()->vouchers)->toBe([])
        ->and(autoChips($page))->toBe(['SEPULUH -Rp15.000 Diterapkan otomatis'])
        ->and($page->querySelector('.commerce-voucher-chip--auto form')?->getAttribute('action'))->toEndWith('/cart/vouchers/SEPULUH')
        ->and(__('commerce::storefront.cart.voucher_auto', [], 'en'))->toBe('Applied automatically');

    // Equal savings: the listed order (priority, then the oldest).
    Voucher::query()->where('code', 'SEPULUH')->update(['type' => 'fixed_cart', 'value' => 5000]);
    [$view] = autoCart($cart);
    expect($view->autoCodes)->toBe(['HEMAT']);
});

it('adds a free-shipping code beside the best discount code within the combining rules', function () {
    autoListed(['name' => 'Hemat', 'code' => 'HEMAT', 'value' => 20000]);
    autoListed(['name' => 'Kecil', 'code' => 'KECIL', 'value' => 5000]);
    autoListed(['name' => 'Ongkir', 'code' => 'ONGKIR', 'type' => 'free_shipping', 'value' => 0]);
    $cart = cartWith([[$this->mug, 2]]);

    // The cart: shipping isn't chosen yet, so free shipping counts without an amount.
    [$view, $page] = autoCart($cart);
    expect($view->autoCodes)->toBe(['HEMAT', 'ONGKIR'])
        ->and(autoChips($page))->toBe(['HEMAT -Rp20.000 Diterapkan otomatis', 'ONGKIR Gratis ongkir Diterapkan otomatis']);

    // Checkout: shipping known (Rp10.000), both apply.
    $input = checkoutInput();
    app()->forgetScopedInstances();
    $refreshed = $this->withCredentials()->postJson('/checkout/refresh', [...$input, '_form' => 'checkout'])->assertOk()
        ->assertJsonPath('totals.discount.amount', 20000)->assertJsonPath('totals.shipping_discount.amount', 10000)
        ->assertJsonPath('totals.total.amount', 80000);
    expect($refreshed->json('vouchers_html'))->toContain('Diterapkan otomatis')->toContain('ONGKIR');

    // Without "A free-shipping code can be used with one other code", the bigger saving alone.
    app(StoreSettings::class)->saveSection('checkout', ['free_shipping_combines' => false]);
    app()->forgetScopedInstances();
    $this->withCredentials()->postJson('/checkout/refresh', [...$input, '_form' => 'checkout'])->assertOk()
        ->assertJsonPath('totals.discount.amount', 20000)->assertJsonPath('totals.shipping_discount.amount', 0);

    // An exclusive code stands alone, when it saves the most.
    app(StoreSettings::class)->saveSection('checkout', ['free_shipping_combines' => true]);
    // Pickup: shipping is free anyway, so the free-shipping code (saving nothing) isn't applied.
    $flat = ShippingMethod::query()->where('type', 'flat')->firstOrFail();
    $pickup = $flat->zone->methods()->create(['type' => 'pickup', 'title' => ['id' => 'Ambil di toko'], 'active' => true, 'position' => 5,
        'settings' => ['locations' => [['name' => 'Toko', 'address' => 'Jl. Dago 1']]]]);
    app()->forgetScopedInstances();
    $picked = $this->withCredentials()->postJson('/checkout/refresh', [...$input, 'shipping_rate' => "pickup:{$pickup->id}:loc0", '_form' => 'checkout'])->assertOk()
        ->assertJsonPath('selected_rate', "pickup:{$pickup->id}:loc0")->assertJsonPath('totals.discount.amount', 20000);
    expect(autoChips(HTMLDocument::createFromString((string) $picked->json('vouchers_html'), LIBXML_NOERROR)))->toBe(['HEMAT -Rp20.000 Diterapkan otomatis']);

    autoListed(['name' => 'Besar', 'code' => 'BESAR', 'value' => 35000, 'exclusive' => true]);
    [$view] = autoCart($cart);
    expect($view->autoCodes)->toBe(['BESAR']);
});

it('picks again as the cart changes: a better code replaces one, a code that stops applying goes quietly', function () {
    autoListed(['name' => 'Kecil', 'code' => 'KECIL', 'value' => 5000]);
    autoListed(['name' => 'Besar', 'code' => 'BESAR', 'value' => 50000, 'min_subtotal' => 300000]);
    $cart = cartWith([[$this->mug, 2]]);

    [$view] = autoCart($cart);
    expect($view->autoCodes)->toBe(['KECIL']);

    // Six mugs reach Besar's minimum spend (the cart page's in-place update).
    $item = $cart->items()->sole();
    $this->withCredentials()->patchJson("/cart/items/{$item->id}", ['quantity' => 6])->assertOk();
    [$view, $page] = autoCart($cart);
    expect($view->autoCodes)->toBe(['BESAR'])->and($view->state->totals['discount'])->toBe(50000)
        ->and(autoChips($page))->toBe(['BESAR -Rp50.000 Diterapkan otomatis']);

    // Back under it: Kecil again, and no "Spend at least" message for a code the shopper never entered.
    $this->withCredentials()->patchJson("/cart/items/{$item->id}", ['quantity' => 2])->assertOk();
    [$view, $page] = autoCart($cart);
    expect($view->autoCodes)->toBe(['KECIL'])
        ->and(collect($view->state->notices)->whereNotNull('voucher')->all())->toBe([])
        ->and($page->querySelector('.commerce-summary-vouchers__note'))->toBeNull();
});

it('keeps the codes the shopper entered and only fills around them', function () {
    Voucher::query()->create(['name' => 'Diskon', 'code' => 'DISKON', 'type' => 'percent', 'value' => 1000, 'combinable' => false]);
    autoListed(['name' => 'Hemat', 'code' => 'HEMAT', 'value' => 20000]);
    autoListed(['name' => 'Ongkir', 'code' => 'ONGKIR', 'type' => 'free_shipping', 'value' => 0]);
    $cart = cartWith([[$this->mug, 2]]);

    $this->post('/cart/vouchers', ['code' => 'diskon'])->assertSessionHas('voucherMessage');
    [$view] = autoCart($cart);
    // Hemat would save more, but the entered code stays; the free-shipping code may join it.
    expect($view->state->appliedCodes)->toBe(['DISKON', 'ONGKIR'])
        ->and($view->autoCodes)->toBe(['ONGKIR'])
        ->and((array) $cart->fresh()->vouchers)->toBe(['DISKON']);
});

it('remembers a removed code for the cart until it is emptied, and the shopper can enter it again', function () {
    autoListed(['name' => 'Hemat', 'code' => 'HEMAT', 'value' => 20000]);
    autoListed(['name' => 'Kecil', 'code' => 'KECIL', 'value' => 5000]);
    $cart = cartWith([[$this->mug, 2]]);
    expect(autoCart($cart)[0]->autoCodes)->toBe(['HEMAT']);

    $this->withCredentials()->deleteJson('/cart/vouchers/HEMAT')->assertOk()->assertJsonPath('error', null);
    [$view] = autoCart($cart);
    // The next best one instead; Hemat stays out, also after the cart changes.
    expect($view->autoCodes)->toBe(['KECIL'])->and((array) $cart->fresh()->vouchers_declined)->toBe(['HEMAT']);
    $this->withCredentials()->deleteJson('/cart/vouchers/KECIL')->assertOk();
    $this->withCredentials()->patchJson('/cart/items/'.$cart->items()->sole()->id, ['quantity' => 3])->assertOk();
    expect(autoCart($cart)[0]->autoCodes)->toBe([]);

    // Entered again: the shopper's own code.
    $this->post('/cart/vouchers', ['code' => 'hemat'])->assertSessionHas('voucherMessage');
    expect((array) $cart->fresh()->vouchers)->toBe(['HEMAT'])->and((array) $cart->fresh()->vouchers_declined)->toBe(['KECIL']);

    // Emptied: forgotten.
    $this->delete('/cart/items/'.$cart->items()->sole()->id);
    expect($cart->fresh()->vouchers_declined)->toBeNull();
});

it('applies nothing by itself with the setting off', function () {
    app(StoreSettings::class)->saveSection('checkout', ['auto_vouchers' => false]);
    autoListed(['name' => 'Hemat', 'code' => 'HEMAT', 'value' => 20000]);
    $cart = cartWith([[$this->mug, 2]]);

    [$view, $page] = autoCart($cart);
    expect($view->autoCodes)->toBe([])->and($view->state->appliedCodes)->toBe([])->and(autoChips($page))->toBe([])
        // The store vouchers list still offers it.
        ->and($page->querySelector('[data-commerce-voucher-offer="HEMAT"]'))->not->toBeNull();
});

it('gives guests only the codes for everyone, and customers the ones for them', function () {
    autoListed(['name' => 'Welcome', 'code' => 'WELCOME', 'value' => 20000, 'audience' => 'first_order', 'usage_limit_per_customer' => 1]);
    autoListed(['name' => 'Member', 'code' => 'MEMBER', 'value' => 30000, 'audience' => 'signed_in']);
    autoListed(['name' => 'Kecil', 'code' => 'KECIL', 'value' => 5000]);
    $cart = cartWith([[$this->mug, 2]]);

    // A guest: the first-order code isn't promised before sign-in.
    expect(autoCart($cart)[0]->autoCodes)->toBe(['KECIL']);

    // Signed in, no orders yet: the best one for them.
    buyer('new@example.com');
    expect(autoCart($cart)[0]->autoCodes)->toBe(['MEMBER']);
    Voucher::query()->where('code', 'MEMBER')->delete();
    expect(autoCart($cart)[0]->autoCodes)->toBe(['WELCOME']);

    // With an earlier order, the first-order code is no longer theirs.
    $order = makeOrder(['email' => 'new@example.com']);
    actAsOwnerOf($order);
    expect(autoCart($cart)[0]->autoCodes)->toBe(['KECIL']);
});

it('places the order with the codes picked, records them and gives the uses back on cancellation', function () {
    autoListed(['name' => 'Hemat', 'code' => 'HEMAT', 'value' => 20000, 'usage_limit' => 5]);
    $cart = cartWith([[$this->mug, 2]]);
    $input = checkoutInput();
    $hash = seenHash($cart, $input);

    placeAuto($input, $hash)->assertRedirectContains('/order/')->assertSessionHasNoErrors();
    $order = Order::query()->sole();
    expect($order->total)->toBe(90000)->and($order->meta['codes'])->toBe(['HEMAT'])->and($order->meta['auto_codes'])->toBe(['HEMAT'])
        ->and(Voucher::query()->where('code', 'HEMAT')->value('times_used'))->toBe(1);

    app(OrderStateMachine::class)->transition($order, 'cancelled', Actor::admin());
    expect(Voucher::query()->where('code', 'HEMAT')->value('times_used'))->toBe(0);
});

it('drops a picked code used up meanwhile and shows the new total before placing', function () {
    autoListed(['name' => 'Hemat', 'code' => 'HEMAT', 'value' => 20000, 'usage_limit' => 1]);
    $cart = cartWith([[$this->mug, 2]]);
    $input = checkoutInput();
    $hash = seenHash($cart, $input);

    // Someone else's order took the last use after the page showed it.
    Voucher::query()->where('code', 'HEMAT')->update(['times_used' => 1]);
    placeAuto($input, $hash)->assertRedirect('/checkout')
        ->assertSessionHas('commerce.error', 'Pesanan Anda berubah. Total barunya Rp110.000. Periksa lalu buat pesanan lagi.');
    expect(Order::query()->count())->toBe(0);

    // The checkout then shows it without the code, and no refusal message about it.
    app()->forgetScopedInstances();
    $page = HTMLDocument::createFromString($this->get('/checkout')->assertOk()->getContent(), LIBXML_NOERROR);
    expect(autoChips($page))->toBe([]);
    placeAuto($input, (string) $page->querySelector('[data-commerce-hash]')->getAttribute('value'))->assertRedirectContains('/order/');
    expect(Order::query()->sole()->total)->toBe(110000);
});

it('names a picked code that ran out at the last moment, and leaves it out on the next try', function () {
    autoListed(['name' => 'Hemat', 'code' => 'HEMAT', 'value' => 20000, 'usage_limit' => 1]);
    $cart = cartWith([[$this->mug, 2]]);
    $input = checkoutInput();
    $hash = seenHash($cart, $input);

    // The last use goes to another order between this calculation and the count (the conditional update fails).
    $this->app->instance(VoucherRedemptions::class, new class(app(VoucherUsage::class)) extends VoucherRedemptions
    {
        public function redeem(Voucher $voucher, int $orderId, int $amount, PricingContext $ctx): bool
        {
            Voucher::query()->whereKey($voucher->id)->update(['times_used' => 1]);

            return false;
        }
    });
    placeAuto($input, $hash)->assertRedirect('/checkout')
        ->assertSessionHas('commerce.error', 'Voucher HEMAT baru saja habis, jadi kami lepas. Cek total baru, lalu buat pesanan lagi.');
    expect(Order::query()->count())->toBe(0)
        ->and(__('commerce::checkout.errors.voucher_auto', ['code' => 'HEMAT'], 'en'))->toBe('Voucher HEMAT just ran out, so we removed it. Check the new total, then place your order again.');
    // The rollback kept the use at 0 here; another order really holds it.
    Voucher::query()->where('code', 'HEMAT')->update(['times_used' => 1]);

    $this->app->forgetInstance(VoucherRedemptions::class);
    app()->forgetScopedInstances();
    $page = HTMLDocument::createFromString($this->get('/checkout')->assertOk()->getContent(), LIBXML_NOERROR);
    expect(autoChips($page))->toBe([]);
});
