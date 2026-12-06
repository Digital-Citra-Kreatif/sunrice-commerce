<?php

declare(strict_types=1);

use Illuminate\Support\Carbon;
use Sunrice\Cms\Fields\Field;
use Sunrice\Commerce\Admin\Fields\DateTimeRangeField;
use Sunrice\Commerce\Admin\ShopNavigation;
use Sunrice\Commerce\Catalog\Actions\ScaffoldStore;
use Sunrice\Commerce\Catalog\Models\Product;
use Sunrice\Commerce\Catalog\Models\Variant;
use Sunrice\Commerce\Customers\Models\Customer;
use Sunrice\Commerce\Features\Actions\ToggleFeature;
use Sunrice\Commerce\Promotions\FlashSales\FlashSale;
use Sunrice\Commerce\Promotions\FlashSales\FlashSaleDates;
use Sunrice\Commerce\Promotions\Vouchers\Voucher;
use Sunrice\Commerce\Regions\Countries;
use Sunrice\Commerce\Regions\RegionImporter;
use Sunrice\Commerce\Settings\StoreSettings;

/*
 * 0.6.50: what a store owner hit clicking through the promotion screens on a
 * real store (Furnishop staging): times typed in the browser's zone, raw
 * validation messages, folded rows reading "5000000 · 5", countries twice…
 */

beforeEach(function () {
    config(['app.timezone' => 'UTC']);
    date_default_timezone_set('UTC');
    app(ScaffoldStore::class)->handle();
    $this->entry = publishProduct(['variants' => [['id' => 'lamp', 'sku' => 'LAMP', 'price' => 1500000]]], title: 'Sora Lamp');
    $this->product = Product::query()->where('entry_id', $this->entry->id)->firstOrFail();
});

it('reads a time typed without an offset in the store\'s timezone', function () {
    config(['app.timezone' => 'Asia/Jakarta']);
    date_default_timezone_set('Asia/Jakarta');
    $field = Field::fromArray(['handle' => 'dates', 'type' => 'commerce_datetime_range']);

    // The admin form sends the wall clock typed: 10:00 in the shop is 10:00 WIB, not 10:00 UTC.
    expect(app(DateTimeRangeField::class)->normalize(['start' => '2027-01-10T10:00:00', 'end' => '2027-01-11T10:00:00'], $field))
        ->toBe(['start' => '2027-01-10T10:00:00+07:00', 'end' => '2027-01-11T10:00:00+07:00'])
        // A moment with an offset stays that moment.
        ->and(app(DateTimeRangeField::class)->normalize(['start' => '2027-01-10T03:00:00Z', 'end' => null], $field)['start'])->toBe('2027-01-10T10:00:00+07:00');
});

it('saves a flash sale at the store time the owner typed and shares the store timezone', function () {
    config(['app.timezone' => 'Asia/Jakarta']);
    date_default_timezone_set('Asia/Jakarta');
    actingAsSuperAdmin();
    $variant = Variant::query()->where('sku', 'LAMP')->firstOrFail();

    $this->post('/admin/commerce/flash-sales', ['values' => ['name' => 'Payday', 'active' => true,
        'dates' => ['start' => '2027-01-10T10:00:00', 'end' => '2027-01-11T10:00:00'],
        'items' => [['target' => [['type' => 'variant', 'id' => $variant->id, 'label' => 'Lamp']], 'discount_type' => 'percent_off', 'percent' => 10]]]])
        ->assertSessionHasNoErrors();
    $sale = FlashSale::query()->firstOrFail();

    expect($sale->starts_at->format('Y-m-d H:i T'))->toBe('2027-01-10 10:00 WIB');
    $this->get('/admin/commerce/flash-sales')->assertInertia(fn ($page) => $page->where('commerce.timezone', 'Asia/Jakarta')
        ->where('rows.data.0.starts_at', '10 Jan 2027, 10:00 WIB'));
});

it('names the products and the other sale when flash sales overlap', function () {
    actingAsSuperAdmin();
    $variant = Variant::query()->where('sku', 'LAMP')->firstOrFail();
    $values = fn (string $name) => ['name' => $name, 'active' => true, 'dates' => ['start' => now()->addDay()->toIso8601String(), 'end' => now()->addDays(2)->toIso8601String()],
        'items' => [['target' => [['type' => 'variant', 'id' => $variant->id, 'label' => 'Lamp']], 'discount_type' => 'percent_off', 'percent' => 15]]];
    $this->post('/admin/commerce/flash-sales', ['values' => $values('Harbolnas')])->assertSessionHasNoErrors();

    $this->post('/admin/commerce/flash-sales', ['values' => $values('Clash')])
        ->assertSessionHasErrors(['values.items' => 'Sora Lamp is already in "Harbolnas" ('
            .FlashSaleDates::label(FlashSale::query()->firstOrFail()->starts_at).' – '
            .FlashSaleDates::label(FlashSale::query()->firstOrFail()->ends_at)
            .'). A product can be in one flash sale at a time: change the dates, or remove it from one of the sales.']);
});

it('ends a running flash sale now, keeping it, and offers End now only while it runs', function () {
    actingAsSuperAdmin();
    $sale = FlashSale::query()->create(['name' => 'Running', 'slug' => 'running', 'active' => true, 'starts_at' => now()->subHour(), 'ends_at' => now()->addDay()]);
    $sale->items()->create(['product_id' => $this->product->id, 'discount_type' => 'percent_off', 'discount_value' => 2000]);

    $this->get("/admin/commerce/flash-sales/{$sale->id}/edit")->assertInertia(fn ($page) => $page
        ->where('actions.0.label', 'End now')->where('actions.0.url', "commerce/flash-sales/{$sale->id}/end")
        ->where('deleteConfirm', fn (string $text) => str_contains($text, 'End now')));
    Carbon::setTestNow(now()->addMinute());
    $this->post("/admin/commerce/flash-sales/{$sale->id}/end")->assertSessionHasNoErrors()->assertSessionHas('success');

    expect($sale->fresh()->ends_at->getTimestamp())->toBe(now()->getTimestamp())->and(FlashSale::query()->count())->toBe(1);
    $this->get("/admin/commerce/flash-sales/{$sale->id}/edit")->assertInertia(fn ($page) => $page->where('actions', []));
    $this->get('/admin/commerce/flash-sales')->assertInertia(fn ($page) => $page->where('rows.data.0.status', 'Ended'));
    // Ending one that isn't running says so.
    $this->post("/admin/commerce/flash-sales/{$sale->id}/end")->assertSessionHasErrors('sale');
    Carbon::setTestNow();
});

it('explains a bad voucher code or flash sale slug in words', function () {
    actingAsSuperAdmin();
    $this->post('/admin/commerce/vouchers', ['values' => ['name' => 'Y', 'code' => 'QA BAD', 'type' => 'percent', 'percent' => 5, 'audience' => 'everyone']])
        ->assertSessionHasErrors(['values.code' => 'Use only letters, numbers, - and _ in the code (no spaces).']);
    $this->post('/admin/commerce/flash-sales', ['values' => ['name' => 'X', 'slug' => 'Year End!', 'active' => false,
        'dates' => ['start' => now()->addDay()->toIso8601String(), 'end' => now()->addDays(2)->toIso8601String()],
        'items' => [['target' => [['type' => 'product', 'id' => $this->product->id, 'label' => 'Lamp']], 'discount_type' => 'percent_off', 'percent' => 10]]]])
        ->assertSessionHasErrors(['values.slug' => 'Use only lowercase letters, numbers and dashes in the URL slug, e.g. year-end-sale.']);
});

it('describes spend tiers, prices and destinations as owners read them', function () {
    actingAsSuperAdmin();
    $voucher = Voucher::query()->create(['name' => 'Tiers', 'code' => 'TIERS', 'type' => 'percent', 'value' => 500]);
    $field = fn ($fields, string $handle) => collect($fields)->firstWhere('handle', $handle);

    $this->get("/admin/commerce/vouchers/{$voucher->id}/edit")->assertInertia(fn ($page) => $page
        ->where('form.fields', function ($fields) use ($field) {
            $tiers = $field($fields, 'tiers');
            $rows = collect($tiers['fields']);

            return $tiers['config']['item_label'] === 'tier'
                // Percent or amount by the voucher's discount (the row's condition reads the form's `type`).
                && $rows->firstWhere('handle', 'percent')['condition'] == ['field' => 'type', 'operator' => 'equals', 'value' => 'percent']
                && $rows->firstWhere('handle', 'amount')['condition'] == ['field' => 'type', 'operator' => 'not_equals', 'value' => 'percent']
                && $rows->firstWhere('handle', 'percent')['config']['summary_suffix'] === '%'
                && $field($fields, 'destinations')['config']['item_label'] === 'destination';
        })
        ->where('deleteConfirm', fn (string $text) => str_contains($text, 'TIERS')));
    $this->get('/admin/commerce/pricing-rules/create')->assertInertia(fn ($page) => $page
        ->where('form.fields', fn ($fields) => $field($fields, 'tiers')['config']['item_label'] === 'price'
            && collect($field($fields, 'tiers')['fields'])->firstWhere('handle', 'type')['config']['default'] === 'percent_off'));
    $this->get('/admin/commerce/flash-sales/create')->assertInertia(fn ($page) => $page
        ->where('form.fields', fn ($fields) => $field($fields, 'items')['config']['item_label'] === 'product'
            && collect($field($fields, 'items')['fields'])->firstWhere('handle', 'discount_type')['config']['default'] === 'percent_off'));
    // The long discount text wraps, so Ends and Status stay on screen.
    $this->get('/admin/commerce/vouchers')->assertInertia(fn ($page) => $page->where('columns', fn ($columns) => collect($columns)->firstWhere('key', 'discount')['wrap'] === true));
});

it('offers each country once', function () {
    $labels = array_column(Countries::options(), 'label');

    expect(count($labels))->toBe(count(array_unique($labels)))
        ->and(array_column(Countries::options(), 'value'))->toContain('DE', 'RS', 'GB')->not->toContain('DD', 'YU', 'UK')
        // Old addresses keep their country's name.
        ->and(Countries::name('UK', 'en'))->toBe(Countries::name('GB', 'en'));
});

it('asks for points other than zero in words', function () {
    actingAsSuperAdmin();
    app(ToggleFeature::class)->handle('loyalty', true);
    app(StoreSettings::class)->saveSection('loyalty', ['earn_percent' => 5]);
    $customer = Customer::query()->create(['email' => 'rina@example.com', 'name' => 'Rina']);

    $response = $this->put("/admin/commerce/loyalty/{$customer->id}", ['values' => ['points' => 0]]);
    $response->assertSessionHasErrors(['values.points' => 'Enter a number other than 0: positive to add points, negative to deduct.']);
});

it('marks Marketing in the sidebar on a campaign\'s own pages', function () {
    $navigation = ShopNavigation::withShopPaths([['group' => 'Shop', 'items' => [
        ['key' => 'commerce-marketing', 'label' => 'Marketing', 'url' => 'commerce/marketing/campaigns', 'icon' => 'mail', 'children' => []],
    ]]], false);

    expect($navigation[0]['items'][0]['matches'])->toBe(['commerce/marketing']);
});

afterEach(function () {
    config(['app.timezone' => 'UTC']);
    date_default_timezone_set('UTC');
});

it('frees a deleted voucher\'s code for a new voucher', function () {
    actingAsSuperAdmin();
    $old = Voucher::query()->create(['name' => 'Welcome', 'code' => 'WELCOME10', 'type' => 'percent', 'value' => 1000]);

    $this->delete("/admin/commerce/vouchers/{$old->id}")->assertRedirect();
    expect(Voucher::withTrashed()->find($old->id)->code)->toBe("WELCOME10~{$old->id}");
    $this->post('/admin/commerce/vouchers', ['values' => ['name' => 'Welcome again', 'code' => 'welcome10', 'type' => 'percent', 'percent' => 10, 'audience' => 'everyone']])
        ->assertSessionHasNoErrors();
    expect(Voucher::query()->where('code', 'WELCOME10')->value('name'))->toBe('Welcome again');
    // Restored while its code is taken: it keeps the freed one.
    Voucher::withTrashed()->find($old->id)->restore();
    expect($old->fresh()->code)->toBe("WELCOME10~{$old->id}");
});

it('names a voucher\'s destinations by their places, not "Destination 2"', function () {
    (new RegionImporter(dirname(__DIR__, 2).'/Fixtures/regions'))->import(2);
    actingAsSuperAdmin();
    $voucher = Voucher::query()->create(['name' => 'Bandung', 'code' => 'BDG', 'type' => 'percent', 'value' => 500,
        'destinations' => [['country' => 'ID', 'region_code' => '32.73'], ['country' => 'ID', 'region_code' => '32'], ['country' => 'SG']]]);

    $this->get("/admin/commerce/vouchers/{$voucher->id}/edit")->assertInertia(fn ($page) => $page
        ->where('form.values.destinations', fn ($rows) => collect($rows)->pluck('region.label')->all() === ['Kota Bandung, Jawa Barat', 'Jawa Barat', Countries::name('SG')]));
});
