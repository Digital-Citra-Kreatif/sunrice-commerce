<?php

declare(strict_types=1);

use Dom\HTMLDocument;
use Illuminate\Foundation\Http\Middleware\ValidateCsrfToken;
use Illuminate\Support\Facades\Storage;
use Sunrice\Commerce\Checkout\WhatsAppMessage;
use Sunrice\Commerce\Customers\Models\Customer;
use Sunrice\Commerce\Documents\Documents;
use Sunrice\Commerce\Orders\Models\Order;
use Sunrice\Commerce\Shipping\Models\ShippingMethod;

// Pickup asks no address (contact only); delivery bills the shipping address unless the shopper opens another one.
beforeEach(fn () => buyer());

beforeEach(function () {
    $this->withoutMiddleware(ValidateCsrfToken::class);
    $this->mug = checkoutStore();
    $flat = ShippingMethod::query()->where('type', 'flat')->firstOrFail();
    $pickup = $flat->zone->methods()->create([
        'type' => 'pickup', 'title' => ['id' => 'Ambil di toko'], 'active' => true, 'position' => 5,
        'settings' => ['locations' => [['name' => 'Toko Dago', 'address' => 'Jl. Dago 1', 'instructions' => 'Senin–Sabtu 09.00–17.00']]],
    ]);
    $this->pickupRate = "pickup:{$pickup->id}:loc0";
});

function pickupDocument($test): HTMLDocument
{
    return HTMLDocument::createFromString((string) $test->get('/checkout')->assertOk()->getContent(), LIBXML_NOERROR);
}

it('renders pickup with the contact fields and the location only: no address, saved addresses or billing', function () {
    $cart = cartWith([[$this->mug, 1]]);
    $cart->update(['checkout' => checkoutInput(['shipping_rate' => $this->pickupRate])]);

    $document = pickupDocument($this);
    $contact = $document->querySelector('#contact [data-commerce-pickup-contact]');
    expect($contact?->hasAttribute('hidden'))->toBeFalse()
        ->and($contact?->querySelector('[name=name]')?->getAttribute('value'))->toBe('Rina')
        ->and($contact?->querySelector('[name=phone]'))->not->toBeNull()
        // The address section, its saved-address picker, "save address" and billing are all hidden.
        ->and($document->querySelector('#shipping')?->hasAttribute('hidden'))->toBeTrue()
        ->and($document->querySelector('#shipping')?->hasAttribute('data-commerce-delivery-only'))->toBeTrue()
        ->and($document->querySelector('[data-commerce-shipping-address]')?->hasAttribute('hidden'))->toBeTrue()
        ->and($document->querySelector('[name=save_address]')?->closest('[hidden]'))->not->toBeNull()
        ->and($document->querySelector('[data-commerce-billing]')?->closest('[data-commerce-delivery-only]')?->hasAttribute('hidden'))->toBeTrue()
        ->and($document->querySelector('[data-commerce-shipping-step]')?->getAttribute('href'))->toBe('#shipping-method')
        // The chosen location's address and opening hours under its rate.
        ->and($document->querySelector('[data-commerce-pickup-detail]')?->textContent)->toBe('Senin–Sabtu 09.00–17.00')
        ->and($document->querySelector('[data-commerce-pickup-detail]')?->hasAttribute('hidden'))->toBeFalse()
        ->and($document->querySelector('[data-commerce-rates]')?->textContent)->toContain('Jl. Dago 1');
    expect($document->documentElement->textContent)->not->toContain('Alamat ini dipakai jika Anda memilih kurir.');
});

it('places a pickup order with no address at all', function () {
    $cart = cartWith([[$this->mug, 1]]);
    $input = ['name' => 'Rina Ambil', 'phone' => '0812 3456 7890', 'shipping_rate' => $this->pickupRate, 'payment_method' => 'test_transfer'];
    checkoutInput();

    $this->post('/checkout', [...$input, 'action' => 'place', 'totals_hash' => seenHash($cart, $input)])
        ->assertRedirect()->assertSessionHasNoErrors();
    $order = Order::query()->sole();
    expect($order->shipping_address)->toBeNull()
        ->and($order->billing_address)->toBeNull()
        ->and($order->customer_name)->toBe('Rina Ambil')
        ->and($order->meta['pickup'])->toBe(['name' => 'Toko Dago', 'address' => 'Jl. Dago 1', 'instructions' => 'Senin–Sabtu 09.00–17.00']);

    // The invoice and the WhatsApp message say where it is picked up.
    Storage::fake('local');
    expect(app(Documents::class)->html(collect([$order]), 'invoice'))->toContain('Diambil di')->toContain('Toko Dago')->toContain('Jl. Dago 1');
    expect(app(WhatsAppMessage::class)->text($order))->toContain('Diambil di Toko Dago, Jl. Dago 1');
    $this->get($order->url())->assertOk()->assertSee('Toko Dago')->assertSee('Senin–Sabtu 09.00–17.00');
});

it('ignores a half-filled hidden address and billing for pickup, and saves no address', function () {
    $cart = cartWith([[$this->mug, 1]]);
    $input = checkoutInput([
        'shipping_rate' => $this->pickupRate,
        'shipping_address' => ['name' => '', 'phone' => '', 'country' => 'US', 'province_code' => '', 'city_code' => '', 'district_code' => '', 'line1' => 'Jl. setengah'],
        'billing_same' => '0',
        'billing_address' => ['name' => 'x', 'country' => 'ID', 'line1' => ''],
        'save_address' => '1',
    ]);
    $cart->update(['checkout' => $input]);

    $this->post('/checkout', [...$input, '_form' => 'checkout', 'action' => 'place', 'totals_hash' => seenHash($cart, $input)])
        ->assertRedirect()->assertSessionHasNoErrors();
    $order = Order::query()->sole();
    expect($order->shipping_address)->toBeNull()
        ->and($order->billing_address)->toBeNull()
        ->and($order->phone)->toBe('+62'.'81234567890')
        ->and(Customer::query()->sole()->addresses()->count())->toBe(0);
});

it('still asks pickup for the contact name', function () {
    $cart = cartWith([[$this->mug, 1]]);
    $input = checkoutInput(['shipping_rate' => $this->pickupRate, 'name' => '']);

    $this->post('/checkout', [...$input, 'action' => 'place', 'totals_hash' => seenHash($cart, $input)])
        ->assertSessionHasErrors('name')->assertSessionDoesntHaveErrors(['shipping_address.line1', 'billing_address.line1']);
    expect(Order::query()->count())->toBe(0);
});

it('bills the shipping address by default behind a "different billing address" disclosure', function () {
    $cart = cartWith([[$this->mug, 1]]);
    $cart->update(['checkout' => checkoutInput()]);

    $document = pickupDocument($this);
    $billing = $document->querySelector('details[data-commerce-billing]');
    expect($billing)->not->toBeNull()
        ->and($billing->hasAttribute('open'))->toBeFalse()
        ->and($billing->querySelector('summary')?->textContent)->toContain('Gunakan alamat penagihan lain')
        ->and($billing->querySelector('input[name=billing_same][value="1"]')?->hasAttribute('checked'))->toBeTrue()
        ->and($billing->querySelector('input[name=billing_same][value="0"]')?->hasAttribute('checked'))->toBeFalse()
        // Without JavaScript the opened disclosure shows the fields straight away.
        ->and($billing->querySelector('[data-commerce-toggled=billing]')?->hasAttribute('hidden'))->toBeFalse()
        ->and($billing->closest('[data-commerce-delivery-only]')?->hasAttribute('hidden'))->toBeFalse()
        ->and($document->querySelector('[data-commerce-shipping-address]')?->hasAttribute('hidden'))->toBeFalse()
        ->and($document->querySelector('#contact [data-commerce-pickup-contact]')?->hasAttribute('hidden'))->toBeTrue();
    expect($document->querySelector('input[type=checkbox][name=billing_same]'))->toBeNull();

    $input = checkoutInput();
    $this->post('/checkout', [...$input, '_form' => 'checkout', 'action' => 'place', 'totals_hash' => seenHash($cart, $input)])
        ->assertRedirect()->assertSessionHasNoErrors();
    $order = Order::query()->sole();
    expect($order->billing_address)->toBe($order->shipping_address)
        ->and($order->billing_address['line1'])->toBe('Jl. Sarijadi 1');
});

it('validates and stores a different billing address', function () {
    $cart = cartWith([[$this->mug, 1]]);
    $input = checkoutInput(['billing_same' => '0', 'billing_address' => ['name' => '', 'country' => 'ID', 'line1' => '']]);
    $cart->update(['checkout' => $input]);

    $this->post('/checkout', [...$input, '_form' => 'checkout', 'action' => 'place', 'totals_hash' => seenHash($cart, $input)])
        ->assertSessionHasErrors(['billing_address.name', 'billing_address.line1']);
    expect(Order::query()->count())->toBe(0);
    // The disclosure comes back open with "different" chosen.
    $billing = pickupDocument($this)->querySelector('details[data-commerce-billing]');
    expect($billing?->hasAttribute('open'))->toBeTrue()
        ->and($billing?->querySelector('input[name=billing_same][value="0"]')?->hasAttribute('checked'))->toBeTrue();

    $input = checkoutInput(['billing_same' => '0', 'billing_address' => ['name' => 'PT Rina', 'phone' => '0812 1111 2222', 'country' => 'ID',
        'province_code' => '32', 'city_code' => '32.73', 'district_code' => '32.73.01', 'line1' => 'Jl. Kantor 9']]);
    $this->post('/checkout', [...$input, '_form' => 'checkout', 'action' => 'place', 'totals_hash' => seenHash($cart->fresh(), $input)])
        ->assertRedirect()->assertSessionHasNoErrors();
    $order = Order::query()->sole();
    expect($order->billing_address['line1'])->toBe('Jl. Kantor 9')
        ->and($order->shipping_address['line1'])->toBe('Jl. Sarijadi 1');
});

it('offers delivery to an address while only pickup is listed', function () {
    cartWith([[$this->mug, 1]]);

    $document = pickupDocument($this);
    $delivery = $document->querySelector('[data-commerce-delivery-choice]');
    expect($delivery?->getAttribute('value'))->toBe('')
        ->and($delivery?->getAttribute('data-pickup'))->toBe('0')
        ->and($delivery?->hasAttribute('checked'))->toBeTrue()
        ->and($delivery?->closest('label')?->textContent)->toContain('Kirim ke alamat');

    // Chosen pickup: still there to go back. With an address the courier rates replace it.
    $json = $this->withCredentials()->postJson('/checkout/refresh', ['shipping_rate' => $this->pickupRate])->assertOk()->json();
    expect($json['rates_html'])->toContain('data-commerce-delivery-choice')->toMatch('/value="pickup:[^"]+" checked/');
    $json = $this->withCredentials()->postJson('/checkout/refresh', ['shipping_rate' => '', 'shipping_address' => checkoutInput()['shipping_address']])->assertOk()->json();
    expect($json['selected_rate'])->toBe(checkoutInput()['shipping_rate'])
        ->and($json['rates_html'])->not->toContain('data-commerce-delivery-choice');

    // A pickup-only store offers no delivery choice.
    ShippingMethod::query()->where('type', 'flat')->update(['active' => false]);
    $json = $this->withCredentials()->postJson('/checkout/refresh', ['shipping_rate' => $this->pickupRate, 'shipping_address' => null])->assertOk()->json();
    expect($json['rates_html'])->not->toContain('data-commerce-delivery-choice');
});
