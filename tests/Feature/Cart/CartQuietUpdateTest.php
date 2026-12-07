<?php

declare(strict_types=1);

use Dom\Element;
use Dom\HTMLDocument;
use Illuminate\Foundation\Http\Middleware\ValidateCsrfToken;
use Sunrice\Commerce\Catalog\Models\Product;
use Sunrice\Commerce\Catalog\Models\Variant;

/*
 * 0.6.85: "Your cart was updated." under a cart line is for screen readers only (a --quiet box: the line
 * total and the totals show the change); limits and refusals stay visible, and a line says one "Only N
 * left", not two that disagree.
 */
beforeEach(function () {
    $this->withoutMiddleware(ValidateCsrfToken::class);
    $this->mug = checkoutStore();
});

function quietLineMessage(string $html, int $item): ?Element
{
    return HTMLDocument::createFromString($html, LIBXML_NOERROR)->getElementById('cart-line-'.$item.'-message');
}

it('marks a box that only says "updated" quiet, and keeps a limit visible', function () {
    $cart = cartWith([[$this->mug, 1]]);
    $item = $cart->items()->sole();

    $this->patch("/cart/items/{$item->id}", ['quantity' => 2]);
    $box = quietLineMessage($this->get('/cart')->assertOk()->getContent(), $item->id);
    expect($box->getAttribute('class'))->toContain('commerce-line-notice--quiet')
        ->and($box->getAttribute('role'))->toBe('status')
        ->and($box->querySelector('.commerce-line-notice__message--done'))->not->toBeNull();

    $this->patch("/cart/items/{$item->id}", ['quantity' => 9]);
    $box = quietLineMessage($this->get('/cart')->getContent(), $item->id);
    expect($box->getAttribute('class'))->not->toContain('commerce-line-notice--quiet')
        ->and(trim($box->textContent))->toBe('Stok Mug tinggal 5.');
});

it('says one "only N left" when a set in the cart holds some of the same stock', function () {
    $table = Variant::query()->where('sku', 'MUG')->sole();
    $table->update(['stock_quantity' => 6]);
    $entry = publishProduct(['type' => 'bundle', 'variants' => [['id' => 'set', 'sku' => 'MUG-SET', 'price' => 0]],
        'bundle' => ['pricing' => 'percent_off', 'value' => 500, 'items' => [['variant_id' => $table->id, 'quantity' => 1, 'choose' => false]]]], title: 'Mug Set');
    app()->forgetScopedInstances();
    $set = Product::query()->where('entry_id', $entry->id)->firstOrFail()->variants()->sole();
    $cart = cartWith([[$set, 2], [$table, 1]]);
    $item = $cart->items()->where('variant_id', $table->id)->sole();

    $this->patch("/cart/items/{$item->id}", ['quantity' => 9]);
    $box = quietLineMessage($this->get('/cart')->getContent(), $item->id);

    expect($box->querySelectorAll('.commerce-line-notice__message'))->toHaveCount(1)
        ->and(trim($box->textContent))->toBe('Stok Mug tinggal 4.');
});
