<?php

declare(strict_types=1);

use Sunrice\Cms\Models\EntryTranslation;
use Sunrice\Commerce\Cart\AddedMessage;
use Sunrice\Commerce\Cart\CartView;
use Sunrice\Commerce\Cart\Models\Cart;
use Sunrice\Commerce\Cart\Models\CartItem;
use Sunrice\Commerce\Catalog\Models\PriceTier;
use Sunrice\Commerce\Catalog\Models\Product;
use Sunrice\Commerce\Catalog\Models\Variant;
use Sunrice\Commerce\Checkout\Actions\PlaceOrder;
use Sunrice\Commerce\Checkout\CheckoutChanged;
use Sunrice\Commerce\Checkout\CheckoutData;
use Sunrice\Commerce\Orders\Models\Order;
use Sunrice\Commerce\Pricing\CalcLine;
use Sunrice\Commerce\Promotions\FlashSales\FlashSale;
use Sunrice\Commerce\Promotions\FlashSales\FlashSaleItem;
use Sunrice\Commerce\Promotions\Vouchers\Voucher;
use Sunrice\Commerce\Support\MoneyFormatter;
use Sunrice\Commerce\Taxes\TaxDisplay;

use function Pest\Laravel\get;

// 0.6.77: a flash sale's per-customer limit (and its cap) caps how many units get the sale price, never the
// purchase (as Shopee/Tokopedia): past the allowance the line is split, the first units at the sale price and
// the rest at the regular price, in the cart, the totals, the order and the messages.

beforeEach(function () {
    $this->mug = checkoutStore(['initial_stock' => 20]);   // Rp50.000
    $this->sale = FlashSale::query()->create(['name' => 'Payday', 'slug' => 'payday', 'starts_at' => now()->subHour(), 'ends_at' => now()->addHour()]);
    $this->item = $this->sale->items()->create(['product_id' => $this->mug->product_id, 'discount_type' => 'fixed_price', 'discount_value' => 20000, 'per_customer_limit' => 2]);
    app()->forgetScopedInstances();
});

/** @return array{0: CalcLine, 1: CalcLine|null} the line's sale part and its regular-price part */
function flashSplitParts(CartView $view): array
{
    $line = array_values(array_filter($view->state->lines, fn (CalcLine $l) => $l->splitOf === null))[0];

    return [$line, $view->state->lines[$line->key.CalcLine::SPLIT_SUFFIX] ?? null];
}

function placeSplitMugs(int $quantity, string $email = 'rina@example.com'): Order
{
    $input = checkoutInput(['email' => $email]);
    $cart = cartWith([[test()->mug, $quantity]]);
    app()->forgetScopedInstances();

    return app(PlaceOrder::class)->handle($cart, CheckoutData::fromCart($cart)->merge($input), seenHash($cart, $input))->order;
}

it('splits a line past the allowance: the first units at the sale price, the rest at the regular price', function () {
    buyer();
    $view = CartView::for(cartWith([[$this->mug, 3]]));
    [$sale, $rest] = flashSplitParts($view);

    expect($sale->quantity)->toBe(2)->and($sale->unitPrice)->toBe(20000)->and($sale->priceSource['type'])->toBe('flash_sale')
        ->and($rest?->quantity)->toBe(1)->and($rest?->unitPrice)->toBe(50000)->and($rest?->priceSource['type'])->toBe('base')
        ->and($view->state->totals['subtotal'])->toBe(90000)
        // No warning that contradicts the quantity.
        ->and(array_column($view->state->notices, 'code'))->not->toContain('flash_sale_limit')->not->toContain('quantity_reduced');

    // Shown as one line of 3 with its split.
    expect($view->lines)->toHaveCount(1)
        ->and($view->lines[0]['line']->quantity)->toBe(3)
        ->and($view->lines[0]['line']->subtotal)->toBe(90000)
        ->and($view->lines[0]['line']->split)->toBe(['sale' => ['quantity' => 2, 'unit_price' => 20000], 'regular' => ['quantity' => 1, 'unit_price' => 50000]])
        ->and($view->count())->toBe(3);
    $json = $view->toArray();
    expect($json['lines'][0]['quantity'])->toBe(3)->and($json['lines'][0]['line_price']['amount'])->toBe(90000);
});

it('shows the split on the cart page and the checkout, in English and Indonesian', function () {
    buyer();
    $cart = cartWith([[$this->mug, 3]]);
    get('/cart')->assertOk()->assertSee('2 × Rp20.000 promo + 1 × Rp50.000')->assertSee('Rp90.000');
    app()->setLocale('en');
    expect(view('commerce::storefront.partials.line-split', ['line' => CartView::for($cart->fresh())->lines[0]['line'],
        'money' => app(MoneyFormatter::class), 'taxDisplay' => app(TaxDisplay::class)])->render())
        ->toContain('2 × Rp20.000 sale + 1 × Rp50.000');
});

it('never refuses the add, and the toast says how the units added are priced', function () {
    buyer();
    $this->withCredentials();
    $this->postJson('/commerce/api/cart/items', ['variant' => $this->mug->id, 'quantity' => 3])->assertOk()
        ->assertJsonPath('message', 'Ditambahkan 3. 2 dengan harga promo, 1 dengan harga normal.')
        ->assertJsonPath('cart.lines.0.quantity', 3)
        ->assertJsonPath('cart.lines.0.line_price.amount', 90000);
    $cookie = ['commerce_cart' => Cart::query()->value('token')];

    app()->forgetScopedInstances();
    app()->setLocale('en');
    $this->withCookies($cookie)->postJson('/commerce/api/cart/items', ['variant' => $this->mug->id, 'quantity' => 1])->assertOk()
        ->assertJsonPath('cart.lines.0.quantity', 4);
    app()->forgetScopedInstances();
    app()->setLocale('en');
    expect(AddedMessage::for(CartView::for(Cart::query()->sole()), CartItem::query()->sole(), 1, 'Mug'))
        ->toBe('Added 1 at the regular price. You\'ve used your sale limit.');
});

it('says a plain add within the allowance as before', function () {
    buyer();
    $this->withCredentials();
    $this->postJson('/commerce/api/cart/items', ['variant' => $this->mug->id, 'quantity' => 2])->assertOk()
        ->assertJsonPath('message', 'Mug ditambahkan ke keranjang.');
});

it('counts units bought in earlier orders, not cancelled ones', function () {
    $first = placeSplitMugs(1);
    expect($first->items()->sole()->flash_sale_item_id)->toBe($this->item->id);
    app()->forgetScopedInstances();

    [$sale, $rest] = flashSplitParts(CartView::for(cartWith([[$this->mug, 3]])));
    expect($sale->quantity)->toBe(1)->and($rest?->quantity)->toBe(2);

    $first->forceFill(['status' => 'cancelled'])->save();
    app()->forgetScopedInstances();
    [$sale, $rest] = flashSplitParts(CartView::for(cartWith([[$this->mug, 3]])));
    expect($sale->quantity)->toBe(2)->and($rest?->quantity)->toBe(1);
});

it('counts what the bag already holds of the item, over its lines', function () {
    $shirt = Product::query()->where('entry_id', publishProduct(['type' => 'variable', 'options' => [['id' => 'size', 'name' => 'Size', 'values' => [['id' => 's', 'label' => 'S'], ['id' => 'm', 'label' => 'M']]]],
        'variants' => [['id' => 's', 'sku' => 'SHIRT-S', 'price' => 100000, 'options' => ['size' => 's']], ['id' => 'm', 'sku' => 'SHIRT-M', 'price' => 100000, 'options' => ['size' => 'm']]]], title: 'Shirt')->id)->firstOrFail();
    $this->sale->items()->create(['product_id' => $shirt->id, 'discount_type' => 'fixed_price', 'discount_value' => 60000, 'per_customer_limit' => 2]);
    app()->forgetScopedInstances();
    buyer();
    $small = Variant::query()->where('sku', 'SHIRT-S')->firstOrFail();
    $medium = Variant::query()->where('sku', 'SHIRT-M')->firstOrFail();

    $view = CartView::for(cartWith([[$small, 1], [$medium, 2]]));
    $prices = array_map(fn (CalcLine $l) => [$l->variant->sku, $l->quantity, $l->unitPrice], array_values($view->state->lines));
    expect($prices)->toBe([['SHIRT-S', 1, 60000], ['SHIRT-M', 1, 60000], ['SHIRT-M', 1, 100000]])
        ->and($view->state->totals['subtotal'])->toBe(220000);
});

it('places the split as two order items and reserves only the sale units', function () {
    $order = placeSplitMugs(3);
    $items = $order->items()->orderBy('id')->get();

    expect($items)->toHaveCount(2)
        ->and([$items[0]->quantity, $items[0]->unit_price, $items[0]->flash_sale_item_id])->toBe([2, 20000, $this->item->id])
        ->and([$items[1]->quantity, $items[1]->unit_price, $items[1]->flash_sale_item_id])->toBe([1, 50000, null])
        ->and($order->subtotal)->toBe(90000)
        ->and($order->total)->toBe(100000)   // + Rp10.000 shipping
        ->and(FlashSaleItem::query()->sole()->sold_quantity)->toBe(2);
    // The next order of the same customer gets no sale unit.
    app()->forgetScopedInstances();
    [$sale, $rest] = flashSplitParts(CartView::for(cartWith([[$this->mug, 1]])));
    expect($sale->unitPrice)->toBe(50000)->and($rest)->toBeNull();
});

it('caps the sale units at the sale\'s own rest too', function () {
    $this->item->update(['per_customer_limit' => null, 'quantity_limit' => 5, 'sold_quantity' => 4]);
    app()->forgetScopedInstances();
    $order = placeSplitMugs(3);
    $items = $order->items()->orderBy('id')->get();

    expect([$items[0]->quantity, $items[0]->unit_price])->toBe([1, 20000])
        ->and([$items[1]->quantity, $items[1]->unit_price])->toBe([2, 50000])
        ->and(FlashSaleItem::query()->sole()->sold_quantity)->toBe(5);
});

it('re-prices a guest\'s cart when they sign in with an account that used the allowance', function () {
    placeSplitMugs(1);
    auth('account')->logout();
    app()->forgetScopedInstances();

    // As a guest: the cart's own count only.
    $cart = cartWith([[$this->mug, 2]]);
    [$sale, $rest] = flashSplitParts(CartView::for($cart));
    expect($sale->quantity)->toBe(2)->and($rest)->toBeNull();

    // Signed in: one sale unit left.
    buyer();
    app()->forgetScopedInstances();
    [$sale, $rest] = flashSplitParts(CartView::for($cart->fresh()));
    expect($sale->quantity)->toBe(1)->and($rest?->quantity)->toBe(1);
});

it('asks to confirm the new total when the allowance shrank since the shopper saw it', function () {
    $input = checkoutInput();
    $cart = cartWith([[$this->mug, 2]]);
    $seen = seenHash($cart, $input);   // 2 × Rp20.000
    placeSplitMugs(1);                       // another tab used one meanwhile
    app()->forgetScopedInstances();

    try {
        app(PlaceOrder::class)->handle($cart->fresh(), CheckoutData::fromCart($cart->fresh())->merge($input), $seen);
        $this->fail('The changed total must be confirmed.');
    } catch (CheckoutChanged $e) {
        expect($e->total)->toBe('Rp80.000');   // 1 × 20.000 + 1 × 50.000 + 10.000 shipping
    }
    $order = app(PlaceOrder::class)->handle($cart->fresh(), CheckoutData::fromCart($cart->fresh())->merge($input), seenHash($cart->fresh(), $input))->order;
    expect($order->total)->toBe(80000)->and(FlashSaleItem::query()->sole()->sold_quantity)->toBe(2);
});

it('lets vouchers take their share of both parts, and a sale-excluding voucher only of the regular part', function () {
    buyer();
    $voucher = Voucher::query()->create(['name' => 'Promo', 'code' => 'HEMAT', 'type' => 'percent', 'value' => 1000]);
    $cart = cartWith([[$this->mug, 3]]);
    $cart->forceFill(['vouchers' => ['HEMAT']])->save();
    expect(CartView::for($cart->fresh())->state->totals['discount'])->toBe(9000);   // 10% of 90.000

    $voucher->update(['exclude_sale_items' => true]);
    app()->forgetScopedInstances();
    expect(CartView::for($cart->fresh())->state->totals['discount'])->toBe(5000);   // 10% of the regular unit only
});

it('prices the regular part at a bulk price the whole quantity reaches; a bulk price as low as the sale wins the line', function () {
    buyer();
    PriceTier::query()->create(['product_id' => $this->mug->product_id, 'min_qty' => 3, 'type' => 'percent_off', 'value' => 1000, 'position' => 0]);
    app()->forgetScopedInstances();
    [$sale, $rest] = flashSplitParts(CartView::for(cartWith([[$this->mug, 3]])));
    expect([$sale->quantity, $sale->unitPrice])->toBe([2, 20000])
        ->and([$rest?->quantity, $rest?->unitPrice, $rest?->priceSource['type']])->toBe([1, 45000, 'tier']);

    PriceTier::query()->update(['value' => 7000]);   // 70% off: Rp15.000, below the sale price
    app()->forgetScopedInstances();
    [$line, $rest] = flashSplitParts(CartView::for(cartWith([[$this->mug, 3]])));
    expect([$line->quantity, $line->unitPrice, $line->priceSource['type']])->toBe([3, 15000, 'tier'])->and($rest)->toBeNull();
});

it('works out the product page subtotal with the allowance, the bag counted', function () {
    buyer();
    $view = commerce_product(EntryTranslation::query()->where('title', 'Mug')->firstOrFail());

    expect($view->subtotal($this->mug, 3, []))->toMatchArray(['total' => 90000, 'sale_quantity' => 2, 'regular_quantity' => 1, 'unit' => 20000, 'regular_unit' => 50000, 'allowance' => 2])
        ->and($view->subtotal($this->mug, 1, [$this->mug->id => 2]))->toMatchArray(['total' => 50000, 'unit' => 50000, 'regular_quantity' => 0, 'allowance' => 0])
        ->and($view->subtotal($this->mug, 2, [$this->mug->id => 1]))->toMatchArray(['total' => 70000, 'sale_quantity' => 1, 'regular_quantity' => 1]);

    // A bulk price above the sale price (3+ at 10% off: Rp45.000) is what the units past the allowance cost, as in the cart.
    PriceTier::query()->create(['product_id' => $this->mug->product_id, 'min_qty' => 3, 'type' => 'percent_off', 'value' => 1000, 'position' => 0]);
    app()->forgetScopedInstances();
    $view = commerce_product(EntryTranslation::query()->where('title', 'Mug')->firstOrFail());
    expect($view->subtotal($this->mug, 3, []))->toMatchArray(['total' => 85000, 'sale_quantity' => 2, 'regular_unit' => 45000]);
});

it('says the limit on the product page and carries the allowance for the live subtotal', function () {
    $html = get('/products/mug')->assertOk()->assertSee('Harga promo untuk maks. 2 per pelanggan.')
        ->assertSee('data-commerce-subtotal-flash', false)
        ->assertSee('data-message-flash-split="'.e(__('commerce::storefront.flash.split')).'"', false)
        ->getContent();
    expect($html)->toContain('&quot;flash&quot;:{&quot;items&quot;:{&quot;'.$this->item->id.'&quot;:2}');
});

it('saves an edited order whose items were bought in a flash sale: they keep their price and their sale', function () {
    $order = placeSplitMugs(3);
    actingAsSuperAdmin();
    $lines = $order->items->map(fn ($item) => ['item_id' => $item->id, 'variant_id' => $item->variant_id, 'quantity' => $item->unit_price === 20000 ? 1 : 2, 'unit_price' => null])->all();
    $this->put("/admin/commerce/orders/{$order->id}", ['lines' => $lines])->assertRedirect()->assertSessionHasNoErrors();

    $sale = $order->items()->where('unit_price', 20000)->sole();
    expect($sale->quantity)->toBe(1)->and($sale->flash_sale_item_id)->toBe($this->item->id)
        ->and($sale->price_source['type'])->toBe('flash_sale')
        ->and($order->items()->where('unit_price', 50000)->sole()->flash_sale_item_id)->toBeNull();
});
