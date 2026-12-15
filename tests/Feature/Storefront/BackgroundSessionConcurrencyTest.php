<?php

declare(strict_types=1);

use Illuminate\Cookie\Middleware\AddQueuedCookiesToResponse;
use Illuminate\Routing\Events\ResponsePrepared;
use Illuminate\Routing\Router;
use Illuminate\Session\Middleware\StartSession;
use Illuminate\Support\Arr;
use Illuminate\Support\Facades\Event;
use Illuminate\Support\Facades\Notification;
use Illuminate\View\Middleware\ShareErrorsFromSession;
use Spatie\Permission\Models\Role;
use Sunrice\Account\Auth\SiteGuard;
use Sunrice\Account\Notifications\LoginCodeNotification;
use Sunrice\Commerce\Cart\CompareList;
use Sunrice\Commerce\Catalog\Models\Product;
use Sunrice\Commerce\Catalog\Models\Variant;
use Sunrice\Commerce\Contracts\ReverseGeocoder;
use Sunrice\Commerce\Http\Middleware\MergeSessionChanges;
use Sunrice\Commerce\Http\Middleware\ReadOnlySession;
use Sunrice\Commerce\Http\Middleware\SetStoreLocale;
use Sunrice\Commerce\Promotions\FlashSales\FlashSale;
use Sunrice\Commerce\Promotions\PriceRules\PriceRule;
use Sunrice\Commerce\Promotions\Vouchers\Voucher;
use Sunrice\Commerce\Reviews\Models\Review;
use Sunrice\Commerce\Wishlist\WishlistManager;

beforeEach(function () {
    $this->mug = checkoutStore();
    $secondEntry = publishProduct([
        'variants' => [['id' => 'plate', 'sku' => 'PLATE-1', 'price' => 40000, 'stock_quantity' => 5]],
    ], title: 'Plate');
    $this->plateProduct = Product::query()->where('entry_id', $secondEntry->id)->sole();
    $this->plate = Variant::query()->where('product_id', $this->plateProduct->id)->sole();
});

function writeConcurrentSessionKey(string $sessionId, string $key, mixed $value): void
{
    $handler = app('session.store')->getHandler();
    $stored = @unserialize((string) $handler->read($sessionId));
    $stored = is_array($stored) ? $stored : [];
    Arr::set($stored, $key, $value);
    $handler->write($sessionId, serialize($stored));
}

/** @return array<string, mixed> */
function readConcurrentRawSession(string $sessionId): array
{
    $stored = @unserialize((string) app('session.store')->getHandler()->read($sessionId));

    return is_array($stored) ? $stored : [];
}

function primeGuestSession($test): array
{
    $test->get('/cart')->assertOk();
    $session = app('session.store');

    return [$session->getName(), $session->getId()];
}

function signInCustomer($test, string $email): array
{
    Notification::fake();
    $test->post('/account/login/code', ['email' => $email])->assertRedirect('/account/login/code');
    $code = null;
    Notification::assertSentOnDemand(LoginCodeNotification::class, function (LoginCodeNotification $n) use (&$code): bool {
        $code = $n->code;

        return true;
    });
    $test->post('/account/login/code/check', ['code' => $code])->assertRedirect();
    $session = app('session.store');

    return [$session->getName(), $session->getId()];
}

it('preserves account.intended when POST /wishlist/items overlaps with GET /checkout and lands on checkout after sign-in', function () {
    Notification::fake();
    cartWith([[$this->mug, 1]]);
    [$sessionCookie, $sessionId] = primeGuestSession($this);
    $intended = url('/checkout');

    $injected = false;
    Event::listen(ResponsePrepared::class, static function () use (&$injected, $sessionId, $intended): void {
        if ($injected) {
            return;
        }
        $injected = true;
        writeConcurrentSessionKey($sessionId, 'account.intended', $intended);
    });

    $response = $this->withCredentials()
        ->withCookie($sessionCookie, $sessionId)
        ->postJson('/wishlist/items', ['product' => $this->mug->product_id])
        ->assertOk()
        ->assertJsonPath('count', 1)
        ->assertCookie(WishlistManager::COOKIE);

    expect($injected)->toBeTrue()
        ->and(Arr::get(readConcurrentRawSession($sessionId), 'account.intended'))->toBe($intended);
    $response->assertCookieMissing($sessionCookie);

    // Completing sign-in lands back on /checkout, not /account.
    $this->withCookie($sessionCookie, $sessionId)
        ->post('/account/login/code', ['email' => 'wishlist-race@example.com'])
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

it('preserves account.intended when DELETE /wishlist/items/{product} and POST /wishlist/share overlap with GET /checkout', function () {
    [$sessionCookie, $sessionId] = primeGuestSession($this);
    $add = $this->withCredentials()
        ->withCookie($sessionCookie, $sessionId)
        ->postJson('/wishlist/items', ['product' => $this->mug->product_id])
        ->assertOk();
    $wishlistToken = $add->getCookie(WishlistManager::COOKIE, false)?->getValue();
    expect($wishlistToken)->toBeString()->not->toBeEmpty();

    $intended = url('/checkout');

    // 1. POST /wishlist/share
    $injected = false;
    Event::listen(ResponsePrepared::class, static function () use (&$injected, $sessionId, $intended): void {
        if ($injected) {
            return;
        }
        $injected = true;
        writeConcurrentSessionKey($sessionId, 'account.intended', $intended);
    });

    $shareResponse = $this->withCredentials()
        ->withCookie($sessionCookie, $sessionId)
        ->withCookie(WishlistManager::COOKIE, (string) $wishlistToken)
        ->postJson('/wishlist/share', ['on' => true])
        ->assertOk()
        ->assertJsonPath('shared', true);

    expect($injected)->toBeTrue()
        ->and(Arr::get(readConcurrentRawSession($sessionId), 'account.intended'))->toBe($intended);
    $shareResponse->assertCookieMissing($sessionCookie);

    // 2. DELETE /wishlist/items/{product}
    $injectedRemove = false;
    Event::listen(ResponsePrepared::class, static function () use (&$injectedRemove, $sessionId, $intended): void {
        if ($injectedRemove) {
            return;
        }
        $injectedRemove = true;
        writeConcurrentSessionKey($sessionId, 'account.intended', $intended);
    });

    $removeResponse = $this->withCredentials()
        ->withCookie($sessionCookie, $sessionId)
        ->withCookie(WishlistManager::COOKIE, (string) $wishlistToken)
        ->deleteJson("/wishlist/items/{$this->mug->product_id}")
        ->assertOk()
        ->assertJsonPath('count', 0);

    expect($injectedRemove)->toBeTrue()
        ->and(Arr::get(readConcurrentRawSession($sessionId), 'account.intended'))->toBe($intended);
    $removeResponse->assertCookieMissing($sessionCookie);
});

it('preserves account.intended while saving commerce.compare on POST and DELETE /compare/items', function () {
    [$sessionCookie, $sessionId] = primeGuestSession($this);
    $intended = url('/checkout');

    // 1. POST /compare/items writes commerce.compare to the session and must merge without erasing account.intended.
    $injectedAdd = false;
    Event::listen(ResponsePrepared::class, static function () use (&$injectedAdd, $sessionId, $intended): void {
        if ($injectedAdd) {
            return;
        }
        $injectedAdd = true;
        writeConcurrentSessionKey($sessionId, 'account.intended', $intended);
    });

    $this->withCredentials()
        ->withCookie($sessionCookie, $sessionId)
        ->postJson('/compare/items', ['product' => $this->mug->product_id])
        ->assertOk()
        ->assertJsonPath('count', 1);

    $afterAdd = readConcurrentRawSession($sessionId);
    expect($injectedAdd)->toBeTrue()
        ->and(Arr::get($afterAdd, CompareList::KEY))->toBe([$this->mug->product_id])
        ->and(Arr::get($afterAdd, 'account.intended'))->toBe($intended);

    // 2. DELETE /compare/items/{product} updates commerce.compare and must preserve concurrent account.intended.
    $intended2 = url('/checkout?step=2');
    $injectedRemove = false;
    Event::listen(ResponsePrepared::class, static function () use (&$injectedRemove, $sessionId, $intended2): void {
        if ($injectedRemove) {
            return;
        }
        $injectedRemove = true;
        writeConcurrentSessionKey($sessionId, 'account.intended', $intended2);
    });

    $this->withCredentials()
        ->withCookie($sessionCookie, $sessionId)
        ->deleteJson("/compare/items/{$this->mug->product_id}")
        ->assertOk()
        ->assertJsonPath('count', 0);

    $afterRemove = readConcurrentRawSession($sessionId);
    expect($injectedRemove)->toBeTrue()
        ->and(Arr::get($afterRemove, CompareList::KEY))->toBe([])
        ->and(Arr::get($afterRemove, 'account.intended'))->toBe($intended2);
});

it('serves GET /reviews/{product}/list read-only without clobbering account.intended', function () {
    Review::query()->create([
        'product_id' => $this->mug->product_id,
        'name' => 'Budi',
        'rating' => 5,
        'body' => 'Great ceramic mug.',
        'status' => 'approved',
    ]);

    [$sessionCookie, $sessionId] = primeGuestSession($this);
    $intended = url('/checkout');

    $injected = false;
    Event::listen(ResponsePrepared::class, static function () use (&$injected, $sessionId, $intended): void {
        if ($injected) {
            return;
        }
        $injected = true;
        writeConcurrentSessionKey($sessionId, 'account.intended', $intended);
    });

    $response = $this->withCredentials()
        ->withCookie($sessionCookie, $sessionId)
        ->get("/en/reviews/{$this->mug->product_id}/list")
        ->assertOk()
        ->assertSee('Great ceramic mug.');

    expect($injected)->toBeTrue()
        ->and(app()->getLocale())->toBe('en')
        ->and(Arr::get(readConcurrentRawSession($sessionId), 'account.intended'))->toBe($intended);
    $response->assertCookieMissing($sessionCookie);

    // First-time anonymous visitor without a session cookie gets no session cookie back.
    $this->get("/reviews/{$this->mug->product_id}/list")
        ->assertOk()
        ->assertCookieMissing($sessionCookie);
});

it('preserves account.intended when POST /flash-sale/{sale}/remind overlaps with GET /checkout', function () {
    config(['honeypot.enabled' => false]);
    $sale = FlashSale::query()->create([
        'name' => 'Upcoming Sale',
        'slug' => 'upcoming-sale',
        'active' => true,
        'show_teaser' => true,
        'starts_at' => now()->addHour(),
        'ends_at' => now()->addHours(3),
    ]);

    [$sessionCookie, $sessionId] = primeGuestSession($this);
    $intended = url('/checkout');

    $injected = false;
    Event::listen(ResponsePrepared::class, static function () use (&$injected, $sessionId, $intended): void {
        if ($injected) {
            return;
        }
        $injected = true;
        writeConcurrentSessionKey($sessionId, 'account.intended', $intended);
    });

    $response = $this->withCredentials()
        ->withCookie($sessionCookie, $sessionId)
        ->postJson("/flash-sale/{$sale->id}/remind", ['email' => 'remind@example.com'])
        ->assertOk();

    expect($injected)->toBeTrue()
        ->and(Arr::get(readConcurrentRawSession($sessionId), 'account.intended'))->toBe($intended);
    $response->assertCookieMissing($sessionCookie);
});

it('preserves account.intended when POST /stock-alerts overlaps with GET /checkout', function () {
    config(['honeypot.enabled' => false]);
    $this->mug->forceFill(['stock_quantity' => 0])->save();

    [$sessionCookie, $sessionId] = primeGuestSession($this);
    $intended = url('/checkout');

    $injected = false;
    Event::listen(ResponsePrepared::class, static function () use (&$injected, $sessionId, $intended): void {
        if ($injected) {
            return;
        }
        $injected = true;
        writeConcurrentSessionKey($sessionId, 'account.intended', $intended);
    });

    $response = $this->withCredentials()
        ->withCookie($sessionCookie, $sessionId)
        ->postJson('/stock-alerts', ['variant' => $this->mug->id, 'email' => 'alert@example.com'])
        ->assertOk();

    expect($injected)->toBeTrue()
        ->and(Arr::get(readConcurrentRawSession($sessionId), 'account.intended'))->toBe($intended);
    $response->assertCookieMissing($sessionCookie);
});

it('preserves concurrent session writes on checkout/refresh, checkout/voucher and checkout/location', function () {
    Voucher::query()->create([
        'code' => 'CHECKOUT10',
        'name' => 'Checkout 10%',
        'type' => 'percent',
        'value' => 1000,
        'active' => true,
        'automatic' => false,
    ]);

    PriceRule::query()->create([
        'name' => 'Trade',
        'audience' => 'roles',
        'roles' => ['Trade'],
        'tiers' => [['min_qty' => 1, 'type' => 'percent_off', 'value' => 2000]],
    ]);

    [$sessionCookie, $sessionId] = signInCustomer($this, 'checkout-bg@example.com');
    $user = SiteGuard::get()->user();
    expect($user)->not->toBeNull();
    $user->assignRole(Role::findOrCreate('Trade', 'web'));

    cartWith([[$this->mug, 1]]);
    SiteGuard::get()->forgetUser();
    app()->forgetScopedInstances();

    // 1. POST /checkout/refresh (keeps signed-in customer's Trade group price: 50,000 -> 40,000)
    $injectedRefresh = false;
    Event::listen(ResponsePrepared::class, static function () use (&$injectedRefresh, $sessionId): void {
        if ($injectedRefresh) {
            return;
        }
        $injectedRefresh = true;
        writeConcurrentSessionKey($sessionId, 'concurrent.marker', 'from-other-request');
    });

    $refreshResponse = $this->withCredentials()
        ->withCookie($sessionCookie, $sessionId)
        ->postJson('/checkout/refresh', ['fulfilment' => 'shipping'])
        ->assertOk()
        ->assertJsonPath('totals.subtotal.amount', 40000);

    expect($injectedRefresh)->toBeTrue()
        ->and(Arr::get(readConcurrentRawSession($sessionId), 'concurrent.marker'))->toBe('from-other-request');
    $refreshResponse->assertCookieMissing($sessionCookie);

    // 2. POST /checkout/voucher
    $injectedVoucher = false;
    Event::listen(ResponsePrepared::class, static function () use (&$injectedVoucher, $sessionId): void {
        if ($injectedVoucher) {
            return;
        }
        $injectedVoucher = true;
        writeConcurrentSessionKey($sessionId, 'concurrent.voucher_marker', 'kept');
    });

    $voucherResponse = $this->withCredentials()
        ->withCookie($sessionCookie, $sessionId)
        ->postJson('/checkout/voucher', ['voucher_code' => 'CHECKOUT10'])
        ->assertOk();

    expect($injectedVoucher)->toBeTrue()
        ->and(Arr::get(readConcurrentRawSession($sessionId), 'concurrent.voucher_marker'))->toBe('kept');
    $voucherResponse->assertCookieMissing($sessionCookie);

    // 3. POST /checkout/location
    app()->instance(ReverseGeocoder::class, new class implements ReverseGeocoder
    {
        public function available(): bool
        {
            return true;
        }

        public function reverse(float $latitude, float $longitude, float $accuracy): ?array
        {
            return [];
        }
    });

    $injectedLocation = false;
    Event::listen(ResponsePrepared::class, static function () use (&$injectedLocation, $sessionId): void {
        if ($injectedLocation) {
            return;
        }
        $injectedLocation = true;
        writeConcurrentSessionKey($sessionId, 'concurrent.location_marker', 'kept');
    });

    $locationResponse = $this->withCredentials()
        ->withCookie($sessionCookie, $sessionId)
        ->postJson('/checkout/location', ['latitude' => -6.2, 'longitude' => 106.8, 'accuracy' => 15])
        ->assertOk();

    expect($injectedLocation)->toBeTrue()
        ->and(Arr::get(readConcurrentRawSession($sessionId), 'concurrent.location_marker'))->toBe('kept');
    $locationResponse->assertCookieMissing($sessionCookie);
});

it('keeps non-JS form flash feedback working on wishlist, compare, flash-sale remind and stock-alerts while preserving account.intended', function () {
    config(['honeypot.enabled' => false]);
    $this->mug->forceFill(['stock_quantity' => 0])->save();
    $sale = FlashSale::query()->create([
        'name' => 'Non-JS Sale',
        'slug' => 'non-js-sale',
        'active' => true,
        'show_teaser' => true,
        'starts_at' => now()->addHour(),
        'ends_at' => now()->addHours(3),
    ]);

    [$sessionCookie, $sessionId] = primeGuestSession($this);
    $intended = url('/checkout');

    $armed = false;
    Event::listen(ResponsePrepared::class, static function () use (&$armed, $sessionId, $intended): void {
        if (! $armed) {
            return;
        }
        $armed = false;
        writeConcurrentSessionKey($sessionId, 'account.intended', $intended);
    });

    $armed = true;
    $this->withCredentials()
        ->withCookie($sessionCookie, $sessionId)
        ->post('/wishlist/items', ['product' => $this->mug->product_id])
        ->assertRedirect();
    $raw = readConcurrentRawSession($sessionId);
    expect($armed)->toBeFalse()
        ->and(Arr::get($raw, 'commerce.success'))->toBeString()->not->toBeEmpty()
        ->and(Arr::get($raw, 'account.intended'))->toBe($intended);

    $armed = true;
    $this->withCredentials()
        ->withCookie($sessionCookie, $sessionId)
        ->post('/compare/items', ['product' => $this->mug->product_id])
        ->assertRedirect();
    $raw = readConcurrentRawSession($sessionId);
    expect($armed)->toBeFalse()
        ->and(Arr::get($raw, CompareList::KEY))->toBe([$this->mug->product_id])
        ->and(Arr::get($raw, 'commerce.success'))->toBeString()->not->toBeEmpty()
        ->and(Arr::get($raw, 'account.intended'))->toBe($intended);

    $armed = true;
    $this->withCredentials()
        ->withCookie($sessionCookie, $sessionId)
        ->post("/flash-sale/{$sale->id}/remind", ['email' => 'nonjs-remind@example.com'])
        ->assertRedirect();
    $raw = readConcurrentRawSession($sessionId);
    expect($armed)->toBeFalse()
        ->and(Arr::get($raw, 'commerce.success'))->toBeString()->not->toBeEmpty()
        ->and(Arr::get($raw, 'account.intended'))->toBe($intended);

    $armed = true;
    $this->withCredentials()
        ->withCookie($sessionCookie, $sessionId)
        ->post('/stock-alerts', ['variant' => $this->mug->id, 'email' => 'nonjs-alert@example.com'])
        ->assertRedirect();
    $raw = readConcurrentRawSession($sessionId);
    expect($armed)->toBeFalse()
        ->and(Arr::get($raw, 'commerce.success'))->toBeString()->not->toBeEmpty()
        ->and(Arr::get($raw, 'account.intended'))->toBe($intended);
});

it('creates and persists a new guest session when first-time visitors hit wishlist or compare without a session cookie', function () {
    $this->postJson('/wishlist/items', ['product' => $this->mug->product_id])
        ->assertOk()
        ->assertJsonPath('count', 1)
        ->assertCookie(WishlistManager::COOKIE);

    $wishlistSessionId = app('session.store')->getId();
    expect(readConcurrentRawSession($wishlistSessionId))->toHaveKey('_token');

    // Reset session store for an independent first-time visitor hitting compare.
    app('session.store')->flush();
    app('session.store')->setId(null);

    $this->postJson('/compare/items', ['product' => $this->plateProduct->id])
        ->assertOk()
        ->assertJsonPath('count', 1);

    $compareSessionId = app('session.store')->getId();
    $stored = readConcurrentRawSession($compareSessionId);
    expect($stored)->toHaveKey('_token')
        ->and(Arr::get($stored, CompareList::KEY))->toBe([$this->plateProduct->id]);
});

it('documents concurrent compare list behavior when two compare clicks overlap', function () {
    [$sessionCookie, $sessionId] = primeGuestSession($this);

    // Simulate a second compare click writing plateProduct to the session while mug's POST /compare/items is in flight.
    $injected = false;
    Event::listen(ResponsePrepared::class, function () use (&$injected, $sessionId): void {
        if ($injected) {
            return;
        }
        $injected = true;
        writeConcurrentSessionKey($sessionId, CompareList::KEY, [$this->plateProduct->id]);
    });

    $this->withCredentials()
        ->withCookie($sessionCookie, $sessionId)
        ->postJson('/compare/items', ['product' => $this->mug->product_id])
        ->assertOk();

    // MergeSessionChanges replaces list values whole (same as StartSession on main for two racing compare clicks).
    expect(Arr::get(readConcurrentRawSession($sessionId), CompareList::KEY))->toBe([$this->mug->product_id]);
});

it('places ReadOnlySession and MergeSessionChanges in StartSession priority slot on remaining background routes', function () {
    $router = app(Router::class);

    $reviewsRoute = $router->getRoutes()->getByName('commerce.reviews.list');
    $reviewsStack = $router->gatherRouteMiddleware($reviewsRoute);
    expect($reviewsStack)->not->toContain(StartSession::class)
        ->and(array_search(ReadOnlySession::class, $reviewsStack, true))
        ->toBe(array_search(AddQueuedCookiesToResponse::class, $reviewsStack, true) + 1)
        ->and(array_search(ReadOnlySession::class, $reviewsStack, true))
        ->toBeLessThan(array_search(SetStoreLocale::class, $reviewsStack, true));

    foreach ([
        'commerce.wishlist.add',
        'commerce.wishlist.remove',
        'commerce.wishlist.share',
        'commerce.compare.add',
        'commerce.compare.remove',
        'commerce.flash-sale.remind',
        'commerce.stock-alerts.store',
        'commerce.checkout.refresh',
        'commerce.checkout.voucher',
        'commerce.checkout.location',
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
