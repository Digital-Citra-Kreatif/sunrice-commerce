<?php

declare(strict_types=1);

use Sunrice\Admin\Actions\Preferences\SetPanelLanguage;
use Sunrice\Commerce\Admin\PanelNumber;
use Sunrice\Commerce\Admin\StatusWords;
use Sunrice\Commerce\Inventory\Actions\AdjustStock;
use Sunrice\Commerce\Loyalty\Models\LoyaltyRule;
use Sunrice\Commerce\Orders\Models\Order;
use Sunrice\Commerce\Promotions\Vouchers\Voucher;
use Sunrice\Commerce\Settings\StoreSettings;
use Sunrice\Commerce\Support\MoneyFormatter;
use Sunrice\Commerce\Support\StoreTime;

/** Staff whose panel speaks Indonesian. */
function indonesianStaff(): void
{
    config(['sunrice-admin.locales' => ['en' => 'English', 'id' => 'Bahasa Indonesia']]);
    app(SetPanelLanguage::class)->handle(actingAsSuperAdmin(), 'id');
}

it('writes dates and times for staff in their language, without the zone', function () {
    config(['commerce.timezone' => 'Asia/Jakarta']);

    expect(StoreTime::panel('2026-10-19 07:30:00'))->toBe('19 Oct 2026, 14:30')
        ->and(StoreTime::panel('2026-10-19 17:30:00', false))->toBe('20 Oct 2026')
        ->and(StoreTime::panel('2026-09-01 01:00:00', false))->toBe('1 Sept 2026')
        ->and(StoreTime::panel(null))->toBe('');

    app()->setLocale('id');
    expect(StoreTime::panel('2026-10-19 07:30:00'))->toBe('19 Okt 2026, 14.30')
        ->and(StoreTime::panel('2026-08-01 01:00:00', false))->toBe('1 Agu 2026')
        // The shop and its emails keep the zone.
        ->and(StoreTime::format('2026-10-19 07:30:00', 'j M, H:i'))->toBe('19 Okt, 14:30 WIB');
});

it('groups numbers for staff as their language does', function () {
    expect(PanelNumber::format(12500))->toBe('12,500')
        ->and(PanelNumber::format(2.5, 2))->toBe('2.5')
        ->and(PanelNumber::format(100.0, 1))->toBe('100');

    $rule = new LoyaltyRule(['type' => 'multiplier', 'multiplier' => 150]);
    expect($rule->describe(PanelNumber::decimal()))->toBe('×1.5')
        ->and($rule->describe())->toBe('×1,5'); // the shop's own writing

    app()->setLocale('id');
    expect(PanelNumber::format(12500))->toBe('12.500')
        ->and(PanelNumber::format(2.5, 2))->toBe('2,5');
});

it('writes a new store\'s money with a space that never breaks, and keeps a saved format', function () {
    $currency = (require dirname(__DIR__, 3).'/config/commerce.php')['defaults']['general']['currency'];
    config(['commerce.defaults.general.currency' => $currency]);
    app()->forgetInstance(MoneyFormatter::class);
    expect(app(MoneyFormatter::class)->format(532000))->toBe("Rp\u{00a0}532.000")
        ->and(app(MoneyFormatter::class)->format(-2500))->toBe("-Rp\u{00a0}2.500")
        ->and(app(MoneyFormatter::class)->parse("Rp\u{00a0}532.000"))->toBe(532000);

    app(StoreSettings::class)->saveSection('general', ['currency' => ['space' => false] + $currency] + app(StoreSettings::class)->section('general'));
    expect(app(MoneyFormatter::class)->format(532000))->toBe('Rp532.000');
});

it('has a word for every state staff see, in both languages', function () {
    $words = fn (): array => [
        StatusWords::payment('pending'), StatusWords::confirmation('submitted'), StatusWords::download('used_up'), StatusWords::download(null),
        StatusWords::source('gateway'), StatusWords::productState('trashed'), StatusWords::productType(null),
        ...array_column(StatusWords::stockReasons(), 'label'),
    ];
    $english = $words();
    app()->setLocale('id');
    $indonesian = $words();

    expect($english)->toContain('Waiting for payment', 'Waiting', 'Used up', 'Payment provider', 'In the trash', 'Not published', 'Manual change')
        ->and($indonesian)->toContain('Menunggu pembayaran', 'Menunggu', 'Penyedia pembayaran', 'Di tempat sampah', 'Belum terbit', 'Diubah manual')
        ->and(array_column(StatusWords::stockReasons(), 'value'))->toBe(AdjustStock::REASONS)
        // An extension's own state still reads as words.
        ->and(StatusWords::confirmation('in_review'))->toBe('In review');
});

it('says an order page\'s states in words, not as they are stored', function () {
    config(['commerce.timezone' => 'Asia/Jakarta']);
    indonesianStaff();
    $order = makeOrder(['status' => 'pending']);
    $order->payments()->create(['method' => 'bank_transfer', 'status' => 'pending', 'amount' => 50000]);
    $order->confirmations()->create(['amount' => 50000, 'sender_name' => 'Rina', 'status' => 'submitted']);
    $order->events()->create(['type' => 'note', 'message' => 'Halo', 'source' => 'gateway']);

    $this->get("/admin/commerce/orders/{$order->id}")->assertOk()->assertInertia(fn ($page) => $page
        ->where('order.payments.0.status_label', 'Menunggu pembayaran')
        ->where('order.confirmations.0.status_label', 'Menunggu')
        ->where('order.timeline', fn ($lines) => collect($lines)->firstWhere('source', 'gateway')['source_label'] === 'Penyedia pembayaran'));
});

it('lists orders with the date and time alone, in a column that lets the page name the zone once', function () {
    config(['commerce.timezone' => 'Asia/Jakarta']);
    actingAsSuperAdmin();
    makeOrder(['placed_at' => '2026-10-19 07:30:00']);
    makeOrder(['type' => 'quote', 'status' => 'requested', 'placed_at' => '2026-10-18 07:30:00']);

    $this->get('/admin/commerce/orders')->assertOk()->assertInertia(fn ($page) => $page
        ->where('rows.data.0.date', '19 Oct 2026, 14:30')
        ->where('rows.data.1.number', Order::query()->where('type', 'quote')->sole()->displayNumber())
        ->where('rows.data.1.number_note', 'Price quote')
        ->where('columns', fn ($columns) => collect($columns)->firstWhere('key', 'date')['type'] === 'datetime'));
});

it('confirms what staff did in the panel\'s language', function () {
    indonesianStaff();
    $order = makeOrder(['status' => 'processing']);

    $this->post("/admin/commerce/orders/{$order->id}/notes", ['message' => 'Halo', 'customer' => false])
        ->assertSessionHas('success', 'Catatan ditambahkan.');
});

it('groups how often a voucher was used', function () {
    actingAsSuperAdmin();
    Voucher::query()->forceCreate(['code' => 'HEMAT', 'name' => 'Hemat', 'type' => 'percent', 'value' => 1000, 'active' => true, 'times_used' => 12345, 'usage_limit' => 20000]);

    $this->get('/admin/commerce/vouchers')->assertOk()->assertInertia(fn ($page) => $page->where('rows.data.0.times_used', '12,345 / 20,000'));
});
