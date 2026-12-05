<?php

declare(strict_types=1);

use Dom\HTMLDocument;
use Illuminate\Support\Facades\View;
use Sunrice\Commerce\Cart\Models\CartItem;
use Sunrice\Commerce\Catalog\Actions\ScaffoldStore;
use Sunrice\Commerce\Catalog\Models\Variant;
use Sunrice\Commerce\Promotions\Vouchers\Voucher;

beforeEach(function () {
    app(ScaffoldStore::class)->handle();
    publishProduct(['variants' => [['id' => 'mug', 'sku' => 'MUG', 'price' => 50000, 'compare_at_price' => 60000]]], title: 'Mug');
    publishProduct(['type' => 'variable',
        'options' => [['id' => 'color', 'name' => 'Warna', 'values' => [['id' => 'sage', 'label' => 'Sage Linen'], ['id' => 'grey', 'label' => 'Charcoal']]]],
        'variants' => [['id' => 'sofa-sage', 'options' => ['color' => 'sage'], 'sku' => 'SOFA-SAGE', 'price' => 1000000], ['id' => 'sofa-grey', 'options' => ['color' => 'grey'], 'sku' => 'SOFA-GREY', 'price' => 1000000]],
    ], title: 'Senja Sofa');
    $this->mug = Variant::query()->where('sku', 'MUG')->firstOrFail();
    $this->sofa = Variant::query()->where('sku', 'SOFA-SAGE')->firstOrFail();
    Voucher::query()->create(['name' => 'Furni 10', 'code' => 'FURNI10', 'type' => 'percent', 'value' => 1000]);
    Voucher::query()->create(['name' => 'Big spender', 'code' => 'BIG', 'type' => 'fixed_cart', 'value' => 50000, 'min_subtotal' => 5000000]);
});

it('shows a refused code next to the field, not in the page messages', function () {
    cartWith([[$this->mug, 2]]);

    $this->from('/cart')->post('/cart/vouchers', ['code' => 'big'])->assertRedirect('/cart#cart-vouchers');
    $page = $this->get('/cart')->assertOk()->getContent();
    $document = HTMLDocument::createFromString($page, LIBXML_NOERROR);
    $input = $document->querySelector('#cart-voucher-code');
    $error = $document->querySelector('#cart-voucher-error');

    expect($document->querySelector('[data-commerce-summary] #cart-vouchers'))->not->toBeNull()
        ->and($input->getAttribute('aria-invalid'))->toBe('true')
        ->and($input->getAttribute('aria-describedby'))->toBe('cart-voucher-error')
        ->and($input->getAttribute('value'))->toBe('big')
        ->and($error->textContent)->toContain('Rp5.000.000')
        ->and($document->querySelector('.commerce-message'))->toBeNull();

    $this->post('/cart/vouchers', ['code' => ''])->assertSessionHas('voucherError');
    $this->get('/cart')->assertSee('id="cart-voucher-error"', false);
});

it('lists applied codes as removable chips with what they take off, announcing the change', function () {
    cartWith([[$this->mug, 2]]);

    $this->post('/cart/vouchers', ['code' => 'furni10'])->assertSessionHas('voucherMessage', 'Kode FURNI10 dipakai.');
    $page = $this->get('/cart')->assertOk()->getContent();
    $document = HTMLDocument::createFromString($page, LIBXML_NOERROR);
    $chip = $document->querySelector('#cart-vouchers .commerce-voucher-chip');

    expect($chip->querySelector('.commerce-voucher-chip__code')->textContent)->toBe('FURNI10')
        ->and($chip->querySelector('.commerce-voucher-chip__amount')->textContent)->toBe('-Rp10.000')
        ->and($chip->querySelector('form')->getAttribute('action'))->toEndWith('/cart/vouchers/FURNI10')
        ->and($chip->querySelector('button')->getAttribute('aria-label'))->toContain('FURNI10')
        ->and(trim($document->querySelector('#cart-vouchers [role=status]')->textContent))->toBe('Kode FURNI10 dipakai.')
        // Shown under the field with its check icon, not only to screen readers.
        ->and($document->querySelector('#cart-vouchers [role=status]')->getAttribute('class'))->toBe('commerce-voucher-status')
        ->and($document->querySelector('#cart-vouchers [data-commerce-voucher-status-icon]:not([hidden]) .commerce-icon--check'))->not->toBeNull()
        ->and($document->querySelector('.commerce-message'))->toBeNull()
        ->and($document->querySelector('#cart-voucher-code')->hasAttribute('aria-invalid'))->toBeFalse();

    $this->delete('/cart/vouchers/FURNI10')->assertRedirect('/cart#cart-vouchers')->assertSessionHas('voucherMessage', 'Kode dihapus.');
    $this->get('/cart')->assertDontSee('commerce-voucher-chip__code', false);
});

it('answers JavaScript with the new summary to swap in', function () {
    cartWith([[$this->mug, 2]]);

    $applied = $this->withCredentials()->postJson('/cart/vouchers', ['code' => 'FURNI10'])->assertOk()
        ->assertJsonPath('message', 'Kode FURNI10 dipakai.')->assertJsonPath('error', null)->assertJsonPath('cart.codes', ['FURNI10']);
    expect($applied->json('summary'))->toStartWith('<aside class="commerce-cart__summary"')
        ->toContain('data-commerce-summary')->toContain('-Rp10.000')
        // The live region is filled by the script after the swap.
        ->toContain('role="status" data-commerce-voucher-status>')
        ->toContain('<span class="commerce-voucher-status__text" data-commerce-voucher-status-text></span>');

    $refused = $this->withCredentials()->postJson('/cart/vouchers', ['code' => 'NOPE'])->assertStatus(422)
        ->assertJsonPath('error', 'Kode NOPE tidak ditemukan.')->assertJsonPath('message', null);
    expect($refused->json('summary'))->toContain('aria-describedby="cart-voucher-error"')->toContain('value="NOPE"');

    $this->withCredentials()->deleteJson('/cart/vouchers/FURNI10')->assertOk()->assertJsonPath('message', 'Kode dihapus.')->assertJsonPath('cart.codes', []);
});

it('keeps notices about codes in the voucher block and other notices at the top', function () {
    $cart = cartWith([[$this->mug, 2]]);
    $cart->update(['vouchers' => ['BIG']]);

    $document = HTMLDocument::createFromString($this->get('/cart')->assertOk()->getContent(), LIBXML_NOERROR);
    expect($document->querySelector('#cart-vouchers .commerce-summary-vouchers__note')->textContent)->toContain('Rp5.000.000')
        ->and($document->querySelector('.commerce-cart > .commerce-notice'))->toBeNull()
        ->and($document->querySelector('#cart-vouchers .commerce-voucher-chip--pending'))->not->toBeNull();
});

it('shows line prices before order discounts, struck through only for the product’s own sale', function () {
    cartWith([[$this->mug, 2], [$this->sofa, 1]]);
    $this->post('/cart/vouchers', ['code' => 'FURNI10']);

    $document = HTMLDocument::createFromString($this->get('/cart')->assertOk()->getContent(), LIBXML_NOERROR);
    $totals = array_map(fn ($cell) => preg_replace('/\s+/', ' ', trim($cell->textContent)), iterator_to_array($document->querySelectorAll('.commerce-cart__total')));
    expect($totals)->toBe(['Total produk Rp120.000 Rp100.000', 'Total produk Rp1.000.000'])
        ->and($document->querySelector('.commerce-totals__discount')->textContent)->toContain('-Rp110.000')
        ->and($document->querySelector('.commerce-cart__info a[href*="variant="]'))->not->toBeNull();

    $lines = $this->withCredentials()->getJson('/commerce/api/cart')->assertOk()->json('cart.lines');
    expect($lines[0])->toMatchArray([
        'product_title' => 'Mug', 'variant_title' => null,
        'line_price' => ['amount' => 100000, 'formatted' => 'Rp100.000'],
        'regular_line_price' => ['amount' => 120000, 'formatted' => 'Rp120.000'],
    ])->and($lines[0]['url'])->not->toContain('variant=')
        ->and($lines[1])->toMatchArray([
            'product_title' => 'Senja Sofa', 'variant_title' => 'Sage Linen',
            'line_price' => ['amount' => 1000000, 'formatted' => 'Rp1.000.000'], 'regular_line_price' => null,
        ])->and($lines[1]['url'])->toEndWith('?variant='.$this->sofa->uid)
        // The order discount is spread over the lines for accounting, as before, but isn't their price.
        ->and($lines[1]['total']['amount'])->toBeLessThan(1000000);
});

it('can leave the voucher field out of the cart', function () {
    config(['commerce.storefront.cart_vouchers' => false]);
    cartWith([[$this->mug, 1]]);

    $this->get('/cart')->assertOk()->assertDontSee('id="cart-vouchers"', false);
});

it('renders the drawer with its totals, progress and actions', function () {
    app()->setLocale('id');
    $html = view('commerce::storefront.partials.mini-cart', ['count' => 3, 'drawer' => true])->render();
    $document = HTMLDocument::createFromString('<!doctype html><body>'.$html, LIBXML_NOERROR);
    $drawer = $document->querySelector('[data-commerce-drawer]');

    expect(trim($document->querySelector('#commerce-drawer-title')->textContent))->toBe('Keranjang 3')
        ->and($drawer->querySelector('.commerce-drawer__close')->getAttribute('aria-label'))->toBe('Tutup')
        ->and($drawer->querySelector('.commerce-drawer__close .commerce-icon'))->not->toBeNull()
        ->and($drawer->getAttribute('data-commerce-drawer-lines'))->toBe('10')
        ->and($drawer->getAttribute('data-commerce-drawer-item-api'))->toEndWith('/commerce/api/cart/items/0')
        ->and($drawer->querySelector('[data-commerce-drawer-body]'))->not->toBeNull()
        ->and($drawer->querySelector('[data-commerce-drawer-summary]'))->not->toBeNull()
        ->and(array_map(fn ($a) => trim($a->textContent), iterator_to_array($drawer->querySelectorAll('.commerce-drawer__actions a'))))->toBe(['Checkout', 'Lihat keranjang']);
});

it('serves the drawer lines and totals as server-rendered HTML, one partial per line', function () {
    cartWith([[$this->mug, 2], [$this->sofa, 1]]);
    $this->post('/cart/vouchers', ['code' => 'FURNI10']);

    $drawer = $this->withCredentials()->getJson('/commerce/api/cart?drawer=1&lines=1')->assertOk()->json('drawer');
    $body = HTMLDocument::createFromString('<!doctype html><body>'.$drawer['body'], LIBXML_NOERROR);
    $lines = $body->querySelectorAll('[data-commerce-drawer-line]');
    $line = $lines->item(0);

    expect($lines)->toHaveCount(1)
        ->and(trim($line->querySelector('.commerce-drawer__title')->textContent))->toBe('Mug')
        ->and($line->querySelector('.commerce-drawer__price del')->textContent)->toContain('Rp120.000')
        ->and($line->querySelector('.commerce-drawer__price')->textContent)->toContain('Rp100.000')
        ->and($line->querySelector('form[data-commerce-drawer-quantity] input[name=quantity]')->getAttribute('value'))->toBe('2')
        ->and($line->querySelector('form[data-commerce-drawer-remove]'))->not->toBeNull()
        ->and($body->querySelector('.commerce-drawer__more'))->not->toBeNull()
        ->and($drawer['summary'])->toContain('-Rp110.000')->toContain('commerce-drawer__totals');

    // Without ?drawer=1 the API stays as it was.
    expect($this->withCredentials()->getJson('/commerce/api/cart')->json())->not->toHaveKey('drawer');

    // A project changes a line by copying that one partial (resources/views/commerce/partials/mini-cart-line.blade.php).
    $dir = sys_get_temp_dir().'/commerce-line-'.uniqid();
    @mkdir($dir.'/commerce/partials', 0777, true);
    file_put_contents($dir.'/commerce/partials/mini-cart-line.blade.php', '<li data-commerce-drawer-line="{{ $row[\'item\']->id }}">custom</li>');
    View::addLocation($dir);
    try {
        expect($this->withCredentials()->getJson('/commerce/api/cart?drawer=1')->json('drawer.body'))->toContain('>custom</li>');
    } finally {
        @unlink($dir.'/commerce/partials/mini-cart-line.blade.php');
    }
});

it('steps a drawer line without JavaScript', function () {
    cartWith([[$this->mug, 2]]);
    $item = CartItem::query()->latest('id')->firstOrFail();

    $this->patch('/cart/items/'.$item->id, ['quantity' => 2, 'step' => 1])->assertRedirect();
    expect($item->refresh()->quantity)->toBe(3);
    $this->patch('/cart/items/'.$item->id, ['quantity' => 3, 'step' => -1]);
    expect($item->refresh()->quantity)->toBe(2);
});
