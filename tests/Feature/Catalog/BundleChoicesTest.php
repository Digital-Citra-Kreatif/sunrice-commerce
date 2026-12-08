<?php

declare(strict_types=1);

use Illuminate\Foundation\Http\Middleware\ValidateCsrfToken;
use Sunrice\Cms\Models\Entry;
use Sunrice\Commerce\Cart\Actions\AddToCart;
use Sunrice\Commerce\Cart\CartManager;
use Sunrice\Commerce\Cart\CartView;
use Sunrice\Commerce\Catalog\BundleOffers;
use Sunrice\Commerce\Catalog\Bundles;
use Sunrice\Commerce\Catalog\Models\Product;
use Sunrice\Commerce\Catalog\Models\Variant;
use Sunrice\Commerce\Catalog\ProductViewFactory;
use Sunrice\Commerce\Checkout\Actions\PlaceOrder;
use Sunrice\Commerce\Checkout\CheckoutData;
use Sunrice\Commerce\Orders\Actions\EditOrder;
use Sunrice\Commerce\Orders\Actor;
use Sunrice\Commerce\Orders\Models\Order;
use Sunrice\Commerce\Orders\OrderStateMachine;
use Sunrice\Commerce\Promotions\FlashSales\FlashSale;
use Sunrice\Commerce\Shipping\ShippingRequest;

/*
 * Bundles a shopper can shape (a dining set: a table and six chairs whose finish they pick) and what
 * the store tells them about the deal.
 */
beforeEach(function () {
    checkoutStore();
    $finish = [['id' => 'finish', 'name' => 'Finish', 'values' => [['id' => 'natural', 'label' => 'Natural Teak'], ['id' => 'smoked', 'label' => 'Smoked Teak']]]];
    $this->chairEntry = publishProduct(['type' => 'variable', 'options' => $finish, 'variants' => [
        ['id' => 'chair-n', 'options' => ['finish' => 'natural'], 'sku' => 'CHAIR-N', 'price' => 1950000, 'weight' => 6000, 'track_stock' => true, 'initial_stock' => 11],
        ['id' => 'chair-s', 'options' => ['finish' => 'smoked'], 'sku' => 'CHAIR-S', 'price' => 1950000, 'weight' => 6000, 'track_stock' => true, 'initial_stock' => 8],
    ]], title: 'Aruna Dining Chair');
    $this->tableEntry = publishProduct(['type' => 'variable', 'options' => $finish, 'variants' => [
        ['id' => 'table-n', 'options' => ['finish' => 'natural'], 'sku' => 'TABLE-N', 'price' => 8900000, 'weight' => 48000, 'track_stock' => true, 'initial_stock' => 4],
        ['id' => 'table-s', 'options' => ['finish' => 'smoked'], 'sku' => 'TABLE-S', 'price' => 10400000, 'weight' => 58000, 'track_stock' => true, 'initial_stock' => 4],
    ]], title: 'Surya Dining Table');
    $this->chairN = Variant::query()->where('sku', 'CHAIR-N')->sole();
    $this->chairS = Variant::query()->where('sku', 'CHAIR-S')->sole();
    $this->tableN = Variant::query()->where('sku', 'TABLE-N')->sole();
    $this->tableS = Variant::query()->where('sku', 'TABLE-S')->sole();
});

/** The dining set: the table and six chairs, both finishes selectable, 12% off the components. */
function diningSet(string $pricing = 'percent_off', int $value = 1200, int $price = 0, bool $choose = true, string $title = 'Surya Dining Set'): Product
{
    $entry = publishProduct(['type' => 'bundle', 'variants' => [['id' => 'set', 'sku' => strtoupper(substr(md5($title), 0, 8)), 'price' => $price]],
        'bundle' => ['pricing' => $pricing, 'value' => $value, 'items' => [
            ['variant_id' => test()->tableN->id, 'quantity' => 1, 'choose' => $choose],
            ['variant_id' => test()->chairN->id, 'quantity' => 6, 'choose' => $choose],
        ]]], title: $title);
    app()->forgetScopedInstances();

    return Product::query()->where('entry_id', $entry->id)->firstOrFail();
}

it('prices, stocks and weighs a bundle by the components the shopper chose', function () {
    $set = diningSet();
    $bundles = app(Bundles::class);
    $variant = $set->variants->sole();

    // Natural: 8.900.000 + 6 × 1.950.000 = 20.600.000, less 12% = 18.128.000.
    expect($bundles->price($set, $variant))->toBe(18128000)
        // Smoked table (10.400.000): 22.100.000 less 12% = 19.448.000.
        ->and($bundles->price($set, $variant, ['0' => $this->tableS->id, '1' => $this->chairS->id]))->toBe(19448000)
        ->and($bundles->available($set, ['0' => $this->tableS->id, '1' => $this->chairS->id]))->toBe(1) // 8 smoked chairs ÷ 6
        ->and($bundles->weight($set, $variant, ['1' => $this->chairS->id]))->toBe(48000 + 36000);
});

it('ignores a choice that is not a variant of the component\'s product, and fills a sold-out saved variant', function () {
    $set = diningSet();
    $bundles = app(Bundles::class);
    // A mug for the chairs is no choice: the saved variant stays.
    $mug = Variant::query()->where('sku', 'MUG')->sole();
    expect($bundles->choices($set, ['1' => $mug->id]))->toBe(['0' => $this->tableN->id, '1' => $this->chairN->id]);

    // The natural chairs run out: the set offers the smoked ones rather than going sold out.
    $this->chairN->forceFill(['stock_quantity' => 2])->save();
    app()->forgetScopedInstances();
    $set = $set->fresh();
    expect($bundles->choices($set, []))->toBe(['0' => $this->tableN->id, '1' => $this->chairS->id])
        ->and($bundles->available($set))->toBe(1)
        ->and($bundles->available($set, ['1' => $this->chairN->id]))->toBe(0);

    // Fixed components never switch.
    $fixed = diningSet(choose: false, title: 'Fixed Dining Set');
    expect($bundles->choices($fixed, ['1' => $this->chairS->id]))->toBe([])
        ->and($bundles->available($fixed))->toBe(0);
});

it('adds the chosen components to the bag, orders, takes and gives back their stock', function () {
    $set = diningSet();
    $variant = $set->variants->sole();
    buyer();
    $item = app(AddToCart::class)->handle($variant->id, 1, ['bundle' => ['1' => (string) $this->chairS->id]]);
    expect($item->meta)->toBe(['bundle' => ['0' => $this->tableN->id, '1' => $this->chairS->id]]);

    $cart = app(CartManager::class)->current();
    $view = CartView::for($cart);
    $line = array_values($view->state->lines)[0];
    expect($line->unitPrice)->toBe(18128000)
        ->and($line->weight())->toBe(84000)
        ->and(array_map(fn ($c) => [$c['title'], $c['variant_title'], $c['quantity']], $view->components($view->lines[0])))
        ->toBe([['Surya Dining Table', 'Natural Teak', 1], ['Aruna Dining Chair', 'Smoked Teak', 6]])
        ->and($view->lineUrl($view->lines[0]))->toContain('bundle%5B1%5D='.$this->chairS->id);

    app()->forgetScopedInstances();
    $order = app(PlaceOrder::class)->handle($cart->fresh(), CheckoutData::fromCart($cart->fresh())->merge(checkoutInput()), null)->order;
    $children = $order->items()->whereNotNull('parent_id')->orderBy('id')->get();
    expect($children->map(fn ($c) => [$c->sku, $c->quantity, $c->variant_title])->all())->toBe([['TABLE-N', 1, 'Natural Teak'], ['CHAIR-S', 6, 'Smoked Teak']])
        ->and($this->chairS->fresh()->stock_quantity)->toBe(2)
        ->and($this->chairN->fresh()->stock_quantity)->toBe(11)
        ->and($order->weight)->toBe(84000);
    // The order email lists the set's pieces as chosen.
    // (Names are printed with Markdown's punctuation as character references: MailText.)
    expect(html_entity_decode(view('commerce::emails.parts.summary', ['order' => $order->fresh()])->render()))->toContain('6× Aruna Dining Chair · Smoked Teak')->not->toContain('(Smoked Teak)');

    app(OrderStateMachine::class)->transition($order->fresh(), 'cancelled', Actor::admin());
    expect($this->chairS->fresh()->stock_quantity)->toBe(8)
        ->and($this->tableN->fresh()->stock_quantity)->toBe(4);
});

it('lays a set out in the bag: the unit price each under its name, then the pieces one per row', function () {
    $this->chairS->forceFill(['stock_quantity' => 20])->save();
    $set = diningSet();
    buyer();
    app(AddToCart::class)->handle($set->variants->sole()->id, 2, ['bundle' => ['1' => (string) $this->chairS->id]]);

    $html = $this->get(commerce_url('commerce.cart'))->assertOk()->getContent();
    $line = substr($html, (int) strpos($html, 'data-commerce-cart-line='));
    $line = substr($line, 0, (int) strpos($line, '</tr>'));
    // The price comes before the folded contents, so opening them moves nothing above.
    expect(strpos($line, 'commerce-cart__price'))->toBeLessThan(strpos($line, 'commerce-bundle-contents'))
        ->and($line)->toContain('<span class="commerce-cart__each">each</span>')
        // "6×" in its own column; the finish's options each in one piece.
        ->and($line)->toContain('<span class="commerce-bundle-contents__qty">6×</span>')
        ->and($line)->toMatch('~commerce-bundle-contents__name" href="[^"]+">Aruna Dining Chair</a>~')
        ->and($line)->toContain('<span class="commerce-bundle-contents__variant"><span>Smoked Teak</span></span>');
});

it('keeps the chosen components when staff edit the order', function () {
    $set = diningSet();
    $variant = $set->variants->sole();
    buyer();
    app(AddToCart::class)->handle($variant->id, 1, ['bundle' => ['1' => $this->chairS->id]]);
    $cart = app(CartManager::class)->current();
    $order = app(PlaceOrder::class)->handle($cart->fresh(), CheckoutData::fromCart($cart->fresh())->merge(checkoutInput()), null)->order;
    $line = $order->items()->whereNull('parent_id')->sole();

    app()->forgetScopedInstances();
    app(EditOrder::class)->handle($order->fresh(), [['item_id' => $line->id, 'variant_id' => $variant->id, 'quantity' => 1]], null, null, Actor::admin(), null);

    expect(Order::query()->find($order->id)->items()->whereNotNull('parent_id')->pluck('sku')->all())->toBe(['TABLE-N', 'CHAIR-S'])
        ->and($this->chairS->fresh()->stock_quantity)->toBe(2)
        ->and($this->chairN->fresh()->stock_quantity)->toBe(11);
});

it('ships a bundle without its own weight at its components\' weight', function () {
    $set = diningSet(choose: false);
    $cart = cartWith([[$set->variants->sole(), 1]]);
    app()->forgetScopedInstances();
    $state = CartView::for($cart)->state;

    expect(ShippingRequest::fromState($state)->package->weight())->toBe(48000 + 6 * 6000);
});

it('lowers a bag line when a bundle and a component line together want more than the stock', function () {
    $set = diningSet(choose: false);
    // 11 natural chairs: a set (6) and 6 more chairs can't both be had.
    $cart = cartWith([[$set->variants->sole(), 1], [$this->chairN, 6]]);
    app()->forgetScopedInstances();
    $state = CartView::for($cart)->state;
    $lines = array_values($state->lines);

    expect($lines[0]->quantity)->toBe(1)
        ->and($lines[1]->quantity)->toBe(5)
        ->and(collect($state->notices)->pluck('code')->all())->toContain('quantity_reduced');
});

it('tells what a set saves against its components bought separately, at their bulk and sale prices', function () {
    $set = diningSet();
    $entry = Entry::query()->findOrFail($set->entry_id);
    $view = fn () => app(ProductViewFactory::class)->forEntry($entry);

    // 20.600.000 separately, 18.128.000 as a set: 2.472.000 saved, 12%.
    expect($view()->bundle)->toBe(['price' => 18128000, 'worth' => 20600000, 'savings' => 2472000, 'percent' => 12])
        ->and($view()->bundleSavings()['savings_formatted'])->toContain('2.472.000');

    // Six chairs separately get the chair's own bulk price (10% off from 6): the set saves less, and says so.
    Product::query()->where('entry_id', $this->chairEntry->id)->sole()->tiers()->create(['min_qty' => 6, 'type' => 'percent_off', 'value' => 1000]);
    app()->forgetScopedInstances();
    expect($view()->bundle)->toBe(['price' => 18128000, 'worth' => 8900000 + 6 * 1755000, 'savings' => 1302000, 'percent' => 6]);
    // The contents say why: the chairs' worth is at their bulk price, so "Bought separately" adds up.
    $items = app(BundleOffers::class)->for($view())['items'];
    expect($items[1]['bulk'])->toBeTrue()->and($items[1]['unit'])->toBe(1755000)->and($items[0]['bulk'])->toBeFalse();
    expect($this->get('/products/surya-dining-set')->assertOk()->getContent())->toContain('6 × <span data-commerce-bundle-item-unit>Rp1.755.000</span>, harga grosir)');

    // A flash sale on the table: separately is cheaper still; percent rounds down.
    $sale = FlashSale::query()->create(['name' => 'Kilat', 'slug' => 'kilat', 'active' => true, 'starts_at' => now()->subHour(), 'ends_at' => now()->addHour()]);
    $sale->items()->create(['product_id' => Product::query()->where('entry_id', $this->tableEntry->id)->value('id'), 'discount_type' => 'amount_off', 'discount_value' => 1000000]);
    app()->forgetScopedInstances();
    expect($view()->bundle['savings'])->toBe(302000)->and($view()->bundle['percent'])->toBe(1);

    // A fixed price above the components' sum saves nothing: no badge, no deal line.
    $dear = diningSet('fixed', 0, 25000000, title: 'Dear Dining Set');
    app()->forgetScopedInstances();
    $dearView = app(ProductViewFactory::class)->forEntry(Entry::query()->findOrFail($dear->entry_id));
    expect($dearView->bundle['savings'])->toBe(0)->and($dearView->bundleSavings())->toBeNull();
});

it('prices every combination of choices for the product page', function () {
    $set = diningSet();
    $view = app(ProductViewFactory::class)->forEntry(Entry::query()->findOrFail($set->entry_id));
    $offer = app(BundleOffers::class)->for($view);

    expect($offer['pieces'])->toBe(7)
        ->and($offer['key'])->toBe($this->tableN->id.'-'.$this->chairN->id)
        ->and(array_column($offer['items'], 'title'))->toBe(['Surya Dining Table', 'Aruna Dining Chair'])
        ->and(array_column($offer['items'][1]['options'], 'title'))->toBe(['Natural Teak', 'Smoked Teak'])
        // The dearer table says what it adds; the chairs cost the same in either finish.
        ->and(array_column($offer['items'][0]['options'], 'extra'))->toBe([0, 1500000])
        ->and(array_column($offer['items'][1]['options'], 'extra_formatted'))->toBe([null, null])
        ->and($offer['combinations'])->toHaveCount(4);
    $smoked = $offer['combinations'][$this->tableS->id.'-'.$this->chairS->id];
    expect($smoked['price'])->toBe(19448000)
        ->and($smoked['worth'])->toBe(22100000)
        ->and($smoked['percent'])->toBe(12)
        ->and($smoked['available'])->toBe(1)
        ->and($smoked['items'][1])->toContain('11.700.000');
});

it('shows the deal, the contents and the choices on the set\'s page, and the set on a component\'s page', function () {
    diningSet();
    $html = $this->get('/products/surya-dining-set')->assertOk()->getContent();
    expect($html)->toContain('commerce-badge--bundle')
        ->toContain('Set · Hemat 12%')
        ->toContain('data-commerce-bundle-deal')
        ->toContain('Beli satuan: <del data-commerce-bundle-worth>')
        ->toContain('name="bundle[1]"')
        ->toContain('data-commerce-bundle="')
        ->toContain('7 barang')
        // The live subtotal (0.6.44) starts at the set's price.
        ->toContain('data-commerce-subtotal-value>Rp18.128.000<');

    $chair = $this->get('/products/aruna-dining-chair')->assertOk()->getContent();
    expect($chair)->toContain('Beli sepaket, lebih hemat')
        ->toContain('/products/surya-dining-set')
        ->toContain('Hemat Rp2.472.000');
});

it('names each choice with the price it adds, and a sold-out one without it', function () {
    diningSet();
    $html = $this->get('/products/surya-dining-set')->assertOk()->getContent();
    expect($html)->toMatch('/<option value="'.$this->tableS->id.'"[^>]*>\\s*Smoked Teak \\(\\+Rp1\\.500\\.000\\)<\\/option>/');

    $this->tableS->forceFill(['stock_quantity' => 0])->save();
    app()->forgetScopedInstances();
    $html = $this->get('/products/surya-dining-set')->assertOk()->getContent();
    expect($html)->toMatch('/<option value="'.$this->tableS->id.'"[^>]*>\\s*Smoked Teak \\(habis\\)<\\/option>/')
        ->not->toContain('(habis) (+Rp');
});

it('turns the live picker off with the bundle-picker switch, keeping the choices', function () {
    config(['commerce.storefront.bundle_picker' => false]);
    diningSet();
    $html = $this->get('/products/surya-dining-set')->assertOk()->getContent();

    expect($html)->toContain('name="bundle[1]"')->not->toContain('data-commerce-bundle="');
});

it('posts the choices with Add to cart and lists the components on the bag line', function () {
    $set = diningSet();
    buyer();
    $this->get('/products/surya-dining-set');
    $this->travel(3)->seconds(); // the honeypot refuses instant posts
    $this->post(route('commerce.cart.add'), ['variant' => $set->variants->sole()->id, 'quantity' => 1, 'bundle' => ['0' => $this->tableS->id, '1' => $this->chairS->id]])
        ->assertRedirect();

    $item = app(CartManager::class)->current()?->items()->sole();
    expect($item?->meta)->toBe(['bundle' => ['0' => $this->tableS->id, '1' => $this->chairS->id]]);

    $cart = $this->get(route('commerce.cart'))->assertOk()->getContent();
    expect($cart)->toContain('7 barang dalam paket ini')->toContain('Smoked Teak');
});

it('adds a set from a piece\'s page with the finish chosen there, for guests and signed-in shoppers', function () {
    $this->withoutMiddleware(ValidateCsrfToken::class);
    $set = diningSet();
    $setVariant = $set->variants->sole();

    // The chair page opened on Smoked Teak: the set follows it for the chairs and the table.
    $html = $this->get('/products/aruna-dining-chair?variant='.$this->chairS->id)->assertOk()->getContent();
    expect($html)->toContain('data-commerce-sets=')
        // 0.6.95: the page's own Add to cart button class (same look and states as the main button).
        ->toContain('<button class="commerce-add__button commerce-bundle-sets__add" aria-label="Tambahkan Surya Dining Set ke keranjang"')
        ->not->toContain('commerce-button--secondary commerce-bundle-sets__add')
        ->toContain('>Tambah paket ke keranjang</button>')
        ->toContain('name="bundle[0]" value="'.$this->tableS->id.'"')
        ->toContain('name="bundle[1]" value="'.$this->chairS->id.'"')
        ->toContain('<span data-commerce-set-finish>Varian Smoked Teak</span>')
        ->toContain('Surya Dining Table, 6 × Aruna Dining Chair — 7 barang')
        // Smoked: 10.400.000 + 6 × 1.950.000 = 22.100.000, 12% off = 19.448.000, saving 2.652.000 as an amount.
        ->toContain('data-commerce-set-price>Rp19.448.000<')
        ->toContain('data-commerce-set-save>Hemat Rp2.652.000<')
        // "change finishes" sends the form (a GET of the set's page with those choices); the photo and name still link to the set.
        ->toContain('<form class="commerce-bundle-sets__buy" action="'.url('/products/surya-dining-set').'"')
        ->toContain('data-commerce-set-change>ubah pilihan</button>')
        ->toContain('class="commerce-bundle-sets__item" href="');

    // The other finishes come from the cart API when the shopper picks one, kept out of the page's HTML.
    $piece = Product::query()->where('entry_id', $this->chairEntry->id)->sole();
    $offers = $this->getJson(route('commerce.api.sets', ['product' => $piece->id]))->assertOk()->json('sets.'.$set->id);
    expect($offers[$this->chairN->id])->toBe([[$this->tableN->id, $this->chairN->id], 'Rp18.128.000', 'Hemat Rp2.472.000', 'Varian Natural Teak', 1])
        ->and($offers[$this->chairS->id][0])->toBe([$this->tableS->id, $this->chairS->id])
        ->and($html)->not->toContain('Rp18.128.000');
    $this->getJson(route('commerce.api.sets', ['product' => 999999]))->assertNotFound();

    // The set's page opens on the choices the link carries.
    // (its subtotal follows in commerce.js, which re-reads choices from the link)
    expect($this->get('/products/surya-dining-set?bundle[0]='.$this->tableS->id.'&bundle[1]='.$this->chairS->id)->getContent())
        ->toMatch('/<option value="'.$this->tableS->id.'" selected/')->toContain('data-commerce-amount>Rp19.448.000<');

    // A guest adds it as commerce.js posts the form: one set line holding the smoked pieces, add_to_cart tracked.
    $add = $this->withCredentials()->postJson(route('commerce.api.cart.add'), ['variant' => $setVariant->id, 'quantity' => 1, 'bundle' => ['0' => $this->tableS->id, '1' => $this->chairS->id]])
        ->assertOk();
    expect($add->json('cart.count'))->toBe(1)
        ->and($add->json('message'))->toContain('Surya Dining Set')
        ->and($add->json('track.0.event'))->toBe('add_to_cart')
        ->and($add->json('track.0.ecommerce.items.0.price'))->toBe(19448000);
    $item = app(CartManager::class)->current()?->items()->sole();
    expect($item?->variant_id)->toBe($setVariant->id)->and($item?->meta)->toBe(['bundle' => ['0' => $this->tableS->id, '1' => $this->chairS->id]]);
    $cart = $this->withCookie((string) config('commerce.cart.cookie', 'commerce_cart'), (string) app(CartManager::class)->current()?->token)
        ->get(route('commerce.cart'))->assertOk()->getContent();
    expect($cart)->toContain('7 barang dalam paket ini')->toContain('Smoked Teak');

    // Signed in, the same (on an emptied bag: a set's stock counts every line of it).
    app(CartManager::class)->current()?->items()->delete();
    buyer();
    $this->withCredentials()->postJson(route('commerce.api.cart.add'), ['variant' => $setVariant->id, 'quantity' => 1, 'bundle' => ['0' => $this->tableN->id, '1' => $this->chairN->id]])->assertOk();
    expect(app(CartManager::class)->current()?->items()->where('variant_id', $setVariant->id)->exists())->toBeTrue();
});

it('falls back to an in-stock set and says so when the chosen finish is short', function () {
    $set = diningSet();
    // Five smoked chairs: not enough for a set of six.
    $this->chairS->forceFill(['stock_quantity' => 5])->save();
    app()->forgetScopedInstances();

    $html = $this->get('/products/aruna-dining-chair?variant='.$this->chairS->id)->assertOk()->getContent();
    expect($html)->toContain('<span data-commerce-set-finish>Varian Natural Teak (Smoked Teak habis)</span>')
        ->toContain('name="bundle[1]" value="'.$this->chairN->id.'"')
        ->not->toContain('<button class="commerce-add__button commerce-bundle-sets__add" aria-label="Tambahkan Surya Dining Set ke keranjang" disabled');

    // Without a cart (a catalogue-only store) the row stays a plain link.
    config(['commerce.features.cart' => false]);
    app()->forgetScopedInstances();
    expect(app(BundleOffers::class)->forPiece(app(ProductViewFactory::class)->forEntry(Entry::query()->findOrFail($set->entry_id)), Product::query()->where('entry_id', $this->chairEntry->id)->sole()))
        ->toMatchArray(['pieces' => 7]);
});
