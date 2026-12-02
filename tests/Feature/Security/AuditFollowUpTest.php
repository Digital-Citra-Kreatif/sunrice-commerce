<?php

declare(strict_types=1);

use Illuminate\Foundation\Http\Middleware\ValidateCsrfToken;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Event;
use Illuminate\Support\Facades\RateLimiter;
use Illuminate\Validation\ValidationException;
use Inertia\Testing\AssertableInertia as Assert;
use Sunrice\Account\Events\Registered;
use Sunrice\Account\Events\Verified;
use Sunrice\Account\Profiles\Models\Profile;
use Sunrice\Commerce\Commerce;
use Sunrice\Commerce\Customers\Models\Customer;
use Sunrice\Commerce\Mcp\Tools;
use Sunrice\Commerce\Orders\Actions\RecordRefund;
use Sunrice\Commerce\Orders\Actor;
use Sunrice\Commerce\Orders\Events\OrderPaid;
use Sunrice\Commerce\Orders\Events\OrderRefunded;
use Sunrice\Commerce\Orders\Models\Order;
use Sunrice\Commerce\Orders\Models\Refund;
use Sunrice\Commerce\Orders\OrderStatus;
use Sunrice\Commerce\Payments\Actions\RecordPaymentResult;
use Sunrice\Commerce\Payments\Events\PaymentOverpaid;
use Sunrice\Commerce\Payments\Models\Payment;
use Sunrice\Commerce\Payments\PaymentResult;
use Sunrice\Commerce\Payments\RefundResult;
use Workbench\App\Commerce\FakeGateway;
use Workbench\App\Models\User;

/** A provider whose refunds run $during while they're asked (a slow answer). */
class FollowUpSlowRefunds extends FakeGateway
{
    public static ?Closure $during = null;

    public static function key(): string
    {
        return 'follow_up_slow';
    }

    public function refund(Payment $payment, int $amount, string $reason): RefundResult
    {
        (static::$during)?->__invoke();

        return new RefundResult(true, 'SLOW-'.$payment->id);
    }
}

/** A paid order of 100.000 with its payment, and a refund left pending (the request died while the provider was asked). */
function orderWithPendingRefund(int $pending = 40000): array
{
    $order = makeOrder(['status' => 'processing', 'payment_status' => 'paid', 'paid_total' => 100000]);
    $payment = Payment::query()->create(['order_id' => $order->id, 'method' => 'test_transfer', 'amount' => 100000, 'currency' => 'IDR', 'status' => 'paid', 'paid_at' => now()]);
    $refund = Refund::query()->create(['order_id' => $order->id, 'amount' => $pending, 'reason' => 'Damaged', 'restock' => false, 'method' => 'gateway', 'status' => 'pending']);

    return [$order, $payment, $refund];
}

it('lets staff settle a refund left waiting for the payment provider, so the order\'s refunds can go on', function () {
    $this->withoutMiddleware(ValidateCsrfToken::class);
    checkoutStore();
    Event::fake([OrderRefunded::class]);
    [$order, $payment, $refund] = orderWithPendingRefund();

    // While it may still be answered: other refunds wait, and it can't be settled yet.
    expect(fn () => app(RecordRefund::class)->handle($order, 10000, [], null, false, Actor::system()))
        ->toThrow(ValidationException::class, 'waiting for the payment provider')
        ->and(fn () => app(RecordRefund::class)->settle($refund, false, Actor::system()))
        ->toThrow(ValidationException::class, 'still waiting');

    $this->travel(RecordRefund::STALE_AFTER_MINUTES + 1)->minutes();
    actingAsUserWith(['commerce.orders.view', 'commerce.orders.refund']);
    $this->get("/admin/commerce/orders/{$order->id}")->assertOk()->assertInertia(fn (Assert $page) => $page
        ->where('order.refunds.0.status', 'pending')->where('order.refunds.0.stale', true));

    // Checked with the provider: it never went through.
    $this->post("/admin/commerce/orders/{$order->id}/refunds/{$refund->id}/settle", ['refunded' => false])->assertSessionHasNoErrors()->assertRedirect();
    expect($refund->fresh()->status)->toBe('failed')
        ->and($order->fresh()->refunded_total)->toBe(0)
        ->and($order->fresh()->events()->where('type', 'refund_failed')->exists())->toBeTrue();
    Event::assertNotDispatched(OrderRefunded::class);
    // Settled once only.
    $this->post("/admin/commerce/orders/{$order->id}/refunds/{$refund->id}/settle", ['refunded' => true])->assertSessionHasErrors('refund');

    // The next refund goes ahead.
    expect(app(RecordRefund::class)->handle($order->fresh(), 10000, [], null, false, Actor::system())->status)->toBe('completed')
        ->and($order->fresh()->refunded_total)->toBe(10000);

    // Another one left pending that did go through: recorded as any refund.
    $other = Refund::query()->create(['order_id' => $order->id, 'amount' => 30000, 'restock' => false, 'method' => 'gateway', 'status' => 'pending']);
    $this->travel(RecordRefund::STALE_AFTER_MINUTES + 1)->minutes();
    $this->post("/admin/commerce/orders/{$order->id}/refunds/{$other->id}/settle", ['refunded' => true])->assertSessionHasNoErrors();
    expect($other->fresh()->status)->toBe('completed')
        ->and($order->fresh()->refunded_total)->toBe(40000)
        ->and($payment->fresh()->refunded_amount)->toBe(40000)
        ->and($payment->fresh()->status)->toBe('partially_refunded');
    Event::assertDispatched(OrderRefunded::class, fn (OrderRefunded $event) => $event->refund->is($other));

    // Only for whoever may refund, and only the order's own.
    $foreign = orderWithPendingRefund()[2];
    $this->travel(RecordRefund::STALE_AFTER_MINUTES + 1)->minutes();
    $this->post("/admin/commerce/orders/{$order->id}/refunds/{$foreign->id}/settle", ['refunded' => false])->assertNotFound();
    actingAsUserWith(['commerce.orders.view'], 'viewer@example.com');
    $this->post("/admin/commerce/orders/{$foreign->order_id}/refunds/{$foreign->id}/settle", ['refunded' => false])->assertForbidden();
    expect($foreign->fresh()->status)->toBe('pending');

    // Agents see each refund's status.
    expect(array_column(mcpTool(Tools\GetOrderTool::class, ['order' => $order->id], actingAsSuperAdmin())['refunds'], 'status'))->toEqualCanonicalizing(['failed', 'completed', 'completed']);
});

it('lets a verified account join the customer record of a deleted account with its address, and nobody else', function () {
    $gone = User::query()->create(['name' => 'Old', 'email' => 'old-account@example.com', 'password' => bcrypt('x'), 'email_verified_at' => now()]);
    $record = Customer::query()->create(['email' => 'rina@example.com', 'name' => 'Rina', 'user_id' => $gone->id]);
    $gone->delete();

    $unverified = User::query()->create(['name' => 'Rina', 'email' => 'rina@example.com', 'password' => bcrypt('x')]);
    expect(Customer::forUser($unverified)->exists)->toBeFalse();
    $unverified->forceFill(['email_verified_at' => now()])->save();
    expect(Customer::forUser($unverified)->is($record))->toBeTrue()
        ->and($record->fresh()->user_id)->toBe($unverified->id);

    // A live account's record stays theirs.
    $owner = User::query()->create(['name' => 'Budi', 'email' => 'budi-old@example.com', 'password' => bcrypt('x'), 'email_verified_at' => now()]);
    $theirs = Customer::query()->create(['email' => 'budi@example.com', 'user_id' => $owner->id]);
    $other = User::query()->create(['name' => 'Budi', 'email' => 'budi@example.com', 'password' => bcrypt('x'), 'email_verified_at' => now()]);
    expect(Customer::forUser($other)->exists)->toBeFalse()->and($theirs->fresh()->user_id)->toBe($owner->id);
});

it('shows a staff-made order in an account\'s My Account only once its address is verified', function () {
    $this->withoutMiddleware(ValidateCsrfToken::class);
    $mug = checkoutStore();
    // Anyone can register an address unverified.
    $account = User::query()->create(['name' => 'Sari', 'email' => 'sari@example.com', 'password' => bcrypt('x')]);
    event(new Registered($account, Profile::forUser($account), [], 'en'));

    actingAsUserWith(['commerce.orders.view', 'commerce.orders.create']);
    $this->post('/admin/commerce/orders', [
        'email' => 'sari@example.com', 'lines' => [['variant_id' => $mug->id, 'quantity' => 1]], 'payment_status' => 'unpaid',
        'shipping_address' => ['name' => 'Sari', 'phone' => '0812', 'country' => 'ID', 'province_code' => '32', 'city_code' => '32.73', 'district_code' => '32.73.01', 'line1' => 'Jl. Sarijadi 1'],
        'shipping' => ['label' => 'Reguler', 'cost' => 10000],
    ])->assertSessionHasNoErrors();
    $order = Order::query()->sole();
    expect($order->user_id)->toBeNull();

    // Proven: its orders are the account's.
    $account->forceFill(['email_verified_at' => now()])->save();
    event(new Verified($account, 'en'));
    expect($order->fresh()->user_id)->toBe($account->id);
});

it('lets staff without the override permission set shipping, not below the store\'s cheapest rate, nor a discount', function () {
    $this->withoutMiddleware(ValidateCsrfToken::class);
    $mug = checkoutStore(['initial_stock' => 20]);
    $address = ['name' => 'Rina', 'phone' => '0812', 'country' => 'ID', 'province_code' => '32', 'city_code' => '32.73', 'district_code' => '32.73.01', 'line1' => 'Jl. Sarijadi 1'];
    $order = fn (array $extra) => ['email' => 'rina@example.com', 'lines' => [['variant_id' => $mug->id, 'quantity' => 1]], 'shipping_address' => $address, 'payment_status' => 'unpaid', ...$extra];

    // A manager's order with a discount.
    actingAsUserWith(['commerce.orders.view', 'commerce.orders.create', 'commerce.orders.override-prices'], 'boss@example.com');
    $this->post('/admin/commerce/orders', $order(['shipping' => ['label' => 'Reguler', 'cost' => 10000], 'discount' => ['label' => 'VIP', 'amount' => 5000]]))->assertSessionHasNoErrors();
    $discounted = Order::query()->sole();

    actingAsUserWith(['commerce.orders.view', 'commerce.orders.create', 'commerce.orders.edit']);
    // The flat rate is 10.000: at least that.
    $this->post('/admin/commerce/orders', $order(['shipping' => ['label' => 'Courier', 'cost' => 9000]]))
        ->assertSessionHasErrors(['shipping' => 'Shipping may not be less than the store\'s cheapest rate here (Rp10.000) without permission.']);
    $this->post('/admin/commerce/orders', $order(['shipping' => ['label' => 'Courier', 'cost' => 25000]]))->assertSessionHasNoErrors();
    expect(Order::query()->latest('id')->firstOrFail()->shipping_total)->toBe(25000);
    $this->post('/admin/commerce/orders', $order(['shipping' => ['label' => 'Courier', 'cost' => 25000], 'discount' => ['label' => 'Friend', 'amount' => 1000]]))->assertSessionHasErrors('discount');

    // Changing the shipping of an order a manager discounted: the discount is kept, not refused.
    $item = $discounted->items->sole();
    $this->put("/admin/commerce/orders/{$discounted->id}", [
        'lines' => [['item_id' => $item->id, 'variant_id' => $mug->id, 'quantity' => 1]],
        'shipping' => ['label' => 'Express', 'cost' => 20000],
    ])->assertSessionHasNoErrors();
    expect($discounted->fresh()->shipping_total)->toBe(20000)->and($discounted->fresh()->discount_total)->toBe(5000);
});

it('settles a deposit order whose deposit was partly refunded when its balance is paid', function () {
    Event::fake([OrderPaid::class, PaymentOverpaid::class]);
    $order = makeOrder(['total' => 100000]);
    $deposit = Payment::query()->create(['order_id' => $order->id, 'method' => 'manual', 'amount' => 30000, 'currency' => 'IDR', 'status' => 'pending']);
    app(RecordPaymentResult::class)->handle($deposit, PaymentResult::paid(30000, 'DEP'));
    expect($order->fresh()->payment_status)->toBe(OrderStatus::PARTIALLY_PAID);

    app(RecordRefund::class)->handle($order->fresh(), 5000, [], 'Goodwill', false, Actor::system());
    expect($order->fresh()->payment_status)->toBe(OrderStatus::PARTIALLY_REFUNDED);

    $balance = Payment::query()->create(['order_id' => $order->id, 'method' => 'manual', 'amount' => 70000, 'currency' => 'IDR', 'status' => 'pending']);
    app(RecordPaymentResult::class)->handle($balance, PaymentResult::paid(70000, 'BAL'));

    Event::assertDispatched(OrderPaid::class);
    Event::assertNotDispatched(PaymentOverpaid::class);
    expect($order->fresh()->status)->toBe(OrderStatus::PROCESSING);

    // Paid in full with a refund: it says so.
    expect($order->fresh()->payment_status)->toBe(OrderStatus::PARTIALLY_REFUNDED);

    // Paid in full and then refunded: more money is still a duplicate.
    $again = Payment::query()->create(['order_id' => $order->id, 'method' => 'manual', 'amount' => 70000, 'currency' => 'IDR', 'status' => 'pending']);
    app(RecordPaymentResult::class)->handle($again, PaymentResult::paid(70000, 'DUP'));
    Event::assertDispatched(PaymentOverpaid::class);
});

it('doesn\'t settle an order whose payments, less what was refunded, don\'t reach its total', function () {
    Event::fake([OrderPaid::class, PaymentOverpaid::class]);
    $order = makeOrder(['total' => 100000]);
    $deposit = Payment::query()->create(['order_id' => $order->id, 'method' => 'manual', 'amount' => 30000, 'currency' => 'IDR', 'status' => 'pending']);
    app(RecordPaymentResult::class)->handle($deposit, PaymentResult::paid(30000, 'DEP'));
    app(RecordRefund::class)->handle($order->fresh(), 5000, [], null, false, Actor::system());

    // Another deposit: 60.000 paid of 100.000, so the rest is still due.
    $second = Payment::query()->create(['order_id' => $order->id, 'method' => 'manual', 'amount' => 30000, 'currency' => 'IDR', 'status' => 'pending']);
    app(RecordPaymentResult::class)->handle($second, PaymentResult::paid(30000, 'DEP2'));
    Event::assertNotDispatched(OrderPaid::class);
    expect($order->fresh()->payment_status)->toBe(OrderStatus::PARTIALLY_PAID);

    // A refunded order that's paid again is for staff to look at, not to fulfil.
    $refunded = makeOrder(['total' => 100000]);
    $first = Payment::query()->create(['order_id' => $refunded->id, 'method' => 'manual', 'amount' => 30000, 'currency' => 'IDR', 'status' => 'pending']);
    app(RecordPaymentResult::class)->handle($first, PaymentResult::paid(30000, 'D'));
    app(RecordRefund::class)->handle($refunded->fresh(), 30000, [], null, false, Actor::system());
    expect($refunded->fresh()->status)->toBe(OrderStatus::REFUNDED);
    $late = Payment::query()->create(['order_id' => $refunded->id, 'method' => 'manual', 'amount' => 70000, 'currency' => 'IDR', 'status' => 'pending']);
    app(RecordPaymentResult::class)->handle($late, PaymentResult::paid(70000, 'LATE'));
    Event::assertNotDispatched(OrderPaid::class);
    Event::assertDispatched(PaymentOverpaid::class);
});

it('notes what the provider answered when a refund was settled by hand while it was asked', function () {
    checkoutStore();
    app(Commerce::class)->registerPaymentMethod(FollowUpSlowRefunds::class);
    $order = makeOrder(['status' => 'processing', 'payment_status' => 'paid', 'paid_total' => 100000]);
    Payment::query()->create(['order_id' => $order->id, 'method' => 'follow_up_slow', 'amount' => 100000, 'currency' => 'IDR', 'status' => 'paid', 'paid_at' => now()]);
    // While the provider is asked, the refund goes stale and staff record it as not made.
    FollowUpSlowRefunds::$during = function () use ($order): void {
        test()->travel(RecordRefund::STALE_AFTER_MINUTES + 1)->minutes();
        app(RecordRefund::class)->settle(Refund::query()->where('order_id', $order->id)->sole(), false, Actor::system());
    };

    expect(fn () => app(RecordRefund::class)->handle($order, 40000, [], null, false, Actor::system(), viaGateway: true))
        ->toThrow(ValidationException::class, 'settled by hand');
    expect(Refund::query()->sole()->status)->toBe('failed')
        ->and($order->fresh()->events()->where('type', 'note')->pluck('message')->implode(' '))->toContain('refunded Rp40.000 of the Rp40.000 refund after it was recorded by hand as not made');
});

it('gives each shopper behind one address a cart budget of their own, under a ceiling for the address', function () {
    $limits = function (string $session): array {
        $request = Request::create('/cart/lines', 'POST', server: ['REMOTE_ADDR' => '203.0.113.7']);
        $request->setLaravelSession(tap(app('session')->driver('array'))->setId($session));

        return RateLimiter::limiter('commerce-cart')($request);
    };
    [$first, $firstIp] = $limits(str_repeat('a', 40));
    [$second, $secondIp] = $limits(str_repeat('b', 40));

    expect($first->key)->not->toBe($second->key)
        ->and($first->maxAttempts)->toBe(120)
        ->and($firstIp->key)->toBe($secondIp->key)
        ->and($firstIp->maxAttempts)->toBe(600);
});
