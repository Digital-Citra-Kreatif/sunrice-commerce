<?php

declare(strict_types=1);

use Illuminate\Contracts\Auth\Authenticatable;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Foundation\Http\Middleware\ValidateCsrfToken;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;
use Sunrice\Admin\Security\AccountGuard;
use Sunrice\Commerce\Commerce;
use Sunrice\Commerce\Storefront\PageCache;

beforeEach(function () {
    $this->withoutMiddleware(ValidateCsrfToken::class);
    checkoutStore();
    // Pending and unpaid: the customer may pay and cancel it.
    $this->order = makeOrder(['payment_method' => 'test_transfer', 'meta' => ['whatsapp_url' => 'https://wa.me/62811']]);
    $this->owner = actAsOwnerOf($this->order);
    auth('account')->logout();
});

it('shows staff who may view orders the customer\'s order page, read-only, with a way back', function () {
    // The customer's own page: pay, cancel, WhatsApp.
    auth('account')->setUser($this->owner);
    $this->get("/order/{$this->order->order_key}")->assertOk()
        ->assertSee('commerce-order__cancel', false)->assertSee("/order/{$this->order->order_key}/pay", false)->assertSee('https://wa.me/62811', false)
        ->assertDontSee('data-commerce-staff-preview', false);
    auth('account')->logout();

    $staff = actingAsUserWith(['commerce.orders.view']);
    $response = $this->get("/order/{$this->order->order_key}")->assertOk()
        ->assertSee('data-commerce-staff-preview', false)
        ->assertSee(__('commerce::storefront.staff_preview.title'))
        ->assertSee(route('sunrice.admin.commerce.orders.show', ['order' => $this->order->id]), false)
        ->assertSee($this->order->displayNumber())
        ->assertDontSee('commerce-order__cancel', false)
        ->assertDontSee("/order/{$this->order->order_key}/pay", false)
        ->assertDontSee('https://wa.me/62811', false)
        ->assertDontSee("/order/{$this->order->order_key}/invoice", false) // the invoice needs commerce.documents.view, as in the admin
        ->assertHeader('X-Robots-Tag', 'noindex, nofollow');
    expect($response->headers->get('Cache-Control'))->toContain('no-store')->toContain('private');
    // Not signed in as the customer: no shop session is made.
    expect(auth('account')->check())->toBeFalse()->and(auth('web')->id())->toBe($staff->id);
});

it('says so in English and Indonesian', function () {
    app()->setLocale('en');
    expect(__('commerce::storefront.staff_preview.title'))->toBe('Staff preview — this is what the customer sees');
    app()->setLocale('id');
    expect(__('commerce::storefront.staff_preview.title'))->toBe('Pratinjau staf — ini yang dilihat pelanggan')
        ->and(__('commerce::storefront.staff_preview.back'))->toBe('Kembali ke pesanan');
});

it('opens the invoice for staff who may see documents', function () {
    actingAsUserWith(['commerce.orders.view']);
    $this->get("/order/{$this->order->order_key}/invoice")->assertNotFound();

    actingAsUserWith(['commerce.orders.view', 'commerce.documents.view'], 'docs@example.com');
    $this->get("/order/{$this->order->order_key}")->assertOk()->assertSee("/order/{$this->order->order_key}/invoice", false);
    $this->get("/order/{$this->order->order_key}/invoice")->assertOk()->assertHeader('Content-Type', 'application/pdf');
});

it('previews a quote without its accept and decline buttons', function () {
    $quote = makeOrder(['type' => 'quote', 'status' => 'quoted', 'number' => null, 'quote_number' => 'Q-9', 'user_id' => $this->owner->id]);
    actingAsUserWith(['commerce.orders.view']);

    $this->get("/order/{$quote->order_key}")->assertRedirect($quote->url());
    $this->get("/quote/{$quote->order_key}")->assertOk()->assertSee('data-commerce-staff-preview', false)
        ->assertDontSee("/quote/{$quote->order_key}/accept", false)->assertDontSee("/quote/{$quote->order_key}/decline", false);
});

it('never acts as the customer: every action refuses staff', function () {
    $quote = makeOrder(['type' => 'quote', 'status' => 'quoted', 'number' => null, 'quote_number' => 'Q-8', 'user_id' => $this->owner->id]);
    actingAsSuperAdmin();
    $key = $this->order->order_key;

    foreach ([
        $this->post("/order/{$key}/cancel"),
        $this->post("/order/{$key}/pay", ['payment_method' => 'test_transfer']),
        $this->get("/order/{$key}/pay"),
        $this->post("/quote/{$quote->order_key}/accept"),
        $this->post("/quote/{$quote->order_key}/decline"),
        $this->get("/confirm-payment?order={$key}"),
        $this->post('/confirm-payment', ['order' => $key]),
    ] as $response) {
        expect($response->status())->toBeIn([302, 404])
            ->and($response->headers->get('Location'))->toBeIn([null, url('/account/login')]);
    }
    expect($this->order->fresh()->status)->toBe('pending')
        ->and($quote->fresh()->status)->toBe('quoted')
        ->and(auth('account')->check())->toBeFalse();
});

it('gives staff who may not see orders, or not this one, no page', function () {
    actingAsUserWith(['commerce.dashboard.view']);
    $this->get("/order/{$this->order->order_key}")->assertNotFound();

    // A branch's staff see their branch's orders only, here as in the admin.
    app(Commerce::class)->scopeAdminOrders(function (Builder $orders, Authenticatable $user): void {
        $orders->where('meta->branch', 'JKT');
    });
    actingAsUserWith(['commerce.orders.view'], 'branch@example.com');
    $this->get("/order/{$this->order->order_key}")->assertNotFound();
    $mine = makeOrder(['meta' => ['branch' => 'JKT'], 'user_id' => $this->owner->id]);
    $this->get("/order/{$mine->order_key}")->assertOk()->assertSee('data-commerce-staff-preview', false);
});

it('gives a locked staff account no preview', function () {
    $staff = actingAsUserWith(['commerce.orders.view']);
    app(AccountGuard::class)->lock($staff);

    $this->get("/order/{$this->order->order_key}")->assertNotFound();
});

it('keeps the customer\'s side as it was', function () {
    // A visitor signs in first.
    $this->get("/order/{$this->order->order_key}")->assertRedirect('/account/login');
    $this->get("/order/{$this->order->order_key}/invoice")->assertRedirect('/account/login');

    // Another account: not found.
    buyer('other@example.com', 'Other');
    $this->get("/order/{$this->order->order_key}")->assertNotFound();
    auth('account')->logout();

    // The owner, also signed in to the admin: their own page, not a preview.
    actingAsUserWith(['commerce.orders.view'], 'staff-owner@example.com');
    auth('account')->setUser($this->owner);
    $this->get("/order/{$this->order->order_key}")->assertOk()->assertDontSee('data-commerce-staff-preview', false)
        ->assertSee('commerce-order__cancel', false);
});

it('never keeps the preview in the full-page cache', function () {
    actingAsUserWith(['commerce.orders.view']);
    $this->get("/order/{$this->order->order_key}")->assertOk();

    $request = Request::create("/order/{$this->order->order_key}");
    $request->setRouteResolver(fn () => Route::getRoutes()->match($request));
    expect(PageCache::cacheable($request, null))->toBeFalse();
});

it('needs a 40-character key', function () {
    actingAsUserWith(['commerce.orders.view']);
    $this->get('/order/short')->assertNotFound();
    $this->get('/order/'.str_repeat('x', 40))->assertNotFound();
});
