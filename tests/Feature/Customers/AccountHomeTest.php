<?php

declare(strict_types=1);

use Sunrice\Account\Facades\Account;
use Sunrice\Admin\Media\Media;
use Sunrice\Cms\Actions\Entries\CreateEntry;
use Sunrice\Cms\Actions\Entries\PublishEntry;
use Sunrice\Commerce\Catalog\Actions\ScaffoldStore;
use Sunrice\Commerce\Catalog\Models\Product;
use Sunrice\Commerce\Catalog\Models\Variant;
use Sunrice\Commerce\Customers\Models\Customer;
use Sunrice\Commerce\Features\Actions\ToggleFeature;
use Sunrice\Commerce\Orders\OrderThumbnails;
use Sunrice\Commerce\Settings\StoreSettings;
use Workbench\App\Models\User;

/* My Account's landing page (commerce.storefront.account_home), the order cards and the order page. */

beforeEach(function () {
    $this->user = User::query()->create(['name' => 'Ana', 'email' => 'ana@example.com', 'password' => 'secret-pass', 'email_verified_at' => now()]);
    $this->actingAs($this->user, 'account');
    $this->customer = Customer::forUser($this->user);
});

it('opens orders and keeps the empty dashboard off the menu', function () {
    $this->get('/account')->assertRedirect('/account/orders');
    $this->get('/account/orders')->assertOk()
        ->assertDontSee('/account/overview', false)
        ->assertSee('/account/addresses', false);
    // Still reachable by its address.
    $this->get('/account/overview')->assertOk();
});

it('opens the page account_home names, falling back to orders', function () {
    config(['commerce.storefront.account_home' => 'addresses']);
    $this->get('/account')->assertRedirect('/account/addresses');

    config(['commerce.storefront.account_home' => 'profile']);
    $this->get('/account')->assertRedirect('/account/profile');

    config(['commerce.storefront.account_home' => 'wishlist']);
    app(ToggleFeature::class)->handle('wishlist', false);
    $this->get('/account')->assertRedirect('/account/orders');

    config(['commerce.storefront.account_home' => 'no-such-page']);
    $this->get('/account')->assertRedirect('/account/orders');
});

it('opens the dashboard with account_home overview, and keeps it on the menu', function () {
    config(['commerce.storefront.account_home' => 'overview']);
    $this->get('/account')->assertOk();
    $this->get('/account/orders')->assertOk()->assertSee('/account/overview', false);

    config(['commerce.storefront.account_home' => null]);
    $this->get('/account')->assertOk();
});

it('keeps the dashboard on the menu while something puts cards on it', function () {
    Account::dashboardCard('note', 'commerce::storefront.partials.empty', fn (): array => ['title' => 'A card']);
    $this->get('/account')->assertRedirect('/account/orders');
    $this->get('/account/orders')->assertOk()->assertSee('/account/overview', false);
});

it('opens the dashboard when orders are off', function () {
    app(StoreSettings::class)->saveSection('general', ['selling_mode' => 'catalog']);
    app(ToggleFeature::class)->handle('orders', false);
    $this->get('/account')->assertOk();
});

it('lists orders as cards with photos, count, total and a link, and a friendly empty state', function () {
    $this->get('/account/orders')->assertOk()
        ->assertSee('Belum ada pesanan')->assertSee('Mulai belanja')
        ->assertDontSee('commerce-order-filters', false);

    app(ScaffoldStore::class)->handle();
    $photo = Media::query()->create(['disk' => 'public', 'path' => 'chair.png', 'filename' => 'chair.png', 'mime_type' => 'image/png', 'size' => 10, 'sizes' => []]);
    $translation = app(CreateEntry::class)->handle(productCollection(), ['title' => 'Kursi Jati', 'slug' => 'kursi-jati', 'data' => [
        'gallery' => [$photo->id],
        'product' => ['variants' => [['price' => 50000, 'sku' => 'KURSI']]],
    ]]);
    app(PublishEntry::class)->handle($translation->fresh());
    $product = Product::query()->where('entry_id', $translation->entry_id)->firstOrFail();
    $variant = Variant::query()->where('product_id', $product->id)->firstOrFail();

    $order = makeOrder(['number' => 'ORD-CARD', 'user_id' => $this->user->id, 'customer_id' => $this->customer->id, 'total' => 150000, 'status' => 'processing']);
    $chair = $order->items()->create(['name' => 'Kursi Jati', 'product_id' => $product->id, 'variant_id' => $variant->id, 'quantity' => 2, 'unit_price' => 50000, 'subtotal' => 100000]);
    $order->items()->create(['name' => 'Bantal', 'quantity' => 1, 'unit_price' => 50000, 'subtotal' => 50000]);

    expect(app(OrderThumbnails::class)->for([$order->fresh('items')]))->toBe([$chair->id => $photo->url('thumb')]);

    $this->get('/account/orders')->assertOk()
        ->assertSee('commerce-order-card', false)
        ->assertSee('ORD-CARD')
        ->assertSee('href="'.url("/account/orders/{$order->id}").'"', false)
        ->assertSee('commerce-status--processing', false)
        ->assertSee('src="'.$photo->url('thumb').'"', false)
        ->assertSee('alt="Kursi Jati"', false)
        ->assertSee('commerce-order-card__initial', false)
        ->assertSee('3 barang')->assertSee('Rp150.000')
        ->assertSee('Lihat pesanan')
        ->assertSee('commerce-order-filters', false);

    $this->get("/account/orders/{$order->id}")->assertOk()
        ->assertSee('commerce-order__items--photos', false)
        ->assertSee('src="'.$photo->url('thumb').'"', false)
        ->assertSee('commerce-status--processing', false)
        ->assertSee('Kembali ke semua pesanan');
});
