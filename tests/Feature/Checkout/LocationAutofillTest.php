<?php

declare(strict_types=1);

use Illuminate\Http\Client\Request;
use Illuminate\Support\Facades\Http;
use Sunrice\Commerce\Commerce;
use Sunrice\Commerce\Contracts\ReverseGeocoder;
use Sunrice\Commerce\Customers\Models\Customer;
use Sunrice\Commerce\Orders\Models\Order;
use Sunrice\Commerce\Regions\Geocoding\GeocodedAddress;
use Sunrice\Commerce\Regions\Region;
use Sunrice\Commerce\Settings\StoreSettings;
use Sunrice\Commerce\Shipping\Contracts\RouteDistance;
use Sunrice\Commerce\Shipping\Models\ShippingMethod;
use Sunrice\Commerce\Support\Address;

beforeEach(function () {
    Http::preventStrayRequests();
    $this->mug = checkoutStore();
    $this->coordinates = ['latitude' => -6.87, 'longitude' => 107.58, 'accuracy' => 12];
    $this->provider = 'https://pelias.example.test/v1/reverse';
});

function peliasFeature(array $overrides = []): array
{
    return ['properties' => [...[
        'confidence' => 0.9, 'distance' => 0.008, 'layer' => 'address', 'country_a' => 'IDN',
        'region' => 'West Java', 'county' => 'Bandung City', 'localadmin' => 'Kecamatan Sukasari',
        'neighbourhood' => 'Sarijadi', 'street' => 'Jalan Sarijadi', 'postalcode' => '40151',
        'housenumber' => '42', 'label' => 'Raw provider label',
    ], ...$overrides]];
}

it('renders one localized action only with a usable resolver in a secure shipping checkout', function () {
    buyer();
    cartWith([[$this->mug, 1]]);
    // With map pins on, the button also shows without a geocoder (it then only sets the pin: MapPinsTest).
    config(['commerce.storefront.map_pins' => false]);
    $this->get('/checkout')->assertOk()->assertDontSee('data-commerce-use-location', false);

    config(['commerce.address_autofill.pelias_url' => $this->provider]);
    $this->get('http://shop.example.test/checkout')->assertOk()->assertDontSee('data-commerce-use-location', false);
    $this->get('http://localhost/checkout')->assertOk()
        ->assertSee('Gunakan lokasi saya')
        ->assertSee('data-url="/checkout/location"', false);
    $english = $this->get('https://shop.example.test/en/checkout')->assertOk()
        ->assertSee('Use my location')->assertSee('data-url="/en/checkout/location"', false);
    expect(substr_count($english->getContent(), 'data-commerce-use-location'))->toBe(1);
});

it('maps a Pelias candidate without retaining coordinates and uses the confirmed address for road distance and ordering', function () {
    buyer();
    $cart = cartWith([[$this->mug, 1]]);
    config(['commerce.address_autofill.pelias_url' => $this->provider, 'commerce.address_autofill.pelias_token' => 'fake-token']);
    app(StoreSettings::class)->saveSection('checkout', ['village_level' => true]);
    Http::fake([$this->provider.'*' => Http::response(['features' => [peliasFeature()]])]);

    $quote = $this->withCredentials()->postJson('/en/checkout/location', [...$this->coordinates, 'email' => 'unused@example.test'])
        ->assertOk()->assertHeader('Cache-Control', 'no-store, private')
        ->assertJsonPath('status', 'review')
        ->assertJsonPath('regions.city', 'Kota Bandung')
        ->assertDontSee('Raw provider label')->assertDontSee('fake-token')->assertDontSee('107.58')
        ->assertSessionMissing('_old_input');
    $fields = $quote->json('fields');
    expect($fields)->toBe([
        'country' => 'ID', 'province_code' => '32', 'city_code' => '32.73', 'district_code' => '32.73.01',
        'village_code' => Region::query()->where('name', 'Sarijadi')->where('parent_code', '32.73.01')->sole()->code,
        'line1' => 'Jalan Sarijadi', 'postal_code' => '40151',
    ]);
    Http::assertSent(function (Request $request) {
        parse_str((string) parse_url($request->url(), PHP_URL_QUERY), $query);

        return $request->method() === 'GET' && $request->hasHeader('Authorization', 'Bearer fake-token')
            && $query === ['point_lat' => '-6.87', 'point_lon' => '107.58', 'boundary_circle_radius' => '0.02', 'layers' => 'address,street', 'size' => '5'];
    });
    expect($cart->fresh()->checkout)->toBeNull();

    app(Commerce::class)->shippingOriginUsing(fn () => ['country' => 'ID', 'city' => 'Bandung', 'line1' => 'Jl. Toko 10']);
    $distance = ShippingMethod::query()->where('type', 'flat')->firstOrFail()->zone->methods()->create([
        'type' => 'distance', 'title' => ['en' => 'Local courier'], 'active' => true,
        'settings' => ['price_per_km' => 2500, 'base_fee' => 5000],
    ]);
    $routing = Mockery::mock(RouteDistance::class);
    $routing->shouldReceive('meters')->twice()->withArgs(fn (Address $origin, Address $destination): bool => $origin->get('line1') === 'Jl. Toko 10' && $destination->get('line1') === 'Jalan Sarijadi 5'
        && $destination->get('latitude') === null && $destination->get('longitude') === null
    )->andReturn(2375);
    app()->instance(RouteDistance::class, $routing);

    $rate = "distance:{$distance->id}:default";
    $input = checkoutInput(['shipping_rate' => $rate, 'shipping_address' => [...$fields, 'line1' => $fields['line1'].' 5']]);
    $refresh = $this->postJson('/en/checkout/refresh', $input)->assertOk()
        ->assertJsonCount(2, 'rates')->assertJsonPath('selected_rate', $rate)->assertJsonPath('totals.shipping.amount', 10938);
    $this->post('/en/checkout', [...$input, 'action' => 'place', 'totals_hash' => $refresh->json('hash')])
        ->assertRedirect()->assertSessionHasNoErrors();
    $order = Order::query()->sole();
    expect($order->shipping_address['line1'])->toBe('Jalan Sarijadi 5')
        ->and($order->shipping_total)->toBe(10938);
});

it('returns only the shared Indonesian parent when municipality names or candidates are ambiguous', function (array $features, string $status) {
    buyer();
    cartWith([[$this->mug, 1]]);
    config(['commerce.address_autofill.pelias_url' => $this->provider]);
    Http::fake([$this->provider.'*' => Http::response(['features' => $features])]);

    $this->withCredentials()->postJson('/checkout/location', $this->coordinates)->assertOk()->assertExactJson([
        'status' => $status,
        'fields' => ['country' => 'ID', 'province_code' => '32'],
        'regions' => ['province' => 'Jawa Barat'],
    ]);
})->with([
    'unqualified Bandung' => [[peliasFeature(['county' => 'Bandung'])], 'partial'],
    'city and regency conflict' => [[peliasFeature(), peliasFeature(['county' => 'Bandung Regency'])], 'ambiguous'],
]);

it('maps a foreign ISO country and locality without Indonesian region fields', function () {
    buyer();
    cartWith([[$this->mug, 1]]);
    config(['commerce.address_autofill.pelias_url' => $this->provider]);
    Http::fake([$this->provider.'*' => Http::response(['features' => [
        peliasFeature(['country_a' => 'USA', 'region' => 'California', 'locality' => 'San Francisco', 'street' => 'Market Street', 'postalcode' => '94105']),
    ]])]);

    $this->withCredentials()->postJson('/en/checkout/location', $this->coordinates)->assertOk()->assertExactJson([
        'status' => 'review',
        'fields' => ['country' => 'US', 'city' => 'San Francisco', 'state' => 'California', 'line1' => 'Market Street', 'postal_code' => '94105'],
        'regions' => [],
    ]);
});

it('rejects invalid or imprecise positions without calling Pelias or flashing coordinates', function () {
    buyer();
    cartWith([[$this->mug, 1]]);
    config(['commerce.address_autofill.pelias_url' => $this->provider]);
    Http::fake();

    $this->withCredentials()->postJson('/checkout/location', [...$this->coordinates, 'latitude' => 91])
        ->assertUnprocessable()->assertExactJson(['status' => 'invalid'])->assertSessionMissing('_old_input');
    $this->postJson('/checkout/location?latitude=-6.87', ['longitude' => 107.58, 'accuracy' => 12])
        ->assertUnprocessable()->assertExactJson(['status' => 'invalid']);
    $this->postJson('/checkout/location', [...$this->coordinates, 'accuracy' => 101])
        ->assertOk()->assertExactJson(['status' => 'ambiguous']);
    Http::assertNothingSent();
});

it('handles upstream failure, malformed and oversized responses without exposing response details', function () {
    buyer();
    cartWith([[$this->mug, 1]]);
    config(['commerce.address_autofill.pelias_url' => $this->provider]);
    Http::fake([$this->provider.'*' => Http::sequence()
        ->push('upstream secret', 504)
        ->push(['results' => 'upstream secret'])
        ->push(str_repeat('x', 65537))
        ->push(['features' => [peliasFeature(['confidence' => 0.7])]])]);

    foreach (range(1, 3) as $_) {
        $this->withCredentials()->postJson('/checkout/location', $this->coordinates)
            ->assertStatus(503)->assertExactJson(['status' => 'failed']);
    }
    $this->postJson('/checkout/location', $this->coordinates)->assertOk()->assertExactJson([
        'status' => 'ambiguous', 'fields' => [], 'regions' => [],
    ]);
});

it('requires eligible account checkout access and an active delivery cart', function () {
    config(['commerce.address_autofill.pelias_url' => $this->provider]);
    Http::fake();
    $this->postJson('/checkout/location', $this->coordinates)->assertUnauthorized();
    buyer();
    $this->withCredentials()->postJson('/checkout/location', $this->coordinates)->assertNotFound();
    $cart = cartWith([[$this->mug, 1]]);
    $cart->update(['checkout' => ['shipping_rate' => 'pickup:1:loc0']]);
    $this->postJson('/checkout/location', $this->coordinates)->assertNotFound();
    $cart->update(['checkout' => []]);
    $this->mug->update(['requires_shipping' => false]);
    $this->get('/checkout')->assertOk()->assertDontSee('data-commerce-use-location', false);
    $this->postJson('/checkout/location', $this->coordinates)->assertNotFound();
    Http::assertNothingSent();
});

it('keeps a selected saved address intact when looking up an explicitly new address', function () {
    $customer = Customer::forUser(buyer());
    $cart = cartWith([[$this->mug, 1]]);
    $input = checkoutInput();
    $saved = $customer->addresses()->create([...$input['shipping_address'], 'default_shipping' => true]);
    $cart->update(['checkout' => [...$input, 'address_id' => $saved->id]]);
    config(['commerce.address_autofill.pelias_url' => $this->provider]);
    Http::fake([$this->provider.'*' => Http::response(['features' => [peliasFeature()]])]);

    $this->withCredentials()->postJson('/checkout/location', $this->coordinates)->assertOk();
    expect($cart->fresh()->checkout['address_id'])->toBe($saved->id)
        ->and($saved->fresh()->line1)->toBe($input['shipping_address']['line1']);
});

it('requires HTTPS in production and ignores an unconfigured or insecure upstream', function () {
    buyer();
    cartWith([[$this->mug, 1]]);
    Http::fake();
    $this->withCredentials()->postJson('http://localhost/checkout/location', $this->coordinates)->assertNotFound();

    app()->instance('env', 'production');
    config(['commerce.address_autofill.pelias_url' => $this->provider]);
    $this->postJson('http://localhost/checkout/location', $this->coordinates)->assertStatus(419);
    $this->withSession(['_token' => 'checkout-csrf'])->withHeader('X-CSRF-TOKEN', 'checkout-csrf')
        ->postJson('http://localhost/checkout/location', $this->coordinates)->assertNotFound();
    config(['commerce.address_autofill.pelias_url' => 'http://127.0.0.1:8091/v1/reverse']);
    $this->postJson('https://shop.example.test/checkout/location', $this->coordinates)->assertNotFound();
    Http::assertNothingSent();
});

it('limits location lookups independently of rate refreshes', function () {
    buyer();
    cartWith([[$this->mug, 1]]);
    config(['commerce.address_autofill.pelias_url' => $this->provider]);
    Http::fake([$this->provider.'*' => Http::response(['features' => []])]);

    foreach (range(1, 20) as $_) {
        $this->withCredentials()->postJson('/checkout/location', $this->coordinates)->assertOk();
    }
    $this->postJson('/checkout/location', $this->coordinates)->assertTooManyRequests();
    $this->postJson('/checkout/refresh', checkoutInput())->assertOk();
    Http::assertSentCount(20);
});

it('accepts a host reverse geocoder without configuring Pelias', function () {
    buyer();
    cartWith([[$this->mug, 1]]);
    Http::fake();
    $geocoder = Mockery::mock(ReverseGeocoder::class);
    $geocoder->shouldReceive('available')->andReturn(true);
    $geocoder->shouldReceive('reverse')->once()->with(-6.87, 107.58, 12.0)
        ->andReturn([new GeocodedAddress('SG', municipality: 'Singapore', street: 'Victoria Street')]);
    app()->instance(ReverseGeocoder::class, $geocoder);

    $this->withCredentials()->postJson('/checkout/location', $this->coordinates)
        ->assertOk()->assertJsonPath('fields.country', 'SG')->assertJsonPath('fields.line1', 'Victoria Street');
    Http::assertNothingSent();
});

it('offers the same action in My Account\'s address form, looked up without a cart', function () {
    buyer();
    config(['commerce.storefront.map_pins' => false]);
    $this->get('http://localhost/account/addresses')->assertOk()->assertDontSee('data-commerce-use-location', false);

    config(['commerce.address_autofill.pelias_url' => $this->provider]);
    $this->get('http://shop.example.test/account/addresses')->assertOk()->assertDontSee('data-commerce-use-location', false);
    $page = $this->get('http://localhost/account/addresses')->assertOk()
        ->assertSee('Gunakan lokasi saya')->assertSee('data-url="/account/addresses/location"', false);
    expect(substr_count($page->getContent(), 'data-commerce-use-location'))->toBe(1);
    $edit = $this->get('http://localhost/account/addresses?add=1')->assertOk();
    expect(substr_count($edit->getContent(), 'data-commerce-use-location'))->toBe(1);

    Http::fake([$this->provider.'*' => Http::response(['features' => [peliasFeature()]])]);
    $this->postJson('http://localhost/account/addresses/location', $this->coordinates)->assertOk()
        ->assertHeader('Cache-Control', 'no-store, private')
        ->assertJsonPath('status', 'review')->assertJsonPath('fields.city_code', '32.73');
    $this->postJson('http://localhost/account/addresses/location', ['latitude' => 200])->assertUnprocessable();

    // Not on an insecure page, and not without a geocoder.
    $this->postJson('http://shop.example.test/account/addresses/location', $this->coordinates)->assertNotFound();
    config(['commerce.address_autofill.pelias_url' => null]);
    $this->postJson('http://localhost/account/addresses/location', $this->coordinates)->assertNotFound();
});
