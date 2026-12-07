<?php

declare(strict_types=1);

use Dom\HTMLDocument;
use Illuminate\Foundation\Http\Middleware\ValidateCsrfToken;
use Illuminate\Testing\TestResponse;
use Sunrice\Commerce\Customers\Models\Customer;
use Sunrice\Commerce\Features\Actions\ToggleFeature;
use Sunrice\Commerce\Loyalty\Wallet;
use Sunrice\Commerce\Orders\Models\Order;
use Sunrice\Commerce\Promotions\Vouchers\Voucher;
use Sunrice\Commerce\Shipping\Models\ShippingMethod;

// Reported: after "Use" on a store voucher, the first Place order only said "Your order total is up to date".
// The order is placed on the first submit with the totals the last update showed (the hash it returned); a
// total that changed since stops with the new total in the message.

beforeEach(function () {
    $this->withoutMiddleware(ValidateCsrfToken::class);
    config(['honeypot.enabled' => false]);
    // A listed code applied by the shopper; listed codes applied by themselves: AutoVouchersTest.
    config(['commerce.defaults.checkout.auto_vouchers' => false]);
    $this->mug = checkoutStore(['initial_stock' => 20]);
    Voucher::query()->create(['name' => 'Hemat', 'code' => 'HEMAT', 'type' => 'fixed_cart', 'value' => 5000, 'show_on_storefront' => true]);
    Voucher::query()->create(['name' => 'Diskon', 'code' => 'DISKON', 'type' => 'percent', 'value' => 1000]);
    $this->cart = cartWith([[$this->mug, 2]]);
    $this->input = checkoutInput();
});

function placeWithHash(array $input, string $hash): TestResponse
{
    return test()->post('/checkout', [...$input, 'action' => 'place', 'totals_hash' => $hash]);
}

it('places the order on the first submit after a listed code is applied with the field', function () {
    // The field's Apply posts voucher_code=CODE to /checkout/voucher with the form's entries (the list's
    // "Use" buttons, which did the same, are gone since 0.6.99).
    $page = $this->get('/checkout')->assertOk();
    expect($page->getContent())->toContain('data-commerce-voucher-offer="HEMAT"')->not->toContain('name="voucher_code" value="HEMAT"');

    $used = $this->withCredentials()->postJson('/checkout/voucher', [...$this->input, 'voucher_code' => 'HEMAT'])
        ->assertOk()->assertJsonPath('totals.total.amount', 105000);
    expect($used->json('summary'))->toContain('data-commerce-total="105000"');

    placeWithHash($this->input, $used->json('hash'))->assertRedirectContains('/order/')->assertSessionHasNoErrors();
    expect(Order::query()->sole()->total)->toBe(105000);
});

it('places the order on the first submit after a typed code, a removed code and a new shipping method', function () {
    $this->withCredentials()->postJson('/checkout/voucher', [...$this->input, 'voucher_code' => 'diskon'])
        ->assertOk()->assertJsonPath('totals.total.amount', 100000);
    $this->withCredentials()->postJson('/checkout/voucher', [...$this->input, 'voucher_code' => 'HEMAT'])->assertOk();
    $removed = $this->withCredentials()->postJson('/checkout/voucher', [...$this->input, 'remove_voucher' => 'DISKON'])
        ->assertOk()->assertJsonPath('totals.total.amount', 105000);

    $flat = ShippingMethod::query()->where('type', 'flat')->firstOrFail();
    $express = $flat->zone->methods()->create(['type' => 'flat', 'title' => ['id' => 'Kilat', 'en' => 'Express'], 'settings' => ['cost' => 25000], 'active' => true]);
    $input = [...$this->input, 'shipping_rate' => "flat:{$express->id}:default"];
    $input['shipping_address']['line1'] = 'Jl. Setiabudi 2';
    $refreshed = $this->withCredentials()->postJson('/checkout/refresh', [...$input, '_form' => 'checkout'])
        ->assertOk()->assertJsonPath('totals.total.amount', 120000);
    expect($refreshed->json('hash'))->not->toBe($removed->json('hash'));

    placeWithHash($input, $refreshed->json('hash'))->assertRedirectContains('/order/')->assertSessionHasNoErrors();
    expect(Order::query()->sole())->total->toBe(120000)->shipping_total->toBe(25000)
        ->and(Order::query()->sole()->shipping_address['line1'])->toBe('Jl. Setiabudi 2');
});

it('places the order on the first submit after paying with points is ticked', function () {
    app(ToggleFeature::class)->handle('loyalty', true);
    $customer = Customer::forUser(auth('account')->user());
    $customer->save();
    app(Wallet::class)->credit($customer, 30000, 'adjust');

    $this->withCredentials()->postJson('/checkout/voucher', [...$this->input, 'voucher_code' => 'HEMAT'])->assertOk();
    $input = [...$this->input, 'use_points' => '1'];
    $refreshed = $this->withCredentials()->postJson('/checkout/refresh', [...$input, '_form' => 'checkout'])
        ->assertOk()->assertJsonPath('totals.total.amount', 75000);

    placeWithHash($input, $refreshed->json('hash'))->assertRedirectContains('/order/')->assertSessionHasNoErrors();
    expect(Order::query()->sole()->total)->toBe(75000);
});

it('stops a submit whose total changed since it was shown, naming the new total', function () {
    // Seen before the voucher applied (another tab, or the update hadn't come back).
    $seen = seenHash($this->cart, $this->input);
    $this->withCredentials()->postJson('/checkout/voucher', [...$this->input, 'voucher_code' => 'HEMAT'])->assertOk();

    placeWithHash($this->input, $seen)->assertRedirect('/checkout')->assertSessionHas('commerce.error', 'Pesanan Anda berubah. Total barunya Rp105.000. Periksa lalu buat pesanan lagi.');
    expect(Order::query()->count())->toBe(0);

    // The page then shows that total; placing it again works.
    $page = $this->get('/checkout')->assertOk();
    $hash = HTMLDocument::createFromString($page->getContent(), LIBXML_NOERROR)->querySelector('[data-commerce-hash]')->getAttribute('value');
    placeWithHash($this->input, (string) $hash)->assertRedirectContains('/order/');
    expect(Order::query()->sole()->total)->toBe(105000);
    expect(__('commerce::checkout.errors.changed_total', ['total' => 'Rp105.000'], 'en'))
        ->toBe('Your order changed. The new total is Rp105.000. Check it, then place your order again.');
});

it('shows the total on the summary and keeps the update status under Place order', function () {
    $page = $this->get('/checkout')->assertOk();
    $document = HTMLDocument::createFromString($page->getContent(), LIBXML_NOERROR);

    expect($document->querySelector('[data-commerce-summary]')->getAttribute('data-commerce-total'))->toBe('100000');
    // A status line appearing above the button moved it under the shopper's finger.
    $place = $document->querySelector('.commerce-checkout__place');
    $order = array_map(fn ($el) => $el->getAttribute('class'), iterator_to_array($place->querySelectorAll('.commerce-checkout__submit, [data-commerce-checkout-status], [data-commerce-update]')));
    expect($order)->toBe(['commerce-button commerce-button--accent commerce-button--block commerce-checkout__submit', 'commerce-checkout__status', 'commerce-link commerce-checkout__update'])
        ->and($document->querySelector('[data-commerce-checkout-status]')->getAttribute('data-changed'))->toContain(':total');
});
