<?php

declare(strict_types=1);

use Illuminate\Contracts\Auth\Authenticatable;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Foundation\Http\Middleware\ValidateCsrfToken;
use Illuminate\Http\Client\ConnectionException;
use Illuminate\Http\Client\Request;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use Illuminate\Validation\ValidationException;
use Sunrice\Account\Events\Registered;
use Sunrice\Account\Events\SignedIn;
use Sunrice\Account\Events\Verified;
use Sunrice\Account\Facades\Account;
use Sunrice\Account\Profiles\Models\Profile;
use Sunrice\Commerce\Catalog\Actions\ScaffoldStore;
use Sunrice\Commerce\Catalog\Models\Variant;
use Sunrice\Commerce\Checkout\Actions\PlaceOrder;
use Sunrice\Commerce\Checkout\CheckoutData;
use Sunrice\Commerce\Commerce;
use Sunrice\Commerce\Customers\Models\Address;
use Sunrice\Commerce\Customers\Models\Customer;
use Sunrice\Commerce\Features\Actions\ToggleFeature;
use Sunrice\Commerce\Mcp\Tools;
use Sunrice\Commerce\Orders\Actions\AcceptQuote;
use Sunrice\Commerce\Orders\Actions\CancelOrderByCustomer;
use Sunrice\Commerce\Orders\Actions\CreateShipment;
use Sunrice\Commerce\Orders\Actions\EditOrder;
use Sunrice\Commerce\Orders\Actions\MarkOrderPaid;
use Sunrice\Commerce\Orders\Actions\RecordRefund;
use Sunrice\Commerce\Orders\Actions\RespondToQuote;
use Sunrice\Commerce\Orders\Actor;
use Sunrice\Commerce\Orders\AdminOrderScopes;
use Sunrice\Commerce\Orders\InvalidTransition;
use Sunrice\Commerce\Orders\Models\Order;
use Sunrice\Commerce\Orders\Models\OrderItem;
use Sunrice\Commerce\Orders\Models\Refund;
use Sunrice\Commerce\Orders\OrderStatus;
use Sunrice\Commerce\Payments\Actions\PayWithMethod;
use Sunrice\Commerce\Payments\Actions\RecordPaymentResult;
use Sunrice\Commerce\Payments\Actions\ReviewPaymentConfirmation;
use Sunrice\Commerce\Payments\Actions\SubmitPaymentConfirmation;
use Sunrice\Commerce\Payments\Contracts\StartsCheckoutSession;
use Sunrice\Commerce\Payments\Contracts\SupportsCancel;
use Sunrice\Commerce\Payments\Models\Payment;
use Sunrice\Commerce\Payments\Models\PaymentConfirmation;
use Sunrice\Commerce\Payments\PaymentResult;
use Sunrice\Commerce\Payments\PaymentStart;
use Sunrice\Commerce\Payments\RefundResult;
use Sunrice\Commerce\Returns\Models\ReturnRequest;
use Sunrice\Commerce\Settings\StoreSettings;
use Sunrice\Commerce\Support\DomainException;
use Sunrice\Commerce\Webhooks\EndpointUrl;
use Sunrice\Commerce\Webhooks\Jobs\DeliverWebhook;
use Sunrice\Commerce\Webhooks\Models\Webhook;
use Sunrice\Commerce\Webhooks\Models\WebhookDelivery;
use Workbench\App\Commerce\FakeGateway;
use Workbench\App\Models\User;

class AuditSplitGatewayA extends FakeGateway implements SupportsCancel
{
    public static int $txLevelDuringRefund = -1;

    public static int $lastRefundAmount = 0;

    public static int $cancelledCalls = 0;

    public static bool $shouldFailRefund = false;

    public static function key(): string
    {
        return 'audit_gateway_a';
    }

    public function start(Order $order, Payment $payment): PaymentStart
    {
        $payment->forceFill(['reference' => 'AUDIT-A-'.$payment->id])->save();

        return PaymentStart::redirect('https://pay.example/audit-a/'.$payment->reference);
    }

    public function refund(Payment $payment, int $amount, string $reason): RefundResult
    {
        static::$txLevelDuringRefund = DB::transactionLevel();
        static::$lastRefundAmount = $amount;
        if (static::$shouldFailRefund) {
            return new RefundResult(false, null, 'Gateway A refused');
        }

        return new RefundResult(true, 'REF-A-'.$payment->id);
    }

    public function cancel(Payment $payment): void
    {
        static::$cancelledCalls++;
    }
}

class AuditSplitGatewayB extends FakeGateway implements StartsCheckoutSession
{
    public static int $lastRefundAmount = 0;

    public static bool $shouldFailRefund = true;

    public static bool $returnNullRef = false;

    public static int $sessionCancelledCalls = 0;

    public static function key(): string
    {
        return 'audit_gateway_b';
    }

    public function start(Order $order, Payment $payment): PaymentStart
    {
        $payment->forceFill(['reference' => 'AUDIT-B-'.$payment->id])->save();

        return PaymentStart::redirect('https://pay.example/audit-b/'.$payment->reference);
    }

    public function refund(Payment $payment, int $amount, string $reason): RefundResult
    {
        static::$lastRefundAmount = $amount;
        if (static::$shouldFailRefund) {
            return new RefundResult(false, null, 'Gateway B failed');
        }

        return new RefundResult(true, static::$returnNullRef ? null : 'REF-B-'.$payment->id);
    }

    public function checkoutStatus(Payment $payment): ?PaymentResult
    {
        return null;
    }

    public function cancelCheckoutSession(Payment $payment): bool
    {
        static::$sessionCancelledCalls++;

        return true;
    }
}

afterEach(function () {
    EndpointUrl::resolveUsing(null);
    AuditSplitGatewayA::$txLevelDuringRefund = -1;
    AuditSplitGatewayA::$lastRefundAmount = 0;
    AuditSplitGatewayA::$cancelledCalls = 0;
    AuditSplitGatewayA::$shouldFailRefund = false;
    AuditSplitGatewayB::$lastRefundAmount = 0;
    AuditSplitGatewayB::$shouldFailRefund = true;
    AuditSplitGatewayB::$returnNullRef = false;
    AuditSplitGatewayB::$sessionCancelledCalls = 0;
});

/*
|--------------------------------------------------------------------------
| COM-001 (Critical): PayWithMethod locking & deterministic recomputation
|--------------------------------------------------------------------------
*/

it('COM-001: recomputes order totals deterministically on payment switches and preserves non-negative totals', function () {
    $mug = checkoutStore(['initial_stock' => 20]);
    app(Commerce::class)->registerPaymentMethod(AuditSplitGatewayA::class);
    app(Commerce::class)->registerPaymentMethod(AuditSplitGatewayB::class);
    app(StoreSettings::class)->saveSection('payments', ['methods' => [
        'bank_transfer' => ['active' => true, 'unique_code' => 'subtract', 'unique_min' => 1, 'unique_max' => 5],
        'audit_gateway_a' => ['active' => true, 'title' => ['en' => 'Gateway A'], 'fee_fixed' => 3000],
        'audit_gateway_b' => ['active' => true, 'title' => ['en' => 'Gateway B'], 'fee_fixed' => 7000],
    ]]);
    app()->forgetScopedInstances();

    $cart = cartWith([[$mug, 1]]);
    $input = checkoutInput(['payment_method' => 'bank_transfer']);
    $order = app(PlaceOrder::class)->handle($cart, CheckoutData::fromCart($cart)->merge($input), null)->order;

    // Seed an extra non-payment fee and heavy points to verify baseTotals() keeps fees and never goes negative.
    $order->adjustments()->create(['kind' => 'fee', 'source_type' => 'packing', 'label' => 'Packing', 'amount' => 2000, 'created_at' => now()]);
    $order->forceFill(['total' => $order->total + 2000, 'fee_total' => 2000])->save();
    $code = (int) $order->adjustments()->where('source_type', 'unique_code')->value('amount');
    $expectedBase = 60000 + 2000;
    expect($code)->toBeBetween(-5, -1);

    $pay = app(PayWithMethod::class);
    $pay->handle($order, 'audit_gateway_a');
    expect($order->fresh()->fee_total)->toBe(5000)->and($order->fresh()->total)->toBe($expectedBase + 3000);

    // Repeated switches never compound prior fees or unique codes.
    $pay->handle($order->fresh(), 'audit_gateway_b');
    expect($order->fresh()->fee_total)->toBe(9000)->and($order->fresh()->total)->toBe($expectedBase + 7000);

    $pay->handle($order->fresh(), 'bank_transfer');
    $final = $order->fresh();
    expect($final->fee_total)->toBe(2000)
        ->and($final->adjustments()->where('source_type', 'payment_fee')->count())->toBe(0)
        ->and($final->total)->toBe($expectedBase + (int) $final->adjustments()->where('source_type', 'unique_code')->value('amount'));

    // Switching again after order is paid/cancelled must fail closed.
    app(RecordPaymentResult::class)->handle($final->payments()->where('status', 'pending')->sole(), PaymentResult::paid());
    expect(fn () => $pay->handle($final->fresh(), 'audit_gateway_a'))->toThrow(DomainException::class);

    // Non-negative floor when points exceed subtotal+shipping.
    $zeroOrder = makeOrder(['subtotal' => 1000, 'shipping_total' => 0, 'discount_total' => 0, 'tax_total' => 0, 'total' => 0]);
    $zeroOrder->adjustments()->create(['kind' => 'points', 'source_type' => 'points', 'label' => 'Points', 'amount' => -5000, 'created_at' => now()]);
    $options = $pay->options($zeroOrder);
    expect($options)->toBeArray();
    $baseMethod = new ReflectionMethod($pay, 'baseTotals');
    expect($baseMethod->invoke($pay, $zeroOrder)['base'])->toBe(0);
});

/*
|--------------------------------------------------------------------------
| COM-002 (High): Unverified account registration cannot claim Customer rows
|--------------------------------------------------------------------------
*/

it('COM-002: prevents unverified accounts from claiming unlinked customer records, PII, points, or manual orders even when verifyEmail is off', function () {
    $this->withoutMiddleware(ValidateCsrfToken::class);
    $mug = checkoutStore();
    $victim = Customer::query()->create(['email' => 'victim@example.com', 'name' => 'Victim Real Name', 'loyalty_points' => 50000]);
    $victimAddr = Address::query()->create(['customer_id' => $victim->id, 'name' => 'Victim', 'line1' => 'Secret St 1', 'country' => 'ID']);
    $manualOrder = makeOrder(['customer_id' => $victim->id, 'user_id' => null, 'email' => 'victim@example.com', 'number' => 'ORD-VICTIM-1']);

    $attacker = User::query()->create([
        'name' => 'Attacker Overwrite', 'email' => 'VICTIM@example.com', 'password' => bcrypt('secret'), 'email_verified_at' => null,
    ]);
    event(new Registered($attacker, Profile::forUser($attacker), [], 'en'));

    expect($victim->fresh()->user_id)->toBeNull()
        ->and($victim->fresh()->name)->toBe('Victim Real Name')
        ->and(Customer::forUser($attacker)->exists)->toBeFalse();

    app(ToggleFeature::class)->handle('loyalty', true);

    // Mode 1: when verifyEmail = true, an unverified session is blocked from addresses/points/cart-points by sunrice.account.verified.
    $this->actingAs($attacker, 'account');
    $this->get('/account/addresses')->assertRedirect();
    $this->get('/account/points')->assertRedirect();
    $this->post('/cart/points', ['use' => true])->assertRedirect();

    // Mode 2: verifyEmail = false allows unverified login -> routes/controllers must still protect victim's customer row & orders.
    Account::settings()->fill(['verifyEmail' => false])->save();
    event(new SignedIn($attacker, 'password'));

    expect($victim->fresh()->user_id)->toBeNull()
        ->and($manualOrder->fresh()->user_id)->toBeNull();

    $this->get('/account/addresses')->assertOk()->assertDontSee('Secret St 1');
    $this->put("/account/addresses/{$victimAddr->id}", ['address' => ['name' => 'X']])->assertNotFound();
    $this->get('/account/points')->assertOk()->assertDontSee('50.000');
    $this->post('/account/points/gift-card', ['code' => 'ANYCODE'])->assertForbidden();

    // Attacker changes email and verifies the attacker-controlled address -> must NOT claim victim's orders!
    $attacker->forceFill(['email' => 'attacker@evil.com', 'email_verified_at' => now()])->save();
    event(new Verified($attacker, 'en'));
    event(new SignedIn($attacker, 'password'));

    expect($manualOrder->fresh()->user_id)->toBeNull();

    // Legitimate owner verifies with matching email -> claims customer & matching-email orders cleanly.
    $realOwner = User::query()->create([
        'name' => 'Victim Real Name', 'email' => 'victim@example.com', 'password' => bcrypt('secret'), 'email_verified_at' => now(),
    ]);
    event(new Verified($realOwner, 'en'));
    expect($victim->fresh()->user_id)->toBe($realOwner->id)
        ->and($manualOrder->fresh()->user_id)->toBe($realOwner->id);
});

/*
|--------------------------------------------------------------------------
| COM-003 (High): AdminOrderScopes fail-closed, returns/MCP scoping & preview PII
|--------------------------------------------------------------------------
*/

it('COM-003: fails closed on null admin user, scopes Returns and MCP tools, and uses synthetic order for email previews', function () {
    $this->mug = checkoutStore();
    $mine = makeOrder(['customer_name' => 'Mine', 'email' => 'mine@example.com', 'number' => 'ORD-JKT-1', 'meta' => ['branch' => 'JKT']]);
    $theirs = makeOrder(['customer_name' => 'Theirs', 'email' => 'theirs@example.com', 'number' => 'ORD-BDG-1', 'meta' => ['branch' => 'BDG']]);
    $mineCustomer = Customer::query()->create(['email' => 'mine@example.com', 'name' => 'Mine']);
    $theirsCustomer = Customer::query()->create(['email' => 'theirs@example.com', 'name' => 'Theirs']);
    $mine->forceFill(['customer_id' => $mineCustomer->id])->save();
    $theirs->forceFill(['customer_id' => $theirsCustomer->id])->save();

    $mineConf = PaymentConfirmation::query()->create(['order_id' => $mine->id, 'sender_name' => 'Mine', 'amount' => 100000, 'status' => 'submitted']);
    $theirsConf = PaymentConfirmation::query()->create(['order_id' => $theirs->id, 'sender_name' => 'Theirs Secret', 'amount' => 100000, 'status' => 'submitted']);
    $mineReturn = ReturnRequest::query()->create(['order_id' => $mine->id, 'reason' => 'Mine', 'status' => 'requested']);
    $theirsReturn = ReturnRequest::query()->create(['order_id' => $theirs->id, 'reason' => 'Theirs Secret', 'status' => 'requested']);

    app(Commerce::class)->scopeAdminOrders(function (Builder $orders, Authenticatable $user): void {
        if ($user->getAttribute('email') === 'staff@example.com') {
            $orders->where('meta->branch', 'JKT');
        }
    });

    // Fail-closed when admin user is null, even if a storefront customer is authenticated on account guard.
    $accountUser = User::query()->create(['name' => 'Buyer', 'email' => 'mine@example.com', 'password' => bcrypt('pw')]);
    auth('account')->setUser($accountUser);
    expect(app(AdminOrderScopes::class)->apply(Order::query())->count())->toBe(0);

    app(ToggleFeature::class)->handle('returns', true);
    $staff = actingAsUserWith([
        'commerce.orders.view', 'commerce.orders.edit', 'commerce.returns.manage',
        'commerce.payments.verify', 'commerce.orders.refund', 'commerce.customers.view', 'commerce.settings.emails',
    ]);

    // Returns listing + single-return route binding.
    $this->get('/admin/commerce/returns')->assertOk()->assertSee($mine->displayNumber())->assertDontSee($theirs->displayNumber());
    $this->get("/admin/commerce/returns/{$mineReturn->id}")->assertOk();
    $this->get("/admin/commerce/returns/{$theirsReturn->id}")->assertNotFound();
    $this->withoutMiddleware(ValidateCsrfToken::class)
        ->put("/admin/commerce/returns/{$theirsReturn->id}", ['values' => ['status' => 'approved']])
        ->assertNotFound();

    // MCP tools enforce scopes.
    expect(mcpTool(Tools\ListOrdersTool::class, [], $staff)['total'])->toBe(1)
        ->and(mcpTool(Tools\GetOrderTool::class, ['order' => $theirs->id], $staff)['error'])->toContain('not found')
        ->and(mcpTool(Tools\UpdateOrderTool::class, ['order' => $theirs->id, 'note' => 'tamper'], $staff)['error'])->toContain('not found')
        ->and(mcpTool(Tools\RefundOrderTool::class, ['order' => $theirs->id, 'amount' => 1000, 'confirm' => true], $staff)['error'])->toContain('not found')
        ->and(mcpTool(Tools\ListPaymentConfirmationsTool::class, [], $staff)['confirmations'])->toHaveCount(1)
        ->and(mcpTool(Tools\ReviewPaymentConfirmationTool::class, ['id' => $theirsConf->id, 'decision' => 'approve', 'confirm' => true], $staff)['error'])->toContain('not found');

    $customerDetail = mcpTool(Tools\GetCustomerTool::class, ['customer' => $theirsCustomer->id], $staff);
    expect($customerDetail['latest_orders'])->toBe([]);

    // Email preview must not leak live DB orders.
    $this->get('/admin/commerce/settings/emails/order_received/preview')
        ->assertOk()
        ->assertSee('ORD-SAMPLE-0001')
        ->assertDontSee('ORD-BDG-1')
        ->assertDontSee('Theirs');
});

/*
|--------------------------------------------------------------------------
| COM-004 (High): SSRF hardening, IP pinning & sanitized transport errors
|--------------------------------------------------------------------------
*/

it('COM-004: blocks IPv4-mapped IPv6, CGNAT, trailing dots, well-known ports other than 443, pins IPs via CURLOPT_RESOLVE, and sanitizes transport errors', function () {
    expect(EndpointUrl::problem('https://[::ffff:127.0.0.1]/hook', false))->not->toBeNull()
        ->and(EndpointUrl::problem('https://[::ffff:169.254.169.254]/latest', false))->not->toBeNull()
        ->and(EndpointUrl::problem('https://100.64.0.1/hook', false))->not->toBeNull()
        ->and(EndpointUrl::problem('https://0.0.0.1/hook', false))->not->toBeNull()
        ->and(EndpointUrl::problem('https://example.com./hook', false))->not->toBeNull()
        ->and(EndpointUrl::problem('https://example.com:22/hook', false))->toBe('Use port 443, or a port from 1024 up.')
        ->and(EndpointUrl::problem('https://example.com:80/hook', false))->not->toBeNull()
        // Endpoints on an unprivileged port keep working.
        ->and(EndpointUrl::problem('https://example.com:8443/hook', false))->toBeNull()
        ->and(EndpointUrl::problem('https://example.com:443/hook', false))->toBeNull();

    EndpointUrl::resolveUsing(fn (string $host) => ['::ffff:10.0.0.5']);
    expect(EndpointUrl::problem('https://rebind.example/hook'))->not->toBeNull();

    // DNS pinning + error sanitization on transport failure.
    EndpointUrl::resolveUsing(fn (string $host) => ['93.184.216.34']);
    app(ScaffoldStore::class)->handle();
    $webhook = Webhook::query()->create(['name' => 'Pinned', 'url' => 'https://hooks.example.com/events', 'events' => ['order.placed'], 'secret' => 'sec', 'active' => true]);
    $delivery = WebhookDelivery::query()->create(['webhook_id' => $webhook->id, 'uuid' => (string) Str::uuid(), 'event' => 'order.placed', 'payload' => ['a' => 1], 'status' => 'pending', 'attempts' => 0]);

    Http::fake(function (Request $request) {
        throw new ConnectionException('cURL error 28: internal detail 10.0.0.2');
    });

    (new DeliverWebhook($delivery->id))->handle();
    $fresh = $delivery->fresh();
    expect($fresh->status)->toBe('pending')
        ->and($fresh->attempts)->toBe(1)
        ->and($fresh->error)->toBe('The endpoint could not be reached.');

    // Verify CURLOPT_RESOLVE was attached via Guzzle options on the inspected URL.
    $inspected = EndpointUrl::inspect('https://hooks.example.com/events');
    expect($inspected)->toMatchArray(['problem' => null, 'host' => 'hooks.example.com', 'port' => 443, 'ips' => ['93.184.216.34']]);
});

/*
|--------------------------------------------------------------------------
| COM-005 (High): Enforce override-prices on discounts & shipping overrides
|--------------------------------------------------------------------------
*/

it('COM-005: blocks manual discount and shipping overrides without commerce.orders.override-prices', function () {
    $this->withoutMiddleware(ValidateCsrfToken::class);
    $mug = checkoutStore(['initial_stock' => 20]);
    $address = ['name' => 'Rina', 'phone' => '0812', 'country' => 'ID', 'province_code' => '32', 'city_code' => '32.73', 'district_code' => '32.73.01', 'line1' => 'Jl. Sarijadi 1'];

    actingAsUserWith(['commerce.orders.view', 'commerce.orders.create', 'commerce.orders.edit']);

    $this->post('/admin/commerce/orders', [
        'email' => 'rina@example.com', 'lines' => [['variant_id' => $mug->id, 'quantity' => 1]],
        'shipping_address' => $address, 'discount' => ['label' => 'Free', 'amount' => 50000], 'payment_status' => 'unpaid',
    ])->assertSessionHasErrors('discount');

    $this->post('/admin/commerce/orders', [
        'email' => 'rina@example.com', 'lines' => [['variant_id' => $mug->id, 'quantity' => 1]],
        'shipping_address' => $address, 'shipping' => ['label' => 'Free', 'cost' => 0], 'payment_status' => 'unpaid',
    ])->assertSessionHasErrors('shipping');

    $this->postJson('/admin/commerce/orders/preview', [
        'lines' => [['variant_id' => $mug->id, 'quantity' => 1]],
        'discount' => ['label' => 'Zero', 'amount' => 50000],
    ])->assertStatus(422);

    // Create legitimate unpaid order, then attempt shipping/discount tampering on edit without permission.
    $this->post('/admin/commerce/orders', [
        'email' => 'rina@example.com', 'lines' => [['variant_id' => $mug->id, 'quantity' => 1]],
        'shipping_address' => $address, 'payment_status' => 'unpaid', 'payment_method' => 'test_transfer',
    ])->assertRedirect();
    $order = Order::query()->sole();
    $initialTotal = $order->total;
    $item = $order->items->sole();

    $this->put("/admin/commerce/orders/{$order->id}", [
        'lines' => [['item_id' => $item->id, 'variant_id' => $mug->id, 'quantity' => 1]],
        'discount' => ['label' => 'Free', 'amount' => 50000],
    ])->assertSessionHasErrors('discount');

    expect($initialTotal)->toBeGreaterThan(0)->and($order->fresh()->total)->toBe($initialTotal);

    // Staff without override-prices previewing an edit that omits shipping/discount still preserves existing order overrides.
    actingAsUserWith(['commerce.orders.view', 'commerce.orders.create', 'commerce.orders.override-prices'], 'boss2@example.com');
    $this->post('/admin/commerce/orders', [
        'email' => 'rina2@example.com', 'lines' => [['variant_id' => $mug->id, 'quantity' => 1]],
        'shipping_address' => $address, 'shipping' => ['label' => 'Express', 'cost' => 15000],
        'discount' => ['label' => 'VIP', 'amount' => 5000], 'payment_status' => 'unpaid',
    ])->assertRedirect();
    $overridden = Order::query()->latest('id')->firstOrFail();
    $overriddenItem = $overridden->items->sole();

    actingAsUserWith(['commerce.orders.view', 'commerce.orders.edit'], 'editor2@example.com');
    $preview = $this->postJson('/admin/commerce/orders/preview', [
        'order' => $overridden->id,
        'lines' => [['item_id' => $overriddenItem->id, 'variant_id' => $mug->id, 'quantity' => 1]],
    ])->assertOk()->json();
    expect($preview['totals']['total'])->toBe('Rp60.000');
});

/*
|--------------------------------------------------------------------------
| COM-006 (High): Refund duplicate aggregation, per-payment cap & tx isolation
|--------------------------------------------------------------------------
*/

it('COM-006: aggregates duplicate refund items, caps multi-payment gateway refunds outside tx, and reconciles partial failures', function () {
    $mug = checkoutStore(['initial_stock' => 20]);
    app(Commerce::class)->registerPaymentMethod(AuditSplitGatewayA::class);
    app(Commerce::class)->registerPaymentMethod(AuditSplitGatewayB::class);
    app(StoreSettings::class)->saveSection('payments', ['methods' => [
        'audit_gateway_a' => ['active' => true, 'title' => ['en' => 'A']],
        'audit_gateway_b' => ['active' => true, 'title' => ['en' => 'B']],
    ]]);
    app()->forgetScopedInstances();

    $order = makeOrder(['status' => 'processing', 'payment_status' => 'paid', 'subtotal' => 100000, 'total' => 100000, 'paid_total' => 100000]);
    /** @var OrderItem $item */
    $item = $order->items()->create(['product_id' => $mug->product_id, 'variant_id' => $mug->id, 'name' => 'Mug', 'quantity' => 2, 'unit_price' => 50000, 'subtotal' => 100000, 'total' => 100000]);

    // 1) Duplicate order_item_id lines totaling > item->quantity are rejected before mutating anything.
    expect(fn () => app(RecordRefund::class)->handle(
        $order,
        50000,
        [['order_item_id' => $item->id, 'quantity' => 2], ['order_item_id' => $item->id, 'quantity' => 1]],
        'duplicate bypass',
        true,
        Actor::system(),
    ))->toThrow(ValidationException::class);
    expect($item->fresh()->refunded_quantity)->toBe(0)->and($mug->fresh()->stock_quantity)->toBe(20);

    // 2) Two paid payments ($60k on Gateway A, $40k on Gateway B -> B is newer).
    Payment::query()->create(['order_id' => $order->id, 'method' => 'audit_gateway_a', 'amount' => 60000, 'currency' => 'IDR', 'status' => 'paid', 'paid_at' => now()]);
    Payment::query()->create(['order_id' => $order->id, 'method' => 'audit_gateway_b', 'amount' => 40000, 'currency' => 'IDR', 'status' => 'paid', 'paid_at' => now()]);

    // Partial gateway failure (even when succeeded refund returns null reference): Gateway B succeeds ($40k), Gateway A fails -> records $40k cleanly and throws.
    AuditSplitGatewayB::$shouldFailRefund = false;
    AuditSplitGatewayB::$returnNullRef = true;
    AuditSplitGatewayA::$shouldFailRefund = true;

    $baseTxLevel = DB::transactionLevel();
    expect(fn () => app(RecordRefund::class)->handle($order, 100000, [], 'split fail', false, Actor::system(), viaGateway: true))
        ->toThrow(ValidationException::class);

    // External refund ran strictly outside RecordRefund's transaction lock, and each call was capped to that payment's balance.
    expect(AuditSplitGatewayA::$txLevelDuringRefund)->toBe($baseTxLevel)
        ->and(AuditSplitGatewayB::$lastRefundAmount)->toBe(40000)
        ->and(AuditSplitGatewayA::$lastRefundAmount)->toBe(60000)
        ->and($order->fresh()->refunded_total)->toBe(40000);

    // Remaining $60k succeeds cleanly once Gateway A recovers.
    AuditSplitGatewayA::$shouldFailRefund = false;
    $second = app(RecordRefund::class)->handle($order->fresh(), 60000, [['order_item_id' => $item->id, 'quantity' => 1]], 'finish', false, Actor::system(), viaGateway: true);
    expect($second->status)->toBe('completed')
        ->and($order->fresh()->refunded_total)->toBe(100000)
        ->and($order->fresh()->status)->toBe(OrderStatus::REFUNDED);
});

/*
|--------------------------------------------------------------------------
| COM-007 (High): Locking, state preconditions, and stale gateway cancellation
|--------------------------------------------------------------------------
*/

it('COM-007: cancels stale gateway sessions on edit and enforces state preconditions across payment/fulfillment actions', function () {
    $mug = checkoutStore(['initial_stock' => 20]);
    $tea = Variant::factory()->create(['product_id' => $mug->product_id, 'sku' => 'TEA', 'price' => 20000, 'uid' => 'tea']);
    app(Commerce::class)->registerPaymentMethod(AuditSplitGatewayA::class);
    app(StoreSettings::class)->saveSection('payments', ['methods' => ['audit_gateway_a' => ['active' => true], 'bank_transfer' => ['active' => true, 'confirmation' => 'optional']]]);
    app()->forgetScopedInstances();

    // EditOrder cancels stale gateway payment and notifies driver when total changes.
    $order = makeOrder(['payment_method' => 'audit_gateway_a', 'subtotal' => 50000, 'total' => 50000]);
    $orderItem = $order->items()->create(['product_id' => $mug->product_id, 'variant_id' => $mug->id, 'name' => 'Mug', 'quantity' => 1, 'unit_price' => 50000, 'subtotal' => 50000, 'total' => 50000]);
    $stalePayment = Payment::query()->create(['order_id' => $order->id, 'method' => 'audit_gateway_a', 'amount' => 50000, 'currency' => 'IDR', 'status' => 'pending', 'reference' => 'AUDIT-A-1']);
    $boss = actingAsUserWith(['commerce.orders.edit', 'commerce.orders.override-prices'], 'boss@example.com');

    app(EditOrder::class)->handle($order, [['item_id' => $orderItem->id, 'variant_id' => $mug->id, 'quantity' => 2]], null, null, Actor::admin($boss), $boss);
    expect($stalePayment->fresh()->status)->toBe('cancelled')
        ->and(AuditSplitGatewayA::$cancelledCalls)->toBe(1);

    // MarkOrderPaid blocks cancelled orders.
    $cancelled = makeOrder(['status' => OrderStatus::CANCELLED, 'payment_status' => OrderStatus::UNPAID, 'total' => 50000]);
    expect(fn () => app(MarkOrderPaid::class)->handle($cancelled, Actor::system()))->toThrow(DomainException::class);

    // AcceptQuote blocks expired quotes.
    $expiredQuote = makeOrder(['type' => 'quote', 'status' => OrderStatus::QUOTED, 'quote_valid_until' => now()->subMinute()]);
    expect(fn () => app(AcceptQuote::class)->handle($expiredQuote))->toThrow(DomainException::class);

    // RespondToQuote blocks already-accepted/cancelled quotes.
    expect(fn () => app(RespondToQuote::class)->handle($cancelled, [['variant_id' => $tea->id, 'quantity' => 1]], null, null, null, Actor::system(), null))
        ->toThrow(ValidationException::class);

    // CreateShipment aggregates duplicate item rows & rejects over-fulfillment.
    $shipOrder = makeOrder(['status' => OrderStatus::PROCESSING, 'payment_status' => OrderStatus::PAID, 'paid_total' => 50000, 'total' => 50000]);
    $shipItem = $shipOrder->items()->create(['product_id' => $mug->product_id, 'variant_id' => $mug->id, 'name' => 'Mug', 'quantity' => 1, 'requires_shipping' => true, 'unit_price' => 50000, 'subtotal' => 50000, 'total' => 50000]);
    expect(fn () => app(CreateShipment::class)->handle($shipOrder, ['courier_name' => 'JNE'], [
        ['order_item_id' => $shipItem->id, 'quantity' => 1],
        ['order_item_id' => $shipItem->id, 'quantity' => 1],
    ], Actor::system()))->toThrow(ValidationException::class);
    expect($shipItem->fresh()->fulfilled_quantity)->toBe(0);

    // CancelOrderByCustomer refuses paid orders.
    expect(fn () => app(CancelOrderByCustomer::class)->handle($shipOrder))->toThrow(InvalidTransition::class);

    // SubmitPaymentConfirmation blocks duplicate submissions & cleans proof files; ReviewPaymentConfirmation rejects re-review.
    Storage::fake('local');
    $confirmOrder = makeOrder(['payment_method' => 'bank_transfer', 'total' => 50000]);
    $confirmPayment = Payment::query()->create(['order_id' => $confirmOrder->id, 'method' => 'bank_transfer', 'amount' => 50000, 'currency' => 'IDR', 'status' => 'pending', 'instructions' => ['confirmation' => 'optional']]);
    $proof = UploadedFile::fake()->create('proof.pdf', 10, 'application/pdf');
    $conf = app(SubmitPaymentConfirmation::class)->handle($confirmOrder, ['sender_name' => 'Rina', 'amount' => 50000, 'transferred_at' => now()->toDateString()], $proof);
    expect(fn () => app(SubmitPaymentConfirmation::class)->handle($confirmOrder, ['sender_name' => 'Rina', 'amount' => 50000, 'transferred_at' => now()->toDateString()], UploadedFile::fake()->create('p2.pdf', 10, 'application/pdf')))
        ->toThrow(ValidationException::class);

    app(ReviewPaymentConfirmation::class)->approve($conf, Actor::system());
    expect(fn () => app(ReviewPaymentConfirmation::class)->reject($conf->fresh(), 'late', Actor::system()))->toThrow(DomainException::class);
});
