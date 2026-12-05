<?php

declare(strict_types=1);

use Dom\HTMLDocument;
use Illuminate\Foundation\Http\Middleware\ValidateCsrfToken;
use Sunrice\Commerce\Checkout\CheckoutData;
use Sunrice\Commerce\Customers\Actions\SaveAddress;
use Sunrice\Commerce\Customers\Models\Customer;
use Sunrice\Commerce\Shipping\Models\ShippingMethod;

// A signed-in customer's default address is chosen on checkout, with its rates; the delivery choice says what's missing.
beforeEach(function () {
    $this->withoutMiddleware(ValidateCsrfToken::class);
    $this->mug = checkoutStore();
    $this->customer = Customer::forUser(buyer());
});

function checkoutDocument($test): HTMLDocument
{
    return HTMLDocument::createFromString((string) $test->get('/checkout')->assertOk()->getContent(), LIBXML_NOERROR);
}

/** What the checkout form sends while no address is entered: its country, and the contact's name and phone. */
function formWithoutAddress(): array
{
    return ['name' => 'Rina', 'phone' => '0812 3456 7890', 'address_id' => '', 'shipping_rate' => '',
        'shipping_address' => ['label' => '', 'name' => 'Rina', 'phone' => '0812 3456 7890', 'country' => 'ID', 'province_code' => '',
            'city_code' => '', 'district_code' => '', 'line1' => '', 'line2' => '', 'postal_code' => '']];
}

it('knows a whole shipping address from the form\'s leftovers', function (array $address, bool $expected) {
    expect(CheckoutData::fromCart(null)->merge(['shipping_address' => $address])->hasShippingAddress())->toBe($expected);
})->with([
    'country only' => [['country' => 'ID'], false],
    'contact only' => [['country' => 'ID', 'name' => 'Rina', 'phone' => '0812'], false],
    'street without district' => [['country' => 'ID', 'line1' => 'Jl. Sarijadi 1', 'city_code' => '32.73'], false],
    'Indonesian address' => [['country' => 'ID', 'line1' => 'Jl. Sarijadi 1', 'district_code' => '32.73.01'], true],
    'abroad without city' => [['country' => 'SG', 'line1' => '1 Orchard Rd'], false],
    'abroad' => [['country' => 'SG', 'line1' => '1 Orchard Rd', 'city' => 'Singapore'], true],
]);

it('chooses the default saved address and lists its rates, even after an earlier visit saved an empty form', function () {
    $save = app(SaveAddress::class);
    $first = $save->handle($this->customer, [...checkoutInput()['shipping_address'], 'label' => 'Kantor']);
    $home = $save->handle($this->customer, [...checkoutInput()['shipping_address'], 'label' => 'Rumah', 'line1' => 'Jl. Dago 9']);
    $this->customer->addresses()->update(['default_shipping' => false]);
    $home->forceFill(['default_shipping' => true])->save();
    $cart = cartWith([[$this->mug, 1]]);
    $cart->update(['checkout' => formWithoutAddress()]);

    $document = checkoutDocument($this);
    $selected = $document->querySelector('[data-commerce-saved-address] option[selected]');
    expect($selected?->getAttribute('value'))->toBe((string) $home->id)
        ->and($document->querySelector('[name="shipping_address[line1]"]')?->getAttribute('value'))->toBe('Jl. Dago 9')
        ->and($document->querySelector('[data-commerce-rates] input[value^="flat:"]')?->hasAttribute('checked'))->toBeTrue()
        ->and($document->querySelector('[data-commerce-delivery-choice]'))->toBeNull();

    // No default: the first saved address.
    $home->forceFill(['default_shipping' => false])->save();
    expect(checkoutDocument($this)->querySelector('[data-commerce-saved-address] option[selected]')?->getAttribute('value'))->toBe((string) $first->id);
});

it('keeps an address the shopper typed instead of a saved one', function () {
    app(SaveAddress::class)->handle($this->customer, [...checkoutInput()['shipping_address'], 'label' => 'Rumah']);
    $cart = cartWith([[$this->mug, 1]]);
    $cart->update(['checkout' => checkoutInput(['address_id' => null, 'shipping_address' => ['line1' => 'Jl. Typed 5']])]);

    $document = checkoutDocument($this);
    expect($document->querySelector('[data-commerce-saved-address] option[selected]'))->toBeNull()
        ->and($document->querySelector('[name="shipping_address[line1]"]')?->getAttribute('value'))->toBe('Jl. Typed 5');
});

it('asks for an address on the delivery choice until one is entered, and says no delivery only for a whole address', function () {
    $flat = ShippingMethod::query()->where('type', 'flat')->firstOrFail();
    $flat->zone->methods()->create([
        'type' => 'pickup', 'title' => ['id' => 'Ambil di toko'], 'active' => true, 'position' => 5,
        'settings' => ['locations' => [['name' => 'Toko Dago', 'address' => 'Jl. Dago 1']]],
    ]);
    // Couriers only from a region the test addresses aren't in: only pickup is listed for them.
    $flat->zone->regions()->delete();
    $flat->zone->regions()->create(['country' => 'ID', 'region_code' => '31']);
    cartWith([[$this->mug, 1]]);

    $choice = fn (string $html): string => trim((string) HTMLDocument::createFromString($html, LIBXML_NOERROR)
        ->querySelector('[data-commerce-delivery-choice]')?->closest('label')?->querySelector('.commerce-radio__detail')?->textContent);

    expect($choice((string) $this->get('/checkout')->getContent()))->toBe('Masukkan alamat Anda untuk melihat pilihan pengiriman');
    $json = $this->withCredentials()->postJson('/checkout/refresh', formWithoutAddress())->assertOk()->json();
    expect($choice($json['rates_html']))->toBe('Masukkan alamat Anda untuk melihat pilihan pengiriman');

    $json = $this->withCredentials()->postJson('/checkout/refresh', ['shipping_rate' => '', 'shipping_address' => checkoutInput()['shipping_address']])->assertOk()->json();
    expect($choice($json['rates_html']))->toBe('Belum ada pengiriman ke alamat ini. Ubah alamat atau pilih ambil sendiri.');

    app()->setLocale('en');
    expect(__('commerce::checkout.delivery_enter_address'))->toBe('Enter your address to see delivery options');
});

it('updates the saved address edited at checkout, keeping its title and defaults', function () {
    $home = app(SaveAddress::class)->handle($this->customer, [...checkoutInput()['shipping_address'], 'label' => 'Rumah']);
    cartWith([[$this->mug, 1]]);
    $edited = [...checkoutInput()['shipping_address'], 'label' => '', 'line1' => 'Jl. Sarijadi 22'];

    $this->withCredentials()->postJson('/checkout/refresh', ['action' => 'apply_address', 'save_address' => '1', 'edit_address_id' => $home->id, 'shipping_address' => $edited])
        ->assertOk()->assertJsonPath('saved_address.id', $home->id)->assertJsonPath('saved_address.title', 'Rumah · Rina');
    expect($this->customer->addresses()->count())->toBe(1)
        ->and($home->fresh())->line1->toBe('Jl. Sarijadi 22')->label->toBe('Rumah')->default_shipping->toBeTrue();

    // Someone else's entry is never edited: the address is added as a new one.
    $other = Customer::forUser(buyer('ana@example.com', 'Ana'));
    $theirs = app(SaveAddress::class)->handle($other, [...checkoutInput()['shipping_address'], 'label' => 'Kantor']);
    buyer();
    $this->withCredentials()->postJson('/checkout/refresh', ['action' => 'apply_address', 'save_address' => '1', 'edit_address_id' => $theirs->id, 'shipping_address' => [...$edited, 'line1' => 'Jl. Lain 3']])
        ->assertOk();
    expect($theirs->fresh()->line1)->toBe('Jl. Sarijadi 1')
        ->and($this->customer->addresses()->count())->toBe(2);
});
