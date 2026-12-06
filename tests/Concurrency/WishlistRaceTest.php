<?php

declare(strict_types=1);

use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use Sunrice\Commerce\Customers\Models\Customer;
use Sunrice\Commerce\Wishlist\Wishlist;

beforeEach(function () {
    $this->mug = checkoutStore(['initial_stock' => 50]);
});

it('puts a guest\'s parallel first hearts into one wishlist', function (bool $withVariant) {
    $session = Str::random(40);
    $tap = ['session' => $session, 'product' => $this->mug->product_id, 'variant' => $withVariant ? $this->mug->id : null];

    $results = $this->race(array_fill(0, 8, ['tapWishlist', $tap]));

    expect($this->unexpected($results, []))->toBe([])
        // Every tap named the same wishlist (the cookie any answer sets is that one's).
        ->and(collect($results)->pluck('result')->unique()->count())->toBe(1)
        ->and(Wishlist::query()->count())->toBe(1)
        ->and(DB::table('commerce_wishlist_items')->count())->toBe(1);
})->with(['product' => false, 'variant' => true]);

it('gives an account one wishlist, however many first hearts', function () {
    $rina = buyer();
    Customer::forUser($rina);

    $results = $this->race(array_fill(0, 8, ['tapWishlist', ['user' => $rina->id, 'product' => $this->mug->product_id, 'variant' => $this->mug->id]]));

    expect($this->unexpected($results, []))->toBe([])
        ->and(Wishlist::query()->count())->toBe(1)
        ->and(DB::table('commerce_wishlist_items')->count())->toBe(1);
});

it('ends a double-tapped heart in one state, never a duplicate', function (bool $withVariant) {
    $rina = buyer();
    $wishlist = Wishlist::query()->create(['customer_id' => Customer::forUser($rina)->id, 'share_token' => Str::random(40)]);
    $calls = [];
    foreach (range(1, 10) as $i) {
        $calls[] = ['tapWishlist', ['user' => $rina->id, 'product' => $this->mug->product_id, 'variant' => $withVariant ? $this->mug->id : null, 'remove' => $i % 2 === 0]];
    }

    $results = $this->race($calls);

    $rows = DB::table('commerce_wishlist_items')->where('wishlist_id', $wishlist->id)->count();
    expect($this->unexpected($results, []))->toBe([])
        ->and(Wishlist::query()->count())->toBe(1)
        ->and($rows)->toBeLessThanOrEqual(1);
})->with(['product' => false, 'variant' => true]);
