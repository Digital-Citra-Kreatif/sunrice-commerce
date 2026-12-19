<?php

declare(strict_types=1);

use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use Sunrice\Commerce\Cart\Models\Cart;
use Sunrice\Commerce\Catalog\Models\Product;
use Sunrice\Commerce\Catalog\Models\Variant;
use Sunrice\Commerce\Customers\Models\Customer;
use Sunrice\Commerce\Orders\Models\Order;
use Sunrice\Commerce\Promotions\Actions\GenerateVoucherCodes;
use Sunrice\Commerce\Promotions\FlashSales\FlashSale;
use Sunrice\Commerce\Promotions\Vouchers\Voucher;
use Workbench\App\Models\User;

/*
 * Checkouts placed at the same instant from separate PHP processes on
 * MySQL/MariaDB (see ConcurrencyTestCase). Each assertion is an invariant
 * that held sequentially and has to hold under contention too.
 */

/** A signed-up, verified account with its customer record. */
function raceAccount(int $i): User
{
    $user = buyer("race{$i}@example.com", "Race {$i}");
    Customer::forUser($user);

    return $user;
}

/** An active cart of this account holding these lines, with the checkout input. @return array{cart: int, user: int, input: array<string, mixed>} */
function raceCart(User $user, Variant $variant, int $quantity = 1, array $vouchers = []): array
{
    $cart = Cart::query()->create(['token' => Str::random(64), 'status' => 'active', 'currency' => 'IDR', 'last_activity_at' => now(),
        'customer_id' => Customer::forUser($user)->id, 'vouchers' => $vouchers ?: null]);
    $cart->items()->create(['variant_id' => $variant->id, 'quantity' => $quantity]);

    return ['cart' => $cart->id, 'user' => $user->id, 'input' => checkoutInput(['email' => $user->email, 'name' => $user->name])];
}

beforeEach(function () {
    $this->mug = checkoutStore();
});

it('sells the last units once when many carts check out together', function (int $stock, int $buyers) {
    $this->mug->update(['stock_quantity' => 100]);
    $carts = array_map(fn (int $i) => raceCart(raceAccount($i), $this->mug), range(1, $buyers));
    DB::table('commerce_variants')->where('id', $this->mug->id)->update(['stock_quantity' => $stock]);

    $results = $this->race(array_map(fn (array $cart) => ['placeCart', $cart], $carts));

    expect($this->unexpected($results, ['CheckoutRefused']))->toBe([])
        ->and(collect($results)->where('ok', true))->toHaveCount($stock)
        ->and(Order::query()->count())->toBe($stock)
        ->and((int) DB::table('commerce_order_items')->sum('quantity'))->toBe($stock)
        ->and($this->mug->fresh()->stock_quantity)->toBe(0)
        ->and((int) DB::table('commerce_stock_movements')->where('reason', 'order')->sum('delta'))->toBe(-$stock);
})->with([
    'the last unit, 10 buyers' => [1, 10],
    '3 units, 12 buyers' => [3, 12],
    '5 units, 20 buyers' => [5, 20],
]);

it('numbers the first orders of a new day and their invoices once each', function () {
    // A day (and month) whose counters don't exist yet: every checkout starts the counter at the same time.
    $this->mug->update(['stock_quantity' => 100]);
    $carts = array_map(fn (int $i) => raceCart(raceAccount($i), $this->mug), range(1, 10));
    DB::table('commerce_sequences')->delete();

    $results = $this->race(array_map(fn (array $cart) => ['placeCart', $cart], $carts));

    $numbers = Order::query()->pluck('number');
    $invoices = DB::table('commerce_documents')->where('type', 'invoice')->pluck('number');
    expect($this->unexpected($results, []))->toBe([])
        ->and($numbers)->toHaveCount(10)
        ->and($numbers->unique())->toHaveCount(10)
        ->and($numbers->map(fn ($n) => (int) substr((string) $n, -4))->sort()->values()->all())->toBe(range(1, 10))
        ->and($invoices)->toHaveCount(10)
        ->and($invoices->unique())->toHaveCount(10);
});

it('keeps a voucher\'s total limit', function () {
    Voucher::query()->create(['name' => 'Two uses', 'code' => 'DUA', 'type' => 'fixed_cart', 'value' => 5000, 'usage_limit' => 2]);
    $carts = array_map(fn (int $i) => raceCart(raceAccount($i), $this->mug, 1, ['DUA']), range(1, 8));
    $this->mug->update(['stock_quantity' => 100]);

    $results = $this->race(array_map(fn (array $cart) => ['placeCart', $cart], $carts));

    expect($this->unexpected($results, ['CheckoutRefused']))->toBe([])
        ->and(DB::table('commerce_voucher_redemptions')->whereNull('released_at')->count())->toBe(2)
        ->and((int) DB::table('commerce_vouchers')->where('code', 'DUA')->value('times_used'))->toBe(2)
        ->and(DB::table('commerce_order_adjustments')->where('source_type', 'voucher')->distinct()->count('order_id'))->toBe(2);
});

it('keeps the limit of a listed code applied by itself, refusing the others with a clear message', function () {
    // AutoVouchers: no cart holds the code; each checkout picks it, and the totals shoppers saw include it.
    Voucher::query()->create(['name' => 'Two uses', 'code' => 'DUA', 'type' => 'fixed_cart', 'value' => 5000, 'usage_limit' => 2, 'show_on_storefront' => true]);
    $this->mug->update(['stock_quantity' => 100]);
    $carts = array_map(function (int $i) {
        $cart = raceCart(raceAccount($i), $this->mug);
        buyer("race{$i}@example.com");

        return [...$cart, 'hash' => seenHash(Cart::query()->findOrFail($cart['cart']), $cart['input'])];
    }, range(1, 8));

    $results = $this->race(array_map(fn (array $cart) => ['placeCart', $cart], $carts));

    $refused = collect($results)->reject(fn (array $r) => $r['ok']);
    expect($this->unexpected($results, ['CheckoutRefused', 'CheckoutChanged']))->toBe([])
        ->and(collect($results)->where('ok', true))->toHaveCount(2)
        ->and(DB::table('commerce_voucher_redemptions')->whereNull('released_at')->count())->toBe(2)
        ->and((int) DB::table('commerce_vouchers')->where('code', 'DUA')->value('times_used'))->toBe(2)
        // Every order placed has the code (the totals seen); none went through at a total the shopper didn't see.
        ->and(DB::table('commerce_order_adjustments')->where('source_type', 'voucher')->distinct()->count('order_id'))->toBe(2)
        ->and(Order::query()->count())->toBe(2)
        // Refused: the new total (the code was gone when they placed), or the code named (it ran out under them).
        ->and($refused)->toHaveCount(6)
        ->and($refused->where('error', 'CheckoutRefused')->reject(fn (array $r) => str_contains((string) ($r['message'] ?? ''), 'DUA'))->all())->toBe([]);
});

it('keeps per-customer and first-order voucher limits across one account\'s carts', function (array $voucher) {
    Voucher::query()->create(['name' => 'Once each', 'code' => 'SEKALI', 'type' => 'fixed_cart', 'value' => 5000, ...$voucher]);
    $this->mug->update(['stock_quantity' => 100]);
    $rina = raceAccount(1);
    $carts = array_map(fn () => raceCart($rina, $this->mug, 1, ['SEKALI']), range(1, 4));

    $results = $this->race(array_map(fn (array $cart) => ['placeCart', $cart], $carts));

    // The other carts are placed without it (the test skips the totals check) or refused: never with it.
    expect($this->unexpected($results, ['CheckoutRefused']))->toBe([])
        ->and(DB::table('commerce_voucher_redemptions')->whereNull('released_at')->count())->toBe(1)
        ->and(DB::table('commerce_order_adjustments')->where('source_type', 'voucher')->distinct()->count('order_id'))->toBe(1);
})->with([
    'one use per customer' => [['usage_limit_per_customer' => 1]],
    'first order only' => [['audience' => 'first_order']],
]);

it('uses a single-use code once when many shoppers check out with it together', function () {
    $voucher = Voucher::query()->create(['name' => 'VIP', 'code' => 'VIP', 'type' => 'fixed_cart', 'value' => 5000]);
    [$code] = app(GenerateVoucherCodes::class)->handle($voucher, 1);
    $this->mug->update(['stock_quantity' => 100]);
    $carts = array_map(fn (int $i) => raceCart(raceAccount($i), $this->mug, 1, [$code]), range(1, 8));

    $results = $this->race(array_map(fn (array $cart) => ['placeCart', $cart], $carts));

    expect($this->unexpected($results, ['CheckoutRefused']))->toBe([])
        ->and(DB::table('commerce_voucher_codes')->whereNotNull('order_id')->count())->toBe(1)
        ->and(DB::table('commerce_voucher_redemptions')->whereNull('released_at')->count())->toBe(1)
        ->and((int) DB::table('commerce_vouchers')->where('id', $voucher->id)->value('times_used'))->toBe(1)
        ->and(DB::table('commerce_order_adjustments')->where('source_type', 'voucher')->distinct()->count('order_id'))->toBe(1);
});

it('sells a flash sale item once at the sale price per allowance, then at the regular price, across one account\'s carts', function () {
    $this->mug->update(['stock_quantity' => 100]);
    $sale = FlashSale::query()->create(['name' => 'Payday', 'slug' => 'payday', 'starts_at' => now()->subHour(), 'ends_at' => now()->addHour()]);
    $item = $sale->items()->create(['product_id' => $this->mug->product_id, 'discount_type' => 'fixed_price', 'discount_value' => 20000, 'per_customer_limit' => 1]);
    $rina = raceAccount(1);
    $carts = array_map(fn () => raceCart($rina, $this->mug), range(1, 4));

    $results = $this->race(array_map(fn (array $cart) => ['placeCart', $cart], $carts));

    $lines = DB::table('commerce_order_items')->get();
    // Every cart is bought (none refused because the allowance went to another), one at the sale price.
    expect($this->unexpected($results, []))->toBe([])
        ->and(Order::query()->count())->toBe(4)
        ->and($lines->whereNotNull('flash_sale_item_id')->sum('quantity'))->toBe(1)
        ->and($lines->whereNotNull('flash_sale_item_id')->first()->unit_price)->toBe(20000)
        ->and($lines->whereNull('flash_sale_item_id')->pluck('unit_price')->unique()->values()->all())->toBe([(int) $this->mug->price])
        ->and((int) DB::table('commerce_flash_sale_items')->where('id', $item->id)->value('sold_quantity'))->toBe(1);
});

it('splits lines past one account\'s flash sale allowance across carts placed at once: never more sale units than the limit (0.6.77)', function () {
    $this->mug->update(['stock_quantity' => 100]);
    $sale = FlashSale::query()->create(['name' => 'Payday', 'slug' => 'payday', 'starts_at' => now()->subHour(), 'ends_at' => now()->addHour()]);
    $item = $sale->items()->create(['product_id' => $this->mug->product_id, 'discount_type' => 'fixed_price', 'discount_value' => 20000, 'per_customer_limit' => 2]);
    $rina = raceAccount(1);
    $carts = array_map(fn () => raceCart($rina, $this->mug, 3), range(1, 5));

    $results = $this->race(array_map(fn (array $cart) => ['placeCart', $cart], $carts));

    $lines = DB::table('commerce_order_items')->get();
    // Every cart is bought in full (3 each); only 2 units in all at the sale price, the rest at the regular price.
    expect($this->unexpected($results, []))->toBe([])
        ->and(Order::query()->count())->toBe(5)
        ->and((int) $lines->sum('quantity'))->toBe(15)
        ->and((int) $lines->whereNotNull('flash_sale_item_id')->sum('quantity'))->toBe(2)
        ->and($lines->whereNotNull('flash_sale_item_id')->pluck('unit_price')->unique()->values()->all())->toBe([20000])
        ->and($lines->whereNull('flash_sale_item_id')->pluck('unit_price')->unique()->values()->all())->toBe([(int) $this->mug->price])
        ->and((int) DB::table('commerce_flash_sale_items')->where('id', $item->id)->value('sold_quantity'))->toBe(2);
    // Each order's total is what its items say.
    foreach (Order::query()->get() as $order) {
        expect((int) $order->subtotal)->toBe((int) $lines->where('order_id', $order->id)->sum('subtotal'));
    }
});

it('asks the losers to confirm the new total when carts seen with the whole allowance are placed at once (0.6.77)', function () {
    $this->mug->update(['stock_quantity' => 100]);
    $sale = FlashSale::query()->create(['name' => 'Payday', 'slug' => 'payday', 'starts_at' => now()->subHour(), 'ends_at' => now()->addHour()]);
    $item = $sale->items()->create(['product_id' => $this->mug->product_id, 'discount_type' => 'fixed_price', 'discount_value' => 20000, 'per_customer_limit' => 2]);
    $rina = raceAccount(1);
    $carts = array_map(function () use ($rina) {
        $cart = raceCart($rina, $this->mug, 3);

        return [...$cart, 'hash' => seenHash(Cart::query()->findOrFail($cart['cart']), $cart['input'])];
    }, range(1, 4));

    $results = $this->race(array_map(fn (array $cart) => ['placeCart', $cart], $carts));

    // One is placed as seen (2 at the sale price + 1 regular); the others' totals changed: confirm, never oversold.
    expect($this->unexpected($results, ['CheckoutChanged']))->toBe([])
        ->and(Order::query()->count())->toBe(1)
        ->and(count(array_filter($results, fn (array $r) => ! $r['ok'])))->toBe(3)
        ->and((int) DB::table('commerce_order_items')->whereNotNull('flash_sale_item_id')->sum('quantity'))->toBe(2)
        ->and((int) DB::table('commerce_flash_sale_items')->where('id', $item->id)->value('sold_quantity'))->toBe(2)
        ->and((int) Order::query()->sole()->subtotal)->toBe(90000);
});

it('sells the last sets once when buyers pick different finishes at the same instant', function () {
    // Six chairs of each finish: one set of six of each can be sold, whatever the timing.
    publishProduct(['type' => 'variable', 'options' => [['id' => 'finish', 'name' => 'Finish', 'values' => [['id' => 'n', 'label' => 'Natural'], ['id' => 's', 'label' => 'Smoked']]]], 'variants' => [
        ['id' => 'cn', 'options' => ['finish' => 'n'], 'sku' => 'CHAIR-N', 'price' => 1950000, 'track_stock' => true, 'initial_stock' => 6],
        ['id' => 'cs', 'options' => ['finish' => 's'], 'sku' => 'CHAIR-S', 'price' => 1950000, 'track_stock' => true, 'initial_stock' => 6],
    ]], title: 'Chair');
    $natural = Variant::query()->where('sku', 'CHAIR-N')->sole();
    $smoked = Variant::query()->where('sku', 'CHAIR-S')->sole();
    $entry = publishProduct(['type' => 'bundle', 'variants' => [['id' => 'set', 'sku' => 'SET', 'price' => 0]],
        'bundle' => ['pricing' => 'percent_off', 'value' => 1000, 'items' => [['variant_id' => $natural->id, 'quantity' => 6, 'choose' => true]]]], title: 'Chair set');
    $set = Product::query()->where('entry_id', $entry->id)->sole()->variants->sole();
    $carts = [];
    foreach (range(1, 8) as $i) {
        $cart = raceCart(raceAccount($i), $set);
        Cart::query()->findOrFail($cart['cart'])->items()->sole()->update(['meta' => ['bundle' => [0 => $i % 2 === 0 ? $natural->id : $smoked->id]]]);
        $carts[] = $cart;
    }

    $results = $this->race(array_map(fn (array $cart) => ['placeCart', $cart], $carts));

    expect($this->unexpected($results, ['CheckoutRefused']))->toBe([])
        ->and(collect($results)->where('ok', true))->toHaveCount(2)
        ->and($natural->fresh()->stock_quantity)->toBe(0)
        ->and($smoked->fresh()->stock_quantity)->toBe(0)
        ->and((int) DB::table('commerce_order_items')->whereNotNull('parent_id')->sum('quantity'))->toBe(12);
});
