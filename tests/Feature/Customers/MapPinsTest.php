<?php

declare(strict_types=1);

use Illuminate\Foundation\Http\Middleware\ValidateCsrfToken;
use Illuminate\Http\Client\Request;
use Illuminate\Support\Facades\Http;
use Sunrice\Admin\Actions\Users\DeleteUser;
use Sunrice\Commerce\Customers\Actions\AnonymizeCustomer;
use Sunrice\Commerce\Customers\Models\Address;
use Sunrice\Commerce\Customers\Models\Customer;
use Sunrice\Commerce\Orders\Actions\UpdateOrderAddresses;
use Sunrice\Commerce\Orders\Actor;
use Sunrice\Commerce\Orders\Models\Order;
use Sunrice\Commerce\Settings\StoreSettings;
use Sunrice\Commerce\Shipping\ShippingOrigins;
use Sunrice\Commerce\Storefront\MapPins;
use Sunrice\Commerce\Support\MapPin;

/*
 * Map pins on delivery addresses (docs/addresses.md#map-pins): kept only from the shopper's action, validated,
 * dropped when the address is rewritten, carried into the order for couriers and staff, and gone with the person.
 */

beforeEach(function () {
    Http::preventStrayRequests();
    $this->withoutMiddleware(ValidateCsrfToken::class);
    config(['honeypot.enabled' => false]);
    $this->mug = checkoutStore();
    $this->address = ['name' => 'Rina', 'phone' => '081234567890', 'country' => 'ID', 'province_code' => '32', 'city_code' => '32.73',
        'district_code' => '32.73.01', 'line1' => 'Jl. Sarijadi 1'];
    $this->pin = ['latitude' => '-6.8712345', 'longitude' => '107.5812345', 'pin_source' => 'gps'];
});

it('cleans a pin: both numbers in range, 7 decimals, a known source, inside Indonesia for an Indonesian address', function () {
    expect(MapPin::clean(['country' => 'ID', 'latitude' => '-6.871234567', 'longitude' => 107.58, 'pin_source' => 'map']))
        ->toMatchArray(['latitude' => '-6.8712346', 'longitude' => '107.58', 'pin_source' => 'map'])
        ->and(MapPin::clean(['country' => 'ID', 'latitude' => '-6.87', 'longitude' => '107.58', 'pin_source' => 'hacked'])['pin_source'])->toBeNull()
        ->and(MapPin::clean(['country' => 'ID', 'latitude' => '-6.87'])['latitude'])->toBeNull()
        ->and(MapPin::clean(['country' => 'ID', 'latitude' => 'NaN', 'longitude' => 'INF'])['latitude'])->toBeNull()
        ->and(MapPin::clean(['country' => 'ID', 'latitude' => '1e3', 'longitude' => '107'])['latitude'])->toBeNull()
        ->and(MapPin::clean(['country' => 'ID', 'latitude' => '0', 'longitude' => '0'])['latitude'])->toBeNull()
        // Paris is a fine pin for a French address, not for an Indonesian one (unless the box is switched off).
        ->and(MapPin::clean(['country' => 'FR', 'latitude' => '48.8566', 'longitude' => '2.3522'])['latitude'])->toBe('48.8566')
        ->and(MapPin::clean(['country' => 'ID', 'latitude' => '48.8566', 'longitude' => '2.3522'])['latitude'])->toBeNull();
    config(['commerce.maps.indonesia_bounds' => false]);
    expect(MapPin::clean(['country' => 'ID', 'latitude' => '48.8566', 'longitude' => '2.3522'])['latitude'])->toBe('48.8566');
});

it('tells a rewritten address from a corrected one', function () {
    $before = ['country' => 'ID', 'city_code' => '32.73', 'district_code' => '32.73.01', 'line1' => 'Jl. Sarijadi 1'];

    expect(MapPin::changedSubstantially($before, [...$before, 'line1' => 'Jl Sarijadi No. 1']))->toBeFalse()
        ->and(MapPin::changedSubstantially($before, [...$before, 'line1' => 'Jl. Sarijadi 12, Blok C']))->toBeFalse()
        ->and(MapPin::changedSubstantially($before, [...$before, 'line1' => 'Jl. Ir. H. Juanda 108']))->toBeTrue()
        ->and(MapPin::changedSubstantially($before, [...$before, 'district_code' => '32.73.02']))->toBeTrue()
        ->and(MapPin::changedSubstantially($before, [...$before, 'country' => 'SG']))->toBeTrue()
        // Filling in what was empty is no change: Use my location can pin a blank form, the street comes after.
        ->and(MapPin::changedSubstantially(['country' => 'ID', 'line1' => ''], [...$before]))->toBeFalse();
});

it('saves a pin with an address in My Account and shows the note, never the map on load', function () {
    buyer();
    $this->postJson('/account/addresses', ['address' => [...$this->address, ...$this->pin]])->assertOk();
    $saved = Customer::query()->sole()->addresses()->sole();
    expect($saved->latitude)->toBe('-6.8712345')->and($saved->longitude)->toBe('107.5812345')->and($saved->pin_source)->toBe('gps')
        ->and($saved->toAddress())->toMatchArray(['latitude' => '-6.8712345', 'longitude' => '107.5812345', 'pin_source' => 'gps']);

    $html = $this->get('http://localhost/account/addresses')->assertOk()->getContent();
    expect($html)->toContain('data-commerce-pin data-prefix="address"')
        // The inline map preview (shown by commerce.js, height reserved) and "Address and pin are correct".
        ->toContain('data-commerce-pin-preview hidden')
        ->toContain('data-check="Pastikan pin tepat di depan pintu Anda.')
        ->toContain('name="address[pin_confirmed]" value="1" disabled')
        ->toContain('Alamat dan pin sudah benar')
        ->toContain('commerce-map.js')
        // The map scripts are only named (data-map) for commerce-map.js to load once the popup opens; never linked.
        ->not->toContain('<script src="'.asset('vendor/commerce/theme/leaflet.js'))
        ->not->toContain('<link rel="stylesheet" href="'.asset('vendor/commerce/theme/leaflet.css'))
        // No "No map pin yet" row any more.
        ->not->toContain('Belum ada pin di peta')
        // "Use my location" shows without a geocoder: it then only sets the pin, and says so.
        ->toContain('class="commerce-location" data-commerce-location  hidden')
        ->toContain('Memasang pin peta di lokasi Anda saat ini')
        ->toContain('data-pinned="Pin disimpan. Silakan ketik alamat Anda di bawah."');
    // The map sits right under the button, at the top of the form.
    expect(strpos($html, 'data-commerce-pin-preview'))->toBeGreaterThan(strpos($html, 'data-commerce-use-location'))
        ->toBeLessThan(strpos($html, 'name="address[label]"'));
});

it('refuses a pin outside the address\'s country or out of range', function () {
    buyer();
    $this->postJson('/account/addresses', ['address' => [...$this->address, 'latitude' => '48.8566', 'longitude' => '2.3522', 'pin_source' => 'map']])
        ->assertStatus(422)->assertJsonValidationErrors('address.latitude');
    $this->postJson('/account/addresses', ['address' => [...$this->address, 'latitude' => '-96', 'longitude' => '107.6']])
        ->assertStatus(422)->assertJsonValidationErrors('address.latitude');
    $this->postJson('/account/addresses', ['address' => [...$this->address, 'latitude' => '-6.87']])
        ->assertStatus(422)->assertJsonValidationErrors('address.longitude');
    $this->postJson('/account/addresses', ['address' => [...$this->address, ...$this->pin, 'pin_source' => 'guess']])
        ->assertStatus(422)->assertJsonValidationErrors('address.pin_source');
    expect(Address::query()->count())->toBe(0);
});

it('drops the pin when the address is rewritten or the pin removed, keeps it for small fixes', function () {
    buyer();
    $this->postJson('/account/addresses', ['address' => [...$this->address, ...$this->pin]])->assertOk();
    $saved = Address::query()->sole();

    $this->putJson("/account/addresses/{$saved->id}", ['address' => [...$this->address, ...$this->pin, 'line1' => 'Jl. Sarijadi No. 1A']])->assertOk();
    expect($saved->fresh()->latitude)->toBe('-6.8712345');

    // The same pin sent back with a different street (a page without JavaScript): no longer this address's pin.
    $this->putJson("/account/addresses/{$saved->id}", ['address' => [...$this->address, ...$this->pin, 'line1' => 'Jl. Setiabudi 200']])->assertOk();
    expect($saved->fresh()->latitude)->toBeNull()->and($saved->fresh()->pin_source)->toBeNull();

    // A new pin for the new street is the shopper's choice and stays.
    $this->putJson("/account/addresses/{$saved->id}", ['address' => [...$this->address, 'line1' => 'Jl. Setiabudi 200', 'latitude' => '-6.86', 'longitude' => '107.6', 'pin_source' => 'map']])->assertOk();
    expect($saved->fresh()->latitude)->toBe('-6.8600000');

    $this->putJson("/account/addresses/{$saved->id}", ['address' => [...$this->address, 'line1' => 'Jl. Setiabudi 200', 'latitude' => '', 'longitude' => '', 'pin_source' => '']])->assertOk();
    expect($saved->fresh()->latitude)->toBeNull();
});

it('carries the pin into the order for couriers and staff, not into billing, and saves it with the address', function () {
    $cart = cartWith([[$this->mug, 1]]);
    $input = checkoutInput(['shipping_address' => $this->pin, 'save_address' => '1']);
    $response = $this->post('/checkout', [...$input, 'action' => 'place', 'totals_hash' => seenHash($cart, $input)]);
    $order = Order::query()->sole();
    $response->assertRedirect($order->url());

    expect($order->shipping_address)->toMatchArray(['latitude' => '-6.8712345', 'longitude' => '107.5812345', 'pin_source' => 'gps'])
        ->and($order->billing_address['latitude'] ?? null)->toBeNull()
        ->and($order->shippingAddress()->get('latitude'))->toBe('-6.8712345')
        ->and(Address::query()->sole()->latitude)->toBe('-6.8712345');
    // Not in the tracking cookie or the order page's text.
    expect(implode(' ', array_map(fn ($c) => (string) $c->getValue(), $response->headers->getCookies())))->not->toContain('107.58');
    // The shopper's order page shows the pin as a small static map (tiles around it), not the coordinates.
    $page = $this->get($order->url())->assertOk()->getContent();
    expect($page)->not->toContain('107.5812345')->not->toContain('107.58')
        ->toContain('class="commerce-pin-thumb"')->toContain('https://tile.openstreetmap.org/16/')->toContain('loading="lazy"');

    actingAsSuperAdmin();
    $this->get("/admin/commerce/orders/{$order->id}")->assertOk()->assertInertia(fn ($page) => $page
        ->where('order.shipping_pin.url', 'https://www.google.com/maps/search/?api=1&query=-6.8712345%2C107.5812345')
        ->where('order.shipping_pin.thumbnail.tiles', fn ($tiles) => count($tiles) === 6 && str_starts_with($tiles[0]['url'], 'https://tile.openstreetmap.org/16/'))
        ->where('order.shipping_pin.source', 'gps'));
});

it('keeps the pin when staff correct the address and drops it when they move it', function () {
    $order = makeOrder(['shipping_address' => MapPin::clean([...$this->address, 'city' => 'Kota Bandung', ...$this->pin])]);

    app(UpdateOrderAddresses::class)->handle($order, [...$this->address, 'line1' => 'Jl. Sarijadi No. 1'], null, Actor::system());
    expect($order->fresh()->shipping_address['latitude'])->toBe('-6.8712345');

    app(UpdateOrderAddresses::class)->handle($order->fresh(), [...$this->address, 'country' => 'SG', 'province_code' => null, 'city_code' => null,
        'district_code' => null, 'city' => 'Singapore', 'line1' => '1 Raffles Place'], null, Actor::system());
    expect($order->fresh()->shipping_address['latitude'])->toBeNull();

    actingAsSuperAdmin();
    $this->get("/admin/commerce/orders/{$order->id}")->assertOk()->assertInertia(fn ($page) => $page->where('order.shipping_pin', null));
});

it('forgets pins with the user, and anonymizing removes the addresses and snapshots', function () {
    $user = buyer();
    $customer = Customer::forUser($user);
    $customer->addresses()->create([...$this->address, ...$this->pin]);
    $order = makeOrder(['status' => 'completed', 'user_id' => $user->id, 'customer_id' => $customer->id,
        'shipping_address' => MapPin::clean([...$this->address, ...$this->pin])]);

    app(DeleteUser::class)->handle($user);
    expect(Address::query()->sole()->latitude)->toBeNull()
        ->and(Address::query()->sole()->line1)->toBe('Jl. Sarijadi 1')
        ->and($order->fresh()->shipping_address['latitude'])->toBeNull()
        ->and($order->fresh()->shipping_address['line1'])->toBe('Jl. Sarijadi 1');

    $other = Customer::query()->create(['email' => 'ana@example.com']);
    $other->addresses()->create([...$this->address, ...$this->pin]);
    $kept = makeOrder(['status' => 'completed', 'customer_id' => $other->id, 'shipping_address' => MapPin::clean([...$this->address, ...$this->pin])]);
    app(AnonymizeCustomer::class)->handle($other);
    expect($other->addresses()->count())->toBe(0)->and($kept->fresh()->shipping_address)->toBeNull();
});

it('loads nothing about maps on product and listing pages, and the switch removes pins everywhere', function () {
    foreach (['/products/mug', '/products'] as $path) {
        expect($this->get($path)->assertOk()->getContent())->not->toContain('data-commerce-pin')->not->toContain('commerce-map.js')->not->toContain('leaflet');
    }

    buyer();
    cartWith([[$this->mug, 1]]);
    expect($this->get('http://localhost/checkout')->getContent())->toContain('data-commerce-pin data-prefix="shipping_address"')
        ->toContain('data-commerce-pin-confirm')->not->toContain('data-pin-label');

    config(['commerce.storefront.map_pins' => false]);
    expect($this->get('http://localhost/checkout')->getContent())->not->toContain('data-commerce-pin')->not->toContain('data-commerce-use-location')
        ->and($this->get('http://localhost/account/addresses')->getContent())->not->toContain('data-commerce-pin');
    expect(MapPins::enabled())->toBeFalse();
});

it('opens the map on the typed address, else its city, with the store\'s geocoder', function () {
    buyer();
    config(['commerce.address_autofill.google_key' => str_repeat('k', 39)]);
    Http::fake(['maps.googleapis.com/*' => Http::sequence()
        ->push(['status' => 'ZERO_RESULTS', 'results' => []])
        ->push(['status' => 'OK', 'results' => [['geometry' => ['location' => ['lat' => -6.9147, 'lng' => 107.6098]]]]]),
    ]);

    $this->postJson('/account/addresses/locate', $this->address)->assertOk()->assertHeader('Cache-Control', 'no-store, private')
        ->assertJson(['status' => 'city', 'latitude' => -6.9147, 'longitude' => 107.6098]);
    Http::assertSent(fn (Request $request) => str_contains(urldecode($request->url()), 'address=Jl. Sarijadi 1, Sukasari, Kota Bandung, Jawa Barat, Indonesia'));
    // Answers are cached: the same address asks nobody again.
    $this->postJson('/account/addresses/locate', $this->address)->assertOk()->assertJsonPath('status', 'city');
    Http::assertSentCount(2);

    config(['commerce.address_autofill.google_key' => null]);
    $this->postJson('/account/addresses/locate', [...$this->address, 'line1' => 'Jl. Lain 2'])->assertOk()->assertExactJson(['status' => 'none']);
});

it('picks the store pin on a map in Settings and uses it as the map\'s fallback and the shipping origin', function () {
    actingAsUserWith(['commerce.settings.general']);
    $general = ['name' => 'Toko', 'selling_mode' => 'shop', 'currency' => ['code' => 'IDR', 'symbol' => 'Rp', 'decimals' => 0]];
    $this->put('/admin/commerce/settings/general', ['values' => [...$general, 'address' => ['line1' => 'Jl. Ir. H. Juanda No. 108', 'coordinates' => '200, 5']]])
        ->assertSessionHasErrors('values.address.coordinates');
    $this->put('/admin/commerce/settings/general', ['values' => [...$general, 'address' => ['line1' => 'Jl. Ir. H. Juanda No. 108', 'coordinates' => ' -6.8925000 , 107.6131000 ']]])
        ->assertSessionHasNoErrors();

    expect(app(StoreSettings::class)->get('general.address.coordinates'))->toBe('-6.8925, 107.6131')
        ->and(ShippingOrigins::store()->get('latitude'))->toBe('-6.8925')
        ->and(MapPins::options()['centre'])->toBe([-6.8925, 107.6131])
        ->and(MapPins::options()['provider'])->toBe('leaflet');
    config(['commerce.maps.google_key' => str_repeat('g', 39)]);
    expect(MapPins::options())->toHaveKey('google_key')->not->toHaveKey('leaflet');
});

it('lets the admin panel load the store-pin map\'s tiles, or Google Maps with a key', function () {
    expect(MapPins::adminCspSources())->toBe(['img-src' => ['https://tile.openstreetmap.org']])
        ->and(config('sunrice-admin.security.csp.sources.img-src'))->toContain('https://tile.openstreetmap.org');
    actingAsSuperAdmin();
    expect((string) $this->get('/admin/commerce/settings/general')->headers->get('Content-Security-Policy'))->toContain('https://tile.openstreetmap.org');

    config(['commerce.maps.tiles' => 'https://{s}.tile.example.com/{z}/{x}/{y}.png']);
    expect(MapPins::adminCspSources())->toBe(['img-src' => ['https://*.tile.example.com']]);
    config(['commerce.maps.google_key' => str_repeat('g', 39)]);
    expect(MapPins::adminCspSources()['script-src'])->toBe(['https://maps.googleapis.com']);
});

it('draws a pin thumbnail like commerce-map.js does, only for https tile templates', function () {
    $thumb = MapPins::thumbnail(-6.8925552, 107.6135454);
    expect($thumb['tiles'][0]['url'])->toBe('https://tile.openstreetmap.org/16/52357/34025.png')
        ->and($thumb['tiles'])->toHaveCount(6)
        ->and($thumb['attribution'])->toBe('© OpenStreetMap contributors');
    config(['commerce.maps.tiles' => 'http://tiles.example/{z}/{x}/{y}.png']);
    expect(MapPins::thumbnail(-6.89, 107.61))->toBeNull();
});

it('keeps a confirmed pin when the address is rewritten, drops an unconfirmed one', function () {
    buyer();
    $this->postJson('/account/addresses', ['address' => [...$this->address, ...$this->pin]])->assertOk();
    $saved = Customer::query()->sole()->addresses()->sole();
    $moved = [...$this->address, ...$this->pin, 'line1' => 'Jl. Setiabudi 200'];

    $this->putJson("/account/addresses/{$saved->id}", ['address' => [...$moved, 'pin_confirmed' => '1']])->assertOk();
    expect($saved->fresh()->latitude)->toBe('-6.8712345');
    $this->putJson("/account/addresses/{$saved->id}", ['address' => [...$moved, 'line1' => 'Jl. Dago Pojok 3']])->assertOk();
    expect($saved->fresh()->latitude)->toBeNull();
});
