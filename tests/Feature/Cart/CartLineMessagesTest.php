<?php

declare(strict_types=1);

use Dom\HTMLDocument;
use Illuminate\Foundation\Http\Middleware\ValidateCsrfToken;
use Sunrice\Commerce\Catalog\Models\Variant;

beforeEach(function () {
    $this->withoutMiddleware(ValidateCsrfToken::class);
    $this->mug = checkoutStore();
    $this->kaos = Variant::factory()->create(['product_id' => $this->mug->product_id, 'sku' => 'MUG-L', 'title' => 'Large', 'price' => 60000, 'uid' => 'mug-l']);
});

function cartLineDocument(string $html): HTMLDocument
{
    return HTMLDocument::createFromString($html, LIBXML_NOERROR);
}

it('says "only 2 left" under the line, sets the most it can hold, and disables + there', function () {
    $this->kaos->update(['track_stock' => true, 'stock_quantity' => 2, 'backorders' => 'no']);
    $cart = cartWith([[$this->mug, 1], [$this->kaos, 1]]);
    $item = $cart->items()->where('variant_id', $this->kaos->id)->sole();

    $this->patch("/cart/items/{$item->id}", ['quantity' => 5])
        ->assertRedirect("/cart#cart-line-{$item->id}")
        ->assertSessionMissing('commerce.error')->assertSessionMissing('commerce.success');
    expect($item->fresh()->quantity)->toBe(2);

    $html = $this->get('/cart')->assertOk()->getContent();
    $document = cartLineDocument($html);
    $line = $document->querySelector('#cart-line-'.$item->id);
    $input = $line->querySelector('input[name=quantity]');
    $message = $document->getElementById('cart-line-'.$item->id.'-message');

    expect($input->getAttribute('max'))->toBe('2')
        ->and($input->getAttribute('aria-describedby'))->toBe('cart-line-'.$item->id.'-message')
        ->and($message->getAttribute('role'))->toBe('status')
        ->and(trim($message->textContent))->toBe('Stok Mug (Large) tinggal 2.')
        ->and($line->contains($message))->toBeTrue()
        // Not at the top of the page, and not on the other line.
        ->and($document->querySelector('.commerce-message'))->toBeNull()
        ->and($document->querySelector('[data-commerce-cart-line]:not(#cart-line-'.$item->id.') [data-commerce-line-message]:not([hidden])'))->toBeNull();
});

it('names the per-order maximum on the line', function () {
    $this->kaos->update(['max_qty' => 3]);
    $cart = cartWith([[$this->kaos, 1]]);
    $item = $cart->items()->sole();

    $this->patch("/cart/items/{$item->id}", ['quantity' => 7]);
    expect($item->fresh()->quantity)->toBe(3);
    $this->get('/cart')->assertSee('Maksimal 3 Mug (Large) per pesanan.')->assertSee('max="3"', false);
});

it('shows a refused change as an error on the line, and works through the drawer’s step buttons', function () {
    $this->kaos->update(['min_qty' => 2, 'qty_step' => 2]);
    $cart = cartWith([[$this->kaos, 2]]);
    $item = $cart->items()->sole();

    $this->patch("/cart/items/{$item->id}", ['quantity' => 3])->assertSessionHas('commerce.line.error', true);
    $message = cartLineDocument($this->get('/cart')->getContent())->getElementById('cart-line-'.$item->id.'-message');
    expect($message->querySelector('.commerce-line-notice__message--error'))->not->toBeNull()
        ->and($message->textContent)->toContain('Mug (Large): pilih jumlah yang valid.');

    // The drawer's + posts the current quantity and a step.
    $this->patch("/cart/items/{$item->id}", ['quantity' => 2, 'step' => 1]);
    expect($item->fresh()->quantity)->toBe(4);
});

it('answers the drawer with the line’s message in its HTML and in `line`', function () {
    $this->kaos->update(['track_stock' => true, 'stock_quantity' => 2, 'backorders' => 'no']);
    $cart = cartWith([[$this->kaos, 1]]);
    $item = $cart->items()->sole();

    $json = $this->withCredentials()->patchJson("/commerce/api/cart/items/{$item->id}?drawer=1", ['quantity' => 4])
        ->assertOk()->assertJsonPath('line.item', $item->id)->assertJsonPath('line.message', 'Stok Mug (Large) tinggal 2.')
        ->json();
    $body = cartLineDocument('<ul>'.$json['drawer']['body'].'</ul>');
    $input = $body->querySelector('input[name=quantity]');
    $plus = $body->querySelector('button[name=step][value="1"]');

    expect($input->getAttribute('value'))->toBe('2')
        ->and($input->getAttribute('aria-describedby'))->toBe('drawer-line-'.$item->id.'-message')
        ->and($plus->hasAttribute('disabled'))->toBeTrue()
        ->and($body->getElementById('drawer-line-'.$item->id.'-message')->textContent)->toContain('Stok Mug (Large) tinggal 2.');

    // A refusal: 422 with the line, and the drawer still drawn.
    $this->kaos->update(['min_qty' => 2, 'qty_step' => 2, 'stock_quantity' => 10]);
    $this->withCredentials()->patchJson("/commerce/api/cart/items/{$item->id}?drawer=1", ['quantity' => 3])
        ->assertStatus(422)->assertJsonPath('line.error', true)->assertJsonPath('drawer.body', fn (string $html) => str_contains($html, 'commerce-line-notice__message--error'));
});

it('lists lines that had to go above the lines, by name, not at the top of the page', function () {
    $cart = cartWith([[$this->mug, 1], [$this->kaos, 1]]);
    $this->kaos->update(['track_stock' => true, 'stock_quantity' => 0, 'backorders' => 'no']);

    $document = cartLineDocument($this->get('/cart')->assertOk()->getContent());
    $removed = $document->querySelector('.commerce-cart__items [data-commerce-removed-lines]');

    expect($removed?->textContent)->toContain('Mug (Large)')->toContain('habis dan sudah dihapus dari keranjang Anda')
        ->and($document->querySelector('.commerce-cart > .commerce-notice'))->toBeNull()
        ->and($document->querySelectorAll('[data-commerce-cart-line]')->length)->toBe(1);

    $drawer = $this->withCredentials()->getJson('/commerce/api/cart?drawer=1')->json('drawer.body');
    expect($drawer)->toContain('data-commerce-removed-lines')->toContain('Mug (Large)');
});

it('shows a new price under its line', function () {
    $cart = cartWith([[$this->kaos, 1]]);
    $item = $cart->items()->sole();
    $item->update(['unit_price_seen' => 50000]);

    $message = cartLineDocument($this->get('/cart')->getContent())->getElementById('cart-line-'.$item->id.'-message');
    expect($message?->textContent)->toContain('Rp50.000')->toContain('Rp60.000');
});

it('says a sold-out line was removed, but only lowers (not removes) a line that still has some stock', function () {
    app()->setLocale('en');
    expect(__('commerce::storefront.availability.out_of_stock_removed', ['product' => 'Mug (Large)']))
        ->toBe('Mug (Large) is out of stock and was removed from your cart.');

    $this->kaos->update(['track_stock' => true, 'stock_quantity' => 2, 'backorders' => 'no']);
    $cart = cartWith([[$this->mug, 1], [$this->kaos, 3]]);
    $document = cartLineDocument($this->get('/cart')->assertOk()->getContent());

    expect($document->querySelector('[data-commerce-removed-lines]'))->toBeNull()
        ->and($document->getElementById('cart-line-'.$cart->items()->where('variant_id', $this->kaos->id)->value('id').'-message')?->textContent)->not->toContain('removed');
});
