<?php

declare(strict_types=1);

use Dom\HTMLDocument;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use Sunrice\Cms\Models\Entry;
use Sunrice\Cms\Models\EntryTranslation;
use Sunrice\Cms\Models\Term;
use Sunrice\Commerce\Catalog\Actions\ScaffoldStore;
use Sunrice\Commerce\Catalog\ProductQuery;
use Sunrice\Commerce\Customers\CurrentCustomer;
use Sunrice\Commerce\Features\Actions\ToggleFeature;
use Sunrice\Commerce\Features\Features;
use Sunrice\Commerce\Pricing\PricingContext;
use Sunrice\Commerce\Promotions\Actions\SaveVoucher;
use Sunrice\Commerce\Promotions\Vouchers\StoreVoucher;
use Sunrice\Commerce\Promotions\Vouchers\StoreVouchers;
use Sunrice\Commerce\Promotions\Vouchers\Voucher;
use Sunrice\Commerce\Promotions\Vouchers\VoucherRedemptions;
use Sunrice\Commerce\Settings\StoreSettings;
use Sunrice\Commerce\Support\MoneyFormatter;

/** A voucher listed on product pages. */
function storeVoucher(array $attributes = [], array $targets = []): Voucher
{
    $voucher = Voucher::query()->create(array_replace([
        'name' => 'Voucher', 'code' => 'V'.Str::upper(Str::random(6)), 'type' => 'fixed_cart', 'value' => 10000, 'show_on_storefront' => true,
    ], $attributes));
    foreach ($targets as [$mode, $type, $id]) {
        $voucher->targets()->create(['mode' => $mode, 'target_type' => $type, 'target_id' => $id]);
    }
    StoreVouchers::flush();

    return $voucher;
}

/** @return array<int, string> codes (or names) listed for the entry */
function vouchersFor(Entry $entry): array
{
    app()->forgetScopedInstances();

    return array_map(fn (StoreVoucher $v) => $v->code ?? $v->name, app(StoreVouchers::class)->forProduct(commerce_product($entry)));
}

function voucherProduct(string $title = 'Kursi', int $price = 150000, array $terms = []): Entry
{
    $entry = publishProduct(['variants' => [['id' => Str::slug($title), 'sku' => Str::upper(Str::slug($title)), 'price' => $price]]], title: $title);
    $entry->terms()->attach(array_map(fn (Term $t) => $t->id, $terms));

    return $entry;
}

beforeEach(function () {
    app(ScaffoldStore::class)->handle();
    Cache::forget(StoreVouchers::CACHE_KEY);
});

it('formats compact amounts in the current language', function () {
    $money = app(MoneyFormatter::class);
    app()->setLocale('id');
    expect($money->compact(10000))->toBe('Rp10RB')
        ->and($money->compact(100000))->toBe('Rp100RB')
        ->and($money->compact(1500000))->toBe('Rp1,5JT')
        ->and($money->compact(1990000))->toBe('Rp1,9JT')                 // rounded down: never overstated
        ->and($money->compact(1990000, roundUp: true))->toBe('Rp2JT')
        ->and($money->compact(2000000000))->toBe('Rp2M')
        ->and($money->compact(950))->toBe('Rp950')
        ->and($money->compact(125000, withSymbol: false))->toBe('125RB')
        ->and(commerce_money_compact(12500))->toBe('Rp12,5RB')
        ->and($money->compact(100900, roundUp: true))->toBe('Rp101RB')        // a minimum is never understated
        ->and($money->compact(100900))->toBe('Rp100RB')
        ->and($money->compact(99999, roundUp: true))->toBe('Rp100RB');
    $cents = new MoneyFormatter(['symbol' => '$', 'decimals' => 2]);
    expect($cents->compact(1050, roundUp: true))->toBe('$11')
        ->and($cents->compact(1050))->toBe('$10')
        ->and($cents->compact(250000))->toBe('$2,5RB');
    app()->setLocale('en');
    expect($money->compact(10000))->toBe('Rp10K')
        ->and($money->compact(1500000))->toBe('Rp1.5M')
        ->and($money->compact(3000000000))->toBe('Rp3B');
});

it('labels vouchers by type with their minimum spend', function () {
    app()->setLocale('id');
    $label = function (array $attributes): string {
        $voucher = storeVoucher($attributes);
        Cache::forget(StoreVouchers::CACHE_KEY);
        app()->forgetScopedInstances();

        return collect(app(StoreVouchers::class)->listed())->firstWhere('id', $voucher->id)->text();
    };

    expect($label(['type' => 'fixed_cart', 'value' => 10000]))->toBe('Diskon Rp10RB')
        ->and($label(['type' => 'percent', 'value' => 1000, 'max_discount' => 50000]))->toBe('Diskon 10% s.d. Rp50RB')
        ->and($label(['type' => 'percent', 'value' => 1250]))->toBe('Diskon 12.5%')
        ->and($label(['type' => 'free_shipping', 'value' => 0, 'min_subtotal' => 100000]))->toBe('Gratis Ongkir Min. Rp100RB')
        ->and($label(['type' => 'fixed_item', 'value' => 5000]))->toBe('Diskon Rp5RB/barang')
        ->and($label(['type' => 'buy_x_get_y', 'value' => 0, 'bxgy' => ['buy_qty' => 2, 'get_qty' => 1, 'get_type' => 'free', 'get_value' => 0]]))->toBe('Beli 2 Gratis 1');

    app()->setLocale('en');
    expect($label(['type' => 'free_shipping', 'value' => 0, 'min_subtotal' => 100000]))->toBe('Free shipping Min. Rp100K')
        ->and($label(['type' => 'percent', 'value' => 1000, 'max_discount' => 50000]))->toBe('10% off up to Rp50K');
});

it('lists only active, public, running vouchers with uses left', function () {
    $entry = voucherProduct();
    storeVoucher(['code' => 'OK']);
    storeVoucher(['code' => 'SECRET', 'show_on_storefront' => false]);
    storeVoucher(['code' => 'OFF', 'active' => false]);
    storeVoucher(['code' => 'LATER', 'starts_at' => now()->addDay()]);
    storeVoucher(['code' => 'OVER', 'ends_at' => now()->subMinute()]);
    storeVoucher(['code' => 'USEDUP', 'usage_limit' => 3, 'times_used' => 3]);
    storeVoucher(['code' => 'GONE'])->delete();
    storeVoucher(['name' => 'Otomatis', 'code' => null, 'automatic' => true]);

    expect(vouchersFor($entry))->toBe(['Otomatis', 'OK']);
});

it('respects product, category and brand targets and sale exclusions', function () {
    $furniture = term('product_categories', 'Furnitur');
    $chairs = term('product_categories', 'Kursi', $furniture);
    $acme = term('brands', 'Acme');
    $chair = voucherProduct('Kursi Kayu', terms: [$chairs, $acme]);
    $lamp = voucherProduct('Lampu');
    $sale = publishProduct(['variants' => [['id' => 'meja', 'sku' => 'MEJA', 'price' => 90000, 'compare_at_price' => 120000]]], title: 'Meja');
    $chairProduct = commerce_product($chair)->product;

    storeVoucher(['code' => 'ALL']);
    storeVoucher(['code' => 'FURNITURE'], [['include', 'term', $furniture->id]]);   // a parent category covers its children
    storeVoucher(['code' => 'ACME'], [['include', 'term', $acme->id]]);
    storeVoucher(['code' => 'CHAIR'], [['include', 'product', $chairProduct->id]]);
    storeVoucher(['code' => 'NOTCHAIR'], [['exclude', 'product', $chairProduct->id]]);
    storeVoucher(['code' => 'FULLPRICE', 'exclude_sale_items' => true]);

    expect(vouchersFor($chair))->toBe(['ALL', 'FURNITURE', 'ACME', 'CHAIR', 'FULLPRICE'])
        ->and(vouchersFor($lamp))->toBe(['ALL', 'NOTCHAIR', 'FULLPRICE'])
        ->and(vouchersFor($sale))->toBe(['ALL', 'NOTCHAIR']);
});

it('lists a voucher only when a variant passes both its inclusion and exclusion', function () {
    $entry = publishProduct([
        'type' => 'variable',
        'options' => [['id' => 'size', 'name' => 'Ukuran', 'values' => [['id' => 's', 'label' => 'S'], ['id' => 'm', 'label' => 'M']]]],
        'variants' => [
            ['id' => 'v-s', 'options' => ['size' => 's'], 'sku' => 'K-S', 'price' => 99000],
            ['id' => 'v-m', 'options' => ['size' => 'm'], 'sku' => 'K-M', 'price' => 99000],
        ],
    ], title: 'Kaos');
    [$small, $medium] = commerce_product($entry)->product->variants->sortBy('sku')->pluck('id')->map(fn ($id) => (int) $id)->values()->all();

    storeVoucher(['code' => 'NONE'], [['include', 'variant', $medium], ['exclude', 'variant', $medium]]);
    storeVoucher(['code' => 'MEDIUM'], [['include', 'variant', $medium], ['exclude', 'variant', $small]]);
    storeVoucher(['code' => 'NOTSMALL'], [['exclude', 'variant', $small]]);
    storeVoucher(['code' => 'NOTBOTH'], [['exclude', 'variant', $small], ['exclude', 'variant', $medium]]);

    expect(vouchersFor($entry))->toBe(['MEDIUM', 'NOTSMALL']);
});

it('lists a no-sale-items voucher while one eligible variant is at full price', function () {
    $mixed = publishProduct([
        'type' => 'variable',
        'options' => [['id' => 'size', 'name' => 'Ukuran', 'values' => [['id' => 's', 'label' => 'S'], ['id' => 'm', 'label' => 'M']]]],
        'variants' => [
            ['id' => 'v-s', 'options' => ['size' => 's'], 'sku' => 'M-S', 'price' => 90000, 'compare_at_price' => 120000],
            ['id' => 'v-m', 'options' => ['size' => 'm'], 'sku' => 'M-M', 'price' => 99000],
        ],
    ], title: 'Campur');
    $small = (int) commerce_product($mixed)->product->variants->firstWhere('sku', 'M-S')->id;

    storeVoucher(['code' => 'FULLPRICE', 'exclude_sale_items' => true]);
    storeVoucher(['code' => 'SMALLONLY', 'exclude_sale_items' => true], [['include', 'variant', $small]]);

    expect(in_array('sale', commerce_product($mixed)->badges, true))->toBeTrue()
        ->and(vouchersFor($mixed))->toBe(['FULLPRICE']);   // the small one is on sale, so SMALLONLY has no eligible variant
});

it('shows vouchers only to shoppers who can use them', function () {
    $entry = voucherProduct();
    storeVoucher(['code' => 'EVERYONE']);
    storeVoucher(['code' => 'MEMBERS', 'audience' => 'signed_in']);
    storeVoucher(['code' => 'VIP', 'audience' => 'roles', 'roles' => ['vip']]);
    $listed = storeVoucher(['code' => 'RINA', 'audience' => 'customers']);
    $listed->customers()->create(['email' => 'rina@example.com']);
    storeVoucher(['code' => 'FIRST', 'audience' => 'first_order']);
    $once = storeVoucher(['code' => 'ONCE', 'usage_limit_per_customer' => 1]);

    expect(vouchersFor($entry))->toBe(['EVERYONE', 'FIRST', 'ONCE']);

    $rina = buyer('rina@example.com');
    $this->actingAs($rina, CurrentCustomer::guard());
    expect(vouchersFor($entry))->toBe(['EVERYONE', 'MEMBERS', 'RINA', 'FIRST', 'ONCE']);

    makeOrder(['email' => 'rina@example.com', 'user_id' => $rina->id, 'status' => 'processing']);
    app(VoucherRedemptions::class)->redeem($once, 99, 1000, PricingContext::for($rina));
    expect(vouchersFor($entry))->toBe(['EVERYONE', 'MEMBERS', 'RINA']);
});

it('hides vouchers with the vouchers module off, with the setting off, and on catalog-mode products', function () {
    $entry = voucherProduct();
    storeVoucher(['code' => 'OK']);

    $this->get('/products/kursi')->assertOk()->assertSee('Voucher Toko')->assertSee('data-commerce-voucher-open', false);

    app(StoreSettings::class)->saveSection('catalog', ['store_vouchers' => 'off']);
    $this->get('/products/kursi')->assertOk()->assertDontSee('Voucher Toko');

    app(StoreSettings::class)->saveSection('catalog', ['store_vouchers' => 'product', 'default_purchase_mode' => 'catalog']);
    expect(vouchersFor($entry))->toBe([]);

    app(StoreSettings::class)->saveSection('catalog', ['default_purchase_mode' => 'cart']);
    app(ToggleFeature::class)->handle('vouchers', false);
    app(Features::class)->flush();
    $this->get('/products/kursi')->assertOk()->assertDontSee('Voucher Toko');
});

it('renders badges and the details popup on the product page', function () {
    voucherProduct();
    storeVoucher(['code' => 'HEMAT10', 'name' => 'Hemat akhir tahun', 'description' => 'Berlaku untuk semua produk.', 'type' => 'fixed_cart', 'value' => 10000,
        'min_subtotal' => 100000, 'ends_at' => now()->setDate(2030, 12, 31)->setTime(23, 59)]);
    storeVoucher(['name' => 'Ongkir', 'code' => null, 'automatic' => true, 'type' => 'free_shipping', 'value' => 0, 'min_subtotal' => 100000]);

    $page = $this->get('/products/kursi')->assertOk()->getContent();
    expect($page)->toContain('class="commerce-voucher-badge commerce-voucher-badge--fixed_cart"')
        ->toContain('<span class="commerce-voucher-badge__label">Diskon Rp10RB</span>')
        ->toContain('<span class="commerce-voucher-badge__min">Min. Rp100RB</span>')
        ->toContain('commerce-voucher-badge--free_shipping')
        ->toContain('Gratis Ongkir')
        ->toContain('<dialog id="commerce-vouchers-')
        // 0.6.89: the details are a deferred part (the page's first HTML stays within budget).
        ->toMatch('/data-commerce-deferred="vouchers-commerce-vouchers-[^"]+"/')
        ->not->toContain('Hemat akhir tahun');

    $html = $this->get('/products/kursi?deferred=1')->assertOk()->getContent();
    expect($html)->toContain('<!--commerce:deferred:vouchers-commerce-vouchers-')
        ->toContain('Hemat akhir tahun')
        ->toContain('Berlaku untuk semua produk.')
        ->toContain('Minimal belanja Rp100.000.')
        ->toContain('Berlaku hingga 31 Des 2030, 23:59')
        ->toContain('data-commerce-voucher-copy="HEMAT10"')
        ->toContain('Otomatis terpasang di keranjang');
    // The automatic discount has no code to copy.
    expect(substr_count($html, 'data-commerce-voucher-copy='))->toBe(1);
});

it('says listed codes apply automatically while the store applies them, and keeps the copy button', function () {
    voucherProduct();
    storeVoucher(['code' => 'HEMAT10', 'name' => 'Hemat']);
    storeVoucher(['code' => 'PERTAMA', 'name' => 'Pertama', 'audience' => 'first_order']);
    storeVoucher(['name' => 'Ongkir', 'code' => null, 'automatic' => true, 'type' => 'free_shipping', 'value' => 0]);
    $how = function (string $html): array {
        $doc = HTMLDocument::createFromString($html, LIBXML_NOERROR);
        $lines = [];
        foreach ($doc->querySelectorAll('.commerce-voucher') as $voucher) {
            $lines[trim($voucher->querySelector('.commerce-voucher__name')->textContent)] = trim($voucher->querySelector('.commerce-voucher__how')->textContent);
        }

        return $lines;
    };

    // On (the default): a guest's code for everyone in the cart, a first-order code once signed in at checkout.
    $html = $this->get('/products/kursi?deferred=1')->assertOk()->getContent();
    expect($how($html))->toBe([
        'Ongkir' => 'Otomatis terpasang di keranjang jika syarat terpenuhi.',
        'Hemat' => 'Otomatis dipakai di keranjang saat pesanan memenuhi syarat.',
        'Pertama' => 'Otomatis dipakai saat checkout jika pesanan memenuhi syarat.',
    ])->and($html)->toContain('data-commerce-voucher-copy="HEMAT10"')->toContain('data-commerce-voucher-copy="PERTAMA"');

    $this->actingAs(buyer(), CurrentCustomer::guard());
    app()->forgetScopedInstances();
    expect($how($this->get('/products/kursi?deferred=1')->getContent())['Pertama'])->toBe('Otomatis dipakai di keranjang saat pesanan memenuhi syarat.');

    // Off: codes are typed.
    app(StoreSettings::class)->saveSection('checkout', ['auto_vouchers' => false]);
    app()->forgetScopedInstances();
    expect($how($this->get('/products/kursi?deferred=1')->getContent()))->toBe([
        'Ongkir' => 'Otomatis terpasang di keranjang jika syarat terpenuhi.',
        'Hemat' => 'Masukkan kode di keranjang atau saat checkout.',
        'Pertama' => 'Masukkan kode di keranjang atau saat checkout.',
    ]);
    app()->setLocale('en');
    expect(__('commerce::storefront.vouchers.auto_code'))->toBe('Applied automatically in your cart when your order qualifies.');
});

it('shows compact badges on product cards only when turned on', function () {
    voucherProduct();
    foreach (['A', 'B', 'C', 'D'] as $i => $code) {
        storeVoucher(['code' => $code, 'value' => 1000 * ($i + 1)]);
    }

    $this->get('/products')->assertOk()->assertDontSee('commerce-vouchers--compact', false);

    app(StoreSettings::class)->saveSection('catalog', ['store_vouchers' => 'product_and_cards', 'store_vouchers_card_limit' => 2]);
    $html = $this->get('/products')->assertOk()->getContent();

    expect($html)->toContain('commerce-vouchers commerce-vouchers--compact')
        ->toContain('>Diskon Rp1RB</span>')->toContain('>Diskon Rp2RB</span>')->not->toContain('>Diskon Rp3RB</span>')
        ->toContain('>+2</span>')
        ->toContain('aria-label="Voucher: Diskon Rp1RB, Diskon Rp2RB, Diskon Rp3RB, Diskon Rp4RB"')
        ->not->toContain('<dialog id="commerce-vouchers-');
});

it('resolves vouchers for a page of cards in a fixed number of queries', function () {
    $category = term('product_categories', 'Furnitur');
    storeVoucher(['code' => 'CAT'], [['include', 'term', $category->id]]);
    storeVoucher(['code' => 'ALL', 'audience' => 'first_order', 'usage_limit_per_customer' => 1]);
    app(StoreSettings::class)->saveSection('catalog', ['store_vouchers' => 'product_and_cards']);

    $measure = function (int $count) use ($category): int {
        foreach (range(1, $count) as $i) {
            voucherProduct('Produk '.Str::random(8), 1000 * $i, [$category]);
        }
        app()->forgetScopedInstances();
        Cache::forget(StoreVouchers::CACHE_KEY);
        app(StoreVouchers::class)->listed(); // warm the shared cache
        app()->forgetScopedInstances();
        DB::flushQueryLog();
        DB::enableQueryLog();
        $page = ProductQuery::make()->paginate(24);
        $store = app(StoreVouchers::class);
        $listed = $page->getCollection()->map(fn (EntryTranslation $e) => count($store->forProduct(commerce_product($e))))->all();
        $queries = count(DB::getQueryLog());
        DB::disableQueryLog();
        expect(array_unique($listed))->toBe([2]);

        return $queries;
    };

    $few = $measure(3);
    $many = $measure(12);

    expect($many)->toBe($few);
});

it('clears the cached list when a listed voucher changes or gets used up', function () {
    $entry = voucherProduct();
    $voucher = storeVoucher(['code' => 'ONE', 'usage_limit' => 1]);
    expect(vouchersFor($entry))->toBe(['ONE']);

    $voucher->update(['value' => 20000]);
    expect(collect(app(StoreVouchers::class)->listed())->first()->value)->toBe(20000);

    app(VoucherRedemptions::class)->redeem($voucher->fresh(), 7, 1000, new PricingContext(email: 'a@example.com'));
    expect(vouchersFor($entry))->toBe([]);

    app(VoucherRedemptions::class)->release(7);
    expect(vouchersFor($entry))->toBe(['ONE']);

    $voucher->update(['show_on_storefront' => false]);
    expect(vouchersFor($entry))->toBe([]);
});

it('saves the storefront toggle and terms from the voucher form', function () {
    $voucher = app(SaveVoucher::class)->handle(app(SaveVoucher::class)->blank(), [
        ...app(SaveVoucher::class)->values(app(SaveVoucher::class)->blank()),
        'name' => 'Ongkir', 'code' => 'ONGKIR', 'type' => 'free_shipping', 'show_on_storefront' => true, 'description' => ' Untuk pengiriman Jawa. ',
    ]);

    expect($voucher->fresh()->show_on_storefront)->toBeTrue()
        ->and($voucher->fresh()->description)->toBe('Untuk pengiriman Jawa.')
        ->and(app(SaveVoucher::class)->values($voucher->fresh())['show_on_storefront'])->toBeTrue();
});

it('lists a "not at a bulk price" voucher on a product with bulk prices and says so in its details', function () {
    $entry = publishProduct(['variants' => [['id' => 'aruna', 'sku' => 'ARUNA', 'price' => 1950000]],
        'tiers' => [['min_qty' => 6, 'type' => 'percent_off', 'value' => 1000]]], title: 'Aruna');
    storeVoucher(['code' => 'NOBULK', 'exclude_bulk_priced' => true]);
    storeVoucher(['code' => 'BOTH', 'exclude_bulk_priced' => true, 'exclude_sale_items' => true]);
    storeVoucher(['code' => 'PLAIN']);

    // One chair is never at a bulk price: the voucher is listed.
    expect(vouchersFor($entry))->toBe(['NOBULK', 'BOTH', 'PLAIN']);
    $listed = collect(app(StoreVouchers::class)->forProduct(commerce_product($entry)))->keyBy('code');
    expect($listed['NOBULK']->conditions())->toBe(['Not for items at a bulk price.'])
        ->and($listed['BOTH']->conditions())->toBe(['Not for items already on sale.', 'Not for items at a bulk price.'])
        ->and($listed['PLAIN']->conditions())->toBe([]);
    app()->setLocale('id');
    expect($listed['NOBULK']->conditions())->toBe(['Tidak berlaku untuk produk dengan harga grosir.']);
    app()->setLocale('en');

    // The store speaks Indonesian: the product page's voucher details say it in Indonesian.
    expect($this->get('/products/aruna?deferred=1')->assertOk()->getContent())->toContain('Tidak berlaku untuk produk dengan harga grosir.');
});
