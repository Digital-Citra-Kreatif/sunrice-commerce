<?php

declare(strict_types=1);

use Illuminate\Cookie\CookieValuePrefix;
use Illuminate\Foundation\Http\Middleware\ValidateCsrfToken;
use Illuminate\Support\Facades\Crypt;
use Illuminate\Support\Facades\Event;
use Illuminate\Support\Facades\Notification;
use Illuminate\Support\Facades\URL;
use Illuminate\Testing\TestResponse;
use Sunrice\Account\Events\SignedIn;
use Sunrice\Account\Notifications\LoginCodeNotification;
use Sunrice\Commerce\Cart\Actions\MergeCarts;
use Sunrice\Commerce\Cart\Models\Cart;
use Sunrice\Commerce\Catalog\Models\Variant;
use Sunrice\Commerce\Customers\Models\Customer;
use Sunrice\Commerce\Promotions\Vouchers\Voucher;
use Workbench\App\Models\User;

/*
 * A guest's cart at sign-in, through the real pages: the guest adds to the cart, goes to checkout,
 * is sent to sign in, asks for an emailed code and types it. A cookie jar carries the cookies
 * each answer sets (session, cart, XSRF) to the next request, as a browser does.
 */

beforeEach(function () {
    $this->withoutMiddleware(ValidateCsrfToken::class);
    config(['honeypot.enabled' => false]);
    $this->mug = checkoutStore(); // 5 in stock
    publishProduct(['variants' => [['id' => 'lamp', 'sku' => 'LAMP', 'price' => 80000, 'weight' => 900, 'track_stock' => true, 'initial_stock' => 3]]], title: 'Lamp');
    $this->lamp = Variant::query()->where('sku', 'LAMP')->firstOrFail();
    $GLOBALS['guestCartJar'] = [];
});

/** Sends a request with the jar's cookies, and keeps what the answer sets (or clears). */
function browse(string $method, string $uri, array $data = []): TestResponse
{
    $t = test();
    // The cookies as the answers set them (encrypted), as a browser sends them back.
    $response = $t->call($method, $uri, $data, $GLOBALS['guestCartJar']);
    foreach ($response->headers->getCookies() as $cookie) {
        if ($cookie->isCleared()) {
            unset($GLOBALS['guestCartJar'][$cookie->getName()]);
        } else {
            $GLOBALS['guestCartJar'][$cookie->getName()] = $cookie->getValue();
        }
    }
    // Each request is a new one for the app, as on a server.
    app()->forgetScopedInstances();
    auth()->forgetGuards();

    return $response;
}

/** Signs in with an emailed code, from the sign-in page the visitor is on. Returns the answer to the code. */
function signInByCode(string $email): TestResponse
{
    Notification::fake();
    browse('POST', '/account/login/code', ['email' => $email])->assertRedirect('/account/login/code');
    browse('GET', '/account/login/code')->assertOk();
    // To the account when there is one, else to the address: the last code sent.
    $code = null;
    foreach (Notification::sentNotifications() as $notifiables) {
        foreach ($notifiables as $notifications) {
            foreach ($notifications[LoginCodeNotification::class] ?? [] as $sent) {
                $code = $sent['notification']->code;
            }
        }
    }

    return browse('POST', '/account/login/code/check', ['code' => $code]);
}

/** The cart token the browser holds. */
function jarCart(): ?string
{
    $value = $GLOBALS['guestCartJar']['commerce_cart'] ?? null;

    return is_string($value) ? CookieValuePrefix::remove(Crypt::decryptString($value)) : null;
}

function guestAdds(Variant $variant, int $quantity): void
{
    browse('POST', '/cart/items', ['variant' => $variant->id, 'quantity' => $quantity])->assertSessionHasNoErrors();
}

/** The account's active cart lines, sku => quantity. */
function accountLines(string $email): array
{
    $customer = Customer::query()->where('email', $email)->firstOrFail();
    $cart = Cart::query()->where('customer_id', $customer->id)->where('status', 'active')->sole();

    return $cart->items()->with('variant')->get()->mapWithKeys(fn ($i) => [$i->variant->sku => $i->quantity])->sortKeys()->all();
}

it('carries a guest cart into a new account made by the code, back on checkout', function () {
    guestAdds($this->mug, 2);
    guestAdds($this->lamp, 1);
    $guest = Cart::query()->sole();

    browse('GET', '/checkout')->assertRedirect('/account/login');
    browse('GET', '/account/login')->assertOk();
    signInByCode('new.buyer@example.com')->assertRedirect('/checkout');

    browse('GET', '/checkout')->assertOk()->assertSee('new.buyer@example.com')->assertSee('Mug')->assertSee('Lamp');
    expect(accountLines('new.buyer@example.com'))->toBe(['LAMP' => 1, 'MUG' => 2])
        ->and($guest->fresh()->customer_id)->toBe(Customer::query()->where('email', 'new.buyer@example.com')->value('id'));
});

it('merges a guest cart into the account\'s old cart, clamped to stock, keeping typed vouchers', function () {
    Voucher::query()->create(['name' => 'Promo', 'code' => 'HEMAT', 'type' => 'fixed', 'value' => 5000]);
    $user = User::query()->create(['name' => 'Ana', 'email' => 'ana@example.com', 'password' => 'secret-pass', 'email_verified_at' => now()]);
    $old = Cart::query()->create(['token' => str_repeat('o', 64), 'customer_id' => Customer::forUser($user)->id, 'status' => 'active', 'currency' => 'IDR', 'last_activity_at' => now()->subDays(2)]);
    $old->items()->create(['variant_id' => $this->mug->id, 'quantity' => 4]);

    guestAdds($this->mug, 3);
    guestAdds($this->lamp, 2);
    browse('POST', '/cart/vouchers', ['code' => 'HEMAT']);
    $guest = Cart::query()->whereKeyNot($old->id)->sole();
    expect($guest->vouchers)->toBe(['HEMAT']);

    browse('GET', '/checkout')->assertRedirect('/account/login');
    signInByCode('ana@example.com')->assertRedirect('/checkout');

    browse('GET', '/checkout')->assertOk()->assertSee('Lamp');
    expect(accountLines('ana@example.com'))->toBe(['LAMP' => 2, 'MUG' => 5]) // 4 + 3, clamped to the 5 in stock
        ->and($old->fresh()->vouchers)->toBe(['HEMAT'])
        ->and($guest->fresh()->status)->toBe('merged');
    browse('GET', '/cart')->assertOk()->assertSee('Lamp')->assertSee('Mug');
});

it('signs in from the cart page and comes back to the cart', function () {
    guestAdds($this->mug, 1);
    browse('GET', '/account/login?return=/cart')->assertOk();
    signInByCode('back@example.com')->assertRedirect(url('/cart'));
    browse('GET', '/cart')->assertOk()->assertSee('Mug');
    expect(accountLines('back@example.com'))->toBe(['MUG' => 1]);
});

it('gives the signed-in visitor a new session id and keeps the cart cookie through the sign-in redirects', function () {
    // Over https, as the store is served.
    config(['app.url' => 'https://localhost']);
    URL::forceRootUrl('https://localhost');
    URL::forceScheme('https');
    guestAdds($this->mug, 1);
    $sessionCookie = (string) config('session.cookie');
    $before = $GLOBALS['guestCartJar'][$sessionCookie];
    $cart = jarCart();

    // Every answer on the way: none clears the cart cookie or points it elsewhere.
    foreach ([['GET', '/checkout'], ['GET', '/account/login']] as [$method, $uri]) {
        browse($method, $uri);
        expect(jarCart())->toBe($cart);
    }
    $answer = signInByCode('rina@example.com');
    $set = collect($answer->headers->getCookies())->first(fn ($c) => $c->getName() === 'commerce_cart');

    expect($GLOBALS['guestCartJar'][$sessionCookie])->not->toBe($before)
        ->and(jarCart())->toBe($cart)
        ->and($set?->getSameSite())->toBe('lax')
        ->and($set?->isSecure())->toBeTrue()
        ->and($set?->isHttpOnly())->toBeTrue()
        ->and($set?->getPath())->toBe('/');
    browse('GET', '/checkout')->assertOk()->assertSee('Mug');
});

it('merges a guest cart left behind when the sign-in did not merge it', function () {
    // The account's old cart, and a guest cart on this browser.
    $user = User::query()->create(['name' => 'Ana', 'email' => 'ana@example.com', 'password' => 'secret-pass', 'email_verified_at' => now()]);
    $old = Cart::query()->create(['token' => str_repeat('o', 64), 'customer_id' => Customer::forUser($user)->id, 'status' => 'active', 'currency' => 'IDR', 'last_activity_at' => now()]);
    $old->items()->create(['variant_id' => $this->mug->id, 'quantity' => 1]);
    guestAdds($this->lamp, 2);

    // A sign-in whose merge never ran (the request died after signing in, a sign-in without the event…).
    Event::fake([SignedIn::class]);
    signInByCode('ana@example.com')->assertRedirect('/account');

    browse('GET', '/cart')->assertOk()->assertSee('Lamp')->assertSee('Mug');
    expect(accountLines('ana@example.com'))->toBe(['LAMP' => 2, 'MUG' => 1]);
    // Once: the next pages don't add the guest lines again.
    browse('GET', '/cart');
    browse('GET', '/checkout')->assertOk();
    expect(accountLines('ana@example.com'))->toBe(['LAMP' => 2, 'MUG' => 1]);
});

it('merges a guest cart only once, even when asked twice', function () {
    $user = User::query()->create(['name' => 'Ana', 'email' => 'ana@example.com', 'password' => 'x']);
    $customer = Customer::forUser($user);
    $mine = Cart::query()->create(['token' => str_repeat('a', 64), 'customer_id' => $customer->id, 'status' => 'active']);
    $mine->items()->create(['variant_id' => $this->mug->id, 'quantity' => 1]);
    $guest = Cart::query()->create(['token' => str_repeat('b', 64), 'status' => 'active']);
    $guest->items()->create(['variant_id' => $this->mug->id, 'quantity' => 1]);

    // Two requests that both read the guest cart as active before either merged it.
    $stale = $guest->fresh();
    app(MergeCarts::class)->handle($guest, $customer);
    app(MergeCarts::class)->handle($stale, $customer);

    expect($mine->items()->sole()->quantity)->toBe(2);
});

it('does not hand a signed-out customer\'s cart to the next guest, nor merge another account\'s cart', function () {
    $user = User::query()->create(['name' => 'Ana', 'email' => 'ana@example.com', 'password' => 'secret-pass', 'email_verified_at' => now()]);
    guestAdds($this->mug, 1);
    signInByCode('ana@example.com');
    $ana = Cart::query()->where('customer_id', Customer::forUser($user)->id)->sole();
    browse('POST', '/account/logout');

    browse('GET', '/cart')->assertOk()->assertDontSee('Mug');
    guestAdds($this->lamp, 1);
    signInByCode('budi@example.com');

    expect(accountLines('budi@example.com'))->toBe(['LAMP' => 1])
        ->and($ana->fresh()->items()->sole()->quantity)->toBe(1);
});
