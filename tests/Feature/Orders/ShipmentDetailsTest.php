<?php

declare(strict_types=1);

use Illuminate\Foundation\Http\Middleware\ValidateCsrfToken;
use Sunrice\Commerce\Checkout\Actions\PlaceOrder;
use Sunrice\Commerce\Checkout\CheckoutData;
use Sunrice\Commerce\Orders\Actions\CreateShipment;
use Sunrice\Commerce\Orders\Actions\UpdateShipment;
use Sunrice\Commerce\Orders\Actor;
use Sunrice\Commerce\Orders\Models\Order;
use Sunrice\Commerce\Orders\Models\OrderItem;
use Sunrice\Commerce\Orders\ShipmentDetails;
use Sunrice\Commerce\Payments\Actions\RecordPaymentResult;
use Sunrice\Commerce\Payments\PaymentResult;

beforeEach(function () {
    $this->withoutMiddleware(ValidateCsrfToken::class);
    $this->mug = checkoutStore();
    $cart = cartWith([[$this->mug, 3]]);
    $this->order = app(PlaceOrder::class)->handle($cart, CheckoutData::fromCart($cart)->merge(checkoutInput()), null)->order;
    $this->item = $this->order->items->sole();
});

function payOrder(Order $order): Order
{
    app(RecordPaymentResult::class)->handle($order->payments->sole(), PaymentResult::paid());

    return $order->fresh();
}

it('describes each parcel in full: courier, tracking, dates, cost, recipient, address and its items', function () {
    $order = payOrder($this->order);
    $create = app(CreateShipment::class);
    $first = $create->handle($order, ['courier' => 'jne', 'service' => 'REG', 'tracking_number' => 'JNE123', 'cost' => 18000], [['order_item_id' => $this->item->id, 'quantity' => 2]], Actor::admin());
    $create->handle($order, ['courier_name' => 'Kurir toko'], null, Actor::admin());
    app(UpdateShipment::class)->delivered($first, Actor::admin());

    $rows = app(ShipmentDetails::class)->for($order->fresh());
    expect($rows)->toHaveCount(2)
        ->and($rows[0])->toMatchArray([
            'position' => 1, 'courier' => 'JNE', 'service' => 'REG', 'tracking_number' => 'JNE123', 'status' => 'delivered', 'status_label' => __('commerce::orders.shipment_status.delivered'),
            'cost' => 18000, 'cost_formatted' => 'Rp18.000', 'units' => 2, 'recipient' => ['name' => 'Rina', 'phone' => '+6281234567890'], 'pickup' => false,
        ])
        ->and($rows[0]['tracking_url'])->toContain('JNE123')
        ->and($rows[0]['delivered_at'])->not->toBeNull()
        ->and($rows[0]['address'])->toContain('Jl. Sarijadi 1')->not->toContain('Rina')
        ->and($rows[0]['items'])->toBe([['order_item_id' => $this->item->id, 'name' => $this->item->name, 'variant' => $this->item->variant_title, 'sku' => $this->item->sku, 'quantity' => 2, 'ordered' => 3]])
        ->and($rows[1])->toMatchArray(['position' => 2, 'courier' => 'Kurir toko', 'units' => 1, 'cost' => null, 'status_label' => __('commerce::orders.shipment_status.shipped')])
        ->and(app(ShipmentDetails::class)->progress($order->fresh()))->toBe(['shipped' => 3, 'total' => 3, 'left' => 0]);
});

it('gives the admin order page every parcel in detail, and offers Add shipment only once the order can ship', function () {
    actingAsSuperAdmin();
    $url = "/admin/commerce/orders/{$this->order->id}";
    // Unpaid: CreateShipment would refuse, so the page doesn't offer it.
    $this->get($url)->assertOk()->assertInertia(fn ($p) => $p->where('can.add_shipment', false)->where('can.shipments', true)
        ->where('order.shipments', [])->where('order.shipping_progress', ['shipped' => 0, 'total' => 3, 'left' => 3]));

    $order = payOrder($this->order);
    $this->get($url)->assertInertia(fn ($p) => $p->where('can.add_shipment', true));
    $this->post("{$url}/shipments", ['courier' => 'jne', 'service' => 'YES', 'tracking_number' => 'AWB9', 'cost' => 25000,
        'items' => [['order_item_id' => $this->item->id, 'quantity' => 1]]])->assertSessionHas('success');

    $this->get($url)->assertOk()->assertInertia(fn ($p) => $p
        ->where('order.shipping_progress', ['shipped' => 1, 'total' => 3, 'left' => 2])
        ->where('order.shipments.0.courier', 'JNE')->where('order.shipments.0.service', 'YES')
        ->where('order.shipments.0.tracking_number', 'AWB9')->where('order.shipments.0.cost_formatted', 'Rp25.000')
        ->where('order.shipments.0.status_label', __('commerce::orders.shipment_status.shipped'))->where('order.shipments.0.recipient.name', 'Rina')
        ->where('order.shipments.0.items.0.quantity', 1)->where('order.shipments.0.items.0.ordered', 3)
        ->where('order.shipments.0.shipped_at', fn ($at) => is_string($at) && $at !== ''));
    expect($order->fresh()->fulfillment_status)->toBe('partially_shipped');
});

it('shows the shopper each parcel with its status, tracking, dates and items, and leaves cancelled ones out', function () {
    $order = payOrder($this->order);
    $create = app(CreateShipment::class);
    $create->handle($order, ['courier' => 'jne', 'service' => 'REG', 'tracking_number' => 'JNE777'], [['order_item_id' => $this->item->id, 'quantity' => 2]], Actor::admin());
    $wrong = $create->handle($order, ['courier_name' => 'Salah kirim', 'tracking_number' => 'OOPS1'], [['order_item_id' => $this->item->id, 'quantity' => 1]], Actor::admin());
    app(UpdateShipment::class)->handle($wrong, ['status' => 'cancelled'], Actor::admin());
    actAsOwnerOf($order);

    $page = $this->get($order->url())->assertOk()
        ->assertSee('data-commerce-shipment=', false)
        ->assertSee('JNE777')->assertSee('JNE · REG')
        ->assertSee(__('commerce::checkout.order.track_parcel'))
        ->assertSee(__('commerce::checkout.order.parcel_items'))
        ->assertSee($this->item->name)
        ->assertDontSee('OOPS1');
    expect(substr_count($page->getContent(), 'class="commerce-shipment '))->toBe(1);

    $this->get("/account/orders/{$order->id}")->assertOk()->assertSee('JNE777')->assertSee('2 ×')->assertDontSee('OOPS1');
});

it('reads a carrier status as words: ours for the statuses we know, others humanised, free text as is', function () {
    expect(ShipmentDetails::carrierStatus('in_transit'))->toBe(__('commerce::orders.shipment_status.in_transit'))
        ->and(ShipmentDetails::carrierStatus('dropping_off'))->toBe('Dropping off')
        ->and(ShipmentDetails::carrierStatus('Arrived at sorting center'))->toBe('Arrived at sorting center');
});

it('leaves refunded units out of what is left to ship', function () {
    $order = makeOrder(['status' => 'processing', 'payment_status' => 'paid']);
    $line = OrderItem::query()->create(['order_id' => $order->id, 'name' => 'Mug', 'quantity' => 3, 'refunded_quantity' => 1,
        'fulfilled_quantity' => 2, 'requires_shipping' => true, 'unit_price' => 1000, 'regular_unit_price' => 1000, 'subtotal' => 3000, 'total' => 3000]);

    expect($line->unfulfilled())->toBe(0)
        ->and(app(ShipmentDetails::class)->progress($order->fresh()))->toBe(['shipped' => 2, 'total' => 2, 'left' => 0]);
});
