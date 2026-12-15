<?php

declare(strict_types=1);

use Illuminate\Cookie\Middleware\AddQueuedCookiesToResponse;
use Illuminate\Routing\Router;
use Illuminate\Session\Middleware\StartSession;
use Illuminate\Support\Arr;
use Illuminate\Support\Facades\Event;
use Illuminate\Support\Facades\Notification;
use Illuminate\View\Middleware\ShareErrorsFromSession;
use Spatie\Permission\Models\Role;
use Sunrice\Account\Auth\SiteGuard;
use Sunrice\Account\Notifications\LoginCodeNotification;
use Sunrice\Commerce\Cart\CartManager;
use Sunrice\Commerce\Cart\Events\CartItemAdded;
use Sunrice\Commerce\Cart\Events\CartItemRemoved;
use Sunrice\Commerce\Cart\Events\CartItemUpdated;
use Sunrice\Commerce\Cart\LineFeedback;
use Sunrice\Commerce\Catalog\Models\Variant;
use Sunrice\Commerce\Http\Middleware\MergeSessionChanges;
use Sunrice\Commerce\Http\Middleware\ReadOnlySession;
use Sunrice\Commerce\Http\Middleware\SetStoreLocale;
use Sunrice\Commerce\Promotions\PriceRules\PriceRule;
use Sunrice\Commerce\Promotions\Vouchers\Voucher;
use Sunrice\Commerce\Promotions\Vouchers\VoucherLinks;

beforeEach(function () {
    $this->mug = checkoutStore();
    $this->large = Variant::factory()->create([
        'product_id' => $this->mug->product_id,
        'sku' => 'MUG-L',
        'title' => 'Large',
        'price' => 60000,
        'uid' => 'mug-l',
    ]);
});

/**
 * Simulates a concurrent GET /checkout writing `account.intended` to the session
 * handler while a background cart request is in flight.
 */
function simulateConcurrentCheckout(string $sessionId, string $intended): void
{
    $handler = app('session.store')->getHandler();
    $stored = @unserialize((string) $handler->read($sessionId));
    $stored = is_array($stored) ? $stored : [];
    Arr::set($stored, 'account.intended', $intended);
    $handler->write($sessionId, serialize($stored));
}

/** @return array<string, mixed> */
function readRawSession(string $sessionId): array
{
    $stored = @unserialize((string) app('session.store')->getHandler()->read($sessionId));

    return is_array($stored) ? $stored : [];
}

it('preserves account.intended when cart flyout PATCH overlaps with GET /checkout and lands back on checkout after sign-in', function () {
    Notification::fake();
    $cart = cartWith([[$this->mug, 1]]);
    $item = $cart->items()->sole();

    // Prime a real saved session as a shopper browsing the store has.
    $this->get('/cart')->assertOk();
    $session = app('session.store');
    $sessionId = $session->getId();
    $sessionCookie = $session->getName();
    $intended = url('/checkout');

    Event::listen(CartItemUpdated::class, static function () use ($sessionId, $intended): void {
        simulateConcurrentCheckout($sessionId, $intended);
    });

    $response = $this->withCredentials()
        ->withCookie($sessionCookie, $sessionId)
        ->patchJson("/commerce/api/cart/items/{$item->id}?drawer=1&lines=10", ['quantity' => 2])
        ->assertOk()
        ->assertJsonPath('cart.count', 2)
        ->assertCookieMissing($sessionCookie);

    expect($item->fresh()?->quantity)->toBe(2)
        ->and(Arr::get(readRawSession($sessionId), 'account.intended'))->toBe($intended);

    // Completing sign-in with an emailed code lands back on /checkout, not /account.
    $email = 'flyout-patch-race@example.com';
    $this->withCookie($sessionCookie, $sessionId)
        ->post('/account/login/code', ['email' => $email])
        ->assertRedirect('/account/login/code');
    $code = null;
    Notification::assertSentOnDemand(LoginCodeNotification::class, function (LoginCodeNotification $n) use (&$code): bool {
        $code = $n->code;

        return true;
    });
    $this->withCookie($sessionCookie, $sessionId)
        ->post('/account/login/code/check', ['code' => $code])
        ->assertRedirect($intended);
});

it('preserves account.intended when cart flyout DELETE overlaps with GET /checkout', function () {
    $cart = cartWith([[$this->mug, 1], [$this->large, 1]]);
    $item = $cart->items()->where('variant_id', $this->mug->id)->sole();

    $this->get('/cart')->assertOk();
    $session = app('session.store');
    $sessionId = $session->getId();
    $sessionCookie = $session->getName();
    $intended = url('/checkout');

    Event::listen(CartItemRemoved::class, static function () use ($sessionId, $intended): void {
        simulateConcurrentCheckout($sessionId, $intended);
    });

    $response = $this->withCredentials()
        ->withCookie($sessionCookie, $sessionId)
        ->deleteJson("/commerce/api/cart/items/{$item->id}?drawer=1&lines=10")
        ->assertOk()
        ->assertJsonPath('cart.count', 1)
        ->assertCookieMissing($sessionCookie);

    expect(array_column($response->json('track') ?? [], 'event'))->toContain('remove_from_cart')
        ->and($cart->items()->count())->toBe(1)
        ->and(Arr::get(readRawSession($sessionId), 'account.intended'))->toBe($intended);
});

it('preserves account.intended when AJAX add to cart overlaps with GET /checkout', function () {
    $cart = cartWith([[$this->mug, 1]]);

    $this->get('/cart')->assertOk();
    $session = app('session.store');
    $sessionId = $session->getId();
    $sessionCookie = $session->getName();
    $intended = url('/checkout');

    Event::listen(CartItemAdded::class, static function () use ($sessionId, $intended): void {
        simulateConcurrentCheckout($sessionId, $intended);
    });

    $response = $this->withCredentials()
        ->withCookie($sessionCookie, $sessionId)
        ->postJson('/commerce/api/cart/items', ['variant' => $this->large->id, 'quantity' => 1])
        ->assertOk()
        ->assertJsonPath('cart.count', 2)
        ->assertCookieMissing($sessionCookie);

    expect(array_column($response->json('track') ?? [], 'event'))->toContain('add_to_cart')
        ->and($cart->items()->count())->toBe(2)
        ->and(Arr::get(readRawSession($sessionId), 'account.intended'))->toBe($intended);
});

it('preserves account.intended on cart page in-place quantity (including now() line feedback), remove and voucher requests', function () {
    $this->mug->forceFill(['stock_quantity' => 2])->save();
    $cart = cartWith([[$this->mug, 1], [$this->large, 1]]);
    $mugItem = $cart->items()->where('variant_id', $this->mug->id)->sole();
    $largeItem = $cart->items()->where('variant_id', $this->large->id)->sole();

    Voucher::query()->create([
        'code' => 'HEMAT10',
        'name' => 'Hemat 10%',
        'type' => 'percent',
        'value' => 1000,
        'active' => true,
        'automatic' => false,
    ]);

    $this->get('/cart')->assertOk();
    $session = app('session.store');
    $sessionId = $session->getId();
    $sessionCookie = $session->getName();
    $intended = url('/checkout');

    // 1. In-place PATCH that triggers session()->now(LineFeedback::SESSION_KEY, ...) due to stock cap.
    Event::listen(CartItemUpdated::class, static function () use ($sessionId, $intended): void {
        simulateConcurrentCheckout($sessionId, $intended);
    });
    $this->withCredentials()
        ->withCookie($sessionCookie, $sessionId)
        ->patchJson("/cart/items/{$mugItem->id}", ['quantity' => 5])
        ->assertOk()
        ->assertJsonPath('line.code', 'out_of_stock')
        ->assertCookieMissing($sessionCookie);
    expect($mugItem->fresh()?->quantity)->toBe(2)
        ->and(Arr::get(readRawSession($sessionId), 'account.intended'))->toBe($intended);

    // 2. In-place DELETE on /cart/items/{item}.
    Event::listen(CartItemRemoved::class, static function () use ($sessionId, $intended): void {
        simulateConcurrentCheckout($sessionId, $intended);
    });
    $this->withCredentials()
        ->withCookie($sessionCookie, $sessionId)
        ->deleteJson("/cart/items/{$largeItem->id}")
        ->assertOk()
        ->assertCookieMissing($sessionCookie);
    expect(Arr::get(readRawSession($sessionId), 'account.intended'))->toBe($intended);

    // 3. In-place voucher apply & remove on /cart/vouchers and /commerce/api/cart/vouchers.
    $this->withCredentials()
        ->withCookie($sessionCookie, $sessionId)
        ->postJson('/cart/vouchers', ['code' => 'HEMAT10'])
        ->assertOk()
        ->assertCookieMissing($sessionCookie);
    expect($cart->fresh()?->vouchers)->toContain('HEMAT10')
        ->and(Arr::get(readRawSession($sessionId), 'account.intended'))->toBe($intended);

    $this->withCredentials()
        ->withCookie($sessionCookie, $sessionId)
        ->deleteJson('/cart/vouchers/HEMAT10')
        ->assertOk()
        ->assertCookieMissing($sessionCookie);
    expect($cart->fresh()?->vouchers ?? [])->not->toContain('HEMAT10')
        ->and(Arr::get(readRawSession($sessionId), 'account.intended'))->toBe($intended);

    $this->withCredentials()
        ->withCookie($sessionCookie, $sessionId)
        ->postJson('/commerce/api/cart/vouchers', ['code' => 'HEMAT10'])
        ->assertOk()
        ->assertCookieMissing($sessionCookie);
    expect($cart->fresh()?->vouchers)->toContain('HEMAT10')
        ->and(Arr::get(readRawSession($sessionId), 'account.intended'))->toBe($intended);

    $this->withCredentials()
        ->withCookie($sessionCookie, $sessionId)
        ->deleteJson('/commerce/api/cart/vouchers/HEMAT10')
        ->assertOk()
        ->assertCookieMissing($sessionCookie);
    expect($cart->fresh()?->vouchers ?? [])->not->toContain('HEMAT10')
        ->and(Arr::get(readRawSession($sessionId), 'account.intended'))->toBe($intended);
});

it('serves GET /commerce/api/cart read-only without clobbering account.intended while keeping group prices and locale', function () {
    Notification::fake();
    PriceRule::query()->create([
        'name' => 'Trade',
        'audience' => 'roles',
        'roles' => ['Trade'],
        'tiers' => [['min_qty' => 1, 'type' => 'percent_off', 'value' => 2000]],
    ]);

    // Sign in through the real code flow so auth lives in the session handler.
    $email = 'drawer-trade@example.com';
    $this->post('/account/login/code', ['email' => $email])->assertRedirect('/account/login/code');
    $code = null;
    Notification::assertSentOnDemand(LoginCodeNotification::class, function (LoginCodeNotification $n) use (&$code): bool {
        $code = $n->code;

        return true;
    });
    $this->post('/account/login/code/check', ['code' => $code])->assertRedirect();
    $user = SiteGuard::get()->user();
    expect($user)->not->toBeNull();
    $user->assignRole(Role::findOrCreate('Trade', 'web'));

    cartWith([[$this->mug, 1]]);
    $session = app('session.store');
    $sessionCookie = $session->getName();
    $sessionId = $session->getId();
    $intended = url('/checkout');
    simulateConcurrentCheckout($sessionId, $intended);

    // Clear in-memory auth so ReadOnlySession must load the customer from the session cookie.
    SiteGuard::get()->forgetUser();
    app()->forgetScopedInstances();

    $response = $this->withCredentials()
        ->withCookie($sessionCookie, $sessionId)
        ->getJson('/en/commerce/api/cart?drawer=1&lines=10')
        ->assertOk()
        ->assertCookieMissing($sessionCookie)
        ->assertJsonPath('cart.lines.0.unit_price.amount', 40000);

    expect(app()->getLocale())->toBe('en')
        ->and($response->json('drawer.body'))->toBeString()
        ->and(Arr::get(readRawSession($sessionId), 'account.intended'))->toBe($intended);
});

it('merges legitimate session writes (pending voucher cleanup) without overwriting concurrent account.intended', function () {
    Voucher::query()->create([
        'code' => 'MIN100',
        'name' => 'Min 100k',
        'type' => 'fixed',
        'value' => 10000,
        'min_subtotal' => 100000,
        'active' => true,
        'automatic' => false,
    ]);

    // Visit a page with ?voucher=MIN100 on an empty cart so the code is stored in the session.
    $this->get('/cart?voucher=MIN100')->assertRedirect('/cart');
    $session = app('session.store');
    $sessionId = $session->getId();
    $sessionCookie = $session->getName();
    expect(Arr::get(readRawSession($sessionId), VoucherLinks::SESSION_KEY))->toBe('MIN100');

    // Add 1 mug (50,000 < 100,000 min spend): voucher stays pending.
    $cart = cartWith([[$this->mug, 1]]);
    $item = $cart->items()->sole();

    $intended = url('/checkout');
    Event::listen(CartItemUpdated::class, static function () use ($sessionId, $intended): void {
        simulateConcurrentCheckout($sessionId, $intended);
    });

    // Updating quantity to 2 (100,000) triggers ApplyPendingVoucher, which applies MIN100
    // and forgets commerce.pending_voucher from the session.
    $this->withCredentials()
        ->withCookie($sessionCookie, $sessionId)
        ->patchJson("/commerce/api/cart/items/{$item->id}?drawer=1", ['quantity' => 2])
        ->assertOk();

    $after = readRawSession($sessionId);
    expect($cart->fresh()?->vouchers)->toContain('MIN100')
        ->and(Arr::get($after, VoucherLinks::SESSION_KEY))->toBeNull()
        ->and(Arr::get($after, 'account.intended'))->toBe($intended);
});

it('creates and persists a new guest session and cart cookie when adding to cart without an existing session', function () {
    $sessionCookie = app('session.store')->getName();
    $cartCookie = app(CartManager::class)->cookieName();

    $response = $this->postJson('/commerce/api/cart/items', ['variant' => $this->mug->id, 'quantity' => 1])
        ->assertOk()
        ->assertJsonPath('cart.count', 1)
        ->assertCookie($cartCookie);

    $sessionId = app('session.store')->getId();
    $stored = readRawSession($sessionId);
    expect($stored)->toHaveKey('_token')
        ->and($stored['_token'])->toBeString()->not->toBeEmpty();
});

it('keeps non-JS cart form flash feedback working while preserving concurrent account.intended', function () {
    $cart = cartWith([[$this->mug, 1]]);
    $item = $cart->items()->sole();

    $this->get('/cart')->assertOk();
    $session = app('session.store');
    $sessionId = $session->getId();
    $sessionCookie = $session->getName();
    $intended = url('/checkout');

    Event::listen(CartItemUpdated::class, static function () use ($sessionId, $intended): void {
        simulateConcurrentCheckout($sessionId, $intended);
    });

    $this->withCredentials()
        ->withCookie($sessionCookie, $sessionId)
        ->patch("/cart/items/{$item->id}", ['quantity' => 3])
        ->assertRedirect(url('/cart').'#cart-line-'.$item->id);

    $after = readRawSession($sessionId);
    expect(Arr::get($after, LineFeedback::SESSION_KEY.'.code'))->toBe('updated')
        ->and(Arr::get($after, 'account.intended'))->toBe($intended);
});

it('places MergeSessionChanges and ReadOnlySession in StartSession priority slot on cart routes', function () {
    $router = app(Router::class);

    $readOnlyRoute = $router->getRoutes()->getByName('commerce.api.cart');
    $readOnlyStack = $router->gatherRouteMiddleware($readOnlyRoute);
    expect($readOnlyStack)->not->toContain(StartSession::class)
        ->and(array_search(ReadOnlySession::class, $readOnlyStack, true))
        ->toBe(array_search(AddQueuedCookiesToResponse::class, $readOnlyStack, true) + 1)
        ->and(array_search(ReadOnlySession::class, $readOnlyStack, true))
        ->toBeLessThan(array_search(SetStoreLocale::class, $readOnlyStack, true));

    foreach ([
        'commerce.api.cart.add',
        'commerce.api.cart.update',
        'commerce.api.cart.remove',
        'commerce.api.cart.voucher',
        'commerce.api.cart.voucher.remove',
        'commerce.cart.update',
        'commerce.cart.remove',
        'commerce.cart.voucher',
        'commerce.cart.voucher.remove',
    ] as $name) {
        $route = $router->getRoutes()->getByName($name);
        $stack = $router->gatherRouteMiddleware($route);

        expect($stack)->not->toContain(StartSession::class)
            ->and(array_search(MergeSessionChanges::class, $stack, true))
            ->toBe(array_search(AddQueuedCookiesToResponse::class, $stack, true) + 1)
            ->and(array_search(MergeSessionChanges::class, $stack, true))
            ->toBeLessThan(array_search(ShareErrorsFromSession::class, $stack, true))
            ->and(array_search(MergeSessionChanges::class, $stack, true))
            ->toBeLessThan(array_search(SetStoreLocale::class, $stack, true));
    }
});
