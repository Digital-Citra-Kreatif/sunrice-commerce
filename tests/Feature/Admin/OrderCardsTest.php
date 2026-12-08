<?php

declare(strict_types=1);

use Sunrice\Admin\Media\Media;
use Sunrice\Admin\Preferences\Preferences;
use Sunrice\Cms\Actions\Entries\CreateEntry;
use Sunrice\Cms\Actions\Entries\PublishEntry;
use Sunrice\Commerce\Catalog\Actions\ScaffoldStore;
use Sunrice\Commerce\Catalog\Models\Product;
use Sunrice\Commerce\Catalog\Models\Variant;
use Sunrice\Commerce\Http\Controllers\Admin\OrdersController;

it('opens the order page with the cards this staff member folded, and only theirs', function () {
    $order = makeOrder(['status' => 'processing']);
    $other = actingAsUserWith(['commerce.orders.view'], 'other@example.com');
    app(Preferences::class)->set($other, OrdersController::CARDS, ['payments']);
    $user = actingAsUserWith(['commerce.orders.view']);

    $this->get("/admin/commerce/orders/{$order->id}")->assertOk()->assertInertia(fn ($page) => $page
        ->component('Commerce/Orders/Show')->where('collapsed', []));

    // Saved by the page through the panel's own preferences endpoint (AdminCard → CardFolds).
    $this->putJson('/admin/preferences/'.OrdersController::CARDS, ['value' => ['timeline', 'items']])->assertOk();

    $this->get("/admin/commerce/orders/{$order->id}")->assertOk()->assertInertia(fn ($page) => $page
        ->where('collapsed', ['items', 'timeline']));
    expect(app(Preferences::class)->get($user, OrdersController::CARDS))->toBe(['timeline', 'items']);

    // Nothing folded forgets it: every card opens again.
    $this->putJson('/admin/preferences/'.OrdersController::CARDS, ['value' => null])->assertOk();
    $this->get("/admin/commerce/orders/{$order->id}")->assertOk()->assertInertia(fn ($page) => $page->where('collapsed', []));
});

it('reads only card ids from a saved list', function () {
    expect(OrdersController::collapsedCards(['timeline', 'items', 'items', 3, null, 'bad id', '', ['x']]))->toBe(['items', 'timeline'])
        ->and(OrdersController::collapsedCards('items'))->toBe([])
        ->and(OrdersController::collapsedCards(null))->toBe([]);
});

it('gives each line its small photo, as the cart and My Account show it', function () {
    actingAsUserWith(['commerce.orders.view']);
    app(ScaffoldStore::class)->handle();
    $photo = Media::query()->create(['disk' => 'public', 'path' => 'chair.png', 'filename' => 'chair.png', 'mime_type' => 'image/png', 'size' => 10, 'sizes' => []]);
    $translation = app(CreateEntry::class)->handle(productCollection(), ['title' => 'Kursi Jati', 'slug' => 'kursi-jati', 'data' => [
        'gallery' => [$photo->id],
        'product' => ['variants' => [['price' => 50000, 'sku' => 'KURSI']]],
    ]]);
    app(PublishEntry::class)->handle($translation->fresh());
    $product = Product::query()->where('entry_id', $translation->entry_id)->firstOrFail();
    $variant = Variant::query()->where('product_id', $product->id)->firstOrFail();

    $order = makeOrder(['status' => 'processing']);
    $order->items()->create(['name' => 'Kursi Jati', 'product_id' => $product->id, 'variant_id' => $variant->id, 'quantity' => 2, 'unit_price' => 50000, 'subtotal' => 100000]);
    $order->items()->create(['name' => 'Gift card', 'quantity' => 1, 'unit_price' => 50000, 'subtotal' => 50000]);

    $this->get("/admin/commerce/orders/{$order->id}")->assertOk()->assertInertia(fn ($page) => $page
        ->where('order.items.0.image', $photo->url('thumb'))
        ->where('order.items.1.image', null));
});
