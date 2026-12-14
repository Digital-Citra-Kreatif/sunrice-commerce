<?php

declare(strict_types=1);

use Illuminate\Foundation\Http\Middleware\ValidateCsrfToken;
use Sunrice\Commerce\Customers\Models\Customer;
use Sunrice\Commerce\Features\Actions\ToggleFeature;
use Sunrice\Commerce\Loyalty\OrderPoints;
use Sunrice\Commerce\Loyalty\Wallet;
use Sunrice\Commerce\Orders\Actions\MarkOrderPaid;
use Sunrice\Commerce\Orders\Actor;
use Sunrice\Commerce\Orders\Models\Order;
use Sunrice\Commerce\Orders\OrderStateMachine;
use Sunrice\Commerce\Orders\OrderStatus;
use Sunrice\Commerce\Settings\StoreSettings;
use Workbench\App\Models\User;

beforeEach(function () {
    $this->withoutMiddleware(ValidateCsrfToken::class);
    config(['honeypot.enabled' => false]);
    $this->mug = checkoutStore();
    app(ToggleFeature::class)->handle('loyalty', true);
    app(StoreSettings::class)->saveSection('loyalty', ['earn_percent' => 5]);
    $this->user = User::query()->create(['name' => 'Rina', 'email' => 'rina@example.com', 'password' => 'secret-pass', 'email_verified_at' => now()]);
    $this->customer = Customer::forUser($this->user);
    $this->customer->save();
    $this->actingAs($this->user, 'account');
});

function placeWithPoints(bool $usePoints = false): Order
{
    $cart = cartWith([[test()->mug, 2]]);
    if ($usePoints) {
        $cart->update(['checkout' => ['use_points' => true]]);
        $cart = $cart->fresh();
    }
    $input = checkoutInput();
    test()->post('/checkout', [...$input, 'action' => 'place', 'totals_hash' => seenHash($cart, $input)])->assertRedirect();

    return Order::query()->latest('id')->firstOrFail();
}

function completed(Order $order): Order
{
    if (! $order->isPaid() && $order->total > 0) {
        app(MarkOrderPaid::class)->handle($order, Actor::system());
    }
    app(OrderStateMachine::class)->transition($order->fresh(), OrderStatus::COMPLETED, Actor::system());

    return $order->fresh();
}

it('says what an open order will earn, then what it earned, on the order page, in My Account and in admin', function () {
    $order = placeWithPoints();
    $points = app(OrderPoints::class)->for($order);
    expect($points)->toMatchArray(['state' => 'pending', 'earn' => 5000, 'earn_value' => 'Rp5.000', 'used' => 0, 'guest' => false, 'balance' => 0]);

    $pending = str_replace(':points', '<strong>5.000</strong>', e(__('commerce::storefront.points.order_pending')));
    $this->get($order->url())->assertOk()->assertSee('data-commerce-order-points', false)->assertSee($pending, false);

    $order = completed($order);
    expect($this->customer->fresh()->loyalty_points)->toBe(5000)
        ->and(app(OrderPoints::class)->for($order))->toMatchArray(['state' => 'earned', 'earn' => 5000, 'balance' => 5000]);

    $earned = str_replace(':points', '<strong>5.000</strong>', e(__('commerce::storefront.points.order_earned')));
    $balance = __('commerce::storefront.points.order_balance', ['points' => '5.000']);
    $this->get($order->url())->assertOk()->assertSee($earned, false)->assertSee($balance);
    $this->get("/account/orders/{$order->id}")->assertOk()->assertSee($earned, false)->assertSee($balance);

    actingAsSuperAdmin();
    $this->get("/admin/commerce/orders/{$order->id}")->assertOk()->assertInertia(fn ($p) => $p
        ->where('order.loyalty.state', 'earned')->where('order.loyalty.earn', 5000)->where('order.loyalty.earn_value', 'Rp5.000')
        ->where('order.loyalty.balance', 5000));
});

it('shows the points an order was paid with, and what went back when it was cancelled', function () {
    app(Wallet::class)->credit($this->customer, 20000, 'adjust');
    $order = placeWithPoints(true);
    expect(app(OrderPoints::class)->for($order))->toMatchArray(['used' => 20000, 'used_value' => 'Rp20.000', 'returned' => 0]);
    $this->get($order->url())->assertOk()
        ->assertSee(__('commerce::storefront.points.order_used', ['points' => '20.000', 'value' => 'Rp20.000']));

    app(OrderStateMachine::class)->transition($order->fresh(), OrderStatus::CANCELLED, Actor::system());
    $points = app(OrderPoints::class)->for($order->fresh());
    // A cancelled order earns nothing, and its points are back on the wallet.
    expect($points)->toMatchArray(['state' => 'none', 'earn' => 0, 'used' => 20000, 'returned' => 20000]);

    actingAsSuperAdmin();
    $this->get("/admin/commerce/orders/{$order->id}")->assertInertia(fn ($p) => $p->where('order.loyalty.used', 20000)->where('order.loyalty.returned', 20000));
});

it('keeps the balance to the signed-in customer, says nothing for guests or with the module off, and has a switch', function () {
    $order = placeWithPoints();
    $balance = __('commerce::storefront.points.order_balance', ['points' => '0']);
    $this->get($order->url())->assertSee($balance);
    // A member's order page asks them to sign in; it never shows their points to someone else.
    auth('account')->logout();
    $this->get($order->url())->assertRedirect();
    $this->actingAs($this->user, 'account');

    config(['commerce.storefront.order_points' => false]);
    $this->get($order->url())->assertOk()->assertDontSee('data-commerce-order-points', false);
    config(['commerce.storefront.order_points' => true]);

    $guest = makeOrder(['customer_id' => null, 'user_id' => null]);
    expect(app(OrderPoints::class)->for($guest))->toBeNull();

    app(ToggleFeature::class)->handle('loyalty', false);
    expect(app(OrderPoints::class)->for($order->fresh()))->toBeNull();
    actingAsSuperAdmin();
    $this->get("/admin/commerce/orders/{$order->id}")->assertInertia(fn ($p) => $p->where('order.loyalty', null));
});

it('shows the customer\'s balance on the admin order only to staff who manage loyalty', function () {
    $order = completed(placeWithPoints());

    actingAsUserWith(['commerce.orders.view'], 'viewer@example.com');
    $this->get("/admin/commerce/orders/{$order->id}")->assertOk()->assertInertia(fn ($p) => $p
        ->where('order.loyalty.earn', 5000)->where('order.loyalty.balance', null));

    actingAsUserWith(['commerce.orders.view', 'commerce.loyalty.manage'], 'loyalty@example.com');
    $this->get("/admin/commerce/orders/{$order->id}")->assertOk()->assertInertia(fn ($p) => $p->where('order.loyalty.balance', 5000));
});

it('promises nothing for an order completed while loyalty was off', function () {
    app(ToggleFeature::class)->handle('loyalty', false);
    $order = completed(placeWithPoints());
    app(ToggleFeature::class)->handle('loyalty', true);

    // It will never be completed again, so no "once the order is completed".
    expect($order->meta('loyalty.earned'))->toBeNull()
        ->and(app(OrderPoints::class)->for($order->fresh()))->toBeNull();
});
