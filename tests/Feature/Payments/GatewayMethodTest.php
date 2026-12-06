<?php

declare(strict_types=1);

use Illuminate\Foundation\Http\Middleware\ValidateCsrfToken;
use Sunrice\Commerce\Catalog\Models\Variant;
use Sunrice\Commerce\Commerce;
use Sunrice\Commerce\Orders\Models\Order;
use Sunrice\Commerce\Payments\PaymentManager;
use Sunrice\Commerce\Settings\StoreSettings;
use Workbench\App\Commerce\FakeRedirectGateway;

beforeEach(function () {
    $this->withoutMiddleware(ValidateCsrfToken::class);
    config(['honeypot.enabled' => false]);
    $this->mug = checkoutStore();
    FakeRedirectGateway::$created = 0;
    FakeRedirectGateway::$status = 'pending';
    FakeRedirectGateway::$down = false;
    app(Commerce::class)->registerPaymentMethod(FakeRedirectGateway::class);
    $stored = (array) app(StoreSettings::class)->get('payments.methods');
    app(StoreSettings::class)->saveSection('payments', ['methods' => [...$stored, 'fake_redirect' => ['active' => true, 'title' => ['id' => 'Bayar online'],
        'instructions' => ['id' => 'Bayar lewat halaman pembayaran.']]]]);
    app()->forgetScopedInstances();
});

function placeWithRedirect(Variant $mug): Order
{
    $cart = cartWith([[$mug, 1]]);
    $input = checkoutInput(['payment_method' => 'fake_redirect']);
    test()->post('/checkout', [...$input, 'action' => 'place', 'totals_hash' => seenHash($cart, $input)])->assertRedirectContains('https://redirect.example/');

    return Order::query()->sole();
}

it('creates the gateway page once per payment and keeps it', function () {
    $order = placeWithRedirect($this->mug);
    $payment = $order->payments->sole();

    expect(FakeRedirectGateway::$created)->toBe(1)
        ->and($payment->instructions['url'])->toBe('https://redirect.example/'.$payment->reference)
        ->and($payment->instructions['instructions'])->toBe('Bayar lewat halaman pembayaran.')
        ->and($payment->meta)->toMatchArray(['token' => 'tok-1', 'sandbox' => true]);

    actAsOwnerOf($order);
    $this->post("/order/{$order->order_key}/pay", ['payment_method' => 'fake_redirect'])->assertRedirect($payment->instructions['url']);
    expect(FakeRedirectGateway::$created)->toBe(1);

    $this->get($order->url())->assertSee('https://redirect.example/'.$payment->reference, false);
});

it('marks the order paid only for the amount asked, and asks the gateway on return', function () {
    $order = placeWithRedirect($this->mug);
    $payment = $order->payments->sole();
    $hook = fn (float $paid) => $this->postJson('/commerce/webhooks/fake_redirect', ['reference' => $payment->reference, 'paid' => $paid]);

    $hook($payment->amount - 1000)->assertStatus(400);
    expect($order->fresh()->payment_status)->toBe('unpaid');

    actAsOwnerOf($order);
    $this->get("/order/{$order->order_key}/payment/return?status=paid");
    expect($order->fresh()->payment_status)->toBe('unpaid');   // the query string is not trusted

    $hook($payment->amount)->assertOk();
    expect($order->fresh()->payment_status)->toBe('paid');
});

it('notes a paid amount that is not the payment\'s on the timeline, once per amount', function () {
    $order = placeWithRedirect($this->mug);
    $payment = $order->payments->sole();
    $hook = fn (float $paid) => $this->postJson('/commerce/webhooks/fake_redirect', ['reference' => $payment->reference, 'paid' => $paid]);
    $notes = fn () => $order->events()->where('type', 'note')->where('data->payment_id', $payment->id)->pluck('message');

    $hook($payment->amount - 1000)->assertStatus(400);
    $hook($payment->amount - 1000)->assertStatus(400); // the gateway's retry
    expect($notes())->toHaveCount(1)
        ->and($notes()->first())->toContain(number_format($payment->amount - 1000, 0, ',', '.'), number_format($payment->amount, 0, ',', '.'))
        ->and($order->fresh()->payment_status)->toBe('unpaid');

    $hook($payment->amount + 5000)->assertStatus(400);
    expect($notes())->toHaveCount(2)
        ->and($payment->fresh()->meta['amount_mismatches'])->toBe([$payment->amount - 1000, $payment->amount + 5000]);
});

it('shows which keys are set, never their values, and the notification URL', function () {
    config(['commerce.fake.sandbox_key' => 'secret-value']);
    $fields = (new FakeRedirectGateway)->settingsSchema();

    expect($fields[0]['instructions'])->toContain('FAKE_SANDBOX_KEY (set)', 'FAKE_KEY (missing)', '/commerce/webhooks/fake_redirect')
        ->not->toContain('secret-value');
});

it('tells the shopper when the gateway does not answer, and lets them pay again or another way', function () {
    FakeRedirectGateway::$down = true;
    $cart = cartWith([[$this->mug, 1]]);
    $input = checkoutInput(['payment_method' => 'fake_redirect']);
    $this->post('/checkout', [...$input, 'action' => 'place', 'totals_hash' => seenHash($cart, $input)]);
    $order = Order::query()->sole();
    $message = 'Bayar online sedang tidak merespons. Pilih metode pembayaran lain atau coba lagi beberapa menit lagi. Anda belum ditagih.';
    expect(session('commerce.error'))->toBe($message)
        ->and([$order->status, $order->payment_status])->toBe(['pending', 'unpaid'])
        ->and($order->payments()->sole()->reference)->toBeNull();

    // Still down on the pay page: the same message, nothing charged, the payment kept for the next try.
    $this->from("/order/{$order->order_key}/pay")->post("/order/{$order->order_key}/pay", ['payment_method' => 'fake_redirect'])
        ->assertRedirect("/order/{$order->order_key}/pay")->assertSessionHas('commerce.error', $message);
    expect($order->payments()->count())->toBe(1);

    FakeRedirectGateway::$down = false;
    $this->post("/order/{$order->order_key}/pay", ['payment_method' => 'fake_redirect'])->assertRedirectContains('https://redirect.example/');
    expect($order->payments()->count())->toBe(1)->and(FakeRedirectGateway::$created)->toBe(1);
});

it('shows the sandbox switch on until it is switched off, so saving the form unchanged never goes live', function () {
    $gateway = app(PaymentManager::class)->get('fake_redirect');
    $switch = collect($gateway->settingsSchema())->firstWhere('handle', 'sandbox');

    expect($gateway->sandbox())->toBeTrue()
        ->and($switch['type'])->toBe('toggle')
        ->and($switch['config']['default'] ?? null)->toBeTrue();

    $stored = (array) app(StoreSettings::class)->get('payments.methods');
    app(StoreSettings::class)->saveSection('payments', ['methods' => [...$stored, 'fake_redirect' => [...$stored['fake_redirect'], 'sandbox' => false]]]);
    app()->forgetScopedInstances();
    expect(app(PaymentManager::class)->get('fake_redirect')->sandbox())->toBeFalse();
});
