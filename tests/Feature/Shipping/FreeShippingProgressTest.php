<?php

declare(strict_types=1);

use Dom\HTMLDocument;
use Illuminate\Support\Facades\Blade;
use Sunrice\Commerce\Cart\CartManager;
use Sunrice\Commerce\Cart\CartView;
use Sunrice\Commerce\Cart\Models\Cart;
use Sunrice\Commerce\Catalog\Actions\ScaffoldStore;
use Sunrice\Commerce\Catalog\Models\Variant;
use Sunrice\Commerce\Features\Actions\ToggleFeature;
use Sunrice\Commerce\Promotions\Vouchers\Voucher;
use Sunrice\Commerce\Regions\RegionImporter;
use Sunrice\Commerce\Shipping\FreeShippingGoal;
use Sunrice\Commerce\Shipping\Models\ShippingZone;
use Sunrice\Commerce\Storefront\Slots;

beforeEach(function () {
    (new RegionImporter(dirname(__DIR__, 2).'/Fixtures/regions'))->import(1);
    app(ScaffoldStore::class)->handle();
    publishProduct(['variants' => [['id' => 'sofa', 'sku' => 'SOFA', 'price' => 3000000, 'weight' => 20000]]], title: 'Sofa');
    publishProduct(['type' => 'digital', 'variants' => [['id' => 'ebook', 'sku' => 'EBOOK', 'price' => 50000, 'requires_shipping' => false, 'downloadable' => true]]], title: 'Ebook');
    $this->sofa = Variant::query()->where('sku', 'SOFA')->firstOrFail();
    $this->ebook = Variant::query()->where('sku', 'EBOOK')->firstOrFail();
    app()->setLocale('id'); // the store's language, as on its pages
});

/** @param  array<int, array{0: string, 1?: string|null}>  $regions */
function freeZone(string $name, array $regions, array $methods, bool $everywhere = false): ShippingZone
{
    $zone = ShippingZone::query()->create(['name' => $name, 'everywhere_else' => $everywhere]);
    foreach ($regions as $r) {
        $zone->regions()->create(['country' => $r[0], 'region_code' => $r[1] ?? null]);
    }
    foreach ($methods as [$type, $settings]) {
        $zone->methods()->create(['type' => $type, 'title' => ['id' => ucfirst($type), 'en' => ucfirst($type)], 'settings' => $settings, 'active' => true]);
    }

    return $zone;
}

function freeShippingGoal(): ?FreeShippingGoal
{
    app()->forgetScopedInstances();

    return CartView::for(Cart::query()->latest('id')->first())->freeShipping();
}

it('is hidden without a free-shipping rule, with shipping off, and when nothing ships', function () {
    freeZone('Indonesia', [['ID']], [['flat', ['cost' => 50000]], ['free', ['requires' => 'voucher']]]);
    cartWith([[$this->sofa, 1]]);
    expect(freeShippingGoal())->toBeNull();
    $this->get('/cart')->assertOk()->assertDontSee('data-commerce-free-shipping', false);
    expect($this->withCredentials()->getJson('/commerce/api/cart')->json('cart.free_shipping'))->toBeNull();

    freeZone('Rest', [], [['free', ['requires' => 'min_subtotal', 'min_subtotal' => 8000000]]], everywhere: true);
    expect(freeShippingGoal())->not->toBeNull();

    app(ToggleFeature::class)->handle('shipping', false);
    expect(freeShippingGoal())->toBeNull();
    app(ToggleFeature::class)->handle('shipping', true);

    cartWith([[$this->ebook, 1]]);
    expect(freeShippingGoal())->toBeNull();
});

it('counts down to a free shipping method’s minimum, then says the cart qualifies', function () {
    freeZone('Everywhere', [], [['flat', ['cost' => 50000]], ['free', ['requires' => 'min_subtotal', 'min_subtotal' => 8000000]]], everywhere: true);
    $cart = cartWith([[$this->sofa, 2]]);

    $goal = freeShippingGoal();
    expect($goal->qualified())->toBeFalse()
        ->and($goal->remaining())->toBe(2000000)
        ->and($goal->percent())->toBe(75)
        ->and($goal->regions)->toBeNull()
        ->and($goal->message())->toBe('Tambah Rp2.000.000 lagi untuk gratis ongkir');
    $this->get('/cart')->assertOk()
        ->assertSeeInOrder(['commerce-cart__summary', 'data-commerce-free-shipping', 'Tambah <strong>Rp2.000.000</strong> lagi untuk gratis ongkir', 'aria-valuenow="75"', 'commerce-totals'], false);
    expect($this->withCredentials()->getJson('/commerce/api/cart')->json('cart.free_shipping'))->toMatchArray([
        'qualified' => false, 'percent' => 75, 'regions' => null, 'code' => null, 'message' => 'Tambah Rp2.000.000 lagi untuk gratis ongkir',
        'remaining' => ['amount' => 2000000, 'formatted' => 'Rp2.000.000'],
    ]);

    $cart->items()->first()->update(['quantity' => 3]);
    $goal = freeShippingGoal();
    expect($goal->qualified())->toBeTrue()->and($goal->percent())->toBe(100)->and($goal->message())->toBe('Kamu dapat gratis ongkir');
    $this->get('/cart')->assertOk()->assertSee('commerce-free-shipping--qualified', false)->assertSee('Kamu dapat gratis ongkir');

    app()->setLocale('en');
    expect(freeShippingGoal()->message())->toBe('You qualify for free shipping');
});

it('names the regions only when the rule is limited to them', function () {
    freeZone('Jawa', [['ID', '32'], ['ID', '31']], [['free', ['requires' => 'min_subtotal', 'min_subtotal' => 8000000]]]);
    cartWith([[$this->sofa, 1]]);

    expect(freeShippingGoal()->message())->toBe('Tambah Rp5.000.000 lagi untuk gratis ongkir ke Jawa Barat dan DKI Jakarta');
    app()->setLocale('en');
    expect(freeShippingGoal()->message())->toBe('Add Rp5.000.000 more for free shipping to Jawa Barat and DKI Jakarta');
});

it('says nothing about regions when the zone is the whole of the store’s own country', function () {
    freeZone('Indonesia', [['ID']], [['free', ['requires' => 'min_subtotal', 'min_subtotal' => 8000000]]]);
    freeZone('Abroad', [['SG'], ['MY']], [['free', ['requires' => 'min_subtotal', 'min_subtotal' => 9000000]]]);
    cartWith([[$this->sofa, 1]]);

    expect(freeShippingGoal()->regions)->toBeNull()
        ->and(freeShippingGoal()->message())->toBe('Tambah Rp5.000.000 lagi untuk gratis ongkir');
});

it('uses the zone’s name for a long list of regions, and only the destination’s zone once it is known', function () {
    $java = freeZone('Java & Bali', [['ID', '32'], ['ID', '33'], ['ID', '34'], ['ID', '35'], ['ID', '51']], [['free', ['requires' => 'min_subtotal', 'min_subtotal' => 8000000]]]);
    freeZone('Jakarta', [['ID', '31']], [['free', ['requires' => 'min_subtotal', 'min_subtotal' => 4000000]]]);
    $cart = cartWith([[$this->sofa, 1]]);
    $this->get('/cart'); // the cart cookie

    // No address yet: the lowest threshold of any zone.
    expect(freeShippingGoal()->message())->toBe('Tambah Rp1.000.000 lagi untuk gratis ongkir ke DKI Jakarta');

    $view = CartView::for($cart->fresh(), ['destination' => ['country' => 'ID', 'province_code' => '32', 'city_code' => '32.73', 'district_code' => '32.73.01']]);
    expect($view->freeShipping()->message())->toBe('Tambah Rp5.000.000 lagi untuk gratis ongkir ke Java & Bali');
    expect($java->regions)->toHaveCount(5);
});

it('leaves out methods the cart can’t get: too heavy, over their maximum, or by voucher only', function () {
    freeZone('Indonesia', [], [
        ['free', ['requires' => 'min_subtotal', 'min_subtotal' => 1000000, 'max_weight' => 10]],
        ['free', ['requires' => 'min_subtotal', 'min_subtotal' => 2000000, 'max_subtotal' => 2500000]],
        ['free', ['requires' => 'voucher']],
    ], everywhere: true);
    cartWith([[$this->sofa, 1]]);

    expect(freeShippingGoal())->toBeNull();
});

it('picks the lowest threshold among methods and free-shipping vouchers, naming a code to enter', function () {
    freeZone('Everywhere', [], [['free', ['requires' => 'min_subtotal', 'min_subtotal' => 10000000]]], everywhere: true);
    Voucher::query()->create(['name' => 'Ongkir', 'automatic' => true, 'type' => 'free_shipping', 'value' => 0, 'min_subtotal' => 9000000]);
    Voucher::query()->create(['name' => 'Listed', 'code' => 'ONGKIR', 'type' => 'free_shipping', 'value' => 0, 'min_subtotal' => 6000000, 'show_on_storefront' => true]);
    Voucher::query()->create(['name' => 'Secret', 'code' => 'SECRET', 'type' => 'free_shipping', 'value' => 0, 'min_subtotal' => 1000000]);
    Voucher::query()->create(['name' => 'Members', 'code' => 'MEMBER', 'type' => 'free_shipping', 'value' => 0, 'min_subtotal' => 1000000, 'show_on_storefront' => true, 'audience' => 'signed_in']);
    Voucher::query()->create(['name' => 'Ended', 'automatic' => true, 'type' => 'free_shipping', 'value' => 0, 'min_subtotal' => 1000000, 'ends_at' => now()->subDay()]);
    $cart = cartWith([[$this->sofa, 1]]);

    expect(freeShippingGoal()->message())->toBe('Tambah Rp3.000.000 lagi untuk gratis ongkir dengan kode ONGKIR');

    // An entered code counts as is, and needs no "with code".
    $cart->update(['vouchers' => ['SECRET']]);
    expect(freeShippingGoal()->message())->toBe('Kamu dapat gratis ongkir');
});

it('names a free-shipping voucher’s destinations', function () {
    Voucher::query()->create(['name' => 'Ongkir', 'automatic' => true, 'type' => 'free_shipping', 'value' => 0, 'min_subtotal' => 5000000,
        'destinations' => [['country' => 'ID', 'region_code' => '32']]]);
    cartWith([[$this->sofa, 1]]);

    expect(freeShippingGoal()->message())->toBe('Tambah Rp2.000.000 lagi untuk gratis ongkir ke Jawa Barat');
});

it('shows in the mini-cart drawer and the checkout summary as configured', function () {
    freeZone('Everywhere', [], [['free', ['requires' => 'min_subtotal', 'min_subtotal' => 8000000]]], everywhere: true);
    cartWith([[$this->sofa, 1]]);

    $view = CartView::for(Cart::query()->latest('id')->first());
    $drawer = fn () => view('commerce::storefront.partials.mini-cart-summary', ['cart' => $view])->render();
    expect($drawer())->toContain('data-commerce-free-shipping');
    config(['commerce.storefront.free_shipping_progress.mini_cart' => false]);
    expect($drawer())->not->toContain('data-commerce-free-shipping');

    $summary = fn () => view('commerce::storefront.partials.checkout-summary', ['cart' => $view, 'state' => $view->state])->render();
    expect($summary())->not->toContain('data-commerce-free-shipping');
    config(['commerce.storefront.free_shipping_progress.checkout' => true]);
    expect($summary())->toContain('data-commerce-free-shipping')->toContain('Tambah <strong>Rp5.000.000</strong> lagi untuk gratis ongkir');
});

it('renders as a component anywhere, given a cart or the current one', function () {
    freeZone('Everywhere', [], [['free', ['requires' => 'min_subtotal', 'min_subtotal' => 8000000]]], everywhere: true);
    cartWith([[$this->sofa, 1]]);
    $this->get('/cart'); // the cart cookie on this request

    $html = Blade::render('<x-commerce::free-shipping-progress :cart="$cart" class="extra" />', ['cart' => CartView::for(app(CartManager::class)->current())]);
    expect($html)->toContain('class="commerce-free-shipping extra"')
        ->toContain('role="progressbar"')->toContain('aria-valuenow="37"')
        ->toContain('aria-label="Progres gratis ongkir"');
});

it('can show in the sticky buy bar, off by default, as a shell commerce.js fills once the cart has a goal', function () {
    freeZone('Everywhere', [], [['free', ['requires' => 'min_subtotal', 'min_subtotal' => 8000000]]], everywhere: true);
    $product = fn () => $this->get('/products/sofa')->assertOk()->getContent();

    expect(config('commerce.storefront.free_shipping_progress.buy_bar'))->toBeFalse()
        ->and(app(Slots::class)->views('product.buy_bar'))->toBe([])
        ->and($product())->not->toContain('data-commerce-free-shipping');

    // What free_shipping_progress.buy_bar registers when the app boots.
    app(Slots::class)->register('product.buy_bar', 'commerce::storefront.partials.cart-free-shipping', 'shipping');
    $template = HTMLDocument::createFromString($product(), LIBXML_NOERROR)->querySelector('form[data-commerce-add] template[data-commerce-buy-bar-extra]');
    // An empty cart has no goal yet: a hidden shell for the cart JSON to fill in after adding.
    expect($template?->innerHTML)->toContain('data-commerce-free-shipping="" hidden')->toContain('data-commerce-free-shipping-message');

    cartWith([[$this->sofa, 1]]);
    $template = HTMLDocument::createFromString($product(), LIBXML_NOERROR)->querySelector('form[data-commerce-add] template[data-commerce-buy-bar-extra]');
    expect($template?->innerHTML)->toContain('Tambah <strong>Rp5.000.000</strong> lagi untuk gratis ongkir')->not->toContain('data-commerce-free-shipping="" hidden');
});
