<?php

declare(strict_types=1);

use Sunrice\Commerce\Cart\Actions\AddToCart;
use Sunrice\Commerce\Cart\CartManager;
use Sunrice\Commerce\Cart\CartView;
use Sunrice\Commerce\Catalog\Catalog;
use Sunrice\Commerce\Checkout\Actions\PlaceOrder;
use Sunrice\Commerce\Checkout\CheckoutChanged;
use Sunrice\Commerce\Checkout\CheckoutData;
use Sunrice\Commerce\Orders\Models\Order;
use Sunrice\Commerce\Promotions\FlashSales\FlashSale;
use Sunrice\Commerce\Promotions\FlashSales\FlashSaleItem;

// A customer who bought their flash sale allowance can still buy the item, at the regular price.

beforeEach(function () {
    $this->mug = checkoutStore(['initial_stock' => 20]);
    $sale = FlashSale::query()->create(['name' => 'Payday', 'slug' => 'payday', 'starts_at' => now()->subHour(), 'ends_at' => now()->addHour()]);
    $this->item = $sale->items()->create(['product_id' => $this->mug->product_id, 'discount_type' => 'fixed_price', 'discount_value' => 20000, 'per_customer_limit' => 1]);
    app()->forgetScopedInstances();
    $this->rina = buyer();
});

function placeFlashMug(int $quantity = 1, bool $checkTotals = false): Order
{
    $cart = cartWith([[test()->mug, $quantity]]);
    $data = CheckoutData::fromCart($cart)->merge(checkoutInput(['email' => 'rina@example.com']));
    $hash = $checkTotals ? seenHash($cart, checkoutInput(['email' => 'rina@example.com'])) : null;

    return app(PlaceOrder::class)->handle($cart, $data, $hash)->order;
}

it('sells the item at the regular price once the allowance is used, saying so in the cart', function () {
    $first = placeFlashMug();
    expect($first->items()->sole()->flash_sale_item_id)->toBe($this->item->id)
        ->and($first->items()->sole()->unit_price)->toBe(20000);
    app()->forgetScopedInstances();

    // Not refused any more: the sale price no longer applies to Rina.
    expect(app(Catalog::class)->check($this->mug, 2, $this->rina)->isOk())->toBeTrue();
    app(AddToCart::class)->handle($this->mug->id, 2);
    $view = CartView::for(app(CartManager::class)->current());
    $line = array_values($view->state->lines)[0];
    expect($line->quantity)->toBe(2)
        ->and($line->unitPrice)->toBe((int) $this->mug->price)
        ->and($line->priceSource['type'])->not->toBe('flash_sale')
        ->and(array_column($view->state->notices, 'message'))->toContain(__('commerce::storefront.flash.limit_used'));

    $second = placeFlashMug(2);
    expect($second->items()->sole()->flash_sale_item_id)->toBeNull()
        ->and($second->items()->sole()->quantity)->toBe(2)
        ->and($second->items()->sole()->unit_price)->toBe((int) $this->mug->price)
        ->and(FlashSaleItem::query()->sole()->sold_quantity)->toBe(1);
});

it('says so in English and Indonesian', function (string $locale, string $notice) {
    placeFlashMug();
    app()->forgetScopedInstances();
    app()->setLocale($locale);
    $view = CartView::for(cartWith([[$this->mug, 1]]));

    expect(array_column($view->state->notices, 'message'))->toContain($notice);
})->with([
    'en' => ['en', 'You\'ve used your sale limit — more will be at the regular price.'],
    'id' => ['id', 'Jatah harga promo Anda sudah terpakai — selebihnya dengan harga normal.'],
]);

it('asks to confirm the regular price when the allowance was used from another cart meanwhile', function () {
    // The second cart was priced (and seen) while the allowance was still there.
    $cart = cartWith([[$this->mug, 1]]);
    $input = checkoutInput(['email' => 'rina@example.com']);
    $seen = seenHash($cart, $input);
    placeFlashMug();
    app()->forgetScopedInstances();

    try {
        app(PlaceOrder::class)->handle($cart->fresh(), CheckoutData::fromCart($cart->fresh())->merge($input), $seen);
        $this->fail('The changed price must be confirmed.');
    } catch (CheckoutChanged $e) {
        expect($e->changes)->toContain(__('commerce::storefront.flash.limit_used'));
    }
    // Confirmed with the new totals: placed at the regular price.
    $order = app(PlaceOrder::class)->handle($cart->fresh(), CheckoutData::fromCart($cart->fresh())->merge($input), seenHash($cart->fresh(), $input))->order;
    expect($order->items()->sole()->flash_sale_item_id)->toBeNull()
        ->and($order->items()->sole()->unit_price)->toBe((int) $this->mug->price);
});
