<?php

declare(strict_types=1);

use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use Sunrice\Commerce\Cart\Models\Cart;
use Sunrice\Commerce\Customers\Models\Customer;
use Sunrice\Commerce\Loyalty\Wallet;

beforeEach(function () {
    $this->mug = checkoutStore(['initial_stock' => 50]);
});

it('counts every tap of Add to cart once, on one line', function (bool $lineExists) {
    $rina = buyer();
    $cart = Cart::query()->create(['token' => Str::random(64), 'status' => 'active', 'currency' => 'IDR', 'last_activity_at' => now(), 'customer_id' => Customer::forUser($rina)->id]);
    if ($lineExists) {
        $cart->items()->create(['variant_id' => $this->mug->id, 'quantity' => 1]);
    }

    $results = $this->race(array_fill(0, 8, ['addToCart', ['user' => $rina->id, 'variant' => $this->mug->id]]));

    $lines = DB::table('commerce_cart_items')->where('cart_id', $cart->id)->get();
    expect($this->unexpected($results, []))->toBe([])
        ->and(Cart::query()->where('status', 'active')->count())->toBe(1)
        ->and($lines)->toHaveCount(1)
        ->and((int) $lines->first()->quantity)->toBe(8 + ($lineExists ? 1 : 0));
})->with(['new line' => false, 'existing line' => true]);

it('puts a guest\'s parallel first taps into one cart', function () {
    $session = Str::random(40);

    $results = $this->race(array_fill(0, 8, ['guestAddToCart', ['session' => $session, 'variant' => $this->mug->id]]));

    $lines = DB::table('commerce_cart_items')->get();
    expect($this->unexpected($results, []))->toBe([])
        // Every tap went into the same cart (the cookie any answer sets is that cart's).
        ->and(collect($results)->pluck('result')->unique()->count())->toBe(1)
        ->and(Cart::query()->count())->toBe(1)
        ->and($lines)->toHaveCount(1)
        ->and((int) $lines->first()->quantity)->toBe(8);
});

it('never adds more than the stock, whatever the taps', function () {
    $this->mug->update(['stock_quantity' => 3]);
    $rina = buyer();
    Cart::query()->create(['token' => Str::random(64), 'status' => 'active', 'currency' => 'IDR', 'last_activity_at' => now(), 'customer_id' => Customer::forUser($rina)->id]);

    $results = $this->race(array_fill(0, 8, ['addToCart', ['user' => $rina->id, 'variant' => $this->mug->id]]));

    expect($this->unexpected($results, ['CartException']))->toBe([])
        ->and((int) DB::table('commerce_cart_items')->sum('quantity'))->toBe(3);
});

it('spends points once, however many checkouts read the balance first', function () {
    $customer = Customer::forUser(buyer());
    app(Wallet::class)->credit($customer, 100, 'adjust', noExpiry: true);
    $at = microtime(true) + $this->lead + 0.5;

    $results = $this->race(array_fill(0, 5, ['debitAfterRead', ['customer' => $customer->id, 'points' => 30, 'at' => $at]]));

    $taken = array_sum(array_column($results, 'result'));
    expect($this->unexpected($results, []))->toBe([])
        ->and($taken)->toBe(90)
        ->and($customer->fresh()->loyalty_points)->toBe(10)
        ->and((int) DB::table('commerce_loyalty_transactions')->where('customer_id', $customer->id)->sum('points'))->toBe(10)
        ->and((int) DB::table('commerce_loyalty_transactions')->where('customer_id', $customer->id)->sum('remaining'))->toBe(10);
});

it('gives a bonus once, however many credit it at the same time', function () {
    $customer = Customer::forUser(buyer());

    $results = $this->race(array_fill(0, 6, ['creditBonus', ['customer' => $customer->id, 'points' => 10000, 'reference' => 'signup']]));

    expect($this->unexpected($results, []))->toBe([])
        ->and(array_sum(array_column($results, 'result')))->toBe(10000)
        ->and($customer->fresh()->loyalty_points)->toBe(10000)
        ->and(DB::table('commerce_loyalty_transactions')->where('customer_id', $customer->id)->where('reference', 'signup')->count())->toBe(1);
});
