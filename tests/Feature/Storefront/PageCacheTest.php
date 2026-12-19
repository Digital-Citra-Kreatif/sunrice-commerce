<?php

declare(strict_types=1);

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Event;
use Spatie\ResponseCache\Events\ResponseCacheHitEvent;
use Spatie\ResponseCache\ResponseCacheServiceProvider;
use Sunrice\Cms\Events\ContentChanged;
use Sunrice\Cms\Site\Page;
use Sunrice\Cms\Site\PageCache as SitePageCache;
use Sunrice\Cms\Support\SiteCache;
use Sunrice\Commerce\Catalog\CatalogVersion;
use Sunrice\Commerce\Catalog\Models\Variant;
use Sunrice\Commerce\Contracts\Inventory;
use Sunrice\Commerce\Customers\Actions\AnonymizeCustomer;
use Sunrice\Commerce\Customers\Models\Customer;
use Sunrice\Commerce\Reviews\Actions\ReplyToReview;
use Sunrice\Commerce\Reviews\Models\Review;
use Sunrice\Commerce\Storefront\PageCache;
use Workbench\App\Models\User;

use function Pest\Laravel\get;

beforeEach(function () {
    if (class_exists(ResponseCacheServiceProvider::class)) {
        config(['sunrice-cms.cache.pages' => true, 'responsecache.cache.store' => 'array']);
    }
    $this->mug = checkoutStore();
});

it('treats visitors with a cart, wishlist, comparison or account as personal', function () {
    $request = fn (array $cookies = []) => Request::create('/about', cookies: $cookies);

    expect(PageCache::personal($request()))->toBeFalse()
        ->and(PageCache::personal($request(['commerce_cart' => 'x'])))->toBeTrue()
        ->and(PageCache::personal($request(['commerce_wishlist' => 'x'])))->toBeTrue();

    $comparing = $request();
    $comparing->setLaravelSession(app('session.store'));
    expect(PageCache::personal($comparing))->toBeFalse();
    $comparing->session()->put('commerce.compare', [$this->mug->product_id]);
    expect(PageCache::personal($comparing))->toBeTrue();

    $this->actingAs(User::query()->create(['name' => 'Ana', 'email' => 'ana@example.com', 'password' => bcrypt('secret-pass')]), 'account');
    expect(PageCache::personal($request()))->toBeTrue();
});

it('keeps product pages for anonymous visitors, briefly', function () {
    get('/products/mug')->assertOk();
    $page = Page::current();
    expect($page?->collection?->handle)->toBe('products')
        ->and(PageCache::cacheable(request(), $page))->toBeTrue()
        ->and(PageCache::showsProducts(request(), $page))->toBeTrue()
        ->and(PageCache::productPagesTtl())->toBe(300);

    // A shopper with a cart is never kept a copy, nor served one.
    $this->withCookie('commerce_cart', 'token')->get('/products/mug')->assertOk();
    expect(PageCache::cacheable(request(), Page::current()))->toBeFalse();
});

it('leaves product pages out with a zero lifetime', function () {
    config(['commerce.cache.product_pages_ttl' => 0]);

    get('/products/mug')->assertOk();
    expect(PageCache::cacheable(request(), Page::current()))->toBeFalse();
});

it('clears the page cache when availability or prices change', function () {
    Event::fake([ContentChanged::class]);
    $inventory = app(Inventory::class);

    $inventory->adjust($this->mug, 4, set: true); // 5 -> 4: nothing shown changes much
    Event::assertNotDispatched(ContentChanged::class);

    $inventory->adjust(Variant::query()->findOrFail($this->mug->id), 0, set: true); // sold out
    Event::assertDispatched(ContentChanged::class, fn (ContentChanged $e) => $e->what === 'commerce.stock_changed');

    Event::fake([ContentChanged::class]);
    CatalogVersion::bump(); // pricing rules and flash sales
    Event::assertDispatched(ContentChanged::class, fn (ContentChanged $e) => $e->what === 'commerce.catalog_changed');

})->skip(fn () => ! SitePageCache::enabled(), 'Needs the full-page cache (spatie/laravel-responsecache)');

it('clears the page cache when reviews change', function () {
    Event::fake([ContentChanged::class]);
    $review = Review::query()->create(['product_id' => $this->mug->product_id, 'name' => 'Budi', 'rating' => 4, 'body' => 'Holds my coffee.']);

    app(ReplyToReview::class)->handle($review, 'Thank you!', 'approved');
    Event::assertDispatched(ContentChanged::class, fn (ContentChanged $e) => $e->what === 'commerce.reviews_changed');
})->skip(fn () => ! SitePageCache::enabled(), 'Needs the full-page cache (spatie/laravel-responsecache)');

it('clears the page cache when a reviewer is anonymised', function () {
    $customer = Customer::query()->create(['email' => 'ana@example.com', 'name' => 'Ana']);
    Review::query()->create(['product_id' => $this->mug->product_id, 'customer_id' => $customer->id, 'name' => 'Ana', 'rating' => 5, 'body' => 'Lovely.', 'status' => 'approved']);
    Event::fake([ContentChanged::class]);

    app(AnonymizeCustomer::class)->handle($customer);
    Event::assertDispatched(ContentChanged::class, fn (ContentChanged $e) => $e->what === 'commerce.reviews_changed');
})->skip(fn () => ! SitePageCache::enabled(), 'Needs the full-page cache (spatie/laravel-responsecache)');

it('moves kept pages on to a new version when a product sells out or comes back (0.6.21)', function () {
    $cache = app(SiteCache::class);
    $before = $cache->version(SiteCache::PAGES);

    app(Inventory::class)->adjust($this->mug, 0, set: true);
    $soldOut = $cache->version(SiteCache::PAGES);
    expect($soldOut)->toBeGreaterThan($before);

    app(Inventory::class)->adjust(Variant::query()->findOrFail($this->mug->id), 3, set: true);
    expect($cache->version(SiteCache::PAGES))->toBeGreaterThan($soldOut);
})->skip(fn () => ! SitePageCache::enabled() || ! SiteCache::enabled(), 'Needs the full-page cache (spatie/laravel-responsecache)');

it('retires warm pages when product lifetimes change, even when switching back', function () {
    Event::fake([ResponseCacheHitEvent::class]);
    $hits = 0;
    foreach ([[300, false], [300, true], [10, false], [10, true], [0, false], [0, false], [300, false], [300, true]] as [$ttl, $hit]) {
        config(['commerce.cache.product_pages_ttl' => $ttl]);
        get('/products/mug')->assertOk();
        $hits += (int) $hit;
        expect(Event::dispatched(ResponseCacheHitEvent::class)->count())->toBe($hits);
    }
})->skip(fn () => ! SitePageCache::enabled(), 'Needs the full-page cache');

it('rebuilds a warm page after the final unit sells and after release', function () {
    Event::fake([ResponseCacheHitEvent::class]);
    $visit = function (int $hits) {
        get('/products/mug')->assertOk();
        expect(Event::dispatched(ResponseCacheHitEvent::class)->count())->toBe($hits);
    };
    $visit(0);
    $visit(1);
    $lines = [[$this->mug, 5]];
    app(Inventory::class)->reserve($lines);
    $visit(1);
    $visit(2);
    app(Inventory::class)->release($lines);
    $visit(2);
    $visit(3);
})->skip(fn () => ! SitePageCache::enabled(), 'Needs the full-page cache');
