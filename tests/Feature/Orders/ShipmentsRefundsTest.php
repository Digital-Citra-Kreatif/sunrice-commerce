<?php

declare(strict_types=1);

use Illuminate\Support\Facades\Event;
use Illuminate\Validation\ValidationException;
use Sunrice\Commerce\Checkout\Actions\PlaceOrder;
use Sunrice\Commerce\Checkout\CheckoutData;
use Sunrice\Commerce\Orders\Actions\CreateShipment;
use Sunrice\Commerce\Orders\Actions\RecordRefund;
use Sunrice\Commerce\Orders\Actions\UpdateShipment;
use Sunrice\Commerce\Orders\Actor;
use Sunrice\Commerce\Orders\Events\OrderRefunded;
use Sunrice\Commerce\Orders\Events\ShipmentCreated;
use Sunrice\Commerce\Orders\Models\Order;
use Sunrice\Commerce\Payments\Actions\RecordPaymentResult;
use Sunrice\Commerce\Payments\PaymentResult;
use Sunrice\Commerce\Settings\StoreSettings;

beforeEach(function () {
    $this->mug = checkoutStore();
    $cart = cartWith([[$this->mug, 3]]);
    $this->order = app(PlaceOrder::class)->handle($cart, CheckoutData::fromCart($cart)->merge(checkoutInput()), null)->order;
    app(RecordPaymentResult::class)->handle($this->order->payments->sole(), PaymentResult::paid());
    $this->order->refresh();
    $this->item = $this->order->items->sole();
});

it('ships in parts, refuses over-fulfilment and links tracking from presets', function () {
    Event::fake([ShipmentCreated::class]);
    $create = app(CreateShipment::class);
    $actor = Actor::admin();

    $first = $create->handle($this->order, ['courier' => 'jne', 'service' => 'REG', 'tracking_number' => 'JNE123'], [['order_item_id' => $this->item->id, 'quantity' => 2]], $actor);
    expect($first->tracking_url)->toBe('https://www.jne.co.id/tracking-package?awb=JNE123')->and($first->courier_name)->toBe('JNE')
        ->and($this->order->fresh()->fulfillment_status)->toBe('partially_shipped');
    Event::assertDispatched(ShipmentCreated::class);

    expect(fn () => $create->handle($this->order, ['courier' => 'jne'], [['order_item_id' => $this->item->id, 'quantity' => 2]], $actor))
        ->toThrow(ValidationException::class);

    $second = $create->handle($this->order, ['courier' => null, 'courier_name' => 'Kurir toko', 'tracking_number' => 'K1'], [['order_item_id' => $this->item->id, 'quantity' => 1]], $actor);
    expect($second->tracking_url)->toBeNull()->and($this->order->fresh()->fulfillment_status)->toBe('shipped')
        ->and($this->item->fresh()->fulfilled_quantity)->toBe(3);

    app(UpdateShipment::class)->delivered($first, $actor);
    expect($first->fresh()->status)->toBe('delivered');
    actAsOwnerOf($this->order);
    $this->get($this->order->url())->assertSee('JNE123')->assertSee('jne.co.id', false);
});

it('completes when fully shipped with the setting on', function () {
    app(StoreSettings::class)->saveSection('checkout', ['auto_complete_shipped' => true]);
    app(CreateShipment::class)->handle($this->order, ['courier' => 'jne', 'tracking_number' => 'X'], [['order_item_id' => $this->item->id, 'quantity' => 3]], Actor::admin());
    expect($this->order->fresh()->status)->toBe('completed');
});

it('refunds partly, then fully, with restock movements, and refuses more than was paid', function () {
    Event::fake([OrderRefunded::class]);
    $refunds = app(RecordRefund::class);
    expect($this->order->paid_total)->toBe(160000)->and($this->mug->fresh()->stock_quantity)->toBe(2);

    $refunds->handle($this->order, 50000, [['order_item_id' => $this->item->id, 'quantity' => 1]], 'Pecah', true, Actor::admin());
    $order = $this->order->fresh();
    expect($order->refunded_total)->toBe(50000)->and($order->payment_status)->toBe('partially_refunded')->and($order->status)->toBe('processing')
        ->and($this->mug->fresh()->stock_quantity)->toBe(3)
        ->and($this->item->fresh()->refunded_quantity)->toBe(1)
        ->and($this->mug->movements()->latest('id')->first()->reason)->toBe('refund');
    Event::assertDispatched(OrderRefunded::class);

    expect(fn () => $refunds->handle($order, 110001, [], null, false, Actor::admin()))->toThrow(ValidationException::class);

    $refunds->handle($order, 110000, [], null, false, Actor::admin());
    $order->refresh();
    expect($order->status)->toBe('refunded')->and($order->payment_status)->toBe('refunded')->and($order->payments->sole()->status)->toBe('refunded')
        ->and($this->mug->fresh()->stock_quantity)->toBe(3);

    // A cancelled-after-refund order doesn't give back the restocked unit twice.
    expect(Order::query()->count())->toBe(1);
});

it('records refunds from the admin with the refund permission', function () {
    actingAsUserWith(['commerce.orders.view']);
    $this->post("/admin/commerce/orders/{$this->order->id}/refunds", ['amount' => 1000])->assertForbidden();
    actingAsUserWith(['commerce.orders.view', 'commerce.orders.refund'], 'refunder@example.com');
    $this->post("/admin/commerce/orders/{$this->order->id}/refunds", ['amount' => 200000])->assertSessionHasErrors('amount');
    $this->post("/admin/commerce/orders/{$this->order->id}/refunds", ['amount' => 10000, 'reason' => 'Goodwill'])->assertSessionHas('success');
    expect($this->order->fresh()->refunded_total)->toBe(10000);
});

it('ships everything left from the admin with all, counting it on the server', function () {
    Event::fake([ShipmentCreated::class]);
    actingAsUserWith(['commerce.orders.view', 'commerce.shipments.manage']);
    $url = "/admin/commerce/orders/{$this->order->id}/shipments";

    // Partial still works: one of the three.
    $this->post($url, ['courier' => 'jne', 'tracking_number' => 'P1', 'items' => [['order_item_id' => $this->item->id, 'quantity' => 1]]])->assertSessionHas('success');
    expect($this->order->fresh()->fulfillment_status)->toBe('partially_shipped');
    // More than is left is refused, and nothing is recorded.
    $this->post($url, ['courier' => 'jne', 'items' => [['order_item_id' => $this->item->id, 'quantity' => 3]]])->assertSessionHasErrors('items');
    expect($this->order->shipments()->count())->toBe(1);

    // "All" ignores quantities sent with it: the server ships the 2 left.
    $this->post($url, ['courier' => 'jne', 'tracking_number' => 'A1', 'all' => true, 'items' => [['order_item_id' => $this->item->id, 'quantity' => 99]]])->assertSessionHas('success');
    $last = $this->order->shipments()->reorder('id', 'desc')->first();
    expect($last->items)->toEqual([['order_item_id' => $this->item->id, 'quantity' => 2]])
        ->and($this->item->fresh()->fulfilled_quantity)->toBe(3)
        ->and($this->order->fresh()->fulfillment_status)->toBe('shipped');

    // Nothing left: all is refused.
    $this->post($url, ['courier' => 'jne', 'all' => true])->assertSessionHasErrors('items');
    // Without all, items are still required.
    $this->post($url, ['courier' => 'jne'])->assertSessionHasErrors('items');
});

it('leaves refunded units out of all', function () {
    Event::fake([ShipmentCreated::class, OrderRefunded::class]);
    app(RecordRefund::class)->handle($this->order, 50000, [['order_item_id' => $this->item->id, 'quantity' => 1]], 'Broken', false, Actor::admin());
    $shipment = app(CreateShipment::class)->handle($this->order, ['courier' => 'jne'], null, Actor::admin());
    expect($shipment->items)->toEqual([['order_item_id' => $this->item->id, 'quantity' => 2]])
        ->and($this->order->fresh()->fulfillment_status)->toBe('shipped');
});

it('labels lines of the same variant and lists set pieces for the shipment dialog', function () {
    actingAsUserWith(['commerce.orders.view', 'commerce.shipments.manage']);
    $order = makeOrder(['status' => 'processing', 'payment_status' => 'paid']);
    $sale = $order->items()->create(['name' => 'Bumi Armchair', 'variant_title' => 'Sage', 'sku' => 'B1', 'quantity' => 1, 'price_source' => ['type' => 'flash_sale', 'id' => 1, 'label' => 'Year-End']]);
    $regular = $order->items()->create(['name' => 'Bumi Armchair', 'variant_title' => 'Sage', 'sku' => 'B1', 'quantity' => 1, 'price_source' => ['type' => 'base']]);
    $other = $order->items()->create(['name' => 'Bumi Armchair', 'variant_title' => 'Oatmeal', 'sku' => 'B2', 'quantity' => 1, 'price_source' => ['type' => 'base']]);
    $set = $order->items()->create(['name' => 'Senja Living Set', 'sku' => 'SET', 'quantity' => 2]);
    $order->items()->create(['name' => 'Senja Sofa', 'variant_title' => 'Terracotta / 3-Seater', 'sku' => 'S3', 'quantity' => 2, 'parent_id' => $set->id]);
    $order->items()->create(['name' => 'Lembah Coffee Table', 'variant_title' => 'Travertine', 'sku' => 'L1', 'quantity' => 2, 'parent_id' => $set->id]);

    $this->get("/admin/commerce/orders/{$order->id}")->assertOk()->assertInertia(fn ($page) => $page->component('Commerce/Orders/Show')
        ->where('order.items.0.id', $sale->id)->where('order.items.0.twin_label', 'Flash sale price')
        ->where('order.items.1.id', $regular->id)->where('order.items.1.twin_label', 'Regular price')
        ->where('order.items.2.id', $other->id)->where('order.items.2.twin_label', null)
        ->where('order.items.3.twin_label', null)->where('order.items.3.unfulfilled', 2)
        ->where('order.items.3.components.0.piece', 'Senja Sofa · Terracotta / 3-Seater')
        ->where('order.items.3.components.1.piece', 'Lembah Coffee Table · Travertine'));
});

it('sends what a sale took off each line, and nothing for lines at the regular price', function () {
    actingAsUserWith(['commerce.orders.view']);
    $order = makeOrder(['status' => 'processing', 'payment_status' => 'paid']);
    $order->items()->create(['name' => 'Kala Lounge Chair', 'sku' => 'K1', 'quantity' => 2, 'unit_price' => 4650000, 'regular_unit_price' => 5250000,
        'subtotal' => 9300000, 'discount_total' => 65440, 'total' => 9234560, 'price_source' => ['type' => 'base']]);
    $order->items()->create(['name' => 'Lembah Coffee Table', 'sku' => 'L1', 'quantity' => 1, 'unit_price' => 5400000, 'regular_unit_price' => 5400000,
        'subtotal' => 5400000, 'total' => 5400000, 'price_source' => ['type' => 'base']]);

    $this->get("/admin/commerce/orders/{$order->id}")->assertOk()->assertInertia(fn ($page) => $page
        ->where('order.items.0.saving', 'Rp1.200.000')->where('order.items.0.subtotal', 'Rp9.300.000')
        ->where('order.items.1.saving', null));
});
