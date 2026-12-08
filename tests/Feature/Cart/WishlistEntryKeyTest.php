<?php

declare(strict_types=1);

use Illuminate\Database\QueryException;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use Sunrice\Commerce\Wishlist\Wishlist;
use Sunrice\Commerce\Wishlist\WishlistManager;

// 0.6.36: a wishlist holds a product (with or without a variant) once: variant_key is the variant id or 0,
// unique with the wishlist and product (two NULL variant ids never collided), and a guest's new wishlist
// takes its token from the session, so parallel first taps share it (tests/Concurrency/WishlistRaceTest).

beforeEach(function () {
    $this->mug = checkoutStore();
});

it('keeps a product saved without a variant once, even inserted twice', function () {
    $wishlist = Wishlist::query()->create(['token' => Str::random(64), 'share_token' => Str::random(40)]);
    $wishlist->items()->create(['product_id' => $this->mug->product_id]);

    // In a savepoint: on PostgreSQL a failed statement aborts the test's whole transaction.
    expect(fn () => DB::transaction(fn () => $wishlist->items()->create(['product_id' => $this->mug->product_id])))->toThrow(QueryException::class)
        ->and((int) DB::table('commerce_wishlist_items')->value('variant_key'))->toBe(0);
});

it('adds a product once and removes it, with or without a variant', function (bool $withVariant) {
    $wishlists = app(WishlistManager::class);
    $variant = $withVariant ? $this->mug->id : null;

    $first = $wishlists->add($this->mug->product_id, $variant);
    $again = $wishlists->add($this->mug->product_id, $variant);
    expect($again->id)->toBe($first->id)
        ->and(DB::table('commerce_wishlist_items')->count())->toBe(1)
        ->and((int) DB::table('commerce_wishlist_items')->value('variant_key'))->toBe($variant ?? 0);

    $wishlists->remove($this->mug->product_id, $variant);
    expect(DB::table('commerce_wishlist_items')->count())->toBe(0);
})->with(['product' => false, 'variant' => true]);

it('names a guest\'s new wishlist after the session, so the same session finds the same one', function () {
    $this->startSession();
    request()->setLaravelSession(app('session')->driver());

    $one = app(WishlistManager::class)->current(create: true);
    $two = (new WishlistManager)->current(create: true);

    expect($two->id)->toBe($one->id)
        ->and($one->token)->toHaveLength(64)
        ->and(Wishlist::query()->count())->toBe(1);
});
