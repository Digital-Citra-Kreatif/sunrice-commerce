<?php

declare(strict_types=1);

use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;
use Illuminate\Testing\TestResponse;
use Sunrice\Cms\Models\EntryTranslation;
use Sunrice\Commerce\Catalog\Actions\ScaffoldStore;
use Sunrice\Commerce\Catalog\Models\Product;
use Sunrice\Commerce\Catalog\Models\Variant;
use Sunrice\Commerce\Customers\Models\Customer;
use Sunrice\Commerce\Promotions\FlashSales\FlashSale;
use Sunrice\Commerce\Settings\StoreSettings;
use Sunrice\Commerce\Wishlist\Wishlist;
use Sunrice\Commerce\Wishlist\WishlistManager;
use Workbench\App\Models\User;

/** The titles a wishlist page shows, in order. */
function wishlistTitles(TestResponse $response): array
{
    return $response->assertOk()->viewData('products')->map(fn (EntryTranslation $entry) => (string) $entry->title)->values()->all();
}

beforeEach(function () {
    app(ScaffoldStore::class)->handle();
    $simple = fn (string $title, int $price, array $variant = []) => Product::query()->where('entry_id', publishProduct(['variants' => [
        [...['id' => strtolower($title), 'sku' => strtoupper($title), 'price' => $price], ...$variant],
    ]], title: $title)->id)->value('id');
    $this->ids = [
        'Mug' => $simple('Mug', 50000),
        'Tea' => $simple('Tea', 25000),
        'Lamp' => Product::query()->where('entry_id', publishProduct(['type' => 'variable',
            'options' => [['id' => 'size', 'name' => 'Size', 'values' => [['id' => 's', 'label' => 'S'], ['id' => 'l', 'label' => 'L']]]],
            'variants' => [
                ['id' => 'lamp-s', 'options' => ['size' => 's'], 'sku' => 'LAMP-S', 'price' => 30000],
                ['id' => 'lamp-l', 'options' => ['size' => 'l'], 'sku' => 'LAMP-L', 'price' => 90000],
            ]], title: 'Lamp')->id)->value('id'),
        'Bowl' => $simple('Bowl', 70000),
        'Chair' => $simple('Chair', 10000, ['stock_status' => 'out_of_stock']),
    ];
    // Bowl: 70,000 in a running flash sale at half price, so it sorts at 35,000.
    FlashSale::query()->create(['name' => 'Payday', 'slug' => 'payday', 'starts_at' => now()->subHour(), 'ends_at' => now()->addDay()])
        ->items()->create(['product_id' => $this->ids['Bowl'], 'discount_type' => 'percent_off', 'discount_value' => 5000]);
});

/** Saves Mug, Tea, Lamp (its L: 90,000, not the 30,000 from-price), Bowl, Chair a minute apart as a guest. */
function saveAllAsGuest(object $test): Wishlist
{
    $test->withCredentials();
    foreach (['Mug', 'Tea', 'Lamp', 'Bowl', 'Chair'] as $title) {
        $variant = $title === 'Lamp' ? Variant::query()->where('sku', 'LAMP-L')->value('id') : null;
        $test->post('/wishlist/items', ['product' => $test->ids[$title], 'variant' => $variant])->assertSessionHas('commerce.success');
        $wishlist = Wishlist::query()->firstOrFail();
        $test->withCookies(['commerce_wishlist' => $wishlist->token]);
        $test->travel(1)->minutes();
    }

    return $wishlist;
}

it('lists the newest added first by default, for guests too', function () {
    saveAllAsGuest($this);

    expect(wishlistTitles($this->get('/wishlist')))->toBe(['Chair', 'Bowl', 'Lamp', 'Tea', 'Mug']);
});

it('sorts the wishlist by each order', function (string $sort, array $titles) {
    saveAllAsGuest($this);

    $page = $this->get('/wishlist?sort='.urlencode($sort));
    expect(wishlistTitles($page))->toBe($titles)
        ->and($page->getContent())->toContain('<option value="'.$sort.'" selected>');
})->with([
    'recent' => ['recent', ['Chair', 'Bowl', 'Lamp', 'Tea', 'Mug']],
    'oldest' => ['oldest', ['Mug', 'Tea', 'Lamp', 'Bowl', 'Chair']],
    // Current prices: the flash sale's 35,000 for Bowl, the saved L's 90,000 for Lamp.
    'price' => ['price', ['Chair', 'Tea', 'Bowl', 'Mug', 'Lamp']],
    '-price' => ['-price', ['Lamp', 'Mug', 'Bowl', 'Tea', 'Chair']],
    'name' => ['name', ['Bowl', 'Chair', 'Lamp', 'Mug', 'Tea']],
    'available' => ['available', ['Bowl', 'Lamp', 'Tea', 'Mug', 'Chair']],
]);

it('falls back to the default for an unknown sort, and reads the configured default', function () {
    saveAllAsGuest($this);

    expect(wishlistTitles($this->get('/wishlist?sort=bogus')))->toBe(['Chair', 'Bowl', 'Lamp', 'Tea', 'Mug'])
        ->and(wishlistTitles($this->get('/wishlist?sort[]=price')))->toBe(['Chair', 'Bowl', 'Lamp', 'Tea', 'Mug']);

    config(['commerce.wishlist.default_sort' => 'name']);
    expect(wishlistTitles($this->get('/wishlist')))->toBe(['Bowl', 'Chair', 'Lamp', 'Mug', 'Tea']);
    config(['commerce.wishlist.default_sort' => 'nonsense']);
    expect(wishlistTitles($this->get('/wishlist')))->toBe(['Chair', 'Bowl', 'Lamp', 'Tea', 'Mug']);
});

it('renders the sort as a GET form like the catalog toolbar, keeping other parameters', function () {
    saveAllAsGuest($this);

    $html = $this->get('/wishlist?sort=price&utm_source=mail&page=2')->assertOk()->getContent();
    expect($html)->toContain('data-commerce-wishlist-sort')
        ->toMatch('/<form method="GET" action="[^"]*\/wishlist" class="commerce-listing__toolbar commerce-wishlist__toolbar"/')
        ->toContain('<div class="commerce-listing__sort">')
        ->toContain('<select id="commerce-wishlist-sort" name="sort" data-commerce-sort>')
        ->toContain('<input type="hidden" name="utm_source" value="mail">')
        ->not->toContain('name="page"')
        ->toContain('commerce-listing__sort-apply')
        ->toContain('5 produk disimpan')
        ->toContain('Terakhir ditambahkan')->toContain('Stok tersedia dulu');
});

it('drops the price sorts while prices are hidden', function () {
    saveAllAsGuest($this);
    app(StoreSettings::class)->saveSection('catalog', ['price_visibility' => 'signed_in']);

    $page = $this->get('/wishlist?sort=price');
    expect(wishlistTitles($page))->toBe(['Chair', 'Bowl', 'Lamp', 'Tea', 'Mug'])
        ->and($page->getContent())->not->toContain('value="price"')->not->toContain('value="-price"');
});

it('shows no sort for a single saved product', function () {
    $this->withCredentials()->post('/wishlist/items', ['product' => $this->ids['Mug']]);
    $this->withCookies(['commerce_wishlist' => Wishlist::query()->value('token')]);

    expect($this->get('/wishlist')->assertOk()->getContent())->not->toContain('data-commerce-wishlist-sort')->toContain('1 produk disimpan');
});

it('sorts the shared page too', function () {
    $wishlist = saveAllAsGuest($this);
    $wishlist->forceFill(['is_shared' => true])->save();
    $this->withCookies([]);

    expect(wishlistTitles($this->get("/wishlist/shared/{$wishlist->share_token}")))->toBe(['Chair', 'Bowl', 'Lamp', 'Tea', 'Mug'])
        ->and(wishlistTitles($this->get("/wishlist/shared/{$wishlist->share_token}?sort=oldest")))->toBe(['Mug', 'Tea', 'Lamp', 'Bowl', 'Chair']);
});

it('keeps when each guest item was saved when it merges into the account', function () {
    $user = User::query()->create(['name' => 'Rina', 'email' => 'rina@example.com', 'password' => bcrypt('secret')]);
    $customer = Customer::forUser($user);
    $customer->save();
    $mine = Wishlist::query()->create(['customer_id' => $customer->id, 'share_token' => 'mine']);
    $mine->items()->create(['product_id' => $this->ids['Tea'], 'created_at' => now()->subMinutes(30)]);
    $guest = Wishlist::query()->create(['token' => str_repeat('g', 64), 'share_token' => 'guest']);
    $guest->items()->create(['product_id' => $this->ids['Mug'], 'created_at' => now()->subHour()]);
    $guest->items()->create(['product_id' => $this->ids['Bowl'], 'created_at' => now()->subMinutes(10)]);

    app(WishlistManager::class)->merge($guest, $customer);
    Auth::guard('account')->login($user);

    expect(wishlistTitles($this->get('/wishlist')))->toBe(['Bowl', 'Tea', 'Mug']);
});

it('sorts by price without a query per product', function () {
    $wishlist = saveAllAsGuest($this);
    $queries = function (): int {
        $this->get('/wishlist?sort=price')->assertOk(); // warm (settings, structure)
        DB::flushQueryLog();
        DB::enableQueryLog();
        $this->get('/wishlist?sort=price')->assertOk();
        DB::disableQueryLog();

        return count(DB::getQueryLog());
    };
    $five = $queries();
    $wishlist->items()->whereIn('product_id', [$this->ids['Mug'], $this->ids['Tea'], $this->ids['Chair']])->delete();

    expect($queries())->toBe($five);
});
