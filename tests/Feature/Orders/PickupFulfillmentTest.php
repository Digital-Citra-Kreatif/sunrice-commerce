<?php

declare(strict_types=1);

use Illuminate\Support\Facades\Event;
use Illuminate\Support\Facades\Notification;
use Sunrice\Commerce\Notifications\StoreEmail;
use Sunrice\Commerce\Orders\Actions\MarkPickedUp;
use Sunrice\Commerce\Orders\Actions\MarkReadyForPickup;
use Sunrice\Commerce\Orders\Actor;
use Sunrice\Commerce\Orders\Events\PickupReady;
use Sunrice\Commerce\Orders\Models\Order;
use Sunrice\Commerce\Orders\OrderStatus;
use Sunrice\Commerce\Storefront\Layout;
use Sunrice\Commerce\Support\DomainException;

// Pickup orders (order meta "pickup") show a Pickup row with shopper words, not "Shipping: Unfulfilled".

const PICKUP_LOCATION = ['name' => 'Toko Dago', 'address' => 'Jl. Dago 1', 'instructions' => 'Senin–Sabtu 09.00–17.00'];

function pickupOrder(array $attributes = []): Order
{
    $order = makeOrder(['status' => 'processing', 'payment_status' => 'paid', 'meta' => ['pickup' => PICKUP_LOCATION], ...$attributes]);
    $order->items()->create(['name' => 'Kursi', 'sku' => 'K-1', 'quantity' => 2, 'requires_shipping' => true]);

    return $order;
}

function deliveryRow(Order $order, string $locale = 'en'): ?array
{
    app()->setLocale($locale);

    return OrderStatus::shopperFulfillment($order);
}

it('words a pickup order for shoppers, with the location while it is still to collect', function () {
    $order = pickupOrder();
    expect(deliveryRow($order))->toBe(['label' => 'Pickup', 'state' => 'pickup_preparing', 'text' => 'Preparing · Toko Dago'])
        ->and(deliveryRow($order, 'id'))->toBe(['label' => 'Ambil sendiri', 'state' => 'pickup_preparing', 'text' => 'Sedang disiapkan · Toko Dago']);

    $order->forceFill(['status' => 'pending', 'payment_status' => 'unpaid']);
    expect(deliveryRow($order)['text'])->toBe('Prepared after payment · Toko Dago');

    $order->forceFill(['status' => 'processing'])->setMeta('pickup.ready_at', now()->toIso8601String());
    expect(deliveryRow($order)['text'])->toBe('Ready for pickup · Toko Dago')
        ->and(deliveryRow($order, 'id')['text'])->toBe('Siap diambil · Toko Dago');

    $order->forceFill(['fulfillment_status' => 'shipped']);
    expect(deliveryRow($order))->toBe(['label' => 'Pickup', 'state' => 'picked_up', 'text' => 'Picked up'])
        ->and(deliveryRow($order, 'id')['text'])->toBe('Sudah diambil');
});

it('words a delivery order for shoppers and hides the row when there is nothing to tell', function () {
    $order = makeOrder(['status' => 'processing', 'payment_status' => 'paid']);
    expect(deliveryRow($order))->toBe(['label' => 'Shipping', 'state' => 'preparing', 'text' => 'Preparing'])
        ->and(deliveryRow($order->forceFill(['status' => 'pending']))['text'])->toBe('Not shipped yet')
        ->and(deliveryRow($order->forceFill(['status' => 'processing', 'fulfillment_status' => 'partially_shipped']), 'id')['text'])->toBe('Dikirim sebagian')
        ->and(deliveryRow($order->forceFill(['fulfillment_status' => 'shipped']))['text'])->toBe('Shipped')
        ->and(deliveryRow($order->forceFill(['status' => 'cancelled', 'fulfillment_status' => 'unfulfilled'])))->toBeNull()
        ->and(deliveryRow($order->forceFill(['status' => 'processing', 'fulfillment_status' => 'not_required'])))->toBeNull();
});

it('shows the Pickup row on the order page sidebar instead of Shipping: Unfulfilled', function () {
    app()->setLocale('id');
    $order = pickupOrder();
    $html = view(Layout::view('order.sidebar'), ['order' => $order->fresh(), 'invoiceUrl' => null, 'canCancel' => false])->render();
    $text = preg_replace('/\s+/', ' ', strip_tags($html));

    expect($text)->toContain('Ambil sendiriSedang disiapkan · Toko Dago')
        ->not->toContain('Belum dikirim')
        ->and($html)->toContain('commerce-order__delivery--pickup_preparing');
});

it('lets staff mark a pickup order ready, which emails the customer once', function () {
    Notification::fake();
    actingAsUserWith(['commerce.orders.view', 'commerce.shipments.manage']);
    $order = pickupOrder();

    $this->get("/admin/commerce/orders/{$order->id}")->assertOk()
        ->assertInertia(fn ($page) => $page->where('can.pickup_ready', true)->where('can.picked_up', true));
    $this->post("/admin/commerce/orders/{$order->id}/pickup-ready")->assertSessionHas('success');
    $order->refresh();

    expect($order->readyForPickup())->toBeTrue()
        ->and($order->events()->where('type', 'pickup_ready')->sole()->visibility)->toBe('customer');
    Notification::assertSentOnDemandTimes(StoreEmail::class, 1);
    Notification::assertSentOnDemand(StoreEmail::class, fn (StoreEmail $n) => $n->key === 'order_ready_for_pickup');

    // Twice is refused; the button is gone.
    $this->post("/admin/commerce/orders/{$order->id}/pickup-ready")->assertSessionHas('error');
    $this->get("/admin/commerce/orders/{$order->id}")->assertInertia(fn ($page) => $page->where('can.pickup_ready', false));
});

it('renders the ready for pickup email with the location', function () {
    $order = pickupOrder(['locale' => 'id']);
    $html = (string) (new StoreEmail('order_ready_for_pickup', $order, lang: 'id'))->toMail(null)->render();

    expect($html)->toContain('Siap diambil')->toContain('Toko Dago')->toContain('Jl. Dago 1')->toContain('Senin–Sabtu 09.00–17.00');
});

it('refuses ready for pickup on delivery, unpaid or picked-up orders', function () {
    Event::fake([PickupReady::class]);
    $ready = app(MarkReadyForPickup::class);

    expect($ready->allowed(makeOrder(['status' => 'processing', 'payment_status' => 'paid'])))->toBeFalse()
        ->and($ready->allowed(pickupOrder(['status' => 'pending', 'payment_status' => 'unpaid'])))->toBeFalse()
        ->and($ready->allowed(pickupOrder(['fulfillment_status' => 'shipped'])))->toBeFalse()
        ->and(fn () => $ready->handle(pickupOrder(['status' => 'cancelled']), Actor::admin()))->toThrow(DomainException::class);
    Event::assertNotDispatched(PickupReady::class);
});

it('marks a pickup order picked up without an "on its way" email', function () {
    Notification::fake();
    $order = pickupOrder();
    app(MarkReadyForPickup::class)->handle($order, Actor::admin());
    app(MarkPickedUp::class)->handle($order->fresh(), Actor::admin());
    $order->refresh();

    expect($order->fulfillment_status)->toBe('shipped')
        ->and($order->readyForPickup())->toBeFalse()
        ->and($order->shipments->sole()->courier_name)->toBe('Toko Dago')
        ->and($order->events()->where('type', 'shipment')->sole()->message)->toContain('Toko Dago');
    app()->setLocale('en');
    expect(OrderStatus::shopperFulfillment($order)['text'])->toBe('Picked up');
    Notification::assertSentOnDemand(StoreEmail::class, fn (StoreEmail $n) => $n->key !== 'order_shipped');
});
