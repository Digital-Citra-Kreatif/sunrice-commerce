<?php

declare(strict_types=1);

use Illuminate\Foundation\Http\Middleware\ValidateCsrfToken;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Event;
use Illuminate\Support\Facades\Notification;
use Illuminate\Support\Facades\RateLimiter;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use Illuminate\Validation\ValidationException;
use Spatie\Honeypot\ProtectAgainstSpam;
use Spatie\Permission\Models\Role;
use Sunrice\Commerce\Cart\Models\Cart;
use Sunrice\Commerce\Catalog\Actions\ScaffoldStore;
use Sunrice\Commerce\Catalog\Models\DownloadFile;
use Sunrice\Commerce\Catalog\Models\Product;
use Sunrice\Commerce\Catalog\Models\Variant;
use Sunrice\Commerce\Checkout\Actions\PlaceOrder;
use Sunrice\Commerce\Checkout\CheckoutData;
use Sunrice\Commerce\Checkout\CheckoutRefused;
use Sunrice\Commerce\Commerce;
use Sunrice\Commerce\Customers\Actions\AnonymizeCustomer;
use Sunrice\Commerce\Customers\Models\Customer;
use Sunrice\Commerce\Digital\Models\DownloadGrant;
use Sunrice\Commerce\Digital\Models\DownloadLog;
use Sunrice\Commerce\Features\Actions\ToggleFeature;
use Sunrice\Commerce\Loyalty\Models\GiftCard;
use Sunrice\Commerce\Marketing\Actions\SaveCampaign;
use Sunrice\Commerce\Marketing\MessageBuilder;
use Sunrice\Commerce\Marketing\Models\Campaign;
use Sunrice\Commerce\Mcp\Tools;
use Sunrice\Commerce\Orders\Actions\RecordRefund;
use Sunrice\Commerce\Orders\Actor;
use Sunrice\Commerce\Orders\Events\OrderPaid;
use Sunrice\Commerce\Orders\Models\Order;
use Sunrice\Commerce\Orders\OrderStatus;
use Sunrice\Commerce\Payments\Actions\RecordPaymentResult;
use Sunrice\Commerce\Payments\Events\PaymentOverpaid;
use Sunrice\Commerce\Payments\Models\Payment;
use Sunrice\Commerce\Payments\Models\PaymentConfirmation;
use Sunrice\Commerce\Payments\Models\WebhookCall;
use Sunrice\Commerce\Payments\PaymentResult;
use Sunrice\Commerce\Pricing\Calculator;
use Sunrice\Commerce\Pricing\PricingContext;
use Sunrice\Commerce\Promotions\FlashSales\FlashSale;
use Sunrice\Commerce\Promotions\Vouchers\Voucher;
use Sunrice\Commerce\Promotions\Vouchers\VoucherUsage;
use Sunrice\Commerce\Settings\StoreSettings;
use Workbench\App\Commerce\FakeGateway;
use Workbench\App\Models\User;

/*
|--------------------------------------------------------------------------
| COM-008 (Medium): Marketing preview XSS & resolved SmartTag URL validation
|--------------------------------------------------------------------------
*/

it('COM-008: sanitizes campaign HTML and validates resolved button URLs after smart tag expansion', function () {
    app(ScaffoldStore::class)->handle();
    app(ToggleFeature::class)->handle('marketing', true);
    $this->withoutMiddleware(ValidateCsrfToken::class);

    $save = app(SaveCampaign::class);

    // SaveCampaign blocks protocol-relative //evil.com button URLs.
    expect(fn () => $save->handle(new Campaign(['type' => Campaign::CAMPAIGN, 'status' => 'draft']), [
        'name' => 'Bad URL',
        'content' => ['id' => ['subject' => 'Hi', 'body' => '<p>Hello</p>', 'button_label' => 'Go', 'button_url' => '//evil.example/phish']],
    ]))->toThrow(ValidationException::class);

    // Malicious SmartTag expansion in button_url or unsanitized HTML in body is scrubbed after rendering.
    $campaign = new Campaign([
        'type' => Campaign::CAMPAIGN,
        'trigger_config' => ['voucher_code' => 'javascript:alert(1)'],
        'content' => [
            'en' => [
                'subject' => 'Promo',
                'preheader' => '',
                'body' => '<p>Hi <script>alert(1)</script><img src=x onerror="alert(1)">ok</p>',
                'button_label' => 'Claim',
                'button_url' => '{voucher_code}',
            ],
        ],
    ]);
    $built = app(MessageBuilder::class)->build($campaign, null, 'a@example.com', 'en', '', [], false);
    expect($built['html'])->not->toContain('<script')
        ->not->toContain('onerror=')
        ->not->toContain('javascript:alert(1)')
        ->toContain('ok');

    // Relative valid button path is preserved and absolutized.
    $safe = new Campaign([
        'type' => Campaign::CAMPAIGN,
        'content' => ['en' => ['subject' => 'Promo', 'preheader' => '', 'body' => '<p>Safe</p>', 'button_label' => 'Shop', 'button_url' => '/products']],
    ]);
    $safeBuilt = app(MessageBuilder::class)->build($safe, null, 'a@example.com', 'en', '', [], false);
    expect($safeBuilt['html'])->toContain(url('/products'));

    // Preview controller sanitizes unsaved draft payloads too.
    actingAsUserWith(['commerce.marketing.manage']);
    $preview = $this->postJson('/admin/commerce/marketing/preview', [
        'locale' => 'id',
        'content' => ['id' => ['subject' => 'Draft', 'body' => '<p>Test</p><script>xss()</script>', 'button_label' => 'Click', 'button_url' => 'javascript:xss()']],
    ])->assertOk()->json();
    expect($preview['html'])->not->toContain('<script>xss()')
        ->not->toContain('javascript:xss()');
});

/*
|--------------------------------------------------------------------------
| COM-009 (Medium): Flash sale cumulative limits across variants & reserve lock
|--------------------------------------------------------------------------
*/

it('COM-009: aggregates per-customer and stock flash-sale limits across lines and enforces under lock on PlaceOrder', function () {
    $v1 = checkoutStore(['initial_stock' => 20]);
    $product = Product::query()->where('id', $v1->product_id)->firstOrFail();
    $v2 = Variant::factory()->create(['product_id' => $product->id, 'sku' => 'MUG-RED', 'price' => 50000, 'uid' => 'mug-red', 'track_stock' => true, 'stock_quantity' => 20]);

    $sale = FlashSale::query()->create(['name' => 'Flash', 'slug' => 'flash', 'starts_at' => now()->subHour(), 'ends_at' => now()->addHour()]);
    $saleItem = $sale->items()->create(['product_id' => $product->id, 'discount_type' => 'fixed_price', 'discount_value' => 20000, 'per_customer_limit' => 1, 'quantity_limit' => 5]);
    app()->forgetScopedInstances();

    $user = buyer('flash@example.com');
    $ctx = PricingContext::for($user);

    // Two distinct variants targeting the same FlashSaleItem must only discount the cumulative per_customer_limit = 1 unit.
    $state = app(Calculator::class)->calculate([
        'l1' => [$v1, 1, []],
        'l2' => [$v2, 1, []],
    ], $ctx);
    expect($state->lines['l1']->unitPrice)->toBe(20000)
        ->and($state->lines['l1']->priceSource['type'])->toBe('flash_sale')
        ->and($state->lines['l2']->unitPrice)->toBe(50000)
        ->and($state->lines['l2']->priceSource['type'])->not->toBe('flash_sale');

    // A cheaper variant keeping its base price (10k < 20k sale) must NOT consume the shared per-customer flash-sale quota.
    $cheap = Variant::factory()->create(['product_id' => $product->id, 'sku' => 'MUG-MINI', 'price' => 10000, 'uid' => 'mug-mini', 'track_stock' => true, 'stock_quantity' => 20]);
    $cheapState = app(Calculator::class)->calculate([
        'c1' => [$cheap, 1, []],
        'c2' => [$v2, 1, []],
    ], $ctx);
    expect($cheapState->lines['c1']->unitPrice)->toBe(10000)
        ->and($cheapState->lines['c1']->priceSource['type'])->toBe('base')
        ->and($cheapState->lines['c2']->unitPrice)->toBe(20000)
        ->and($cheapState->lines['c2']->priceSource['type'])->toBe('flash_sale');

    // Capture a stale cart calculation before order 1 finishes: PlaceOrder::reserve() must still refuse under lock.
    $staleFlashState = app(Calculator::class)->calculate(['l1' => [$v2, 1, []]], PricingContext::guest());
    expect($staleFlashState->lines['l1']->priceSource['type'])->toBe('flash_sale');

    $cart1 = cartWith([[$v1, 1]]);
    $input = checkoutInput(['email' => 'flash@example.com']);
    app(PlaceOrder::class)->handle($cart1, CheckoutData::fromCart($cart1)->merge($input), null);

    $forcedOrder = makeOrder(['user_id' => $user->id, 'customer_id' => Customer::forUser($user)->id, 'email' => 'flash@example.com', 'status' => 'pending']);
    $staleFlashState->ctx = $ctx->with(['email' => 'flash@example.com']);

    expect(fn () => app(PlaceOrder::class)->reserve($forcedOrder, $staleFlashState))->toThrow(CheckoutRefused::class);
    expect($saleItem->fresh()->sold_quantity)->toBe(1);
});

/*
|--------------------------------------------------------------------------
| COM-010 (Medium): Currency mismatch, duplicate OrderPaid & gift card partial refund
|--------------------------------------------------------------------------
*/

it('COM-010: blocks currency mismatch, prevents duplicate OrderPaid, and disables partially refunded gift cards', function () {
    $mug = checkoutStore(['initial_stock' => 10]);
    Event::fake([OrderPaid::class, PaymentOverpaid::class]);

    $order = makeOrder(['currency' => 'IDR', 'total' => 50000, 'subtotal' => 50000]);
    $payment = Payment::query()->create(['order_id' => $order->id, 'method' => 'bank_transfer', 'amount' => 50000, 'currency' => 'IDR', 'status' => 'pending']);
    $record = app(RecordPaymentResult::class);

    // Currency mismatch is refused and recorded on timeline.
    expect($record->handle($payment, PaymentResult::paid(50000, 'REF-USD', null, [], 'USD')))->toBeFalse()
        ->and($order->fresh()->payment_status)->toBe(OrderStatus::UNPAID);
    Event::assertNotDispatched(OrderPaid::class);

    // Valid IDR payment records paid and dispatches OrderPaid once.
    expect($record->handle($payment, PaymentResult::paid(50000, 'REF-1', null, [], 'IDR')))->toBeTrue();
    Event::assertDispatchedTimes(OrderPaid::class, 1);

    // Partial refund followed by an extra late payment keeps PARTIALLY_REFUNDED and dispatches PaymentOverpaid instead of OrderPaid.
    $item = $order->items()->create(['product_id' => $mug->product_id, 'variant_id' => $mug->id, 'name' => 'Gift', 'quantity' => 2, 'unit_price' => 25000, 'subtotal' => 50000, 'total' => 50000]);
    Notification::fake();
    $card1 = GiftCard::query()->create(['order_id' => $order->id, 'order_item_id' => $item->id, 'code' => 'AAAA1111BBBB', 'value' => 25000, 'status' => GiftCard::ACTIVE]);
    $card2 = GiftCard::query()->create(['order_id' => $order->id, 'order_item_id' => $item->id, 'code' => 'CCCC2222DDDD', 'value' => 25000, 'status' => GiftCard::ACTIVE]);

    app(RecordRefund::class)->handle($order->fresh(), 25000, [['order_item_id' => $item->id, 'quantity' => 1]], 'partial gift card', false, Actor::system());
    expect([$card1->fresh()->status, $card2->fresh()->status])->toBe([GiftCard::DISABLED, GiftCard::ACTIVE])
        ->and($order->fresh()->payment_status)->toBe(OrderStatus::PARTIALLY_REFUNDED);

    $extra = Payment::query()->create(['order_id' => $order->id, 'method' => 'bank_transfer', 'amount' => 50000, 'currency' => 'IDR', 'status' => 'pending']);
    expect($record->handle($extra, PaymentResult::paid(50000, 'REF-EXTRA', null, [], 'IDR')))->toBeTrue();
    expect($order->fresh()->payment_status)->toBe(OrderStatus::PARTIALLY_REFUNDED);
    Event::assertDispatchedTimes(OrderPaid::class, 1);
    Event::assertDispatchedTimes(PaymentOverpaid::class, 1);
});

/*
|--------------------------------------------------------------------------
| COM-011 (Medium): ID confusion & full GDPR anonymization
|--------------------------------------------------------------------------
*/

it('COM-011: distinguishes user_id vs customer_id in VoucherUsage::hasOrdered', function () {
    checkoutStore();

    // Force user_id and customer_id to collide numerically across different accounts to catch ID-confusion bugs on all DB engines.
    $userWithIdOne = User::query()->create(['name' => 'User One', 'email' => 'userone@example.com', 'password' => bcrypt('pw')]);
    $otherUser = User::query()->create(['name' => 'Other', 'email' => 'other@example.com', 'password' => bcrypt('pw')]);
    DB::table('commerce_customers')->insert([
        'id' => $userWithIdOne->id,
        'user_id' => $otherUser->id,
        'email' => 'other@example.com',
        'name' => 'Other',
        'created_at' => now(),
        'updated_at' => now(),
    ]);
    $customerOne = Customer::query()->findOrFail($userWithIdOne->id);
    makeOrder(['customer_id' => $customerOne->id, 'user_id' => $otherUser->id, 'email' => 'other@example.com']);

    $usage = app(VoucherUsage::class);
    // Regression check: user's auth id must NOT match customer_id owned by another user!
    expect($userWithIdOne->id)->toBe($customerOne->id)
        ->and($userWithIdOne->id)->not->toBe($otherUser->id)
        ->and($usage->hasOrdered(PricingContext::for($userWithIdOne)))->toBeFalse()
        ->and($usage->hasOrdered(PricingContext::for($otherUser)))->toBeTrue();
});

it('COM-011: thoroughly scrubs PII in AnonymizeCustomer', function () {
    checkoutStore();
    Storage::fake('local');

    // Now test AnonymizeCustomer cleans voucher_customers (by user_id), proof files, carts, gift cards, and download logs.
    $targetUser = User::query()->create(['name' => 'Anon', 'email' => 'anon@example.com', 'password' => bcrypt('pw'), 'email_verified_at' => now()]);
    $targetCustomer = Customer::forUser($targetUser);
    $order = makeOrder(['customer_id' => $targetCustomer->id, 'user_id' => $targetUser->id, 'email' => 'anon@example.com']);
    $payment = Payment::query()->create(['order_id' => $order->id, 'method' => 'bank_transfer', 'amount' => 50000, 'currency' => 'IDR', 'status' => 'pending', 'instructions' => ['confirmation' => 'optional']]);

    Storage::disk('local')->put("commerce/proofs/{$order->id}/secret.pdf", '%PDF-secret');
    $conf = PaymentConfirmation::query()->create([
        'order_id' => $order->id, 'payment_id' => $payment->id, 'customer_id' => $targetCustomer->id,
        'sender_name' => 'Anon Sender', 'sender_bank' => 'BCA 999', 'amount' => 50000,
        'proof_disk' => 'local', 'proof_path' => "commerce/proofs/{$order->id}/secret.pdf",
        'destination' => ['bank' => 'BCA', 'number' => '123'], 'status' => 'submitted', 'ip_address' => '1.2.3.4',
    ]);
    $cart = Cart::query()->create(['token' => Str::random(64), 'customer_id' => $targetCustomer->id, 'status' => 'active', 'checkout' => ['email' => 'anon@example.com', 'phone' => '0812']]);
    $card = GiftCard::query()->create(['order_id' => $order->id, 'code' => 'ANON11112222', 'value' => 10000, 'status' => GiftCard::ACTIVE, 'recipient_name' => 'Bob', 'recipient_email' => 'bob@example.com', 'message' => 'HBD']);

    $voucher = Voucher::query()->create(['name' => 'VIP', 'code' => 'VIP', 'type' => 'fixed_cart', 'value' => 1000, 'audience' => 'customers']);
    DB::table('commerce_voucher_customers')->insert(['voucher_id' => $voucher->id, 'customer_id' => $targetUser->id, 'email' => 'alt@example.com']);

    $orderItem = $order->items()->create(['name' => 'Ebook', 'quantity' => 1, 'unit_price' => 1000, 'subtotal' => 1000, 'total' => 1000]);
    $file = DownloadFile::query()->create(['type' => 'file', 'name' => 'F', 'disk' => 'local', 'path' => 'commerce/downloads/f.pdf', 'filename' => 'f.pdf']);
    $grant = DownloadGrant::query()->create(['order_id' => $order->id, 'order_item_id' => $orderItem->id, 'download_file_id' => $file->id, 'customer_id' => $targetCustomer->id, 'email' => 'anon@example.com', 'token' => Str::random(64)]);
    $log = DownloadLog::query()->create(['grant_id' => $grant->id, 'ip_address' => '9.9.9.9', 'user_agent' => 'Mozilla/5.0']);

    app(AnonymizeCustomer::class)->handle($targetCustomer);

    Storage::disk('local')->assertMissing("commerce/proofs/{$order->id}/secret.pdf");
    expect(DB::table('commerce_voucher_customers')->where('voucher_id', $voucher->id)->exists())->toBeFalse()
        ->and($conf->fresh()->sender_bank)->toBeNull()
        ->and($conf->fresh()->proof_path)->toBeNull()
        ->and($cart->fresh()->checkout)->toBeNull()
        ->and($card->fresh()->recipient_email)->toBeNull()
        ->and($card->fresh()->message)->toBeNull()
        ->and($grant->fresh()->email)->not->toBe('anon@example.com')
        ->and($log->fresh()->ip_address)->toBeNull()
        ->and($log->fresh()->user_agent)->toBeNull();
});

/*
|--------------------------------------------------------------------------
| COM-012 (Medium): CustomersController staff guard & MCP Staff::guard()
|--------------------------------------------------------------------------
*/

it('COM-012: blocks CustomersController mutations on staff accounts and uses Staff::guard in MCP tools', function () {
    $this->mug = checkoutStore();
    $this->withoutMiddleware(ValidateCsrfToken::class);
    $staffTarget = actingAsUserWith(['commerce.orders.view'], 'staff-target@example.com');
    $targetCustomer = Customer::forUser($staffTarget);
    $customerRole = Role::findOrCreate('customer', 'web');

    actingAsUserWith(['commerce.customers.view', 'commerce.customers.edit'], 'manager@example.com');

    $this->post("/admin/commerce/customers/{$targetCustomer->id}/password-reset")->assertForbidden();
    $this->post("/admin/commerce/customers/{$targetCustomer->id}/verify")->assertForbidden();
    $this->put("/admin/commerce/customers/{$targetCustomer->id}", ['note' => 'Ok note', 'roles' => [$customerRole->name]])->assertForbidden();

    // Updating metadata without modifying roles still works.
    $this->put("/admin/commerce/customers/{$targetCustomer->id}", ['note' => 'Allowed note', 'roles' => $staffTarget->getRoleNames()->all()])->assertRedirect();
    expect($targetCustomer->fresh()->note)->toBe('Allowed note');

    // MCP tool enforces Staff::guard() rather than falling back to default auth() user.
    $admin = actingAsSuperAdmin();
    expect(mcpTool(Tools\GetStoreInfoTool::class, [], $admin))->toHaveKey('selling_mode');
    $buyer = buyer('shopper@example.com');
    auth('web')->logout();
    auth('account')->setUser($buyer);
    expect((new Tools\GetStoreSettingsTool)->shouldRegister())->toBeFalse();
});

/*
|--------------------------------------------------------------------------
| COM-013 (Medium): Rate limits, webhook flood cap, email pin & flash leak
|--------------------------------------------------------------------------
*/

it('COM-013: applies global IP throttles, caps invalid webhook logs, pins checkout email, and hides order numbers in unauth flashes', function () {
    $this->withoutMiddleware([ValidateCsrfToken::class, ProtectAgainstSpam::class]);
    $mug = checkoutStore(['initial_stock' => 30]);
    app(Commerce::class)->registerPaymentMethod(FakeGateway::class);
    app(ToggleFeature::class)->handle('vouchers', true);
    app(StoreSettings::class)->saveSection('payments', ['methods' => ['fake_gateway' => ['active' => true, 'secret' => 's3cret'], 'test_transfer' => ['active' => true]]]);
    app()->forgetScopedInstances();

    // 1) commerce-voucher enforces global 20/min/IP cap across rotating cart cookies.
    for ($i = 0; $i < 20; $i++) {
        $this->withCookie('commerce_cart', "token-{$i}")
            ->post('/cart/vouchers', ['code' => 'NOPE'])
            ->assertStatus(302);
    }
    $this->withCookie('commerce_cart', 'token-21')
        ->post('/cart/vouchers', ['code' => 'NOPE'])
        ->assertStatus(429);

    // 2) Invalid webhook calls beyond 10/min/IP do not keep creating DB rows.
    RateLimiter::clear('commerce-webhook-invalid:fake_gateway:127.0.0.1');
    $body = json_encode(['event_id' => 'bad', 'reference' => 'FAKE-1', 'status' => 'paid']);
    for ($i = 0; $i < 15; $i++) {
        $this->call('POST', '/commerce/webhooks/fake_gateway', [], [], [], [
            'CONTENT_TYPE' => 'application/json', 'HTTP_X_SIGNATURE' => 'invalid',
        ], $body)->assertStatus(400);
    }
    expect(WebhookCall::query()->where('status', 'failed')->count())->toBe(10);

    // 3) Authenticated checkout pins account email even when form input tries to spoof another email.
    $cart = cartWith([[$mug, 1]]);
    $user = buyer('real.buyer@example.com', 'Real');
    $spoofInput = checkoutInput(['email' => 'spoofed@example.com']);
    auth('account')->setUser($user); // keep real user after checkoutInput helper
    $seen = seenHash($cart, [...$spoofInput, 'email' => 'real.buyer@example.com']);
    $this->post('/checkout', [...$spoofInput, 'email' => 'spoofed@example.com', 'action' => 'place', 'totals_hash' => $seen]);
    $placed = Order::query()->sole();
    expect($placed->email)->toBe('real.buyer@example.com');

    // 4) Unauthenticated PayController::return redirect flash hides order displayNumber().
    auth('account')->logout();
    $this->get("/order/{$placed->order_key}/payment/return?status=pending")
        ->assertRedirect()
        ->assertSessionHas('account.status', fn (string $msg) => ! str_contains($msg, $placed->displayNumber()));
});
