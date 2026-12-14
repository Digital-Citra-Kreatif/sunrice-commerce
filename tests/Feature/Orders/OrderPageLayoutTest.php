<?php

declare(strict_types=1);

use Dom\Element;
use Dom\HTMLDocument;
use Illuminate\Foundation\Http\Middleware\ValidateCsrfToken;
use Sunrice\Commerce\Catalog\Models\Variant;
use Sunrice\Commerce\Http\Controllers\Storefront\CheckoutController;
use Sunrice\Commerce\Orders\Models\Order;
use Sunrice\Commerce\Orders\Models\OrderItem;
use Sunrice\Commerce\Orders\Models\Shipment;
use Sunrice\Commerce\Orders\OrderProgress;
use Sunrice\Commerce\Storefront\Patterns;

/*
 * The order page's layout (0.6.111): compact header, step tracker, the cart's line grouping with photos, the totals
 * and payment in an aside, one Delivery card with billing only when it differs, and no customer actions in a preview.
 */

beforeEach(function () {
    $this->withoutMiddleware(ValidateCsrfToken::class);
    $this->mug = checkoutStore();
});

/** An order with a flash sale line split in two items (as PlaceOrder stores it) and a regular line. */
function orderPageOrder(array $attributes = []): Order
{
    $order = makeOrder([
        'status' => 'processing', 'payment_status' => 'paid', 'paid_at' => now(), 'payment_method' => 'test_transfer', 'payment_method_title' => 'Bank transfer',
        'subtotal' => 19350000, 'total' => 19350000, 'shipping_method' => ['label' => 'Free delivery and placement'],
        'shipping_address' => ['name' => 'Rina', 'line1' => 'Jl. Dago 1', 'city' => 'Bandung', 'country' => 'ID', 'phone' => '+62811'],
        'billing_address' => ['name' => 'Rina', 'line1' => 'Jl. Dago 1', 'city' => 'Bandung', 'country' => 'ID', 'phone' => '+62811'],
        ...$attributes,
    ]);
    $variant = Variant::query()->firstOrFail()->id;
    $item = fn (array $a) => OrderItem::query()->create(['order_id' => $order->id, 'unit_price' => 0, 'regular_unit_price' => 0, 'subtotal' => 0, 'total' => 0, 'quantity' => 1, ...$a]);
    $item(['variant_id' => $variant, 'name' => 'Bumi Reading Armchair', 'variant_title' => 'Sage Linen', 'unit_price' => 4200000, 'regular_unit_price' => 5250000, 'subtotal' => 4200000,
        'price_source' => ['type' => 'flash_sale', 'id' => 5, 'label' => 'Bedroom Flash Sale'], 'flash_sale_item_id' => null]);
    $item(['variant_id' => $variant, 'name' => 'Bumi Reading Armchair', 'variant_title' => 'Sage Linen', 'unit_price' => 5250000, 'regular_unit_price' => 5250000, 'subtotal' => 5250000,
        'price_source' => ['type' => 'base']]);
    $item(['name' => 'Nusa Fluted Sideboard', 'variant_title' => 'Smoked Teak / 200 cm', 'unit_price' => 9900000, 'regular_unit_price' => 9900000, 'subtotal' => 9900000,
        'price_source' => ['type' => 'base']]);

    return $order->fresh();
}

it('groups a flash sale split into one line, as the cart and emails do', function () {
    $order = orderPageOrder();
    actAsOwnerOf($order);

    $html = $this->get($order->url())->assertOk()->getContent();
    expect(substr_count($html, '<p class="commerce-order-line__name">Bumi Reading Armchair</p>'))->toBe(1)
        ->and(substr_count($html, 'class="commerce-order-line"'))->toBe(2)
        ->and($html)->toContain('Bedroom Flash Sale')
        ->and(str_replace("\u{00A0}", ' ', html_entity_decode($html)))->toMatch('~1 × Rp\s?4\.200\.000 \w+ \+ 1 × Rp\s?5\.250\.000~')
        ->and($html)->toContain('Rp9.450.000')
        // The totals sit in the aside, the order in the standard container (no narrow column).
        ->and($html)->toContain('class="commerce-order__aside"')
        ->and($html)->toContain('commerce-order__summary');
});

it('says the billing address is the same as delivery, and shows it only when it differs', function () {
    $order = orderPageOrder();
    actAsOwnerOf($order);
    $this->get($order->url())->assertOk()
        ->assertSee(__('commerce::checkout.order.billing_same'))
        ->assertDontSee('commerce-order__billing"', false);

    $other = orderPageOrder(['billing_address' => ['name' => 'PT Kayu', 'line1' => 'Jl. Asia Afrika 8', 'city' => 'Bandung', 'country' => 'ID']]);
    actAsOwnerOf($other);
    $this->get($other->url())->assertOk()
        ->assertDontSee(__('commerce::checkout.order.billing_same'))
        ->assertSee(__('commerce::checkout.order.billing'))
        ->assertSee('Jl. Asia Afrika 8');
});

it('tracks a delivery order step by step', function () {
    $states = fn (Order $o): array => array_map(fn (array $s): string => $s['key'].':'.$s['state'], OrderProgress::steps($o->fresh()) ?? []);

    $order = orderPageOrder(['status' => 'pending', 'payment_status' => 'unpaid', 'paid_at' => null]);
    expect($states($order))->toBe(['placed:done', 'paid:current', 'preparing:todo', 'shipped:todo', 'delivered:todo'])
        ->and(OrderProgress::steps($order)[1]['label'])->toBe(__('commerce::orders.status.pending'));

    $order->forceFill(['status' => 'processing', 'payment_status' => 'paid', 'paid_at' => now()])->save();
    expect($states($order))->toBe(['placed:done', 'paid:done', 'preparing:current', 'shipped:todo', 'delivered:todo']);

    $shipment = Shipment::query()->create(['order_id' => $order->id, 'courier' => 'jne', 'courier_name' => 'JNE', 'tracking_number' => 'JNE123', 'tracking_url' => 'https://jne.example/JNE123', 'status' => 'shipped', 'shipped_at' => now()]);
    $order->forceFill(['fulfillment_status' => 'shipped'])->save();
    expect($states($order))->toBe(['placed:done', 'paid:done', 'preparing:done', 'shipped:done', 'delivered:current']);

    actAsOwnerOf($order);
    $this->get($order->url())->assertOk()
        ->assertSee('aria-current="step"', false)
        ->assertSee('https://jne.example/JNE123', false)
        ->assertSee('JNE123');

    $shipment->forceFill(['status' => 'delivered', 'delivered_at' => now()])->save();
    expect($states($order))->toBe(['placed:done', 'paid:done', 'preparing:done', 'shipped:done', 'delivered:done']);
});

it('tracks pickup, nothing-to-ship and pay-on-delivery orders with their own steps', function () {
    $keys = fn (Order $o): array => array_column(OrderProgress::steps($o->fresh()) ?? [], 'key');

    $pickup = orderPageOrder(['shipping_address' => null, 'meta' => ['pickup' => ['name' => 'Toko Dago', 'address' => 'Jl. Dago 2']]]);
    expect($keys($pickup))->toBe(['placed', 'paid', 'preparing', 'ready', 'picked_up']);
    $pickup->setMeta('pickup.ready_at', now()->toIso8601String())->save();
    expect(array_column(OrderProgress::steps($pickup->fresh()), 'state'))->toBe(['done', 'done', 'done', 'done', 'current']);

    expect($keys(orderPageOrder(['fulfillment_status' => 'not_required'])))->toBe(['placed', 'paid', 'completed'])
        ->and($keys(orderPageOrder(['payment_method' => 'cod', 'payment_status' => 'unpaid', 'paid_at' => null])))->toBe(['placed', 'preparing', 'shipped', 'delivered']);
});

it('shows a cancelled order\'s status instead of a tracker', function () {
    $order = orderPageOrder(['status' => 'cancelled', 'payment_status' => 'unpaid', 'paid_at' => null]);
    expect(OrderProgress::steps($order))->toBeNull();

    actAsOwnerOf($order);
    $this->get($order->url())->assertOk()
        ->assertSee('commerce-status--cancelled', false)
        ->assertDontSee('commerce-progress__step', false);
});

it('thanks the shopper only on the first view after checkout', function () {
    $order = orderPageOrder();
    actAsOwnerOf($order);

    $this->withSession([CheckoutController::JUST_PLACED => $order->order_key])->get($order->url())->assertOk()
        ->assertSee(__('commerce::checkout.order.thanks_title'))
        ->assertSee(__('commerce::checkout.order.thanks'));
    $this->flushSession();
    $this->get($order->url())->assertOk()
        ->assertDontSee(__('commerce::checkout.order.thanks_title'))
        ->assertDontSee(__('commerce::checkout.order.thanks'))
        ->assertSee(__('commerce::checkout.order.title', ['number' => $order->displayNumber()]));
});

it('keeps the header short and puts the order\'s facts in the summary, over the totals (0.6.141)', function () {
    $order = orderPageOrder();
    actAsOwnerOf($order);
    $html = $this->get($order->url())->assertOk()->getContent();
    $page = HTMLDocument::createFromString($html, LIBXML_NOERROR);

    // The header has the heading and the actions, not the date or the email.
    $hero = $page->querySelector('.commerce-order__hero');
    expect($hero->querySelector('.commerce-order__meta'))->toBeNull()
        ->and($hero->textContent)->not->toContain($order->email);

    // The summary opens with the facts: number, date, status, where the confirmation went; the totals follow.
    $summary = $page->querySelector('.commerce-order__aside .commerce-order__summary');
    $facts = $summary->querySelector('.commerce-order-facts');
    expect($facts->querySelector('.commerce-order-facts__number dd')->textContent)->toBe($order->displayNumber())
        ->and($facts->querySelector('.commerce-order-facts__email dd')->textContent)->toBe($order->email)
        ->and($facts->querySelector('.commerce-order-facts__placed'))->not->toBeNull()
        ->and($facts->querySelector('.commerce-order-facts__status .commerce-status'))->not->toBeNull()
        ->and($summary->querySelector('.commerce-order-facts + .commerce-totals, .commerce-order-facts ~ *'))->not->toBeNull();

    // Shipments get their own section in the main column, after the items, with the Delivery card after them.
    Shipment::query()->create(['order_id' => $order->id, 'courier' => 'jne', 'service' => 'REG', 'tracking_number' => 'JNE1', 'status' => 'shipped', 'shipped_at' => now(),
        'items' => [['order_item_id' => $order->items->first()->id, 'quantity' => 1]]]);
    $order->items->first()->update(['fulfilled_quantity' => 1]);
    $page = HTMLDocument::createFromString($this->get($order->url())->assertOk()->getContent(), LIBXML_NOERROR);
    $main = $page->querySelector('.commerce-order__main');
    $sections = array_map(fn ($node) => $node->getAttribute('class'), array_values(array_filter(iterator_to_array($main->childNodes), fn ($node) => $node instanceof Element && $node->tagName === 'SECTION')));
    $items = array_search(true, array_map(fn ($c) => str_contains((string) $c, 'commerce-order__items-box'), $sections), true);
    $shipments = array_search(true, array_map(fn ($c) => str_contains((string) $c, 'commerce-order__shipments-box'), $sections), true);
    $details = array_search(true, array_map(fn ($c) => str_contains((string) $c, 'commerce-order__details'), $sections), true);
    expect($items)->toBeInt()->and($shipments)->toBe($items + 1)->and($details)->toBe($shipments + 1)
        ->and($page->querySelector('.commerce-order__progress .commerce-shipments'))->toBeNull()
        ->and($page->querySelector('.commerce-order__shipments-box .commerce-order__box-note')->textContent)
        ->toBe(__('commerce::checkout.order.units_shipped', ['shipped' => 1, 'total' => 3]));
});

it('offers Buy again for finished orders to their account, and no customer action in the staff preview', function () {
    $order = orderPageOrder(['status' => 'completed', 'fulfillment_status' => 'shipped']);
    $owner = actAsOwnerOf($order);
    $this->get($order->url())->assertOk()->assertSee("/account/orders/{$order->id}/again", false);
    auth('account')->logout();

    $pending = orderPageOrder(['status' => 'pending', 'payment_status' => 'unpaid', 'paid_at' => null, 'user_id' => $owner->id]);
    actingAsUserWith(['commerce.orders.view']);
    $this->get($order->url())->assertOk()->assertSee('data-commerce-staff-preview', false)
        ->assertDontSee("/account/orders/{$order->id}/again", false)
        ->assertDontSee('commerce-order__actions', false);
    $this->get($pending->url())->assertOk()
        ->assertDontSee('commerce-order__cancel', false)
        ->assertDontSee("/order/{$pending->order_key}/pay", false)
        ->assertDontSee(__('commerce::checkout.order.thanks'));
});

it('has the new words in English and Indonesian', function () {
    foreach (['placed_on', 'summary', 'delivery', 'billing', 'billing_same', 'paid', 'balance', 'progress.placed', 'progress.delivered', 'progress.ready', 'progress.picked_up', 'progress.completed'] as $key) {
        foreach (['en', 'id'] as $locale) {
            expect(__("commerce::checkout.order.{$key}", [], $locale))->not->toBe("commerce::checkout.order.{$key}");
        }
    }
    expect(__('commerce::checkout.order.billing_same', [], 'id'))->toBe('Alamat penagihan: sama dengan alamat pengiriman');
});

it('lays My Account → order out as a main column and a side column with the summary, points and actions (0.6.141)', function () {
    $order = orderPageOrder();
    actAsOwnerOf($order);
    $page = HTMLDocument::createFromString($this->get("/account/orders/{$order->id}")->assertOk()->getContent(), LIBXML_NOERROR);

    expect($page->querySelector('.commerce-account-order__head p'))->toBeNull()
        ->and($page->querySelector('.commerce-account-order__main #account-order-items'))->not->toBeNull()
        ->and($page->querySelector('.commerce-account-order__main #account-order-delivery'))->not->toBeNull()
        ->and($page->querySelector('.commerce-account-order__side .commerce-account-order__summary .commerce-order-facts__number dd')->textContent)->toBe($order->displayNumber())
        ->and($page->querySelector('.commerce-account-order__side .commerce-account-order__actions'))->not->toBeNull();
});

it('drops the Shipments section, heading and all, with the order-shipments pattern off (0.6.141)', function () {
    $order = orderPageOrder();
    actAsOwnerOf($order);
    Shipment::query()->create(['order_id' => $order->id, 'courier' => 'jne', 'tracking_number' => 'JNE1', 'status' => 'shipped', 'shipped_at' => now(),
        'items' => [['order_item_id' => $order->items->first()->id, 'quantity' => 1]]]);

    $this->get($order->url())->assertOk()->assertSee('data-commerce-order-shipments', false)->assertSee('JNE1');
    $this->get("/account/orders/{$order->id}")->assertOk()->assertSee('data-commerce-order-shipments', false)->assertSee('JNE1');

    config(['commerce.storefront.order_shipments' => false]);
    expect(Patterns::disabled())->toContain('order-shipments');
    foreach ([$order->url(), "/account/orders/{$order->id}"] as $url) {
        $this->get($url)->assertOk()->assertDontSee('data-commerce-order-shipments', false)->assertDontSee('JNE1')
            ->assertDontSee('commerce-order-shipments-title', false)->assertDontSee('account-order-shipments', false);
    }
});
