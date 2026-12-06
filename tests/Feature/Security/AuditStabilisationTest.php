<?php

declare(strict_types=1);

use Illuminate\Support\Facades\Storage;
use Sunrice\Commerce\Health\HealthRegistry;
use Sunrice\Commerce\Loyalty\Models\GiftCard;
use Sunrice\Commerce\Notifications\StoreEmail;
use Sunrice\Commerce\Payments\Models\PaymentConfirmation;
use Sunrice\Commerce\Settings\StoreSettings;

/*
 * Stabilisation security audit (docs/security.md): findings reproduced as tests.
 */

beforeEach(function () {
    Storage::fake('local');
    $this->mug = checkoutStore();
    app(StoreSettings::class)->saveSection('general', ['name' => 'Toko Sunrice', 'email' => 'toko@example.com']);
});

it('SEC-1: keeps shopper-typed text out of email markdown (no injected links in staff emails)', function () {
    $order = makeOrder(['customer_name' => 'Rina [Approve the payment here](https://evil.example/pay) **urgent**', 'customer_note' => "[Login](https://evil.example/login)\n# Big"]);

    foreach (['staff_new_order', 'staff_payment_confirmation', 'staff_order_cancelled', 'staff_return_requested', 'order_received'] as $key) {
        $html = (string) (new StoreEmail($key, $order->fresh(), context: ['reason' => '[Click](https://evil.example/r)', 'note' => '[Note](https://evil.example/n)', 'return' => 'R-1'], lang: 'en'))->toMail(null)->render();
        expect($html)->not->toContain('href="https://evil.example')
            ->and($html)->not->toContain('<strong>urgent</strong>')->not->toContain('<h1>Big');
    }
    $html = (string) (new StoreEmail('staff_new_order', $order->fresh(), lang: 'en'))->toMail(null)->render();
    // The name still reads as typed.
    expect($html)->toContain('Approve the payment here')->toContain('https://evil.example/pay');
});

it('SEC-1: escapes markdown in the payment confirmation sender, bank and in custom subjects', function () {
    $order = makeOrder();
    $payment = $order->payments()->create(['method' => 'test_transfer', 'amount' => 100000, 'currency' => 'IDR', 'status' => 'awaiting_confirmation']);
    $confirmation = PaymentConfirmation::query()->create(['order_id' => $order->id, 'payment_id' => $payment->id, 'sender_name' => '[Verify](https://evil.example/v)',
        'sender_bank' => '![x](https://evil.example/i.png)', 'amount' => 100000, 'transferred_at' => now(), 'status' => 'submitted']);
    $html = (string) (new StoreEmail('staff_payment_confirmation', $order->fresh(), context: ['confirmation' => $confirmation], lang: 'en'))->toMail(null)->render();
    expect($html)->not->toContain('href="https://evil.example')->not->toContain('src="https://evil.example');
});

it('SEC-1: keeps a gift card buyer\'s name and message plain in the recipient\'s email, and typed text readable', function () {
    $card = (new GiftCard)->forceFill(['code' => 'ABCD1234EFGH', 'value' => 100000, 'message' => 'Happy birthday! [Claim it here](https://evil.example/claim) & <b>enjoy</b>']);
    $html = (string) (new StoreEmail('gift_card_received', null, context: ['gift_card' => $card, 'from' => '[Bank](https://evil.example/b)'], lang: 'en'))->toMail(null)->render();
    expect($html)->not->toContain('href="https://evil.example')
        ->toContain('[Claim it here](https://evil.example/claim)')
        ->toContain('&amp; &lt;b&gt;enjoy&lt;/b&gt;')
        ->not->toContain('&amp;#');
});

it('SEC-5: warns in commerce:doctor about debug pages and an unprotected sign-in cookie on a live store', function () {
    $check = fn () => app(HealthRegistry::class)->run()['security']['result'];
    config(['app.url' => 'https://toko.example', 'session.secure' => true, 'session.http_only' => true, 'session.same_site' => 'lax', 'app.debug' => false]);
    expect($check()->status)->toBe('ok');

    config(['session.secure' => false, 'session.same_site' => 'none']);
    expect($check())->status->toBe('warning')->message->toContain('SESSION_SECURE_COOKIE')->toContain('SESSION_SAME_SITE');

    config(['app.debug' => true]);
    app()->detectEnvironment(fn () => 'production');
    expect($check())->status->toBe('error')->message->toContain('Debug mode is on');
    app()->detectEnvironment(fn () => 'testing');
});
