<?php

declare(strict_types=1);

use Dom\HTMLDocument;
use Illuminate\Foundation\Http\Middleware\ValidateCsrfToken;
use Illuminate\Support\Facades\DB;
use Sunrice\Commerce\Cart\Models\Cart;
use Sunrice\Commerce\Cart\Models\CartItem;
use Sunrice\Commerce\Catalog\Bundles;
use Sunrice\Commerce\Catalog\Models\Product;
use Sunrice\Commerce\Catalog\Models\Variant;

/*
 * 0.6.90: a cart line's max, the server's clamp and its "Only N left" count the stock every other line
 * takes, a set's components included (Cart\LineStock): with a set holding 2 of 6 tables, a loose table
 * line goes up to 4, as checkout would reserve them.
 */
beforeEach(function () {
    $this->withoutMiddleware(ValidateCsrfToken::class);
    $this->mug = checkoutStore();
    $this->mug->update(['stock_quantity' => 6]);
    $finish = [['id' => 'finish', 'name' => 'Finish', 'values' => [['id' => 'oak', 'label' => 'Oak'], ['id' => 'teak', 'label' => 'Teak']]]];
    publishProduct(['type' => 'variable', 'options' => $finish, 'variants' => [
        ['id' => 'table-oak', 'options' => ['finish' => 'oak'], 'sku' => 'TABLE-OAK', 'price' => 900000, 'track_stock' => true, 'initial_stock' => 6],
        ['id' => 'table-teak', 'options' => ['finish' => 'teak'], 'sku' => 'TABLE-TEAK', 'price' => 900000, 'track_stock' => true, 'initial_stock' => 3],
    ]], title: 'Lembah Table');
    $this->oak = Variant::query()->where('sku', 'TABLE-OAK')->sole();
    $this->teak = Variant::query()->where('sku', 'TABLE-TEAK')->sole();
});

/** A set of one mug and one table (finish chosen by the shopper when $choose). */
function sharedStockSet(bool $choose = false): Variant
{
    $entry = publishProduct(['type' => 'bundle', 'variants' => [['id' => 'set', 'sku' => 'LIVING-SET', 'price' => 0]],
        'bundle' => ['pricing' => 'percent_off', 'value' => 500, 'items' => [
            ['variant_id' => test()->mug->id, 'quantity' => 1, 'choose' => false],
            ['variant_id' => test()->oak->id, 'quantity' => 1, 'choose' => $choose],
        ]]], title: 'Living Set');
    app()->forgetScopedInstances();

    return Product::query()->where('entry_id', $entry->id)->firstOrFail()->variants()->sole();
}

/** @return array<int, array{max: string, message: string}> by cart item id (commerce.js disables + at the max) */
function sharedStockLines(string $html): array
{
    $doc = HTMLDocument::createFromString($html, LIBXML_NOERROR);
    $lines = [];
    foreach ($doc->querySelectorAll('[data-commerce-cart-line]') as $row) {
        $lines[(int) $row->getAttribute('data-commerce-cart-line')] = [
            'max' => (string) $row->querySelector('input[name=quantity]')->getAttribute('max'),
            'message' => trim((string) $row->querySelector('.commerce-line-notice')?->textContent),
        ];
    }

    return $lines;
}

function sharedStockItem(Cart $cart, Variant $variant): CartItem
{
    return $cart->items()->where('variant_id', $variant->id)->sole();
}

it('leaves a loose line what a set in the cart does not hold, on the page and on the server', function () {
    $set = sharedStockSet();
    $cart = cartWith([[$set, 2], [$this->mug, 1]]);
    $loose = sharedStockItem($cart, $this->mug);
    $setLine = sharedStockItem($cart, $set);

    $lines = sharedStockLines($this->get('/cart')->assertOk()->getContent());
    expect($lines[$loose->id]['max'])->toBe('4')
        ->and($lines[$setLine->id]['max'])->toBe('5'); // 6 tables, less the loose line's mug: 5 sets

    // Up to 4 goes through as asked, with no limit message.
    $this->patch("/cart/items/{$loose->id}", ['quantity' => 4])->assertRedirect();
    expect($loose->fresh()->quantity)->toBe(4);
    $lines = sharedStockLines($this->get('/cart')->getContent());
    expect($lines[$loose->id]['max'])->toBe('4')
        ->and($lines[$setLine->id]['max'])->toBe('2');

    // One more is clamped to 4 by the server, with one message that matches the max.
    $this->patch("/cart/items/{$loose->id}", ['quantity' => 5]);
    expect($loose->fresh()->quantity)->toBe(4)
        ->and($setLine->fresh()->quantity)->toBe(2);
    expect(sharedStockLines($this->get('/cart')->getContent())[$loose->id]['message'])->toBe('Stok Mug tinggal 4.');
});

it('clamps a set line to what the loose lines leave of its components', function () {
    $set = sharedStockSet();
    $cart = cartWith([[$this->mug, 4], [$set, 1]]);
    $setLine = sharedStockItem($cart, $set);

    $this->patch("/cart/items/{$setLine->id}", ['quantity' => 4]);

    expect($setLine->fresh()->quantity)->toBe(2)
        ->and(sharedStockItem($cart, $this->mug)->fresh()->quantity)->toBe(4);
    expect(sharedStockLines($this->get('/cart')->getContent())[$setLine->id]['max'])->toBe('2');
});

it('shares a variant between two loose lines with different details', function () {
    $cart = cartWith([]);
    $a = $cart->items()->create(['variant_id' => $this->mug->id, 'quantity' => 2, 'meta' => ['note' => 'a']]);
    $b = $cart->items()->create(['variant_id' => $this->mug->id, 'quantity' => 1, 'meta' => ['note' => 'b']]);

    $lines = sharedStockLines($this->get('/cart')->assertOk()->getContent());
    expect($lines[$a->id]['max'])->toBe('5')->and($lines[$b->id]['max'])->toBe('4');

    $this->patch("/cart/items/{$b->id}", ['quantity' => 6]);
    expect($b->fresh()->quantity)->toBe(4)->and($a->fresh()->quantity)->toBe(2);
});

it('counts only the variant a set holds, by the shopper’s choice', function () {
    $set = sharedStockSet(choose: true);
    $cart = cartWith([]);
    // The set in teak (3 in stock), twice; loose oak and teak lines.
    $cart->items()->create(['variant_id' => $set->id, 'quantity' => 2, 'meta' => [Bundles::META => [1 => $this->teak->id]]]);
    $oak = $cart->items()->create(['variant_id' => $this->oak->id, 'quantity' => 1]);
    $teak = $cart->items()->create(['variant_id' => $this->teak->id, 'quantity' => 1]);

    $lines = sharedStockLines($this->get('/cart')->assertOk()->getContent());
    expect($lines[$oak->id]['max'])->toBe('6')   // the set doesn't hold oak
        ->and($lines[$teak->id]['max'])->toBe('1'); // 3 teak, 2 in the sets

    $this->patch("/cart/items/{$oak->id}", ['quantity' => 6]);
    $this->patch("/cart/items/{$teak->id}", ['quantity' => 2]);
    expect($oak->fresh()->quantity)->toBe(6)->and($teak->fresh()->quantity)->toBe(1);
});

it('reads the cart page with a set and loose lines in a fixed number of queries', function () {
    $set = sharedStockSet();
    $count = function (int $loose) use ($set): int {
        $cart = cartWith([[$set, 1]]);
        foreach (range(1, $loose) as $i) {
            $cart->items()->create(['variant_id' => $this->mug->id, 'quantity' => 1, 'meta' => ['note' => "n{$i}"]]);
        }
        app()->forgetScopedInstances();
        DB::flushQueryLog();
        DB::enableQueryLog();
        $this->get('/cart')->assertOk();
        DB::disableQueryLog();
        $cart->items()->delete();

        return count(DB::getQueryLog());
    };
    $count(1); // warm caches

    expect($count(4))->toBe($count(2));
});
