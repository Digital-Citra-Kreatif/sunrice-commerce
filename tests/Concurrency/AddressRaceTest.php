<?php

declare(strict_types=1);

use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use Sunrice\Commerce\Cart\Models\Cart;
use Sunrice\Commerce\Customers\Actions\SaveAddress;
use Sunrice\Commerce\Customers\Models\Address;
use Sunrice\Commerce\Customers\Models\Customer;
use Sunrice\Commerce\Orders\Models\Order;

/*
 * Addresses saved at the same instant (see ConcurrencyTestCase): no
 * deadlock between customers, and one default address per customer.
 */

beforeEach(function () {
    $this->mug = checkoutStore(['initial_stock' => 100]);
    $this->address = checkoutInput()['shipping_address'];
    $this->customers = array_map(fn (int $i) => Customer::forUser(buyer("address{$i}@example.com", "Address {$i}")), range(1, 8));
});

/** Customers with a number of default addresses other than one, per default. */
function customersWithoutOneDefault(): array
{
    return DB::table('commerce_addresses')->groupBy('customer_id')
        ->selectRaw('customer_id, sum(default_shipping) as shipping, sum(default_billing) as billing')->get()
        ->reject(fn ($row) => (int) $row->shipping === 1 && (int) $row->billing === 1)->values()->all();
}

it('saves the first addresses of many customers without a deadlock', function () {
    $results = $this->race(array_map(fn (Customer $c) => ['saveAddress', ['customer' => $c->id, 'input' => $this->address]], $this->customers));

    expect($this->unexpected($results, []))->toBe([])
        ->and(Address::query()->count())->toBe(8)
        ->and(customersWithoutOneDefault())->toBe([]);
});

it('moves the defaults of returning customers next to first addresses without a deadlock', function () {
    foreach ([0, 2, 4, 6] as $i) {
        app(SaveAddress::class)->handle($this->customers[$i], $this->address);
    }

    $results = $this->race(array_map(fn (Customer $c) => ['saveAddress', ['customer' => $c->id,
        'input' => [...$this->address, 'line1' => 'Jl. Dago 9', 'default_shipping' => true, 'default_billing' => true]]], $this->customers));

    expect($this->unexpected($results, []))->toBe([])
        ->and(Address::query()->count())->toBe(12)
        ->and(customersWithoutOneDefault())->toBe([]);
});

it('keeps one default when a customer saves several addresses at once', function (bool $default) {
    $customer = $this->customers[0];

    $results = $this->race(array_map(fn (int $i) => ['saveAddress', ['customer' => $customer->id,
        'input' => [...$this->address, 'line1' => "Jl. Dago {$i}", 'default_shipping' => $default, 'default_billing' => $default]]], range(1, 4)));

    expect($this->unexpected($results, []))->toBe([])
        ->and($customer->addresses()->count())->toBe(4)
        ->and(customersWithoutOneDefault())->toBe([]);
})->with(['first addresses' => [false], 'each asked to be the default' => [true]]);

it('places the orders of first-time customers who save their address', function () {
    $carts = array_map(function (Customer $customer) {
        $cart = Cart::query()->create(['token' => Str::random(64), 'status' => 'active', 'currency' => 'IDR', 'last_activity_at' => now(), 'customer_id' => $customer->id]);
        $cart->items()->create(['variant_id' => $this->mug->id, 'quantity' => 1]);

        return ['cart' => $cart->id, 'user' => $customer->user_id, 'input' => checkoutInput(['email' => $customer->email, 'name' => $customer->name, 'save_address' => true])];
    }, $this->customers);

    $results = $this->race(array_map(fn (array $cart) => ['placeCart', $cart], $carts));

    expect($this->unexpected($results, []))->toBe([])
        ->and(Order::query()->count())->toBe(8)
        ->and(Address::query()->count())->toBe(8)
        ->and(customersWithoutOneDefault())->toBe([]);
});
