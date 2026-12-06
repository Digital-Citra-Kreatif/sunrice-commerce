<?php

declare(strict_types=1);

use Illuminate\Http\Request;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\Event;
use Sunrice\Cms\Site\PageCache as SitePageCache;
use Sunrice\Commerce\Catalog\Actions\ScaffoldStore;
use Sunrice\Commerce\Catalog\Models\Product;
use Sunrice\Commerce\Catalog\ProductViewFactory;
use Sunrice\Commerce\Promotions\Actions\SaveFlashSale;
use Sunrice\Commerce\Promotions\FlashSales\ActiveSales;
use Sunrice\Commerce\Promotions\FlashSales\Events\FlashSaleEnded;
use Sunrice\Commerce\Promotions\FlashSales\Events\FlashSaleStarted;
use Sunrice\Commerce\Promotions\FlashSales\FlashSale;
use Sunrice\Commerce\Promotions\FlashSales\FlashSaleBoundaries;
use Sunrice\Commerce\Promotions\FlashSales\FlashSaleSchedule;

/*
 * Start and end on time whatever the store's timezone (app.timezone, from Sunrice's settings):
 * stored times are local, the admin sends UTC ISO strings, the tick compares timestamps.
 */

beforeEach(function () {
    app(ScaffoldStore::class)->handle();
    $this->entry = publishProduct(['variants' => [['id' => 'mug', 'sku' => 'MUG', 'price' => 50000]]], title: 'Mug');
    $this->product = Product::query()->where('entry_id', $this->entry->id)->firstOrFail();
});

afterEach(function () {
    config(['app.timezone' => 'UTC']);
    date_default_timezone_set('UTC');
});

function jakarta(): void
{
    config(['app.timezone' => 'Asia/Jakarta']);
    date_default_timezone_set('Asia/Jakarta');
}

function saveSale(int $productId, string $start, string $end, string $name = 'Payday'): FlashSale
{
    return app(SaveFlashSale::class)->handle(new FlashSale, [
        'name' => $name, 'active' => true, 'show_countdown' => true, 'show_progress' => true, 'show_teaser' => true,
        'dates' => ['start' => $start, 'end' => $end],
        'items' => [['target' => [['type' => 'product', 'id' => $productId]], 'discount_type' => 'percent_off', 'percent' => 20]],
    ]);
}

it('keeps the instant the admin chose in a store on Asia/Jakarta', function (string $start, string $end) {
    jakarta();
    $sale = saveSale($this->product->id, $start, $end)->fresh();

    // 00:00 WIB on 12 December is 17:00 UTC on the 11th.
    expect($sale->starts_at->getTimestamp())->toBe(Carbon::parse('2026-12-11T17:00:00Z')->getTimestamp())
        ->and($sale->ends_at->getTimestamp())->toBe(Carbon::parse('2026-12-12T16:59:00Z')->getTimestamp())
        ->and($sale->starts_at->format('Y-m-d H:i T'))->toBe('2026-12-12 00:00 WIB');
})->with([
    'UTC ISO (the admin form)' => ['2026-12-11T17:00:00.000Z', '2026-12-12T16:59:00.000Z'],
    'with an offset (MCP)' => ['2026-12-12T00:00:00+07:00', '2026-12-12T23:59:00+07:00'],
]);

it('keeps the instant in a store on UTC', function () {
    $sale = saveSale($this->product->id, '2026-12-12T00:00:00+07:00', '2026-12-12T23:59:00+07:00')->fresh();

    expect($sale->starts_at->getTimestamp())->toBe(Carbon::parse('2026-12-11T17:00:00Z')->getTimestamp());
});

it('starts and ends the sale price on the second, in Asia/Jakarta', function () {
    jakarta();
    $this->travelTo(Carbon::parse('2026-12-11T16:59:58Z'));
    saveSale($this->product->id, '2026-12-11T17:00:00Z', '2026-12-11T18:00:00Z');

    // A new request each time: the running sales are read once per request.
    $price = function () {
        app(ActiveSales::class)->flush();
        app(ProductViewFactory::class)->flush();

        return commerce_product($this->entry->fresh())->price['amount'];
    };
    expect($price())->toBe(50000);
    $this->travelTo(Carbon::parse('2026-12-11T17:00:00Z'));
    expect($price())->toBe(40000);
    $this->travelTo(Carbon::parse('2026-12-11T17:59:59Z'));
    expect($price())->toBe(40000);
    $this->travelTo(Carbon::parse('2026-12-11T18:00:00Z'));
    expect($price())->toBe(50000);
});

it('fires started and ended once each from the tick in Asia/Jakarta', function () {
    jakarta();
    Event::fake([FlashSaleStarted::class, FlashSaleEnded::class]);
    $this->travelTo(Carbon::parse('2026-12-11T16:58:00Z'));
    saveSale($this->product->id, '2026-12-11T17:00:00Z', '2026-12-11T17:30:00Z');

    // A tick a minute, for an hour: before the fix the UTC timestamp of the last tick was compared with
    // local times, so every tick in the 7 hours after the start fired \"started\" again.
    for ($i = 0; $i < 60; $i++) {
        (new FlashSaleBoundaries)();
        $this->travel(1)->minutes();
    }
    Event::assertDispatchedTimes(FlashSaleStarted::class, 1);
    Event::assertDispatchedTimes(FlashSaleEnded::class, 1);
});

it('keeps no page past the next start or end, so cached pages flip on time', function () {
    $this->travelTo(Carbon::parse('2026-12-11T16:58:30Z'));
    saveSale($this->product->id, '2026-12-11T17:00:00Z', '2026-12-11T18:00:00Z');
    $lifetime = fn () => app(SitePageCache::class)->lifetime(Request::create('/about'), null);

    expect(FlashSaleSchedule::secondsToNextChange())->toBe(90)
        ->and($lifetime())->toBe(90);
    $this->travelTo(Carbon::parse('2026-12-11T17:00:00Z'));
    expect($lifetime())->toBe(3600);   // at most until the end
    $this->travelTo(Carbon::parse('2026-12-11T17:59:59Z'));
    expect($lifetime())->toBe(1);
    $this->travelTo(Carbon::parse('2026-12-11T18:00:00Z'));
    expect(FlashSaleSchedule::secondsToNextChange())->toBeNull();

    // A product page: the shorter of the product pages' lifetime and the next change.
    $this->travelTo(Carbon::parse('2026-12-11T16:59:00Z'));
    expect(app(SitePageCache::class)->lifetime(Request::create('/products/mug'), null))->toBe(60);
});

it('reads the times again when a sale is saved', function () {
    $this->travelTo(Carbon::parse('2026-12-11T16:00:00Z'));
    $sale = saveSale($this->product->id, '2026-12-11T17:00:00Z', '2026-12-11T18:00:00Z');
    expect(FlashSaleSchedule::secondsToNextChange())->toBe(3600);

    app(SaveFlashSale::class)->handle($sale, [...app(SaveFlashSale::class)->values($sale), 'dates' => ['start' => '2026-12-11T16:30:00Z', 'end' => '2026-12-11T18:00:00Z']]);
    expect(FlashSaleSchedule::secondsToNextChange())->toBe(1800);
});

it('puts listing prices back when a running sale is deleted', function () {
    actingAsSuperAdmin();
    $sale = saveSale($this->product->id, now()->subHour()->toIso8601String(), now()->addHour()->toIso8601String());
    expect($this->product->fresh()->min_price)->toBe(40000);

    $this->delete("/admin/commerce/flash-sales/{$sale->id}")->assertRedirect();
    expect($this->product->fresh()->min_price)->toBe(50000)
        ->and(FlashSaleSchedule::secondsToNextChange())->toBeNull();
});

it('catches up on starts and ends missed while the scheduler was down, even after a cache:clear', function () {
    jakarta();
    Event::fake([FlashSaleStarted::class, FlashSaleEnded::class]);
    $this->travelTo(Carbon::parse('2026-12-11T16:58:00Z'));
    $sale = saveSale($this->product->id, '2026-12-11T17:00:00Z', '2026-12-11T17:30:00Z');
    (new FlashSaleBoundaries)();

    // No tick from 16:58 until 19:00 (the cron stopped), and a deploy cleared the cache meanwhile.
    $this->travelTo(Carbon::parse('2026-12-11T19:00:00Z'));
    Cache::flush();
    (new FlashSaleBoundaries)();
    (new FlashSaleBoundaries)();   // a second server's tick, or the next minute

    Event::assertDispatchedTimes(FlashSaleStarted::class, 1);
    Event::assertDispatchedTimes(FlashSaleEnded::class, 1);
    expect($sale->fresh()->end_handled_at)->not->toBeNull();

    // Moved to a later evening: handled again when it comes.
    $sale->fresh()->forceFill(['starts_at' => now()->addHour(), 'ends_at' => now()->addHours(2)])->save();
    $this->travel(61)->minutes();
    (new FlashSaleBoundaries)();
    Event::assertDispatchedTimes(FlashSaleStarted::class, 2);
});
