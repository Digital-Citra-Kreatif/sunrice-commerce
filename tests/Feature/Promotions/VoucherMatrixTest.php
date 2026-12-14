<?php

declare(strict_types=1);

use Dom\HTMLDocument;
use Illuminate\Foundation\Http\Middleware\ValidateCsrfToken;
use Sunrice\Commerce\Cart\CartView;
use Sunrice\Commerce\Cart\Models\Cart;
use Sunrice\Commerce\Checkout\Actions\PlaceOrder;
use Sunrice\Commerce\Checkout\CheckoutData;
use Sunrice\Commerce\Orders\Actions\RecordRefund;
use Sunrice\Commerce\Orders\Actor;
use Sunrice\Commerce\Orders\Models\Order;
use Sunrice\Commerce\Orders\OrderStateMachine;
use Sunrice\Commerce\Payments\Actions\RecordPaymentResult;
use Sunrice\Commerce\Payments\PaymentResult;
use Sunrice\Commerce\Promotions\Actions\GenerateVoucherCodes;
use Sunrice\Commerce\Promotions\Actions\SaveVoucher;
use Sunrice\Commerce\Promotions\Vouchers\StoreVouchers;
use Sunrice\Commerce\Promotions\Vouchers\Voucher;
use Sunrice\Commerce\Promotions\Vouchers\VoucherCode;
use Sunrice\Commerce\Promotions\Vouchers\VoucherLinks;
use Sunrice\Commerce\Storefront\Layout;

/*
| The voucher test matrix at the HTTP level: codes in the cart (case, rate limit, messages), uses given
| back on cancellation but not on refund, first-order codes, single-use code batches, ?voucher= links,
| the store vouchers list, and the spend-tier progress. The calculation
| matrix itself is tests/Fixtures/pricing/voucher_matrix.php.
*/

beforeEach(function () {
    $this->withoutMiddleware(ValidateCsrfToken::class);
    // The codes the shopper enters or picks from the list; listed codes applied by themselves: AutoVouchersTest.
    config(['commerce.defaults.checkout.auto_vouchers' => false]);
    $this->mug = checkoutStore(['initial_stock' => 50]);
});

function matrixOrder(array $lines, array $vouchers = [], string $email = 'rina@example.com'): Order
{
    $cart = cartWith($lines);
    $cart->update(['vouchers' => $vouchers ?: null]);
    app()->forgetScopedInstances();

    return app(PlaceOrder::class)->handle($cart->fresh(), CheckoutData::fromCart($cart)->merge(checkoutInput(['email' => $email])), null)->order;
}

function cartPage(): HTMLDocument
{
    app()->forgetScopedInstances();

    return HTMLDocument::createFromString(test()->get('/cart')->assertOk()->getContent(), LIBXML_NOERROR);
}

it('applies codes whatever their case, and says exactly why one does not', function () {
    Voucher::query()->create(['name' => 'Furni 10', 'code' => 'FURNI10', 'type' => 'percent', 'value' => 1000, 'min_subtotal' => 200000]);
    cartWith([[$this->mug, 2]]);

    $this->post('/cart/vouchers', ['code' => ' furni10 '])->assertSessionHas('voucherError', 'Belanja minimal Rp200.000 untuk memakai kode ini (kurang Rp100.000).');
    $this->post('/cart/vouchers', ['code' => 'nope'])->assertSessionHas('voucherError', 'Kode NOPE tidak ditemukan.');
    cartWith([[$this->mug, 4]]);
    $this->post('/cart/vouchers', ['code' => 'Furni10'])->assertSessionHas('voucherMessage', 'Kode FURNI10 dipakai.');
});

it('limits code attempts to 10 a minute per cart', function () {
    cartWith([[$this->mug, 1]]);
    foreach (range(1, 10) as $i) {
        $this->post('/cart/vouchers', ['code' => 'TRY'.$i])->assertRedirect();
    }
    $this->post('/cart/vouchers', ['code' => 'TRY11'])->assertStatus(429);
});

it('gives a use back when the order is cancelled, not when it is refunded', function () {
    $voucher = Voucher::query()->create(['name' => 'Hemat', 'code' => 'HEMAT', 'type' => 'fixed_cart', 'value' => 5000, 'usage_limit' => 2, 'usage_limit_per_customer' => 1]);

    $cancelled = matrixOrder([[$this->mug, 1]], ['HEMAT']);
    expect($voucher->fresh()->times_used)->toBe(1);
    app(OrderStateMachine::class)->transition($cancelled, 'cancelled', Actor::admin());
    expect($voucher->fresh()->times_used)->toBe(0);

    // The same customer can use it again once it's given back.
    $paid = matrixOrder([[$this->mug, 1]], ['HEMAT']);
    app(RecordPaymentResult::class)->handle($paid->payments->sole(), PaymentResult::paid(), Actor::admin());
    app(RecordRefund::class)->handle($paid->fresh(), $paid->fresh()->paid_total, [], 'Batal', false, Actor::admin());
    expect($voucher->fresh()->times_used)->toBe(1)
        ->and($paid->fresh()->adjustments->where('kind', 'discount')->sole()->amount)->toBe(-5000);
});

it('keeps a first-order code for customers whose only orders were cancelled', function () {
    Voucher::query()->create(['name' => 'Welcome', 'code' => 'WELCOME10', 'type' => 'percent', 'value' => 1000, 'audience' => 'first_order']);
    $first = matrixOrder([[$this->mug, 1]], ['WELCOME10']);
    expect($first->adjustments->where('kind', 'discount')->sole()->amount)->toBe(-5000);

    // A second order while the first is open: refused.
    cartWith([[$this->mug, 1]]);
    buyer();
    $this->post('/cart/vouchers', ['code' => 'welcome10'])->assertSessionHas('voucherError', 'Kode ini hanya untuk pesanan pertama.');

    app(OrderStateMachine::class)->transition($first, 'cancelled', Actor::admin());
    app()->forgetScopedInstances();
    $this->post('/cart/vouchers', ['code' => 'welcome10'])->assertSessionHas('voucherMessage');
});

it('makes a batch of single-use codes, each working once, exported as CSV', function () {
    $voucher = Voucher::query()->create(['name' => 'VIP', 'code' => 'FURNI-VIP', 'type' => 'fixed_cart', 'value' => 10000, 'show_on_storefront' => true]);
    $codes = app(GenerateVoucherCodes::class)->handle($voucher, 100);

    expect($codes)->toHaveCount(100)
        ->and(array_unique($codes))->toHaveCount(100)
        ->and($codes[0])->toMatch('/^FURNI-VIP-[A-HJKMNP-Z2-9]{7}$/')
        ->and($voucher->fresh()->unique_codes)->toBeTrue()
        // A batch's own code is only its prefix: not listed, not accepted.
        ->and(app(StoreVouchers::class)->listed())->toBe([]);

    cartWith([[$this->mug, 1]]);
    $this->post('/cart/vouchers', ['code' => 'FURNI-VIP'])->assertSessionHas('voucherError', 'Kode FURNI-VIP tidak ditemukan.');

    $order = matrixOrder([[$this->mug, 1]], [strtolower($codes[0])]);
    expect($order->adjustments->where('kind', 'discount')->sole()->amount)->toBe(-10000)
        ->and(VoucherCode::query()->where('code', $codes[0])->value('order_id'))->toBe($order->id)
        ->and($voucher->fresh()->times_used)->toBe(1);

    // Used: another customer can't use it again, another code still works.
    cartWith([[$this->mug, 1]]);
    buyer('budi@example.com', 'Budi');
    $this->post('/cart/vouchers', ['code' => $codes[0]])->assertSessionHas('voucherError', 'Kode ini sudah pernah dipakai.');
    $this->post('/cart/vouchers', ['code' => $codes[1]])->assertSessionHas('voucherMessage');

    // Cancelling gives the code back.
    app(OrderStateMachine::class)->transition($order, 'cancelled', Actor::admin());
    expect(VoucherCode::query()->where('code', $codes[0])->value('order_id'))->toBeNull();

    actingAsSuperAdmin();
    $csv = $this->get("/admin/commerce/vouchers/{$voucher->id}/codes.csv")->assertOk()->streamedContent();
    $rows = array_map('str_getcsv', array_filter(explode("\n", trim(ltrim($csv, "\u{FEFF}")))));
    expect($rows[0])->toBe(['code', 'link', 'status', 'order', 'used_at'])
        ->and($rows)->toHaveCount(101)
        ->and($rows[1][1])->toEndWith('/?voucher='.$codes[0]);
    $this->post("/admin/commerce/vouchers/{$voucher->id}/codes", ['count' => 5, 'prefix' => 'wa'])->assertRedirect();
    expect(VoucherCode::query()->where('code', 'like', 'WA-%')->count())->toBe(5);
});

it('applies a code from a link, or keeps it until something is in the bag', function () {
    Voucher::query()->create(['name' => 'Furni 10', 'code' => 'FURNI10', 'type' => 'percent', 'value' => 1000, 'min_subtotal' => 100000]);

    // No bag yet: kept, applied after the add.
    $this->get('/cart?voucher=furni10&utm_source=wa')->assertRedirect('/cart?utm_source=wa')
        ->assertCookie(VoucherLinks::COOKIE)->assertSessionHas(VoucherLinks::SESSION_KEY, 'FURNI10');
    $this->post('/cart/items', ['variant' => $this->mug->id, 'quantity' => 1]);
    $cart = Cart::query()->latest('id')->first();
    $this->withCookie((string) config('commerce.cart.cookie', 'commerce_cart'), $cart->token);
    // Below the minimum spend: still kept.
    expect((array) $cart->vouchers)->toBe([])->and(session(VoucherLinks::SESSION_KEY))->toBe('FURNI10');
    $this->post('/cart/items', ['variant' => $this->mug->id, 'quantity' => 1]);
    expect((array) $cart->fresh()->vouchers)->toBe(['FURNI10'])->and(session(VoucherLinks::SESSION_KEY))->toBeNull();

    // An unknown code: told so, nothing kept.
    $response = $this->get('/cart?voucher=NOPE')->assertRedirect('/cart');
    $notice = json_decode(rawurldecode((string) collect($response->headers->getCookies())->last(fn ($c) => $c->getName() === VoucherLinks::COOKIE)?->getValue()), true);
    expect($notice)->toMatchArray(['error' => true])->and($notice['message'])->toContain('NOPE');
    // Encoded once in the header, as commerce.js decodes it (a second encoding left the toast empty).
    $header = (string) collect($response->headers->getCookies())->last(fn ($c) => $c->getName() === VoucherLinks::COOKIE);
    expect($header)->toStartWith(VoucherLinks::COOKIE.'=%7B%22message%22')
        ->and(json_decode(rawurldecode(explode(';', substr($header, strlen(VoucherLinks::COOKIE) + 1))[0]), true)['error'])->toBeTrue();

    config(['commerce.storefront.voucher_links' => false]);
    $this->get('/cart?voucher=FURNI10')->assertOk();
});

it('lists the store vouchers in the cart as tickets: Applied + Remove, Use, or why not with a disabled Use (0.6.142)', function () {
    $voucher = fn (array $attributes) => Voucher::query()->create([...['type' => 'percent', 'value' => 1000, 'show_on_storefront' => true], ...$attributes]);
    $voucher(['name' => 'Welcome', 'code' => 'WELCOME10', 'value' => 1000, 'ends_at' => now()->addDays(2)]);
    $voucher(['name' => 'Big', 'code' => 'BIG50', 'type' => 'fixed_cart', 'value' => 50000, 'min_subtotal' => 1000000]);
    $voucher(['name' => 'Hemat', 'code' => 'HEMAT', 'type' => 'fixed_cart', 'value' => 20000]);
    $voucher(['name' => 'Private', 'code' => 'PRIVATE', 'show_on_storefront' => false]);
    config(['commerce.defaults.checkout.auto_vouchers' => true]);
    cartWith([[$this->mug, 3]]);

    $page = cartPage();
    $list = $page->querySelector('[data-commerce-voucher-offers]');
    $rows = $list->querySelectorAll('li.commerce-voucher');
    $text = fn ($el) => trim(preg_replace('/\s+/', ' ', $el?->textContent ?? ''));
    // WELCOME10 and HEMAT apply by themselves (they combine) and come first; BIG50's minimum isn't reached.
    expect(array_map(fn ($row) => $row->getAttribute('data-commerce-voucher-offer'), iterator_to_array($rows)))->toBe(['WELCOME10', 'HEMAT', 'BIG50'])
        ->and($rows[0]->classList->contains('commerce-voucher--applied'))->toBeTrue()
        ->and($rows[0]->classList->contains('commerce-voucher--ticket'))->toBeTrue()
        ->and($text($rows[0]->querySelector('.commerce-voucher__offer')))->toBe('Diskon 10%')
        ->and($text($rows[0]->querySelector('.commerce-voucher__summary')))->toStartWith('Berlaku hingga')
        ->and($text($rows[0]->querySelector('.commerce-voucher__note')))->toBe('Dipakai')
        // The applied one: Remove, posting the chip's DELETE.
        ->and($rows[0]->querySelector('form[data-commerce-voucher-form]')->getAttribute('action'))->toEndWith('/cart/vouchers/WELCOME10')
        ->and($rows[0]->querySelector('input[name=_method]')->getAttribute('value'))->toBe('DELETE')
        ->and($text($rows[0]->querySelector('.commerce-voucher__action--remove')))->toBe('Hapus')
        ->and($text($rows[1]->querySelector('.commerce-voucher__note')))->toBe('Dipakai')
        // Not usable: why, and what's missing, with a disabled Use described by it.
        ->and($rows[2]->classList->contains('commerce-voucher--unavailable'))->toBeTrue()
        ->and($text($rows[2]->querySelector('.commerce-voucher__offer')))->toBe('Diskon Rp50RB')
        ->and($text($rows[2]->querySelector('.commerce-voucher__note')))->toBe('Belanja Rp850.000 lagi untuk memakai')
        ->and($rows[2]->querySelector('button.commerce-voucher__action--use')->hasAttribute('disabled'))->toBeTrue()
        ->and($rows[2]->querySelector('button.commerce-voucher__action--use')->getAttribute('aria-describedby'))->toBe($rows[2]->querySelector('.commerce-voucher__note')->getAttribute('id'))
        ->and($rows[2]->querySelector('form'))->toBeNull()
        ->and($page->querySelector('[data-commerce-dialog-open="cart-voucher-offers-dialog"]'))->not->toBeNull()
        // The typed-code field stays, for private codes.
        ->and($page->querySelector('#cart-voucher-code'))->not->toBeNull();

    // The shopper removes an applied code: it no longer applies by itself, and the list offers Use for it.
    $this->delete('/cart/vouchers/HEMAT');
    $row = cartPage()->querySelector('[data-commerce-voucher-offer="HEMAT"]');
    expect($row->classList->contains('commerce-voucher--available'))->toBeTrue()
        ->and($row->querySelector('.commerce-voucher__note'))->toBeNull()
        ->and($row->querySelector('form[data-commerce-voucher-form]')->getAttribute('action'))->toEndWith('/cart/vouchers')
        ->and($row->querySelector('input[name=code]')->getAttribute('value'))->toBe('HEMAT')
        ->and($row->querySelector('input[name=use]')->getAttribute('value'))->toBe('1')
        ->and($text($row->querySelector('button[type=submit]')))->toBe('Pakai')
        ->and($row->querySelector('button[type=submit]')->getAttribute('aria-label'))->toBe('Pakai voucher: Diskon Rp20RB');

    // Use: applied again.
    $this->post('/cart/vouchers', ['code' => 'HEMAT', 'use' => '1'])->assertSessionHas('voucherMessage', 'Kode HEMAT dipakai.');
    expect(cartPage()->querySelector('[data-commerce-voucher-offer="HEMAT"]')->classList->contains('commerce-voucher--applied'))->toBeTrue();

    // The product page's dialog shares the ticket's body, with no stub or button.
    $product = HTMLDocument::createFromString(view(Layout::view('partials.voucher-row'), ['voucher' => app(StoreVouchers::class)->listed()[0]])->render(), LIBXML_NOERROR);
    expect($product->querySelector('article.commerce-voucher .commerce-voucher__body .commerce-voucher__offer'))->not->toBeNull()
        ->and($product->querySelector('.commerce-voucher--ticket, .commerce-voucher__stub, button, form'))->toBeNull();

    config(['commerce.storefront.voucher_offers' => false]);
    expect(cartPage()->querySelector('[data-commerce-voucher-offers]'))->toBeNull();
});

it('switches vouchers: Use takes the place of a code it can not be combined with (0.6.142)', function () {
    Voucher::query()->create(['name' => 'Hemat', 'code' => 'HEMAT', 'type' => 'fixed_cart', 'value' => 20000, 'combinable' => false, 'show_on_storefront' => true]);
    Voucher::query()->create(['name' => 'Persen', 'code' => 'PERSEN', 'type' => 'percent', 'value' => 1000, 'combinable' => false, 'show_on_storefront' => true]);
    $cart = cartWith([[$this->mug, 3]]);
    $this->post('/cart/vouchers', ['code' => 'HEMAT'])->assertSessionHas('voucherMessage');

    $row = cartPage()->querySelector('[data-commerce-voucher-offer="PERSEN"]');
    expect($row->classList->contains('commerce-voucher--available'))->toBeTrue()
        ->and(trim($row->querySelector('.commerce-voucher__note')->textContent))->toBe('Menggantikan HEMAT')
        ->and($row->querySelector('input[name=use]'))->not->toBeNull();

    // The field (no use=1) still refuses it, with the reason.
    $this->post('/cart/vouchers', ['code' => 'PERSEN'])->assertSessionHas('voucherError', 'Kode ini tidak bisa digabung dengan HEMAT.');
    expect($cart->fresh()->vouchers)->toBe(['HEMAT']);

    $this->post('/cart/vouchers', ['code' => 'PERSEN', 'use' => '1'])->assertSessionHas('voucherMessage', 'Kode PERSEN dipakai.');
    expect($cart->fresh()->vouchers)->toBe(['PERSEN']);
    $rows = cartPage()->querySelectorAll('[data-commerce-voucher-offers] li.commerce-voucher');
    expect($rows[0]->getAttribute('data-commerce-voucher-offer'))->toBe('PERSEN')
        ->and($rows[0]->classList->contains('commerce-voucher--applied'))->toBeTrue()
        ->and(trim($rows[1]->querySelector('.commerce-voucher__note')->textContent))->toBe('Menggantikan PERSEN');

    // A code that fails for another reason isn't forced in.
    Voucher::query()->create(['name' => 'Big', 'code' => 'BIG', 'type' => 'fixed_cart', 'value' => 50000, 'min_subtotal' => 1000000, 'combinable' => false]);
    $this->post('/cart/vouchers', ['code' => 'BIG', 'use' => '1'])->assertSessionHas('voucherError');
    expect($cart->fresh()->vouchers)->toBe(['PERSEN']);
});

it('offers Use on a voucher that only clashes with an automatic pick', function () {
    Voucher::query()->create(['name' => 'Hemat', 'code' => 'HEMAT', 'type' => 'fixed_cart', 'value' => 20000, 'combinable' => false, 'show_on_storefront' => true]);
    Voucher::query()->create(['name' => 'Kecil', 'code' => 'KECIL', 'type' => 'fixed_cart', 'value' => 5000, 'combinable' => false, 'show_on_storefront' => true]);
    config(['commerce.defaults.checkout.auto_vouchers' => true]);
    $cart = cartWith([[$this->mug, 3]]);

    $row = cartPage()->querySelector('[data-commerce-voucher-offer="KECIL"]');
    // HEMAT saves more, so it's picked; KECIL can still be chosen instead (no note: nothing the shopper entered comes off).
    expect(cartPage()->querySelector('[data-commerce-voucher-offer="HEMAT"]')->classList->contains('commerce-voucher--applied'))->toBeTrue()
        ->and($row->classList->contains('commerce-voucher--available'))->toBeTrue()
        ->and($row->querySelector('.commerce-voucher__note'))->toBeNull();

    $this->post('/cart/vouchers', ['code' => 'KECIL', 'use' => '1'])->assertSessionHas('voucherMessage', 'Kode KECIL dipakai.');
    expect(CartView::for($cart->fresh())->state->appliedCodes)->toBe(['KECIL']);
});

it('lists them at checkout with Use and Remove buttons of the checkout form, next to the typed-code field', function () {
    Voucher::query()->create(['name' => 'Welcome', 'code' => 'WELCOME10', 'type' => 'percent', 'value' => 1000, 'combinable' => false, 'show_on_storefront' => true]);
    Voucher::query()->create(['name' => 'Hemat', 'code' => 'HEMAT', 'type' => 'fixed_cart', 'value' => 5000, 'combinable' => false, 'show_on_storefront' => true]);
    $cart = cartWith([[$this->mug, 2]]);
    $input = checkoutInput();
    $this->post('/cart/vouchers', ['code' => 'HEMAT']);
    app()->forgetScopedInstances();
    $page = HTMLDocument::createFromString($this->get('/checkout')->assertOk()->getContent(), LIBXML_NOERROR);

    $use = $page->querySelector('[data-commerce-voucher-offer="WELCOME10"] button.commerce-voucher__action--use');
    $remove = $page->querySelector('[data-commerce-voucher-offer="HEMAT"] button.commerce-voucher__action--remove');
    expect($use->getAttribute('type'))->toBe('submit')
        ->and($use->getAttribute('name'))->toBe('voucher_code')
        ->and($use->getAttribute('value'))->toBe('WELCOME10')
        ->and($use->getAttribute('formaction'))->toEndWith('/checkout/voucher?use=1')
        ->and($use->hasAttribute('data-commerce-voucher-submit'))->toBeTrue()
        ->and($remove->getAttribute('name'))->toBe('remove_voucher')
        ->and($remove->getAttribute('value'))->toBe('HEMAT')
        ->and($page->querySelectorAll('[data-commerce-voucher-offers] form')->length)->toBe(0)
        ->and($page->querySelector('input[name=voucher_code]:not([type=submit])'))->not->toBeNull()
        ->and($page->querySelector('button[name=apply_voucher]'))->not->toBeNull();

    // Use switches, keeping the form's entries.
    $this->withCredentials()->postJson('/checkout/voucher?use=1', [...$input, 'voucher_code' => 'WELCOME10'])->assertOk();
    expect($cart->fresh()->vouchers)->toBe(['WELCOME10']);
});

it('nudges towards the next spend tier of an automatic discount', function () {
    app(SaveVoucher::class)->handle(new Voucher, [...app(SaveVoucher::class)->values(app(SaveVoucher::class)->blank(true)),
        'name' => 'Belanja hemat', 'type' => 'percent', 'percent' => null,
        'tiers' => [['min_subtotal' => 100000, 'percent' => 5], ['min_subtotal' => 200000, 'percent' => 10]]]);
    $voucher = Voucher::query()->sole();
    // toEqual: MySQL's JSON type stores an object's keys in its own order.
    expect($voucher->tiers)->toEqual([['min_subtotal' => 100000, 'value' => 500], ['min_subtotal' => 200000, 'value' => 1000]])
        ->and($voucher->value)->toBe(500);

    $cart = cartWith([[$this->mug, 1]]);
    $text = fn () => trim(preg_replace('/\s+/', ' ', cartPage()->querySelector('[data-commerce-discount-progress]')?->textContent ?? ''));
    expect($text())->toBe('Belanja Rp50.000 lagi untuk dapat Diskon 5%.');

    $cart->items()->update(['quantity' => 3]);
    expect($text())->toBe('Belanja Rp50.000 lagi untuk dapat Diskon 10% (sekarang Diskon 5%).');

    $cart->items()->update(['quantity' => 4]);
    expect($text())->toBe('Anda dapat Diskon 10% dari Belanja hemat.');
    expect(CartView::for($cart->fresh())->state->totals['discount'])->toBe(20000);

    config(['commerce.storefront.discount_progress.cart' => false]);
    expect(cartPage()->querySelector('[data-commerce-discount-progress]'))->toBeNull();
});

it('says nothing about an automatic discount the shopper can not get', function () {
    Voucher::query()->create(['name' => 'QA only', 'automatic' => true, 'type' => 'percent', 'value' => 1000, 'min_subtotal' => 500000, 'audience' => 'customers'])
        ->customers()->create(['email' => 'qa@example.com']);
    cartWith([[$this->mug, 1]]);
    expect(cartPage()->querySelector('[data-commerce-discount-progress]'))->toBeNull();

    buyer('qa@example.com', 'QA');
    expect(cartPage()->querySelector('[data-commerce-discount-progress]')?->textContent)->toContain('Rp450.000');
});

it('labels tiered store vouchers by their top tier', function () {
    Voucher::query()->create(['name' => 'Tiers', 'code' => 'TIER', 'type' => 'percent', 'value' => 500, 'show_on_storefront' => true,
        'tiers' => [['min_subtotal' => 10000000, 'value' => 500], ['min_subtotal' => 20000000, 'value' => 1000]]]);
    app()->setLocale('id');
    $listed = app(StoreVouchers::class)->listed()[0];

    expect($listed->label())->toBe('Diskon s.d. 10%')
        ->and($listed->minimum())->toBe('Min. Rp10JT')
        ->and($listed->conditions()[0])->toBe('Belanja Rp10.000.000: Diskon 5%.');
});

it('says a code does not apply to items at a bulk price, in the field and the store vouchers list', function () {
    $chair = publishProduct(['variants' => [['id' => 'aruna', 'sku' => 'ARUNA', 'price' => 1950000, 'manage_stock' => false]],
        'tiers' => [['min_qty' => 6, 'type' => 'percent_off', 'value' => 1000]]], title: 'Aruna');
    $variant = commerce_product($chair)->product->variants->first();
    Voucher::query()->create(['name' => 'Tanpa grosir', 'code' => 'NOBULK', 'type' => 'percent', 'value' => 1000, 'exclude_bulk_priced' => true, 'show_on_storefront' => true]);

    cartWith([[$variant, 6]]);
    $this->post('/cart/vouchers', ['code' => 'nobulk'])->assertSessionHas('voucherError', 'Kode ini tidak berlaku untuk produk dengan harga grosir.');
    expect(cartPage()->querySelector('[data-commerce-voucher-offer="NOBULK"]')->classList->contains('commerce-voucher--unavailable'))->toBeTrue()
        ->and(__('commerce::validation.voucher.bulk_priced', [], 'en'))->toBe("This code doesn't apply to items at a bulk price.");

    // With an item at its regular price in the bag the code applies (to that item only).
    cartWith([[$variant, 6], [$this->mug, 1]]);
    $this->post('/cart/vouchers', ['code' => 'NOBULK'])->assertSessionHas('voucherMessage', 'Kode NOBULK dipakai.');
});
