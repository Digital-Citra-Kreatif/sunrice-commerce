<?php

declare(strict_types=1);

use Dom\HTMLDocument;
use Sunrice\Commerce\Cart\CartView;
use Sunrice\Commerce\Catalog\Actions\ScaffoldStore;
use Sunrice\Commerce\Catalog\Models\Variant;
use Sunrice\Commerce\Catalog\ProductViewFactory;
use Sunrice\Commerce\Checkout\CheckoutData;
use Sunrice\Commerce\Promotions\FlashSales\FlashSale;
use Sunrice\Commerce\Settings\StoreSettings;

/*
| 0.6.44: the product page's live subtotal under the quantity and Add to cart (partials.buy-subtotal,
| ProductView::subtotal()): the cart's numbers for a quantity, the data commerce.js follows, and the
| compact bulk line on cart lines (partials.cart-line-tier).
*/

beforeEach(fn () => app(ScaffoldStore::class)->handle());

/** Aruna Dining Chair in two finishes, Rp1.950.000: 4+ 5% off, 6+ 10% off (counted per product). */
function subtotalChair(array $overrides = []): array
{
    return array_replace([
        'type' => 'variable',
        'options' => [['id' => 'f', 'name' => 'Finish', 'values' => [['id' => 'n', 'label' => 'Natural Teak'], ['id' => 's', 'label' => 'Smoked Teak']]]],
        'variants' => [
            ['id' => 'cn', 'options' => ['f' => 'n'], 'sku' => 'CHAIR-N', 'price' => 1950000, 'track_stock' => true, 'initial_stock' => 1000],
            ['id' => 'cs', 'options' => ['f' => 's'], 'sku' => 'CHAIR-S', 'price' => 1950000, 'track_stock' => true, 'initial_stock' => 1000],
        ],
        'tiers' => [['min_qty' => 4, 'type' => 'percent_off', 'value' => 500], ['min_qty' => 6, 'type' => 'percent_off', 'value' => 1000]],
    ], $overrides);
}

function subtotalVariant(string $sku): Variant
{
    return Variant::query()->with('product')->where('sku', $sku)->firstOrFail();
}

/** What the cart charges for a quantity of a variant (its line subtotal). */
function cartLineSubtotal(Variant $variant, int $quantity): int
{
    $cart = cartWith([[$variant, $quantity]]);
    app()->forgetScopedInstances();

    return array_values(CartView::for($cart->fresh(), CheckoutData::fromCart($cart->fresh())->context())->state->lines)[0]->subtotal;
}

function subtotalBox(string $html): ?array
{
    $doc = HTMLDocument::createFromString($html, LIBXML_NOERROR);
    $box = $doc->querySelector('[data-commerce-subtotal]');

    return $box === null ? null : [
        'value' => trim($box->querySelector('[data-commerce-subtotal-value]')->textContent),
        'saving' => trim($box->querySelector('[data-commerce-subtotal-saving]')->textContent),
        'data' => json_decode($box->getAttribute('data-commerce-subtotal'), true),
        'class' => $box->getAttribute('class'),
        'live' => $box->querySelector('[data-commerce-subtotal-live]')?->getAttribute('aria-live'),
    ];
}

it('renders the subtotal under the quantity and Add to cart, with the data the script follows', function () {
    publishProduct(subtotalChair(), title: 'Aruna Dining Chair');

    $html = $this->get('/products/aruna-dining-chair')->assertOk()->getContent();
    $box = subtotalBox($html);

    expect($box['value'])->toBe('Rp1.950.000')
        ->and($box['saving'])->toBe('')
        ->and($box['class'])->toContain('commerce-subtotal--saving') // room kept for "You save …"
        ->and($box['live'])->toBe('polite')
        ->and($box['data']['price'])->toBe(1950000)
        ->and($box['data']['base'])->toBe(1950000)
        ->and($box['data']['basis'])->toBe('product')
        ->and($box['data']['variants'])->toHaveCount(2)
        ->and(array_column($box['data']['steps'], 'amount'))->toBe([1950000, 1852500, 1755000])
        ->and($box['data']['money'])->toMatchArray(['symbol' => 'Rp', 'thousands' => '.', 'decimals' => 0]);
    // Right under the controls (after the quantity limit line, hidden unless at the limit), and the old
    // "Bulk price: … each" line is gone.
    expect(strpos($html, 'data-commerce-subtotal'))->toBeGreaterThan(strpos($html, 'data-commerce-quantity-limit'))
        ->and(strpos($html, 'data-commerce-subtotal'))->toBeLessThan(strpos($html, 'data-commerce-buy-bar-summary'))
        ->and($html)->not->toContain('data-message-reached');
    // Each picker row carries its own price as shown (the saving is against it).
    $doc = HTMLDocument::createFromString($html, LIBXML_NOERROR);
    $picker = json_decode($doc->querySelector('[data-commerce-picker]')->getAttribute('data-commerce-picker'), true);
    expect(array_column($picker['variants'], 'base'))->toBe([1950000, 1950000]);
});

it('says exactly what the cart charges at every quantity, tier boundaries included', function () {
    $entry = publishProduct(subtotalChair(), title: 'Aruna Dining Chair');
    $chair = subtotalVariant('CHAIR-N');

    foreach ([1 => [1950000, 0, false], 3 => [5850000, 0, false], 4 => [7410000, 390000, true], 5 => [9262500, 487500, true],
        6 => [10530000, 1170000, true], 7 => [12285000, 1365000, true]] as $qty => [$total, $saving, $tier]) {
        $view = app(ProductViewFactory::class)->forEntry($entry);
        $subtotal = $view->subtotal($chair, $qty, []);
        expect($subtotal['total'])->toBe($total, "qty {$qty}")
            ->and($subtotal['saving'])->toBe($saving, "qty {$qty}")
            ->and($subtotal['tier'])->toBe($tier, "qty {$qty}")
            ->and(cartLineSubtotal($chair, $qty))->toBe($total, "cart at qty {$qty}");
    }
});

it('rounds the bulk unit price like the cart (IDR), then multiplies', function () {
    // Rp1.299.999 at 7.5% off: Rp1.202.499,075 a chair; the cart charges whole rupiah per unit.
    $entry = publishProduct(subtotalChair(['variants' => [['id' => 'cn', 'options' => ['f' => 'n'], 'sku' => 'CHAIR-N', 'price' => 1299999]],
        'options' => [['id' => 'f', 'name' => 'Finish', 'values' => [['id' => 'n', 'label' => 'Natural Teak']]]],
        'tiers' => [['min_qty' => 3, 'type' => 'percent_off', 'value' => 750]]]), title: 'Aruna Dining Chair');
    $chair = subtotalVariant('CHAIR-N');

    $subtotal = app(ProductViewFactory::class)->forEntry($entry)->subtotal($chair, 3, []);
    expect($subtotal['tier'])->toBeTrue()
        ->and($subtotal['unit'])->toBeIn([1202499, 1202500])
        ->and($subtotal['unit'])->toBe(intdiv(cartLineSubtotal($chair, 3), 3))
        ->and($subtotal['total'])->toBe(cartLineSubtotal($chair, 3))
        ->and($subtotal['saving'])->toBe(1299999 * 3 - $subtotal['total']);
});

it('counts what the cart already holds toward the step, as checkout counts it', function () {
    publishProduct(subtotalChair(), title: 'Aruna Dining Chair');
    cartWith([[subtotalVariant('CHAIR-S'), 3]]);

    // 3 Smoked in the bag + 1 Natural = 4 chairs: the 5% price for the one being added.
    $box = subtotalBox($this->get('/products/aruna-dining-chair')->assertOk()->getContent());
    expect($box['value'])->toBe('Rp1.852.500')->and($box['saving'])->toBe('Anda hemat Rp97.500');
});

it('uses a running flash sale\'s price and saves against the regular price', function () {
    publishProduct(subtotalChair(), title: 'Aruna Dining Chair');
    $sale = FlashSale::query()->create(['name' => '12.12', 'slug' => 'twelve', 'starts_at' => now()->subHour(), 'ends_at' => now()->addHour()]);
    $sale->items()->create(['product_id' => subtotalVariant('CHAIR-N')->product_id, 'discount_type' => 'percent_off', 'discount_value' => 700]);

    $box = subtotalBox($this->get('/products/aruna-dining-chair')->assertOk()->getContent());
    expect($box['value'])->toBe('Rp1.813.500')
        ->and($box['saving'])->toBe('Anda hemat Rp136.500')
        ->and($box['data']['price'])->toBe(1813500)
        ->and($box['data']['base'])->toBe(1950000);
});

it('shows no subtotal when prices are hidden or on request', function () {
    publishProduct(subtotalChair(), title: 'Aruna Dining Chair');
    app(StoreSettings::class)->saveSection('catalog', ['price_visibility' => 'signed_in']);
    expect(subtotalBox($this->get('/products/aruna-dining-chair')->assertOk()->getContent()))->toBeNull();

    app(StoreSettings::class)->saveSection('catalog', ['price_visibility' => 'everyone']);
    publishProduct(['variants' => [['id' => 'lamp', 'sku' => 'LAMP', 'price' => null]]], title: 'Bespoke Lamp');
    expect(subtotalBox($this->get('/products/bespoke-lamp')->assertOk()->getContent()))->toBeNull();
});

it('keeps no room for a saving on a product that can\'t save', function () {
    publishProduct(['variants' => [['id' => 'mug', 'sku' => 'MUG', 'price' => 50000]]], title: 'Mug');

    $box = subtotalBox($this->get('/products/mug')->assertOk()->getContent());
    expect($box['value'])->toBe('Rp50.000')->and($box['class'])->not->toContain('commerce-subtotal--saving');
});

it('shows a cart line\'s bulk info as a tag, the saving and a short nudge, with full sentences for screen readers', function () {
    publishProduct(subtotalChair(), title: 'Aruna Dining Chair');
    cartWith([[subtotalVariant('CHAIR-N'), 4]]);

    $html = $this->get('/cart')->assertOk()->getContent();
    $doc = HTMLDocument::createFromString($html, LIBXML_NOERROR);
    $tier = $doc->querySelector('[data-commerce-line-tier]');
    expect(trim($tier->querySelector('.commerce-line-tier__tag')->textContent))->toBe('Grosir −5%')
        ->and(trim($tier->querySelector('.commerce-line-tier__saved')->textContent))->toBe('Hemat Rp390.000')
        ->and(trim($tier->querySelector('.commerce-line-tier__next span[aria-hidden]')->textContent))->toBe('Tambah 2 lagi, hemat 10%');
    $spoken = array_map(fn ($el) => trim($el->textContent), iterator_to_array($tier->querySelectorAll('.commerce-visually-hidden')));
    expect($spoken)->toBe(['Harga grosir -5% · hemat Rp390.000', 'Tambah 2 lagi (pilihan apa saja), jadi Rp1.755.000 per pcs (hemat 10%)']);
});
