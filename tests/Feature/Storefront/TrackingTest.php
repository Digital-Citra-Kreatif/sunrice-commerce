<?php

declare(strict_types=1);

use Illuminate\Cookie\Middleware\AddQueuedCookiesToResponse;
use Illuminate\Foundation\Http\Middleware\ValidateCsrfToken;
use Illuminate\Routing\Router;
use Illuminate\Session\Middleware\StartSession;
use Illuminate\Support\Arr;
use Illuminate\Support\Facades\Notification;
use Spatie\Permission\Models\Role;
use Sunrice\Account\Auth\SiteGuard;
use Sunrice\Account\Notifications\LoginCodeNotification;
use Sunrice\Commerce\Catalog\Models\Product;
use Sunrice\Commerce\Catalog\Models\Variant;
use Sunrice\Commerce\Http\Middleware\ReadOnlySession;
use Sunrice\Commerce\Http\Middleware\SetStoreLocale;
use Sunrice\Commerce\Orders\Models\Order;
use Sunrice\Commerce\Promotions\PriceRules\PriceRule;
use Sunrice\Commerce\Settings\StoreSettings;
use Sunrice\Commerce\Tracking\Events;
use Sunrice\Commerce\Tracking\Tracker;
use Sunrice\Commerce\Tracking\TrackingSettings;

beforeEach(function () {
    $this->withoutMiddleware(ValidateCsrfToken::class);
    config(['honeypot.enabled' => false]);
    $this->mug = checkoutStore();
});

function trackingSet(array $values): void
{
    app(StoreSettings::class)->saveSection('tracking', $values);
    app()->forgetScopedInstances();
}

/** @return list<array<string, mixed>> the events kept for the next page, fetched as commerce.js does */
function pendingEvents(): array
{
    $session = app('session.store');

    return test()->withCredentials()->withCookie($session->getName(), $session->getId())
        ->getJson('/commerce/api/track/events')->assertOk()->json('track');
}

it('adds only the API address to store pages while no connector is set', function () {
    $html = $this->get('/products/mug')->assertOk()->getContent();

    // commerce.js's script tag (not published in tests) carries the address while tracking is on.
    expect(app(TrackingSettings::class)->apiUrl())->toBe('/commerce/api/track')
        ->and(file_get_contents(dirname(__DIR__, 3).'/resources/views/storefront/partials/assets.blade.php'))->toContain('data-commerce-track="{{ $commerceTrack }}"')
        ->and($html)->not->toContain('googletagmanager')->not->toContain('fbevents')->not->toContain('commerceTracking');
});

it('adds nothing at all once tracking is switched off', function () {
    trackingSet(['enabled' => false, 'ga4_id' => 'G-ABC1234']);
    $html = (string) $this->get('/products/mug')->getContent();

    expect(app(TrackingSettings::class)->apiUrl())->toBeNull()
        ->and($html)->not->toContain('data-commerce-track')->not->toContain('googletagmanager')->not->toContain('commerceTracking');
    $this->getJson('/commerce/api/track/items?p=1')->assertOk()->assertJsonPath('items', []);
});

it('loads the connectors whose ID is set, with consent mode when asked', function () {
    trackingSet(['ga4_id' => 'g-abc1234', 'meta_pixel_id' => '123456789012', 'gtm_id' => 'not-an-id', 'require_consent' => true]);
    $html = (string) $this->get('/products/mug')->getContent();

    expect($html)->toContain('ga4:"G-ABC1234"')->toContain('meta:"123456789012"')->toContain('gtm:null')
        ->toContain("gtag('consent','default'")->toContain('commerceConsent')
        ->and(app(TrackingSettings::class)->cspSources()['script-src'])->toBe(['https://www.googletagmanager.com', 'https://connect.facebook.net']);
});

it('validates connector IDs in Settings → Tracking', function () {
    actingAsSuperAdmin();
    $this->get('/admin/commerce/settings/tracking')->assertOk();
    $this->from('/admin/commerce/settings/tracking')->put('/admin/commerce/settings/tracking', ['values' => ['ga4_id' => 'UA-12345-1']])->assertSessionHasErrors();
    $this->from('/admin/commerce/settings/tracking')->put('/admin/commerce/settings/tracking', ['values' => ['ga4_id' => 'G-ABC1234', 'enabled' => true]])->assertSessionHasNoErrors();
    expect(app(StoreSettings::class)->get('tracking.ga4_id'))->toBe('G-ABC1234');
});

it('answers GA4 items for product ids, variant ids and page slugs', function () {
    $product = Product::query()->where('entry_id', '!=', null)->firstOrFail();
    $json = $this->getJson("/commerce/api/track/items?p={$product->id}&v={$this->mug->id}&s=mug,nope")->assertOk()->json();

    expect($json['currency'])->toBe('IDR')
        ->and($json['items'])->toHaveKeys(["p{$product->id}", "v{$this->mug->id}", 'smug'])->not->toHaveKey('snope')
        ->and($json['items']['smug'])->toMatchArray(['item_id' => 'V'.$this->mug->id, 'item_group_id' => 'P'.$product->id, 'item_name' => 'Mug', 'price' => 50000, 'quantity' => 1]);
});

it('sends add_to_cart and remove_from_cart in the cart API answers', function () {
    $add = $this->withCredentials()->postJson('/commerce/api/cart/items', ['variant' => $this->mug->id, 'quantity' => 2])->assertOk();
    expect($add->json('track.0'))->toMatchArray(['event' => 'add_to_cart'])
        ->and($add->json('track.0.ecommerce'))->toMatchArray(['currency' => 'IDR', 'value' => 100000])
        ->and($add->json('track.0.ecommerce.items.0'))->toMatchArray(['item_id' => 'V'.$this->mug->id, 'item_name' => 'Mug', 'price' => 50000, 'quantity' => 2]);
});

it('keeps view_cart and begin_checkout for commerce.js behind the commerce_track cookie, once', function () {
    buyer();
    cartWith([[$this->mug, 1]]);

    $this->get('/cart')->assertOk()->assertCookie(Tracker::COOKIE, '1', false);
    $events = pendingEvents();
    expect(array_column($events, 'event'))->toBe(['view_cart'])
        ->and($events[0]['ecommerce']['value'])->toBe(50000)
        ->and(pendingEvents())->toBe([]);

    $this->get('/checkout')->assertOk();
    $this->get('/checkout')->assertOk();
    expect(array_column(pendingEvents(), 'event'))->toBe(['begin_checkout']);
});

it('records add_shipping_info, add_payment_info and purchase for a placed order, delivered once', function () {
    $cart = cartWith([[$this->mug, 2]]);
    $input = checkoutInput();
    $this->post('/checkout', [...$input, 'action' => 'place', 'totals_hash' => seenHash($cart, $input)])->assertRedirect()
        ->assertCookie(Tracker::COOKIE, '1', false);
    $order = Order::query()->sole();

    $events = collect(pendingEvents())->keyBy('event');
    expect($events->keys()->all())->toContain('add_shipping_info', 'add_payment_info', 'purchase')
        ->and($events['purchase']['event_id'])->toBe('purchase.'.$order->number)
        ->and($events['purchase']['ecommerce'])->toMatchArray(['transaction_id' => $order->number, 'currency' => 'IDR', 'value' => 100000, 'shipping' => 10000])
        ->and($events['purchase']['ecommerce']['items'][0])->toMatchArray(['item_id' => 'V'.$this->mug->id, 'price' => 50000, 'quantity' => 2])
        ->and($events['add_shipping_info']['ecommerce']['shipping_tier'])->toBe('Reguler')
        ->and($events['add_payment_info']['ecommerce']['payment_type'])->toBe('Transfer');

    // The order page (and a reload of it) never repeats the purchase.
    $this->get($order->url())->assertOk();
    expect(pendingEvents())->toBe([]);
});

it('records nothing for an order staff create in the panel', function () {
    $tracker = app(Tracker::class);
    makeOrder();

    expect($tracker->recorded())->toBe([]);
});

it('records nothing while tracking is off', function () {
    trackingSet(['enabled' => false]);
    $add = $this->withCredentials()->postJson('/commerce/api/cart/items', ['variant' => $this->mug->id])->assertOk();

    expect($add->json('track'))->toBeNull();
    $this->get('/cart')->assertCookieMissing(Tracker::COOKIE);
});

it('tracks a bundle as one item', function () {
    publishProduct(['variants' => [['id' => 'tea', 'sku' => 'TEA', 'price' => 25000, 'weight' => 100]]], title: 'Tea');
    $tea = Variant::query()->where('sku', 'TEA')->firstOrFail();
    $entry = publishProduct(['type' => 'bundle', 'variants' => [['id' => 'gift', 'sku' => 'GIFT', 'price' => 90000]],
        'bundle' => ['pricing' => 'fixed', 'value' => 0, 'items' => [['variant_id' => $this->mug->id, 'quantity' => 1], ['variant_id' => $tea->id, 'quantity' => 2]]]], title: 'Gift set');
    $gift = Product::query()->where('entry_id', $entry->id)->firstOrFail()->variants->sole();
    app()->forgetScopedInstances();

    $cart = cartWith([[$gift, 1]]);
    $input = checkoutInput();
    $this->post('/checkout', [...$input, 'action' => 'place', 'totals_hash' => seenHash($cart, $input)])->assertRedirect();

    $purchase = collect(pendingEvents())->firstWhere('event', 'purchase');
    expect($purchase['ecommerce']['items'])->toHaveCount(1)
        ->and($purchase['ecommerce']['items'][0])->toMatchArray(['item_id' => 'V'.$gift->id, 'item_name' => 'Gift set', 'item_category' => 'Bundle', 'quantity' => 1]);
});

it('names sign-ins login or sign_up by how they happened', function () {
    $events = app(Events::class);

    expect($events->signedIn('registration'))->toMatchArray(['event' => 'sign_up', 'method' => 'email_code'])
        ->and($events->signedIn('code'))->toMatchArray(['event' => 'login', 'method' => 'email_code'])
        ->and($events->signedIn('google'))->toMatchArray(['event' => 'login', 'method' => 'google']);
});

it('keeps no personal data in any event', function () {
    $cart = cartWith([[$this->mug, 1]]);
    $input = checkoutInput();
    $this->post('/checkout', [...$input, 'action' => 'place', 'totals_hash' => seenHash($cart, $input)]);

    $json = json_encode(pendingEvents());
    expect($json)->not->toContain('rina')->not->toContain('Sarijadi')->not->toContain('7890');
});

it('does not overwrite account.intended when track/events overlaps with a checkout redirect', function () {
    Notification::fake();
    cartWith([[$this->mug, 1]]);
    $this->get('/cart')->assertOk()->assertCookie(Tracker::COOKIE, '1', false);

    $session = app('session.store');
    $sessionId = $session->getId();
    $sessionCookie = $session->getName();
    $handler = $session->getHandler();
    $intended = url('/checkout');

    // Simulate a concurrent GET /checkout writing account.intended to the session store
    // while GET /commerce/api/track/events is in flight resolving view_cart.
    $inner = app(Events::class);
    $this->app->instance(Events::class, new class($inner, $handler, $sessionId, $intended) extends Events
    {
        public function __construct(
            private readonly Events $inner,
            private readonly SessionHandlerInterface $handler,
            private readonly string $sessionId,
            private readonly string $intended,
        ) {}

        public function deferred(array $marker): array
        {
            $stored = @unserialize((string) $this->handler->read($this->sessionId));
            $stored = is_array($stored) ? $stored : [];
            Arr::set($stored, 'account.intended', $this->intended);
            $this->handler->write($this->sessionId, serialize($stored));

            return $this->inner->deferred($marker);
        }
    });

    $response = $this->withCredentials()->withCookie($sessionCookie, $sessionId)->getJson('/commerce/api/track/events')->assertOk();
    expect(array_column($response->json('track'), 'event'))->toBe(['view_cart']);
    $response->assertCookieMissing($sessionCookie);

    $after = @unserialize((string) $handler->read($sessionId));
    expect(Arr::get(is_array($after) ? $after : [], 'account.intended'))->toBe($intended);

    // Completing sign-in with an emailed code lands back on /checkout, not /account.
    $email = 'race-shopper@example.com';
    $this->withCookie($sessionCookie, $sessionId)->post('/account/login/code', ['email' => $email])
        ->assertRedirect('/account/login/code');
    $code = null;
    Notification::assertSentOnDemand(LoginCodeNotification::class, function (LoginCodeNotification $n) use (&$code): bool {
        $code = $n->code;

        return true;
    });
    $this->withCookie($sessionCookie, $sessionId)->post('/account/login/code/check', ['code' => $code])
        ->assertRedirect($intended);
});

it('still sends direct /account/login sign-ins to the account page and keeps background reads session-safe', function () {
    Notification::fake();
    $sessionCookie = app('session.store')->getName();

    foreach (['/commerce/api/track/items?p=1', '/commerce/api/regions', '/flash-sale/_clock'] as $url) {
        $this->getJson($url)->assertOk()->assertCookieMissing($sessionCookie);
    }

    $email = 'direct-shopper@example.com';
    $this->get('/account/login')->assertOk();
    $this->post('/account/login/code', ['email' => $email])->assertRedirect('/account/login/code');
    $code = null;
    Notification::assertSentOnDemand(LoginCodeNotification::class, function (LoginCodeNotification $n) use (&$code): bool {
        $code = $n->code;

        return true;
    });
    $this->post('/account/login/code/check', ['code' => $code])->assertRedirect(url('/account'));
});

it('places ReadOnlySession in StartSession\'s slot and keeps stateless endpoints session-free', function () {
    $router = app(Router::class);

    foreach (['commerce.api.track.events', 'commerce.api.track.items', 'commerce.api.sets', 'commerce.api.product-search.count'] as $name) {
        $route = $router->getRoutes()->getByName($name);
        $stack = $router->gatherRouteMiddleware($route);

        expect($stack)->not->toContain(StartSession::class)
            ->and(array_search(ReadOnlySession::class, $stack, true))
            ->toBe(array_search(AddQueuedCookiesToResponse::class, $stack, true) + 1)
            ->and(array_search(ReadOnlySession::class, $stack, true))
            ->toBeLessThan(array_search(SetStoreLocale::class, $stack, true));
    }

    foreach (['commerce.api.regions', 'commerce.api.search-log', 'commerce.flash-sale.clock'] as $name) {
        $route = $router->getRoutes()->getByName($name);
        $stack = $router->gatherRouteMiddleware($route);

        expect($stack)->not->toContain(StartSession::class)
            ->and($stack)->not->toContain(ReadOnlySession::class);
    }

    $sessionCookie = app('session.store')->getName();
    $this->getJson('/commerce/api/regions')->assertOk()->assertCookieMissing($sessionCookie);
    expect(request()->hasSession())->toBeFalse();
    $this->postJson('/commerce/api/search-log', ['q' => 'mug', 'kind' => 'live'])->assertNoContent()->assertCookieMissing($sessionCookie);
    expect(request()->hasSession())->toBeFalse();
    $this->getJson('/flash-sale/_clock')->assertOk()->assertCookieMissing($sessionCookie);
    expect(request()->hasSession())->toBeFalse();
});

it('serves a signed-in customer\'s group price and locale through ReadOnlySession with a real session cookie', function () {
    Notification::fake();
    PriceRule::query()->create([
        'name' => 'Trade',
        'audience' => 'roles',
        'roles' => ['Trade'],
        'tiers' => [['min_qty' => 1, 'type' => 'percent_off', 'value' => 2000]],
    ]);

    // A bundle set containing the mug (regular 50,000; Trade 20% off = 40,000; set regular 90,000; Trade 20% off = 72,000).
    $teaEntry = publishProduct(['variants' => [['id' => 'tea', 'sku' => 'TEA', 'price' => 25000, 'weight' => 100]]], title: 'Tea');
    $tea = Product::query()->where('entry_id', $teaEntry->id)->firstOrFail()->variants->sole();
    $bundleEntry = publishProduct([
        'type' => 'bundle',
        'variants' => [['id' => 'gift', 'sku' => 'GIFT', 'price' => 90000]],
        'bundle' => ['pricing' => 'fixed', 'value' => 0, 'items' => [['variant_id' => $this->mug->id, 'quantity' => 1], ['variant_id' => $tea->id, 'quantity' => 2]]],
    ], title: 'Gift set');
    $bundleId = Product::query()->where('entry_id', $bundleEntry->id)->firstOrFail()->id;
    $mugProductId = $this->mug->product_id;

    // Sign in through the real code flow so auth is stored in the session handler, then assign the Trade role.
    $email = 'trade-cookie@example.com';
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

    $session = app('session.store');
    $sessionCookie = $session->getName();
    $sessionId = $session->getId();

    $resetAuth = function (): void {
        SiteGuard::get()->forgetUser();
        app()->forgetScopedInstances();
    };

    // 1. track/items: Trade customer gets 40,000 via session cookie; guest gets 50,000.
    $resetAuth();
    $this->withCredentials()->withCookie($sessionCookie, $sessionId)
        ->getJson("/commerce/api/track/items?v={$this->mug->id}")
        ->assertOk()
        ->assertCookieMissing($sessionCookie)
        ->assertJsonPath("items.v{$this->mug->id}.price", 40000);

    $resetAuth();
    $this->withCookie($sessionCookie, '')->getJson("/commerce/api/track/items?v={$this->mug->id}")
        ->assertOk()
        ->assertJsonPath("items.v{$this->mug->id}.price", 50000);

    // 2. sets/{product}: Trade customer gets Rp72.000 bundle price via session cookie; guest gets Rp90.000.
    $resetAuth();
    $this->withCredentials()->withCookie($sessionCookie, $sessionId)
        ->getJson("/commerce/api/sets/{$mugProductId}")
        ->assertOk()
        ->assertCookieMissing($sessionCookie)
        ->assertJsonPath("sets.{$bundleId}.{$this->mug->id}.1", 'Rp72.000');

    $resetAuth();
    $this->withCookie($sessionCookie, '')->getJson("/commerce/api/sets/{$mugProductId}")
        ->assertOk()
        ->assertJsonPath("sets.{$bundleId}.{$this->mug->id}.1", 'Rp90.000');

    // 3. product-search/count: Trade customer gets Rp40.000 via session cookie, guest gets Rp50.000, and locale is respected.
    $resetAuth();
    $idSearch = $this->withCredentials()->withCookie($sessionCookie, $sessionId)
        ->getJson('/commerce/api/product-search/count?q=mug')
        ->assertOk()
        ->assertCookieMissing($sessionCookie);
    expect($idSearch->json('html'))->toContain('Rp40.000')
        ->and(app()->getLocale())->toBe('id');

    $resetAuth();
    $enSearch = $this->withCredentials()->withCookie($sessionCookie, $sessionId)
        ->getJson('/en/commerce/api/product-search/count?q=mug')
        ->assertOk()
        ->assertCookieMissing($sessionCookie);
    expect($enSearch->json('html'))->toContain('Rp40.000')
        ->and(app()->getLocale())->toBe('en');

    $resetAuth();
    $guestSearch = $this->withCookie($sessionCookie, '')->getJson('/en/commerce/api/product-search/count?q=mug')->assertOk();
    expect($guestSearch->json('html'))->toContain('Rp50.000')->not->toContain('Rp40.000')
        ->and(app()->getLocale())->toBe('en');
});
