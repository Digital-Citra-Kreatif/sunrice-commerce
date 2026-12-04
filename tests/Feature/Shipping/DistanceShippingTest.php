<?php

declare(strict_types=1);

use Illuminate\Foundation\Http\Middleware\ValidateCsrfToken;
use Illuminate\Support\Facades\Http;
use Sunrice\Commerce\Cart\CartView;
use Sunrice\Commerce\Checkout\CheckoutData;
use Sunrice\Commerce\Commerce;
use Sunrice\Commerce\Orders\Models\Order;
use Sunrice\Commerce\Settings\StoreSettings;
use Sunrice\Commerce\Shipping\Contracts\RouteDistance;
use Sunrice\Commerce\Shipping\Models\ShippingMethod;
use Sunrice\Commerce\Shipping\RouteDistanceUnavailable;
use Sunrice\Commerce\Support\Address;

beforeEach(function () {
    Http::preventStrayRequests();
    $this->withoutMiddleware(ValidateCsrfToken::class);
    $this->withCredentials();
    $this->mug = checkoutStore();
    app(StoreSettings::class)->saveSection('general', ['address' => [
        'line1' => 'Jl. Toko 10', 'postal_code' => '40111', 'region' => ['country' => 'ID', 'city_code' => '32.73', 'province_code' => '32'],
    ]]);
    $this->flat = ShippingMethod::query()->where('type', 'flat')->firstOrFail();
    $this->flat->update(['position' => 1]);
    $this->distance = $this->flat->zone->methods()->create([
        'type' => 'distance', 'title' => ['id' => 'Kurir Lokal', 'en' => 'Local courier'], 'active' => true,
        'settings' => ['price_per_km' => 2500, 'base_fee' => 5000, 'minimum_fee' => 8000, 'max_distance_km' => '12.375'],
    ]);
    $this->rate = "distance:{$this->distance->id}:default";
    $this->provider = new class implements RouteDistance
    {
        public int $distance = 2375;

        public bool $unavailable = false;

        /** @var list<array{Address, Address}> */
        public array $calls = [];

        public function meters(Address $origin, Address $destination): int
        {
            $this->calls[] = [$origin, $destination];
            if ($this->unavailable) {
                throw new RouteDistanceUnavailable('No route.');
            }

            return $this->distance;
        }
    };
    app()->instance(RouteDistance::class, $this->provider);
});

it('quotes a manually committed address once per request and places at the recalculated rate from the fulfillment branch', function () {
    $cart = cartWith([[$this->mug, 2]]);
    app(Commerce::class)->shippingOriginUsing(fn () => [
        'name' => 'Branch contact', 'line1' => 'Jl. Cabang 15', 'city' => 'Bandung', 'phone' => '0812345678',
    ]);
    $input = checkoutInput(['shipping_rate' => null, 'payment_method' => null, 'shipping_address' => ['postal_code' => '40112', 'notes' => 'Call when you arrive']]);

    $this->get('/checkout')->assertOk()->assertDontSee('Kurir Lokal');
    $quote = $this->postJson('/checkout/refresh', $input)->assertOk()
        ->assertJsonPath('selected_rate', $this->rate)->assertJsonPath('rates.0.label', 'Kurir Lokal (Rp2.500/km)')
        ->assertJsonPath('totals.shipping.amount', 10938)->assertJsonPath('totals.total.amount', 110938);

    expect($this->provider->calls)->toHaveCount(1)
        ->and($this->provider->calls[0][0]->get('line1'))->toBe('Jl. Cabang 15')
        ->and($this->provider->calls[0][0]->get('phone'))->toBeNull()
        ->and($this->provider->calls[0][1]->get('line1'))->toBe('Jl. Sarijadi 1')
        ->and($this->provider->calls[0][1]->get('postal_code'))->toBe('40112')
        ->and($this->provider->calls[0][1]->get('name'))->toBeNull()
        ->and($this->provider->calls[0][1]->get('notes'))->toBeNull()
        ->and($cart->fresh()->checkout['shipping_address']['line1'])->toBe('Jl. Sarijadi 1');

    $this->post('/checkout', [...$input, 'shipping_rate' => $this->rate, 'payment_method' => 'test_transfer',
        'action' => 'place', 'totals_hash' => $quote->json('hash'), 'shipping_total' => 1, 'total' => 1])
        ->assertRedirect()->assertSessionHasNoErrors();
    $order = Order::query()->sole();
    expect($this->provider->calls)->toHaveCount(2)
        ->and($order->shippingOrigin()->get('line1'))->toBe('Jl. Cabang 15')
        ->and($order->shipping_total)->toBe(10938)
        ->and($order->total)->toBe(110938);
});

it('applies the fee floor, rounds fractional kilometers in minor units and includes the exact limit', function (int $meters, ?string $maximum, ?int $expected) {
    $this->distance->update(['settings' => [...$this->distance->settings, 'max_distance_km' => $maximum]]);
    $this->provider->distance = $meters;
    cartWith([[$this->mug, 1]]);
    $this->postJson('/checkout/refresh', checkoutInput(['shipping_rate' => $this->rate]))->assertOk()
        ->assertJsonPath('selected_rate', $expected === null ? "flat:{$this->flat->id}:default" : $this->rate)
        ->assertJsonPath('totals.shipping.amount', $expected ?? 10000);
    expect($this->provider->calls[0][0]->get('line1'))->toBe('Jl. Toko 10')
        ->and($this->provider->calls[0][0]->get('city'))->not->toBeNull();
})->with([
    'zero-length route' => [0, '12.375', 8000],
    'below floor' => [500, '12.375', 8000],
    'just below half minor unit' => [2374, '12.375', 10935],
    'half minor unit' => [2375, '12.375', 10938],
    'below limit' => [12374, '12.375', 35935],
    'exact limit' => [12375, '12.375', 35938],
    'over limit' => [12376, '12.375', null],
    'without limit' => [12376, null, 35940],
]);

it('validates the latest distance at placement and lets the shopper choose a fallback', function () {
    cartWith([[$this->mug, 1]]);
    $input = checkoutInput(['shipping_rate' => $this->rate]);
    $quote = $this->postJson('/checkout/refresh', $input)->assertOk()->assertJsonPath('selected_rate', $this->rate);

    $this->provider->distance = 12376;
    $this->post('/checkout', [...$input, 'action' => 'place', 'totals_hash' => $quote->json('hash')])
        ->assertRedirect('/checkout')->assertSessionHasErrors('shipping_rate');
    expect(Order::query()->count())->toBe(0);

    $fallback = $this->postJson('/checkout/refresh', $input)->assertOk()
        ->assertJsonCount(1, 'rates')->assertJsonPath('selected_rate', "flat:{$this->flat->id}:default");
    $this->post('/checkout', [...$input, 'shipping_rate' => $fallback->json('selected_rate'), 'action' => 'place', 'totals_hash' => $fallback->json('hash')])
        ->assertRedirect()->assertSessionHasNoErrors();
    expect(Order::query()->sole()->shipping_total)->toBe(10000);
});

it('recalculates for the changed destination, origin and method price and refuses stale totals', function () {
    cartWith([[$this->mug, 1]]);
    $input = checkoutInput(['shipping_rate' => $this->rate]);
    $old = $this->postJson('/checkout/refresh', $input)->assertOk()->assertJsonPath('totals.shipping.amount', 10938);

    $address = [...$input['shipping_address'], 'line1' => 'Jl. Baru 2', 'latitude' => '-6.8', 'longitude' => '107.2'];
    $input['shipping_address'] = $address;
    $this->postJson('/checkout/refresh', $input)->assertOk();
    expect($this->provider->calls)->toHaveCount(2)
        ->and($this->provider->calls[1][1]->get('line1'))->toBe('Jl. Baru 2')
        ->and($this->provider->calls[1][1]->get('latitude'))->toBeNull();

    app(Commerce::class)->shippingOriginUsing(fn () => ['line1' => 'Jl. Origin Baru 10']);
    $this->distance->update(['settings' => ['price_per_km' => 3000]]);
    $this->post('/checkout', [...$input, 'action' => 'place', 'totals_hash' => $old->json('hash')])
        ->assertRedirect('/checkout')->assertSessionHas('commerce.error');
    expect(Order::query()->count())->toBe(0)->and($this->provider->calls[2][0]->get('line1'))->toBe('Jl. Origin Baru 10');
    $this->postJson('/checkout/refresh', $input)->assertOk()->assertJsonPath('totals.shipping.amount', 7125);
});

it('keeps other rates usable and reuses an unavailable provider result during checkout', function () {
    $this->provider->unavailable = true;
    cartWith([[$this->mug, 1]]);

    $this->postJson('/checkout/refresh', checkoutInput(['shipping_rate' => $this->rate, 'payment_method' => null]))->assertOk()
        ->assertJsonCount(1, 'rates')->assertJsonPath('selected_rate', "flat:{$this->flat->id}:default");
    expect($this->provider->calls)->toHaveCount(1);
});

it('quotes once for multiple eligible methods and skips routing for a digital-only cart', function () {
    $this->flat->zone->methods()->create([
        'type' => 'distance', 'title' => ['id' => 'Ekspres'], 'active' => true, 'settings' => ['price_per_km' => 3500],
    ]);
    $cart = cartWith([[$this->mug, 1]]);
    $this->postJson('/checkout/refresh', checkoutInput())->assertOk()->assertJsonCount(3, 'rates');
    expect($this->provider->calls)->toHaveCount(1);

    $this->mug->update(['requires_shipping' => false]);
    $this->postJson('/checkout/refresh', checkoutInput())->assertOk()->assertJsonCount(0, 'rates');
    expect($this->provider->calls)->toHaveCount(1);
});

it('skips routing for incomplete or invalid postal inputs, excluded parcels and invalid saved settings', function () {
    $cart = cartWith([[$this->mug, 2]]);
    $input = checkoutInput();
    $this->postJson('/checkout/refresh', [...$input, 'shipping_address' => [...$input['shipping_address'], 'line1' => '']])->assertOk()->assertJsonCount(1, 'rates');
    $this->postJson('/checkout/refresh', [...$input, 'shipping_address' => [...$input['shipping_address'], 'province_code' => '31']])->assertOk()->assertJsonCount(1, 'rates');
    $this->postJson('/checkout/refresh', [...$input, 'shipping_address' => [...$input['shipping_address'], 'line1' => str_repeat('x', 256)]])->assertOk()->assertJsonCount(1, 'rates');

    foreach ([['price_per_km' => 2500, 'max_weight' => 0.75], ['price_per_km' => -1], ['price_per_km' => 10, 'minimum_fee' => -1], ['price_per_km' => 10, 'max_distance_km' => '0']] as $settings) {
        $this->distance->update(['settings' => $settings]);
        app()->forgetScopedInstances();
        $state = CartView::for($cart, CheckoutData::fromCart($cart)->merge($input)->context())->state;
        expect($state->shipping['rates'])->toHaveCount(1);
    }

    expect($this->provider->calls)->toBeEmpty();
});
