<?php

declare(strict_types=1);

use Dom\HTMLDocument;
use Illuminate\Foundation\Http\Middleware\ValidateCsrfToken;
use Sunrice\Commerce\Cart\LineFeedback;
use Sunrice\Commerce\Catalog\Models\Variant;

// The cart page's lines change in place (commerce.js, commerce.storefront.cart_in_place): asked for JSON,
// a quantity change or a removal answers with the server-rendered lines and summary to swap in.
beforeEach(function () {
    // JSON requests carry the cart cookie, as fetch() does (credentials: same-origin).
    $this->withoutMiddleware(ValidateCsrfToken::class)->withCredentials();
    $this->mug = checkoutStore();
    $this->large = Variant::factory()->create(['product_id' => $this->mug->product_id, 'sku' => 'MUG-L', 'title' => 'Large', 'price' => 60000, 'uid' => 'mug-l']);
});

function inPlaceLines(string $html): HTMLDocument
{
    return HTMLDocument::createFromString('<!DOCTYPE html><body>'.$html.'</body>', LIBXML_NOERROR);
}

it('answers a quantity change with the lines, the summary, the line’s message and the count', function () {
    $cart = cartWith([[$this->mug, 1], [$this->large, 1]]);
    $item = $cart->items()->where('variant_id', $this->large->id)->sole();

    $json = $this->patchJson("/cart/items/{$item->id}", ['quantity' => 3])
        ->assertOk()->assertHeader('Cache-Control', 'no-store, private')
        ->assertJsonPath('line.item', $item->id)->assertJsonPath('line.code', 'updated')
        ->assertJsonPath('message', __('commerce::storefront.cart.updated'))->assertJsonPath('error', null)
        ->assertJsonPath('toast', __('commerce::storefront.cart.toast_updated'))
        ->assertJsonPath('cart.count', 4)->assertJsonPath('items', trans_choice('commerce::storefront.cart.items', 4, ['count' => 4]))
        ->assertJsonPath('empty', null)
        ->json();

    $lines = inPlaceLines($json['lines']);
    $line = $lines->getElementById('cart-line-'.$item->id);
    $message = $lines->getElementById('cart-line-'.$item->id.'-message');
    expect($line?->querySelector('input[name=quantity]')?->getAttribute('value'))->toBe('3')
        ->and($line?->querySelector('form[data-commerce-cart-quantity]'))->not->toBeNull()
        // 0.6.102: the toast says "Cart updated" (role=status); the line doesn't say it again, even to screen readers.
        ->and($message?->hasAttribute('hidden'))->toBeTrue()
        ->and($message?->querySelector('.commerce-line-notice__message--updated'))->toBeNull()
        ->and($lines->querySelectorAll('[data-commerce-cart-line]')->length)->toBe(2)
        ->and($lines->querySelectorAll('[data-commerce-line-message]:not([hidden])')->length)->toBe(0)
        ->and($lines->querySelector('.commerce-cart__continue'))->not->toBeNull()
        ->and($json['summary'])->toStartWith('<aside class="commerce-cart__summary"')->toContain('data-commerce-summary');

    // The answer was for this response only: the next page load doesn't repeat it.
    $this->get('/cart')->assertSessionMissing(LineFeedback::SESSION_KEY);
    expect(inPlaceLines($this->get('/cart')->getContent())->querySelectorAll('[data-commerce-line-message]:not([hidden])')->length)->toBe(0);
});

it('renders the cart page’s own regions, so the script swaps like for like', function () {
    cartWith([[$this->mug, 1]]);

    $page = inPlaceLines($this->get('/cart')->assertOk()->getContent());

    expect($page->querySelector('[data-commerce-cart] [data-commerce-cart-lines] .commerce-cart__lines'))->not->toBeNull()
        ->and($page->querySelector('[data-commerce-cart-lines] [data-commerce-summary]'))->toBeNull()
        ->and($page->querySelector('[data-commerce-cart] [data-commerce-summary]'))->not->toBeNull()
        ->and($page->querySelector('[data-commerce-cart-items]')?->textContent)->toContain('1');
});

it('puts a limit or a refusal on the line, as the redirect does', function () {
    $this->large->update(['track_stock' => true, 'stock_quantity' => 2, 'backorders' => 'no']);
    $cart = cartWith([[$this->large, 1]]);
    $item = $cart->items()->sole();

    $limited = $this->patchJson("/cart/items/{$item->id}", ['quantity' => 5])->assertOk()
        ->assertJsonPath('line.code', 'out_of_stock')->assertJsonPath('cart.count', 2)->assertJsonPath('toast', null)->json();
    $input = inPlaceLines($limited['lines'])->querySelector('#cart-line-'.$item->id.' input[name=quantity]');
    expect($input?->getAttribute('value'))->toBe('2')
        ->and($input?->getAttribute('max'))->toBe('2')
        ->and($limited['lines'])->toContain('Stok Mug (Large) tinggal 2.');

    $this->large->update(['min_qty' => 2, 'qty_step' => 2, 'stock_quantity' => 10]);
    $refused = $this->patchJson("/cart/items/{$item->id}", ['quantity' => 3])->assertStatus(422)
        ->assertJsonPath('line.error', true)->assertJsonPath('toast', null)->json();
    expect($refused['lines'])->toContain('commerce-line-notice__message--error')
        ->and($refused['summary'])->toContain('data-commerce-summary');
});

it('keeps the redirect to the line without JavaScript', function () {
    $cart = cartWith([[$this->mug, 1], [$this->large, 1]]);
    $item = $cart->items()->where('variant_id', $this->large->id)->sole();

    $this->patch("/cart/items/{$item->id}", ['quantity' => 2])
        ->assertRedirect("/cart#cart-line-{$item->id}")
        ->assertSessionHas(LineFeedback::SESSION_KEY.'.code', 'updated');
    $this->delete("/cart/items/{$item->id}")->assertRedirect('/cart')->assertSessionHas('commerce.success', __('commerce::storefront.cart.removed'));
    $this->patch('/cart/items/999999', ['quantity' => 2])->assertRedirect('/cart')->assertSessionHas('commerce.error');
});

it('removes a line in place, and swaps in the empty cart once the last one goes', function () {
    $cart = cartWith([[$this->mug, 1], [$this->large, 2]]);
    [$mug, $large] = [$cart->items()->where('variant_id', $this->mug->id)->sole(), $cart->items()->where('variant_id', $this->large->id)->sole()];

    $json = $this->deleteJson("/cart/items/{$large->id}")->assertOk()
        ->assertJsonPath('message', __('commerce::storefront.cart.removed'))->assertJsonPath('line', null)
        ->assertJsonPath('toast', __('commerce::storefront.cart.toast_removed'))
        ->assertJsonPath('cart.count', 1)->assertJsonPath('empty', null)->json();
    $lines = inPlaceLines($json['lines']);
    expect($lines->getElementById('cart-line-'.$large->id))->toBeNull()
        ->and($lines->getElementById('cart-line-'.$mug->id))->not->toBeNull();

    $empty = $this->deleteJson("/cart/items/{$mug->id}")->assertOk()
        ->assertJsonPath('lines', null)->assertJsonPath('summary', null)->assertJsonPath('items', null)->assertJsonPath('cart.count', 0)->json();
    $page = inPlaceLines($empty['empty']);
    expect($page->querySelector('[data-commerce-cart] .commerce-cart__empty'))->not->toBeNull()
        ->and($page->querySelector('[data-commerce-cart-line]'))->toBeNull();
});

it('says a line that is gone is gone (the script then posts the form)', function () {
    cartWith([[$this->mug, 1]]);

    $this->patchJson('/cart/items/999999', ['quantity' => 2])->assertNotFound()->assertJsonPath('lines', fn ($html) => is_string($html));
    $this->deleteJson('/cart/items/999999')->assertNotFound();
});

it('points page links at the cart page, not at the form’s address', function () {
    config(['commerce.cart.per_page' => 1]);
    $cart = cartWith([[$this->mug, 1], [$this->large, 1]]);
    $item = $cart->items()->where('variant_id', $this->large->id)->sole();

    $json = $this->patchJson("/cart/items/{$item->id}", ['quantity' => 2, 'page' => 2])->assertOk()->json();
    $lines = inPlaceLines($json['lines']);

    expect($lines->getElementById('cart-line-'.$item->id))->not->toBeNull()
        ->and($lines->querySelector('.commerce-pagination a')?->getAttribute('href'))->toContain('/cart?page=1')
        ->and($lines->querySelector('.commerce-pagination a')?->getAttribute('href'))->not->toContain('/cart/items/');
});

it('0.6.102: the drawer’s cart API says "Cart updated" / "Item removed" as a toast; a line that got fewer says why instead', function () {
    $this->large->update(['track_stock' => true, 'stock_quantity' => 2, 'backorders' => 'no']);
    $cart = cartWith([[$this->mug, 1], [$this->large, 1]]);
    [$mug, $large] = [$cart->items()->where('variant_id', $this->mug->id)->sole(), $cart->items()->where('variant_id', $this->large->id)->sole()];

    $this->patchJson("/commerce/api/cart/items/{$mug->id}?drawer=1", ['quantity' => 2])->assertOk()
        ->assertJsonPath('toast', __('commerce::storefront.cart.toast_updated'))->assertJsonMissingPath('line');
    $this->patchJson("/commerce/api/cart/items/{$large->id}?drawer=1", ['quantity' => 5])->assertOk()
        ->assertJsonMissingPath('toast')->assertJsonPath('line.code', 'out_of_stock');
    $this->deleteJson("/commerce/api/cart/items/{$large->id}?drawer=1")->assertOk()
        ->assertJsonPath('toast', __('commerce::storefront.cart.toast_removed'));
    expect(__('commerce::storefront.cart.toast_updated', [], 'en'))->toBe('Cart updated')
        ->and(__('commerce::storefront.cart.toast_updated', [], 'id'))->toBe('Keranjang diperbarui')
        ->and(__('commerce::storefront.cart.toast_removed', [], 'en'))->toBe('Item removed');
});
