<?php

declare(strict_types=1);

use Illuminate\Console\Scheduling\Schedule;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;
use Sunrice\Cms\Fields\Field;
use Sunrice\Commerce\Admin\Fields\DateTimeRangeField;
use Sunrice\Commerce\Analytics\Day;
use Sunrice\Commerce\Analytics\Period;
use Sunrice\Commerce\Analytics\StatsRecorder;
use Sunrice\Commerce\Catalog\Actions\ScaffoldStore;
use Sunrice\Commerce\Catalog\Models\Product;
use Sunrice\Commerce\Documents\Documents;
use Sunrice\Commerce\Features\Actions\ToggleFeature;
use Sunrice\Commerce\Marketing\SendingRules;
use Sunrice\Commerce\Promotions\Actions\SaveFlashSale;
use Sunrice\Commerce\Promotions\FlashSales\FlashSale;
use Sunrice\Commerce\Promotions\FlashSales\FlashSaleDates;
use Sunrice\Commerce\Support\NumberFormat;
use Sunrice\Commerce\Support\StoreTime;

/*
 * 0.6.57: a store's time zone (commerce.timezone) separate from storage
 * (app.timezone). Furnishop stores in UTC and runs on Jakarta time: every
 * stored moment keeps its instant, and reads, types and counts in WIB.
 */

beforeEach(function () {
    config(['app.timezone' => 'UTC', 'commerce.timezone' => 'Asia/Jakarta']);
    date_default_timezone_set('UTC');
});

afterEach(function () {
    config(['app.timezone' => 'UTC', 'commerce.timezone' => null]);
    date_default_timezone_set('UTC');
    Carbon::setTestNow();
});

it('uses commerce.timezone, else app.timezone, and ignores an unknown zone', function () {
    expect(StoreTime::zone())->toBe('Asia/Jakarta')->and(StoreTime::storageZone())->toBe('UTC');
    config(['commerce.timezone' => null, 'app.timezone' => 'Asia/Makassar']);
    expect(StoreTime::zone())->toBe('Asia/Makassar');
    config(['commerce.timezone' => 'Mars/Olympus']);
    expect(StoreTime::zone())->toBe('Asia/Makassar');
});

it('names Indonesian zones as shoppers know them, and others without raw offsets', function () {
    expect(StoreTime::abbreviation('Asia/Jakarta'))->toBe('WIB')
        ->and(StoreTime::abbreviation('Asia/Pontianak'))->toBe('WIB')
        ->and(StoreTime::abbreviation('Asia/Makassar'))->toBe('WITA')
        ->and(StoreTime::abbreviation('Asia/Jayapura'))->toBe('WIT')
        ->and(StoreTime::abbreviation('UTC'))->toBe('UTC')
        // tzdata's "+08" becomes a readable offset.
        ->and(StoreTime::abbreviation('Asia/Singapore'))->toBe('UTC+8')
        ->and(StoreTime::abbreviation('Asia/Kathmandu'))->toBe('UTC+5:45')
        ->and(StoreTime::abbreviation('America/Sao_Paulo'))->toBe('UTC-3');
});

it('has no daylight saving time in Indonesia: the same offset and name all year', function (string $zone, int $hours, string $name) {
    foreach (['2026-01-15', '2026-03-29 02:30', '2026-07-15', '2026-10-25 02:30', '2026-12-31 23:59'] as $date) {
        $at = Carbon::parse($date, 'UTC');
        expect($at->copy()->setTimezone($zone)->getOffset())->toBe($hours * 3600)
            ->and(StoreTime::abbreviation($zone, $at))->toBe($name);
    }
})->with([['Asia/Jakarta', 7, 'WIB'], ['Asia/Makassar', 8, 'WITA'], ['Asia/Jayapura', 9, 'WIT']]);

it('reads typed times in the store zone and hands them back in the storage zone', function () {
    expect(StoreTime::parse('2026-12-13 22:00')->format('Y-m-d H:i e'))->toBe('2026-12-13 15:00 UTC')
        ->and(StoreTime::parse('2026-12-13T22:00:00+07:00')->format('Y-m-d H:i'))->toBe('2026-12-13 15:00')
        ->and(StoreTime::parse('2026-12-13T15:00:00Z')->format('Y-m-d H:i'))->toBe('2026-12-13 15:00')
        // A store date's first and last moment, as stored.
        ->and(StoreTime::startOfDay('2026-12-11')->toDateTimeString())->toBe('2026-12-10 17:00:00')
        ->and(StoreTime::endOfDay('2026-12-11')->toDateTimeString())->toBe('2026-12-11 16:59:59')
        // A stored naive string is the storage zone's.
        ->and(StoreTime::format('2026-12-13 15:00:00'))->toBe('13 Dec 2026, 22:00 WIB')
        ->and(commerce_time(Carbon::parse('2026-12-06 12:41:00', 'UTC'), 'j F Y, H:i'))->toBe('6 December 2026, 19:41 WIB')
        ->and(commerce_date(Carbon::parse('2026-12-10 17:30:00', 'UTC')))->toBe('11 December 2026');
});

it('splits days at midnight WIB, not 07:00: 23:30 vs 00:30 WIB', function () {
    $late = Carbon::parse('2026-03-10 23:30', 'Asia/Jakarta');  // 16:30 UTC on the 10th
    $early = Carbon::parse('2026-03-11 00:30', 'Asia/Jakarta'); // 17:30 UTC on the 10th
    expect(Day::of($late->copy()->utc()))->toBe('2026-03-10')
        ->and(Day::of($early->copy()->utc()))->toBe('2026-03-11')
        ->and(Day::of('2026-03-10 17:30:00'))->toBe('2026-03-11')
        ->and(Day::bounds('2026-03-11'))->toBe(['2026-03-10 17:00:00', '2026-03-11 17:00:00']);

    // "Today" at 00:30 WIB is the new day, though it's still the 10th in UTC.
    Carbon::setTestNow($early->copy()->utc());
    expect(Period::preset('today')->from)->toBe('2026-03-11')->and(StoreTime::today())->toBe('2026-03-11');
});

it('counts orders into the store day they were placed in', function () {
    buyer();
    $mug = checkoutStore();
    Carbon::setTestNow(Carbon::parse('2026-03-10 23:30', 'Asia/Jakarta')->utc());
    $a = makeOrder(['status' => 'processing', 'payment_status' => 'paid', 'subtotal' => 50000, 'total' => 50000, 'paid_total' => 50000]);
    $a->items()->create(['product_id' => $mug->product_id, 'name' => 'Mug', 'quantity' => 1, 'unit_price' => 50000, 'subtotal' => 50000, 'total' => 50000]);
    Carbon::setTestNow(Carbon::parse('2026-03-11 00:30', 'Asia/Jakarta')->utc());
    $b = makeOrder(['status' => 'processing', 'payment_status' => 'paid', 'subtotal' => 70000, 'total' => 70000, 'paid_total' => 70000]);
    $b->items()->create(['product_id' => $mug->product_id, 'name' => 'Mug', 'quantity' => 1, 'unit_price' => 70000, 'subtotal' => 70000, 'total' => 70000]);

    // Stored in UTC: both on the 10th there.
    expect(DB::table('commerce_orders')->where('id', $b->id)->value('placed_at'))->toBe('2026-03-10 17:30:00');
    app(StatsRecorder::class)->rebuild('2026-03-10', '2026-03-11');

    expect(DB::table('commerce_stats_daily')->where('date', '2026-03-10')->value('gross_sales'))->toBe(50000)
        ->and(DB::table('commerce_stats_daily')->where('date', '2026-03-11')->value('gross_sales'))->toBe(70000);

    // The admin's "Today" order filter starts at 00:00 WIB.
    actingAsSuperAdmin();
    $this->get('/admin/commerce/orders?filters[date]=today')->assertOk()
        ->assertInertia(fn ($page) => $page->where('rows.total', 1)->where('rows.data.0.id', $b->id));
});

it('keeps a flash sale\'s real instant when the store zone changes, and labels it in WIB', function () {
    app(ScaffoldStore::class)->handle();
    publishProduct(['variants' => [['id' => 'bed', 'sku' => 'BED', 'price' => 5000000]]], title: 'Bed');
    // Saved while the store read UTC: ends 15:00 UTC, starts 00:00 UTC.
    config(['commerce.timezone' => null]);
    $sale = FlashSale::query()->create(['name' => 'Year-End', 'slug' => 'year-end', 'active' => true,
        'starts_at' => Carbon::parse('2026-12-08 00:00', 'UTC'), 'ends_at' => Carbon::parse('2026-12-13 15:00', 'UTC')]);
    expect(FlashSaleDates::label($sale->ends_at))->toBe('13 Dec, 15:00 UTC');
    $before = [$sale->starts_at->getTimestamp(), $sale->ends_at->getTimestamp()];

    config(['commerce.timezone' => 'Asia/Jakarta']);
    $sale = $sale->fresh();
    expect([$sale->starts_at->getTimestamp(), $sale->ends_at->getTimestamp()])->toBe($before)
        ->and(FlashSaleDates::label($sale->ends_at))->toBe('13 Dec, 22:00 WIB')
        ->and(FlashSaleDates::label($sale->starts_at))->toBe('8 Dec, 07:00 WIB')
        ->and(DB::table('commerce_flash_sales')->where('id', $sale->id)->value('ends_at'))->toBe('2026-12-13 15:00:00');
});

it('saves times typed in WIB as their instant in UTC storage', function () {
    app(ScaffoldStore::class)->handle();
    $entry = publishProduct(['variants' => [['id' => 'lamp', 'sku' => 'LAMP', 'price' => 100000]]], title: 'Lamp');
    $product = Product::query()->where('entry_id', $entry->id)->firstOrFail();
    $field = Field::fromArray(['handle' => 'dates', 'type' => 'commerce_datetime_range']);

    // The admin form sends the wall clock typed, without an offset.
    $dates = app(DateTimeRangeField::class)->normalize(['start' => '2026-12-12T00:00:00', 'end' => '2026-12-13T22:00:00'], $field);
    expect($dates)->toBe(['start' => '2026-12-11T17:00:00+00:00', 'end' => '2026-12-13T15:00:00+00:00']);

    $sale = app(SaveFlashSale::class)->handle(new FlashSale, ['name' => 'Payday', 'active' => true, 'show_countdown' => true, 'show_progress' => true, 'show_teaser' => true,
        'dates' => ['start' => '2026-12-12T00:00:00', 'end' => '2026-12-13T22:00:00'],
        'items' => [['target' => [['type' => 'product', 'id' => $product->id]], 'discount_type' => 'percent_off', 'percent' => 20]]]);
    expect(DB::table('commerce_flash_sales')->where('id', $sale->id)->value('starts_at'))->toBe('2026-12-11 17:00:00')
        ->and(DB::table('commerce_flash_sales')->where('id', $sale->id)->value('ends_at'))->toBe('2026-12-13 15:00:00');

    // The edit form gets the instant back; the admin shows it in the store zone with its name.
    actingAsSuperAdmin();
    $this->get("/admin/commerce/flash-sales/{$sale->id}/edit")->assertInertia(fn ($page) => $page
        ->where('commerce.timezone', 'Asia/Jakarta')->where('commerce.timezone_label', 'WIB'));
    $this->get('/admin/commerce/flash-sales')->assertInertia(fn ($page) => $page
        ->where('rows.data.0.starts_at', '12 Dec 2026, 00:00 WIB')->where('rows.data.0.ends_at', '13 Dec 2026, 22:00 WIB'));
});

it('shows the order date in WIB on the invoice', function () {
    Storage::fake('local');
    $order = makeOrder(['number' => 'ORD-WIB', 'locale' => 'en', 'placed_at' => Carbon::parse('2026-12-06 17:30', 'UTC')]);

    expect(app(Documents::class)->html(collect([$order]), 'invoice'))->toContain('7 December 2026, 00:30 WIB');
});

it('numbers documents by the store date', function () {
    $at = Carbon::parse('2026-12-31 17:30', 'UTC'); // 00:30 WIB on 1 January

    expect(NumberFormat::render('INV/{Y}{m}{d}/{seq:3}', 7, $at))->toBe('INV/20270101/007')
        ->and(NumberFormat::key('order', 'yearly', $at))->toBe('order:2027');
});

it('runs the daily stats after the store\'s midnight', function () {
    $event = collect(app(Schedule::class)->events())->first(fn ($e) => str_contains((string) $e->command, 'commerce:stats'));

    expect($event->expression)->toBe('20 0 * * *')->and($event->timezone)->toBe('Asia/Jakarta');
})->skip(fn () => ! class_exists(Schedule::class));

it('reads quiet hours on the store clock by default', function () {
    config(['commerce.marketing.timezone' => null]);

    expect(SendingRules::timezone(''))->toBe('Asia/Jakarta');
});

it('accepts a transfer made today in WIB, after midnight there but not yet in UTC', function () {
    Carbon::setTestNow(Carbon::parse('2026-12-07 01:00', 'Asia/Jakarta')->utc()); // 18:00 UTC on the 6th

    expect(validator(['d' => '2026-12-07'], ['d' => ['date', 'before_or_equal:'.StoreTime::today()]])->passes())->toBeTrue()
        ->and(validator(['d' => '2026-12-08'], ['d' => ['date', 'before_or_equal:'.StoreTime::today()]])->passes())->toBeFalse();
});

it('ends gift cards and quotes at the end of the store day', function () {
    expect(StoreTime::endOfDay('2026-12-31')->toDateTimeString())->toBe('2026-12-31 16:59:59');
    app(ToggleFeature::class)->handle('loyalty', true);
    actingAsSuperAdmin();
    $this->post('/admin/commerce/gift-cards', ['values' => ['value' => 100000, 'quantity' => 1, 'expires_at' => '2026-12-31', 'note' => 'WIB']])->assertSessionHasNoErrors();
    expect(DB::table('commerce_gift_cards')->latest('id')->value('expires_at'))->toBe('2026-12-31 16:59:59');
});
