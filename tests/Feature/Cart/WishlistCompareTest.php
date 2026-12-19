<?php

declare(strict_types=1);

use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;
use Sunrice\Cms\Actions\Entries\CreateTranslation;
use Sunrice\Commerce\Catalog\Actions\ScaffoldStore;
use Sunrice\Commerce\Catalog\Models\Product;
use Sunrice\Commerce\Customers\Models\Customer;
use Sunrice\Commerce\Settings\StoreSettings;
use Sunrice\Commerce\Wishlist\Wishlist;
use Sunrice\Commerce\Wishlist\WishlistManager;
use Workbench\App\Models\User;

beforeEach(function () {
    app(ScaffoldStore::class)->handle();
    $this->mug = publishProduct(['variants' => [['id' => 'mug', 'sku' => 'MUG', 'price' => 50000]]], title: 'Mug');
    $this->tea = publishProduct(['variants' => [['id' => 'tea', 'sku' => 'TEA', 'price' => 25000]]], title: 'Tea');
    $this->mugId = Product::query()->where('entry_id', $this->mug->id)->value('id');
    $this->teaId = Product::query()->where('entry_id', $this->tea->id)->value('id');
});

it('keeps a guest wishlist and shares it read-only', function () {
    $this->withCredentials();
    $this->post('/wishlist/items', ['product' => $this->mugId])->assertSessionHas('commerce.success')->assertCookie('commerce_wishlist');
    $wishlist = Wishlist::query()->firstOrFail();
    $this->withCookies(['commerce_wishlist' => $wishlist->token]);

    $this->post('/wishlist/items', ['product' => $this->mugId]); // once only
    $this->postJson('/wishlist/items', ['product' => $this->teaId])->assertOk()->assertJsonPath('count', 2);
    $this->get('/wishlist')->assertOk()->assertSee('Mug')->assertSee('Tea');

    $this->get("/wishlist/shared/{$wishlist->share_token}")->assertNotFound();
    $this->post('/wishlist/share', ['on' => 1]);
    $shareNotice = __('commerce::storefront.wishlist.shared');
    $sharedPage = $this->get('/wishlist')->assertOk()->assertSeeInOrder([
        $shareNotice, 'id="commerce-share-link"', 'class="commerce-grid commerce-grid--wide"',
    ], false);
    expect(substr_count($sharedPage->getContent(), $shareNotice))->toBe(1);
    $this->flushSession();
    $this->withCookies([])->get("/wishlist/shared/{$wishlist->share_token}")->assertOk()->assertSee('Mug')->assertDontSee('commerce.wishlist.remove')->assertDontSee('id="commerce-share-link"', false);

    $this->delete("/wishlist/items/{$this->teaId}");
    expect($wishlist->items()->count())->toBe(1);
});

it('puts a quiet Share action in the wishlist header and the link in a share dialog', function () {
    $this->withCredentials()->post('/wishlist/items', ['product' => $this->mugId]);
    $this->withCookies(['commerce_wishlist' => Wishlist::query()->value('token')]);

    $private = $this->get('/wishlist')->assertOk()->assertSeeInOrder([
        'class="commerce-wishlist__header"', 'class="commerce-page-title"', 'data-commerce-wishlist-share="commerce-wishlist-share-dialog"',
        'data-commerce-shared="false"', 'data-commerce-share-trigger', 'Bagikan</span>', 'class="commerce-grid commerce-grid--wide"',
    ], false)->getContent();
    // Private: the header says nothing about sharing, the in-page link stays hidden and Share is the form's submit button.
    expect($private)->toMatch('/data-commerce-share-status\s+hidden/')
        ->toMatch('/data-commerce-dialog-fallback="commerce-wishlist-share-dialog"[^>]*\s+hidden\s*>/')
        ->not->toMatch('/data-commerce-share-trigger\s+data-commerce-dialog-open/')
        ->toContain('<dialog id="commerce-wishlist-share-dialog" class="commerce-dialog commerce-dialog--sheet commerce-wishlist-share__dialog"')
        ->toContain('Bagikan wishlist Anda');

    $this->post('/wishlist/share', ['on' => 1])->assertRedirect();
    $url = url('/wishlist/shared/'.Wishlist::query()->value('share_token'));
    $shared = $this->get('/wishlist')->assertOk()->assertSee('Dibagikan')->getContent();
    // Shared: the Shared state, the trigger opens the dialog, and the dialog opens itself after a no-JS share.
    expect($shared)->not->toMatch('/data-commerce-share-status\s+hidden/')
        ->toContain('data-commerce-shared="true"')
        ->toContain('data-commerce-share-open')
        ->toMatch('/data-commerce-share-trigger\s+data-commerce-dialog-open="commerce-wishlist-share-dialog"/')
        ->toContain('value="'.$url.'"')
        ->toContain('aria-describedby="commerce-wishlist-share-notice" data-commerce-share-link')
        ->toContain('<p class="commerce-wishlist-share__note" id="commerce-wishlist-share-notice">')
        ->toContain('role="status" data-commerce-share-live')
        ->toContain('data-commerce-share-stop-confirm hidden')
        ->toContain('Tetap bagikan')
        ->not->toContain('commerce-message--success');

    $this->flushSession();
    expect($this->get('/wishlist')->getContent())->not->toContain('data-commerce-share-open');
});

it('creates and stops the share link as JSON for the share dialog', function () {
    $other = Wishlist::query()->create(['token' => str_repeat('o', 64), 'share_token' => 'other']);
    $this->withCredentials()->post('/wishlist/items', ['product' => $this->mugId]);
    $wishlist = Wishlist::query()->whereKeyNot($other->id)->sole();
    $this->withCookies(['commerce_wishlist' => $wishlist->token]);

    $this->postJson('/wishlist/share', ['on' => 1])->assertOk()->assertExactJson([
        'shared' => true,
        'url' => url("/wishlist/shared/{$wishlist->share_token}"),
        'message' => __('commerce::storefront.wishlist.shared'),
    ]);
    expect($wishlist->refresh()->is_shared)->toBeTrue()->and($other->refresh()->is_shared)->toBeFalse();
    $this->get("/wishlist/shared/{$wishlist->share_token}")->assertOk();

    $this->postJson('/wishlist/share', ['on' => 0])->assertOk()
        ->assertJson(['shared' => false, 'url' => null, 'message' => __('commerce::storefront.wishlist.unshared')]);
    expect($wishlist->refresh()->is_shared)->toBeFalse();
    $this->get("/wishlist/shared/{$wishlist->share_token}")->assertNotFound();
});

it('renders collection shortcuts and accepts both add and remove in AJAX form posts', function () {
    $this->get('/products/mug')->assertOk()
        ->assertSee('data-commerce-collection="wishlist"', false)
        ->assertSee('data-commerce-collection="compare"', false)
        ->assertSee('aria-label="Lihat wishlist"', false)
        ->assertSee('aria-label="Lihat perbandingan"', false);

    $this->withCredentials()->postJson('/wishlist/items', ['product' => $this->mugId])
        ->assertOk()->assertJsonPath('message', 'Disimpan ke wishlist.')->assertJsonPath('count', 1);
    $token = Wishlist::query()->value('token');
    $this->withCookies(['commerce_wishlist' => $token])->post("/wishlist/items/{$this->mugId}", ['_method' => 'DELETE'], ['Accept' => 'application/json'])
        ->assertOk()->assertJsonPath('count', 0);

    $this->postJson('/compare/items', ['product' => $this->mugId])
        ->assertOk()->assertJsonPath('message', 'Ditambahkan ke perbandingan.')->assertJsonPath('count', 1);
    $this->post("/compare/items/{$this->mugId}", ['_method' => 'DELETE'], ['Accept' => 'application/json'])
        ->assertOk()->assertJsonPath('count', 0);
});

it('shows the account profile name on its shared wishlist without exposing the email', function () {
    $user = User::query()->create(['name' => 'Dewi Lestari', 'email' => 'wishlist-owner@example.test', 'password' => 'secret-pass']);
    $this->actingAs($user, 'account');
    $this->post('/wishlist/items', ['product' => $this->mugId])->assertSessionHas('commerce.success');
    $this->get('/wishlist')->assertSee('wishlist dan nama profil Anda');
    $this->post('/wishlist/share', ['on' => 1])->assertSessionHas('commerce.success');
    $token = Wishlist::query()->sole()->share_token;

    Auth::guard('account')->logout();
    $this->get("/wishlist/shared/{$token}")->assertOk()->assertSee('Wishlist · Dewi Lestari')
        ->assertSee('Mug')->assertDontSee($user->email)
        ->assertHeader('X-Robots-Tag', 'noindex, nofollow');
});

it('merges a guest wishlist into the customer\'s', function () {
    $user = User::query()->create(['name' => 'Ana', 'email' => 'ana@example.com', 'password' => 'x']);
    $customer = Customer::forUser($user);
    $mine = Wishlist::query()->create(['customer_id' => $customer->id, 'share_token' => 'mine']);
    $mine->items()->create(['product_id' => $this->mugId]);
    $guest = Wishlist::query()->create(['token' => str_repeat('g', 64), 'share_token' => 'guest']);
    $guest->items()->create(['product_id' => $this->mugId]);
    $guest->items()->create(['product_id' => $this->teaId]);

    $merged = app(WishlistManager::class)->merge($guest, $customer);

    expect($merged->id)->toBe($mine->id)->and($merged->items()->pluck('product_id')->sort()->values()->all())->toBe([$this->mugId, $this->teaId])
        ->and(Wishlist::query()->find($guest->id))->toBeNull();
});

it('limits wishlists to 200 products', function () {
    $wishlist = Wishlist::query()->create(['token' => str_repeat('h', 64), 'share_token' => 'x']);
    $products = Product::factory()->count(Wishlist::LIMIT)->create();
    foreach ($products as $product) {
        $wishlist->items()->create(['product_id' => $product->id]);
    }

    $this->withCookies(['commerce_wishlist' => $wishlist->token])->post('/wishlist/items', ['product' => $this->mugId])
        ->assertSessionHas('commerce.error', 'Wishlist sudah penuh (200 produk).');
});

it('compares products up to the maximum, matching specifications by label', function () {
    app(StoreSettings::class)->saveSection('catalog', ['compare_max' => 2, 'compare_fields' => ['sku']]);
    $mugEntry = $this->mug->mainTranslation();
    $mugEntry->update(['data' => [...$mugEntry->data, 'specifications' => [['label' => 'Bahan', 'value' => 'Keramik']]]]);
    $teaEntry = $this->tea->mainTranslation();
    $teaEntry->update(['data' => [...$teaEntry->data, 'specifications' => [['label' => 'bahan', 'value' => 'Daun']]]]);
    $third = Product::factory()->create();

    $this->post('/compare/items', ['product' => $this->mugId])->assertSessionHas('commerce.success');
    $this->post('/compare/items', ['product' => $this->teaId]);
    $this->post('/compare/items', ['product' => $third->id])->assertSessionHas('commerce.error', 'Maksimal 2 produk bisa dibandingkan.');

    $this->get('/compare')->assertOk()->assertSeeInOrder(['Mug', 'Tea'])->assertSee('Bahan')->assertSee('Keramik')->assertSee('Daun')->assertSee('MUG')->assertSee('Rp50.000');

    app(StoreSettings::class)->saveSection('catalog', ['price_visibility' => 'nobody']);
    $this->get('/compare')->assertOk()->assertDontSee('Rp50.000');
});

it('compares products whose translation ids differ from their entry ids', function () {
    app(CreateTranslation::class)->handle($this->mug, 'en');   // an extra translation: the next product's ids part ways
    $jam = publishProduct(['variants' => [['id' => 'jam', 'sku' => 'JAM', 'price' => 30000]]], title: 'Jam');
    expect($jam->translations->first()->id)->not->toBe($jam->id);

    $this->post('/compare/items', ['product' => Product::query()->where('entry_id', $jam->id)->value('id')]);
    $this->get('/compare')->assertOk()->assertSee('Jam')->assertSee('Rp30.000');
});

it('looks up a missing wishlist only once across signed-in product cards and refreshes after writes', function () {
    $first = buyer();
    Customer::forUser($first);
    $manager = app(WishlistManager::class);
    DB::flushQueryLog();
    DB::enableQueryLog();
    foreach (range(1, 24) as $id) {
        expect($manager->has($id))->toBeFalse();
    }
    $queries = collect(DB::getQueryLog())->filter(fn ($q) => str_contains($q['query'], 'commerce_wishlists'));
    DB::disableQueryLog();
    expect($queries)->toHaveCount(1)
        ->and(Wishlist::query()->count())->toBe(0);

    $manager->add($this->mugId);
    expect($manager->has($this->mugId))->toBeTrue();
    $manager->add($this->teaId);
    expect($manager->has($this->teaId))->toBeTrue();
    $manager->remove($this->teaId);
    expect($manager->has($this->teaId))->toBeFalse();

    buyer('second@example.com');
    expect($manager->has($this->mugId))->toBeFalse();
    auth('account')->setUser($first);
    expect($manager->has($this->mugId))->toBeTrue();
});
