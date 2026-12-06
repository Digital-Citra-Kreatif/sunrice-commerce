<?php

declare(strict_types=1);

use Illuminate\Foundation\Http\Middleware\ValidateCsrfToken;
use Illuminate\Notifications\AnonymousNotifiable;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\Blade;
use Illuminate\Support\Facades\Notification;
use Illuminate\Support\ViewErrorBag;
use Sunrice\Cms\Models\Entry;
use Sunrice\Commerce\Cart\CartView;
use Sunrice\Commerce\Catalog\Models\Product;
use Sunrice\Commerce\Catalog\ProductViewFactory;
use Sunrice\Commerce\Checkout\CheckoutData;
use Sunrice\Commerce\Customers\Actions\AnonymizeCustomer;
use Sunrice\Commerce\Customers\Models\Customer;
use Sunrice\Commerce\Notifications\StoreEmail;
use Sunrice\Commerce\Promotions\Actions\SendFlashSaleReminders;
use Sunrice\Commerce\Promotions\FlashSales\ActiveSales;
use Sunrice\Commerce\Promotions\FlashSales\FlashSale;
use Sunrice\Commerce\Promotions\FlashSales\FlashSaleBoundaries;
use Sunrice\Commerce\Promotions\FlashSales\FlashSaleDates;
use Sunrice\Commerce\Promotions\FlashSales\FlashSaleReminder;
use Sunrice\Commerce\Settings\StoreSettings;

use function Pest\Laravel\get;

/*
 * Flash sale urgency (0.6.43): countdowns that are cache-safe and quiet for screen readers,
 * sold · left, % off, upcoming sales with "Remind me", cart and checkout when a sale ends.
 * The mug: Rp50.000, 5 in stock (checkoutStore()).
 */

beforeEach(function () {
    $this->withoutMiddleware(ValidateCsrfToken::class);
    config(['honeypot.enabled' => false]);
    $this->mug = checkoutStore();
    $this->product = Product::query()->findOrFail($this->mug->product_id);
});

function mugSale(Product $product, array $sale = [], array $item = []): FlashSale
{
    $model = FlashSale::query()->create([...['name' => 'Payday', 'slug' => 'payday', 'badge' => '12.12', 'active' => true, 'show_countdown' => true,
        'show_progress' => true, 'show_teaser' => true, 'starts_at' => now()->subHour(), 'ends_at' => now()->addHours(2)->addMinutes(14)->addSeconds(9)], ...$sale]);
    $model->items()->create([...['product_id' => $product->id, 'discount_type' => 'percent_off', 'discount_value' => 2000], ...$item]);
    FlashSaleBoundaries::refresh([$model->id]);
    app(ActiveSales::class)->flush();
    app(ProductViewFactory::class)->flush();

    return $model;
}

it('renders a countdown that is cache-safe and quiet for screen readers', function () {
    $this->travelTo(Carbon::parse('2026-12-10T10:00:00Z'));
    mugSale($this->product, [], ['quantity_limit' => 10, 'sold_quantity' => 2]);

    $html = get('/products/mug')->assertOk()->getContent();
    $flash = str($html)->after('data-commerce-flash>')->before('<form');
    // The moment, not the time left: a kept page counts right. The server's clock is in the same format as commerce.js's.
    expect($html)->toContain('data-commerce-countdown="2026-12-10T12:14:09+00:00"')
        ->toContain('<time class="commerce-countdown__clock" datetime="2026-12-10T12:14:09+00:00" aria-hidden="true">02:14:09</time>')
        ->toContain('Berakhir 10 Des, 12:14 UTC')
        // The struck-through regular price and the % off.
        ->toContain('Rp50.000')->toContain('Rp40.000')->toContain('-20%');
    expect((string) $flash)->not->toContain('aria-live')->not->toContain('role="timer"')->toContain('Terjual 2 · sisa 5');
});

it('counts days in the clock and labels times in the store timezone', function () {
    app()->setLocale('id');
    expect(FlashSaleDates::clock(2 * 86400 + 4 * 3600 + 13 * 60 + 9))->toBe('2 hari 04:13:09')
        ->and(FlashSaleDates::clock(59))->toBe('00:00:59')
        ->and(FlashSaleDates::clock(-5))->toBe('00:00:00');
    app()->setLocale('en');
    expect(FlashSaleDates::clock(86400))->toBe('1 day 00:00:00')->and(FlashSaleDates::clock(2 * 86400))->toBe('2 days 00:00:00');
    config(['app.timezone' => 'Asia/Jakarta']);
    expect(FlashSaleDates::label(Carbon::parse('2026-12-11T17:00:00Z')))->toBe('12 Dec, 00:00 WIB');
});

it('shows sold and left, never more left than in stock, and the per-customer limit', function () {
    mugSale($this->product, ['per_customer_limit' => 2], ['quantity_limit' => 20, 'sold_quantity' => 12]);

    get('/products/mug')->assertOk()->assertSee('Terjual 12 · sisa 5')->assertSee('Harga promo untuk maks. 2 per pelanggan.')
        ->assertSee('width: 70%', false);   // 12 of the 17 the sale can still sell
});

it('says the sale price sold out and shows the regular price once the cap is used up', function () {
    mugSale($this->product, [], ['quantity_limit' => 3, 'sold_quantity' => 3]);

    $html = get('/products/mug')->assertOk()->assertSee('Harga flash sale sudah habis. Berlaku harga normal.')->getContent();
    expect($html)->not->toContain('Rp40.000')->not->toContain('commerce-badge--sale')->not->toContain('data-commerce-countdown=');
});

it('announces an upcoming sale on the product page and cards without changing the price', function () {
    $this->freezeSecond();
    mugSale($this->product, ['starts_at' => now()->addDays(2), 'ends_at' => now()->addDays(3)]);

    $page = get('/products/mug')->assertOk()->assertSee('Dimulai dalam')->assertSee('2 hari 00:00:00')->assertSee('Ingatkan saya')
        ->assertSee('Kami kirim email sekali saja, saat flash sale dimulai.')->getContent();
    expect($page)->toContain('Rp50.000')->not->toContain('Rp40.000')->not->toContain('commerce-badge--sale');

    get('/products')->assertOk()->assertSee('commerce-card__flash--upcoming', false)->assertSee('data-zero="ended"', false);
    get('/flash-sale')->assertOk()->assertSee('Segera hadir')->assertSee('Ingatkan saya');
    get('/flash-sale/payday')->assertOk()->assertSee('Dimulai dalam');
});

it('shows a running sale\'s countdown on cards, which only changes words at zero', function () {
    mugSale($this->product);

    get('/products')->assertOk()->assertSee('commerce-card__flash--running', false)->assertSee('data-zero="ended"', false)->assertSee('-20%');
});

it('takes "Remind me" once per address and emails it once when the sale starts', function () {
    Notification::fake();
    $sale = mugSale($this->product, ['starts_at' => now()->addMinutes(10), 'ends_at' => now()->addDay()]);

    $this->post("/flash-sale/{$sale->id}/remind", ['email' => 'Rina@Example.com'])->assertSessionHas('commerce.success');
    $this->postJson("/flash-sale/{$sale->id}/remind", ['email' => 'rina@example.com'])->assertOk()->assertJson(['message' => 'Siap. Kami akan mengirim email saat flash sale dimulai.']);
    $this->post("/flash-sale/{$sale->id}/remind", [])->assertSessionHasErrors('email');
    expect(FlashSaleReminder::query()->sole())->email->toBe('rina@example.com')->locale->toBe('id');

    $this->artisan('commerce:tick')->assertSuccessful();
    Notification::assertNothingSent();

    $this->travel(11)->minutes();
    $this->artisan('commerce:tick')->assertSuccessful();
    $this->artisan('commerce:tick')->assertSuccessful();
    Notification::assertSentOnDemandTimes(StoreEmail::class, 1);
    Notification::assertSentOnDemand(StoreEmail::class, function (StoreEmail $n, array $channels, AnonymousNotifiable $notifiable) {
        $mail = $n->toMail($notifiable);

        return $n->key === 'flash_sale_reminder' && $notifiable->routes['mail'] === 'rina@example.com'
            && $mail->subject === 'Sudah dimulai: Payday' && $mail->viewData['action']['url'] === url('/flash-sale/payday')
            && str_contains((string) $mail->viewData['intro'], 'sampai');
    });

    // Started: no more reminders for it.
    $this->post("/flash-sale/{$sale->id}/remind", ['email' => 'ana@example.com'])->assertSessionHasErrors(['email' => 'Flash sale ini sudah dimulai.']);
});

it('keeps reminders waiting while the email is switched off, and forgets them with the customer', function () {
    Notification::fake();
    $sale = mugSale($this->product, ['starts_at' => now()->addMinute(), 'ends_at' => now()->addDay()]);
    $customer = Customer::query()->create(['email' => 'ana@example.com']);
    FlashSaleReminder::query()->create(['flash_sale_id' => $sale->id, 'email' => 'ana@example.com', 'customer_id' => $customer->id, 'locale' => 'id']);
    app(StoreSettings::class)->saveSection('emails', ['flash_sale_reminder' => ['enabled' => false]]);
    $this->travel(2)->minutes();

    expect(app(SendFlashSaleReminders::class)->handle())->toBe(0)
        ->and(FlashSaleReminder::query()->sole()->notified_at)->toBeNull();

    app(AnonymizeCustomer::class)->handle($customer);
    expect(FlashSaleReminder::query()->count())->toBe(0);
});

it('tells a cart and a checkout that the sale ended, with both prices', function () {
    $this->travelTo(Carbon::parse('2026-12-10T10:00:00Z'));
    $sale = mugSale($this->product, ['ends_at' => now()->addMinutes(5)]);
    $user = buyer();
    $cart = cartWith([[$this->mug, 1]]);
    $input = checkoutInput();

    $html = $this->get('/cart')->assertOk()->assertSee('Payday')->getContent();
    expect($html)->toContain('commerce-cart__flash')->toContain('data-commerce-countdown="2026-12-10T10:05:00+00:00"');
    $this->get('/checkout')->assertOk()->assertSee('commerce-summary__flash', false)->assertSee('data-zero="refresh"', false);
    $seen = seenHash($cart, $input);

    $this->travel(6)->minutes();
    app()->forgetScopedInstances();
    $this->post('/checkout', [...$input, 'action' => 'place', 'totals_hash' => $seen])->assertRedirect('/checkout')
        ->assertSessionHas('commerce.changes', fn (array $changes) => in_array('Flash sale Payday sudah berakhir: Mug kembali ke harga normal Rp50.000 (sebelumnya Rp40.000).', $changes, true));

    // The checkout's in-place refresh shows the same notice in the summary.
    app()->forgetScopedInstances();
    $view = CartView::for($cart->fresh(), CheckoutData::fromCart($cart->fresh())->merge($input)->context());
    expect(collect($view->state->notices)->pluck('code'))->toContain('flash_sale_ended');
    expect($user)->not->toBeNull();
});

it('keeps a page for an ended sale for 30 days, then 404', function () {
    $sale = mugSale($this->product, ['starts_at' => now()->subDays(2), 'ends_at' => now()->subDay()]);

    get('/flash-sale/payday')->assertOk()->assertSee('Flash sale berakhir')->assertSee('Rp50.000')->assertDontSee('Rp40.000');
    $sale->update(['ends_at' => now()->subDays(31)]);
    get('/flash-sale/payday')->assertNotFound();
});

it('answers the server clock, never cached', function () {
    $this->travelTo(Carbon::parse('2026-12-10T10:00:00Z'));
    $response = get('/flash-sale/_clock')->assertOk();
    expect($response->json('now'))->toBe(Carbon::parse('2026-12-10T10:00:00Z')->getTimestampMs())
        ->and($response->headers->get('Cache-Control'))->toContain('no-store');
});

it('shows the next announced sale in <x-commerce::flash-sale upcoming> when none runs', function () {
    mugSale($this->product, ['starts_at' => now()->addDays(2), 'ends_at' => now()->addDays(3)]);

    view()->share('errors', new ViewErrorBag);
    app()->setLocale('id');
    expect(Blade::render('<x-commerce::flash-sale />'))->toBe('');
    $html = Blade::render('<x-commerce::flash-sale :upcoming="true" />');
    expect($html)->toContain('commerce-flash-sale--upcoming')->toContain('Dimulai dalam')->toContain('Ingatkan saya')->toContain('Mug');
});

it('keeps the product view of an entry free of flash data without a sale', function () {
    expect(app(ProductViewFactory::class)->forEntry(Entry::query()->findOrFail($this->product->entry_id))?->flashSale)->toBeNull();
});

it('says what is left rather than "0 sold" before the first sale', function () {
    mugSale($this->product, [], ['quantity_limit' => 10]);

    get('/products/mug')->assertOk()->assertSee('Tinggal 5 dengan harga ini')->assertDontSee('Terjual 0');
});
