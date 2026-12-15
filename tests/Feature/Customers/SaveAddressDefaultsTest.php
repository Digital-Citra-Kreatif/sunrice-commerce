<?php

declare(strict_types=1);

use Illuminate\Support\Facades\DB;
use Sunrice\Commerce\Customers\Actions\SaveAddress;
use Sunrice\Commerce\Customers\Models\Customer;

// An address book has one default shipping and one default billing address.
beforeEach(function () {
    checkoutStore();
    $this->customer = Customer::forUser(buyer());
    $this->save = fn (array $input = [], $address = null) => app(SaveAddress::class)
        ->handle($this->customer, [...checkoutInput()['shipping_address'], ...$input], $address);
    $this->defaults = fn (string $flag): array => $this->customer->addresses()->where($flag, true)->pluck('id')->all();
});

it('makes the first address both defaults without an update of the empty address book', function () {
    $updates = [];
    DB::listen(function ($query) use (&$updates) {
        if (preg_match('/^update .commerce_addresses/i', $query->sql) === 1) {
            $updates[] = $query->sql;
        }
    });
    $first = ($this->save)();

    expect([$first->default_shipping, $first->default_billing])->toBe([true, true])
        ->and($updates)->toBe([]);

    // Another one that isn't asked to be a default leaves them alone.
    ($this->save)(['line1' => 'Jl. Dago 9']);
    expect($updates)->toBe([])
        ->and(($this->defaults)('default_shipping'))->toBe([$first->id])
        ->and(($this->defaults)('default_billing'))->toBe([$first->id]);
});

it('moves each default on its own, only within the customer\'s address book', function () {
    $other = Customer::forUser(buyer('budi@example.com', 'Budi'));
    $theirs = app(SaveAddress::class)->handle($other, checkoutInput(['email' => 'budi@example.com'])['shipping_address']);
    $first = ($this->save)();
    $second = ($this->save)(['line1' => 'Jl. Dago 9', 'default_shipping' => true]);

    expect(($this->defaults)('default_shipping'))->toBe([$second->id])
        ->and(($this->defaults)('default_billing'))->toBe([$first->id])
        ->and($theirs->fresh()->only(['default_shipping', 'default_billing']))->toBe(['default_shipping' => true, 'default_billing' => true]);

    ($this->save)(['line1' => 'Jl. Dago 9', 'default_shipping' => true, 'default_billing' => true], $second);
    expect(($this->defaults)('default_shipping'))->toBe([$second->id])
        ->and(($this->defaults)('default_billing'))->toBe([$second->id]);
});

it('keeps a default when the address edited was read before another one took its place', function () {
    $first = ($this->save)();
    $stale = $first->fresh();
    $second = ($this->save)(['line1' => 'Jl. Dago 9', 'default_shipping' => true]);
    expect($stale->default_shipping)->toBeTrue()->and(($this->defaults)('default_shipping'))->toBe([$second->id]);

    ($this->save)(['default_shipping' => true, 'default_billing' => true], $stale);
    expect(($this->defaults)('default_shipping'))->toBe([$first->id])
        ->and(($this->defaults)('default_billing'))->toBe([$first->id]);
});
