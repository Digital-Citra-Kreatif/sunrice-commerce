<?php

declare(strict_types=1);

use Illuminate\Foundation\Http\Middleware\ValidateCsrfToken;
use Illuminate\Support\Facades\Event;
use Sunrice\Commerce\Catalog\Models\Variant;
use Sunrice\Commerce\Commerce;
use Sunrice\Commerce\Orders\Events\OrderPaid;
use Sunrice\Commerce\Orders\Models\Order;
use Sunrice\Commerce\Payments\PaymentRecheck;
use Sunrice\Commerce\Settings\StoreSettings;
use Workbench\App\Commerce\FakeRedirectGateway;

beforeEach(function () {
    $this->withoutMiddleware(ValidateCsrfToken::class);
    config(['honeypot.enabled' => false]);
    $this->mug = checkoutStore();
    FakeRedirectGateway::$created = 0;
    FakeRedirectGateway::$checks = 0;
    FakeRedirectGateway::$status = 'pending';
    FakeRedirectGateway::$down = false;
    app(Commerce::class)->registerPaymentMethod(FakeRedirectGateway::class);
    $stored = (array) app(StoreSettings::class)->get('payments.methods');
    app(StoreSettings::class)->saveSection('payments', ['methods' => [...$stored, 'fake_redirect' => ['active' => true, 'deadline_hours' => 24]]]);
    app()->forgetScopedInstances();
});

function recheckOrder(Variant $mug): Order
{
    $cart = cartWith([[$mug, 1]]);
    $input = checkoutInput(['payment_method' => 'fake_redirect']);
    test()->post('/checkout', [...$input, 'action' => 'place', 'totals_hash' => seenHash($cart, $input)])->assertRedirectContains('https://redirect.example/');

    return Order::query()->sole();
}

function recheck(): int
{
    app()->forgetScopedInstances();

    return app(PaymentRecheck::class)();
}

it('marks an order paid whose webhook never came, once, and a late webhook changes nothing', function () {
    $order = recheckOrder($this->mug);
    $payment = $order->payments->sole();
    Event::fake([OrderPaid::class]);
    FakeRedirectGateway::$status = 'paid';

    expect(recheck())->toBe(0)                  // the webhook gets two minutes first
        ->and(FakeRedirectGateway::$checks)->toBe(0);

    $this->travel(3)->minutes();
    $this->artisan('commerce:tick')->assertSuccessful();
    expect($order->fresh()->payment_status)->toBe('paid')
        ->and(FakeRedirectGateway::$checks)->toBe(1);

    // The gateway's webhook arrives after all (a retry hours later): nothing more happens.
    $this->postJson('/commerce/webhooks/fake_redirect', ['reference' => $payment->reference, 'paid' => $payment->amount])->assertOk();
    $this->travel(2)->hours();
    expect(recheck())->toBe(0)
        ->and(FakeRedirectGateway::$checks)->toBe(1);   // paid payments aren't asked again
    Event::assertDispatchedTimes(OrderPaid::class, 1);
    expect($order->events()->where('type', 'payment')->count())->toBe(1);
});

it('leaves a payment the webhook already settled alone', function () {
    $order = recheckOrder($this->mug);
    $payment = $order->payments->sole();
    $this->postJson('/commerce/webhooks/fake_redirect', ['reference' => $payment->reference, 'paid' => $payment->amount])->assertOk();
    expect($order->fresh()->payment_status)->toBe('paid');

    $this->travel(3)->minutes();
    expect(recheck())->toBe(0)
        ->and(FakeRedirectGateway::$checks)->toBe(0);
});

it('asks less and less often while the payment waits, and stops at its deadline', function () {
    $order = recheckOrder($this->mug);
    $payment = $order->payments->sole();
    $asked = [];
    // Every minute for the first two hours, as the scheduler runs it.
    for ($minute = 1; $minute <= 120; $minute++) {
        $this->travelTo($payment->created_at->copy()->addMinutes($minute)->addSecond());
        $before = FakeRedirectGateway::$checks;
        recheck();
        if (FakeRedirectGateway::$checks > $before) {
            $asked[] = $minute;
        }
    }
    // 2 minutes, then +5, +10, +20, +30; the next is at 127 (hourly from there).
    expect($asked)->toBe([2, 7, 17, 37, 67]);
    expect($payment->fresh()->meta['recheck']['count'])->toBe(5)
        ->and($order->fresh()->payment_status)->toBe('unpaid');

    // Past the deadline it's the expiry's to ask (once) and expire, not the re-check's.
    $this->travelTo($payment->fresh()->expires_at->copy()->addMinute());
    $before = FakeRedirectGateway::$checks;
    recheck();
    expect(FakeRedirectGateway::$checks)->toBe($before);
});

it('keeps going when the gateway does not answer, and asks again later', function () {
    $order = recheckOrder($this->mug);
    FakeRedirectGateway::$down = true;
    $this->travel(3)->minutes();

    expect(recheck())->toBe(0)
        ->and(FakeRedirectGateway::$checks)->toBe(1);
    expect(recheck())->toBe(0)
        ->and(FakeRedirectGateway::$checks)->toBe(1);   // not before its next time

    FakeRedirectGateway::$down = false;
    FakeRedirectGateway::$status = 'paid';
    $this->travel(6)->minutes();
    expect(recheck())->toBe(1)
        ->and($order->fresh()->payment_status)->toBe('paid');
});

it('can be switched off', function () {
    $order = recheckOrder($this->mug);
    config(['commerce.payments.recheck.enabled' => false]);
    FakeRedirectGateway::$status = 'paid';
    $this->travel(3)->minutes();

    expect(recheck())->toBe(0)
        ->and(FakeRedirectGateway::$checks)->toBe(0)
        ->and($order->fresh()->payment_status)->toBe('unpaid');
});
