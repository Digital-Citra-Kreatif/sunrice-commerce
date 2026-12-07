<?php

declare(strict_types=1);

namespace Sunrice\Commerce\Cart\Actions;

use Illuminate\Database\Eloquent\Collection as EloquentCollection;
use Illuminate\Support\Facades\DB;
use Sunrice\Commerce\Cart\CartException;
use Sunrice\Commerce\Cart\CartManager;
use Sunrice\Commerce\Cart\Events\CartItemUpdated;
use Sunrice\Commerce\Cart\LineStock;
use Sunrice\Commerce\Cart\LineTitle;
use Sunrice\Commerce\Cart\Models\Cart;
use Sunrice\Commerce\Cart\Models\CartItem;
use Sunrice\Commerce\Catalog\Availability;
use Sunrice\Commerce\Catalog\Catalog;
use Sunrice\Commerce\Catalog\Models\Product;

/** Changes the quantity of a line that stays in the cart. */
class UpdateCartItem
{
    public function __construct(protected CartManager $carts, protected Catalog $catalog) {}

    public function handle(int $itemId, int $quantity): CartItem
    {
        if ($quantity < 1) {
            throw new CartException(__('commerce::storefront.cart.quantity_positive'), 'qty_rules');
        }

        // Under the cart's row lock, like AddToCart: the variant's other lines are counted as they are now.
        $item = DB::transaction(function () use ($itemId, $quantity): CartItem {
            $cart = $this->carts->current();
            if ($cart !== null) {
                Cart::query()->whereKey($cart->id)->lockForUpdate()->value('id');
            }

            return $this->change($this->item($itemId), $quantity);
        }, 3);
        CartItemUpdated::dispatch($item);

        return $item;
    }

    protected function change(CartItem $item, int $quantity): CartItem
    {
        // Other lines of the variant (with other meta) count too.
        $others = (int) $item->cart->items()->where('variant_id', $item->variant_id)->whereKeyNot($item->id)->sum('quantity');
        $availability = $this->catalog->check($item->variant->loadMissing('product'), $others + $quantity, commerce_customer(), (array) $item->meta);
        $variant = $item->variant;
        // The most this line can hold: the stock (or sale allowance) or the per-order maximum, less the variant's other lines.
        $limit = $availability->isOk() ? null : match ($availability->reason) {
            'out_of_stock', 'flash_sale_limit' => $availability->details['available'] ?? null,
            'qty_rules' => ($availability->details['over_max'] ?? false) ? $availability->details['max'] : null,
            default => null,
        };
        $lineLimit = $limit === null ? null : (int) $limit - $others;
        // 0.6.90: and the stock left once every other line has its share, a set's components included (a set
        // holding 2 of 6 Lembah tables leaves a loose Lembah line 4), as checkout reserves it.
        $room = $this->room($item);
        if ($room !== null && $quantity > $room && ($availability->isOk() || ($lineLimit !== null && $room < $lineLimit))) {
            $availability = new Availability('out_of_stock', ['available' => $room + $others]);
            $lineLimit = $room;
        }
        if (! $availability->isOk()) {
            $lineMax = $lineLimit === null ? null : $this->aligned($variant->minOrderQuantity(), max(1, (int) $variant->qty_step), $lineLimit);

            throw new CartException($availability->message(LineTitle::of($variant)), (string) $availability->reason, [...$availability->details, 'line_max' => $lineMax]);
        }
        $item->forceFill(['quantity' => $quantity])->save();
        $item->cart->touchActivity();

        return $item;
    }

    /** LineStock::room() for the line among the cart's lines as they are now; one query for the lines, one per kind of set. */
    protected function room(CartItem $item): ?int
    {
        $items = $item->cart->items()->with('variant.product')->get();
        $bundles = $items->map(fn (CartItem $i) => $i->variant->product)->filter(fn (Product $p) => $p->isBundle())->unique('id')->values();
        if ($bundles->isNotEmpty()) {
            (new EloquentCollection($bundles->all()))->load('bundleItems.variant.product.variants');
        }
        $lines = [];
        foreach ($items as $line) {
            $lines[(int) $line->id] = [$line->variant, (int) $line->quantity, (array) $line->meta];
        }

        return app(LineStock::class)->room($lines, (int) $item->id);
    }

    /** The largest quantity up to $limit that the variant's minimum and step allow; null below the minimum. */
    protected function aligned(int $min, int $step, int $limit): ?int
    {
        return $limit < max(1, $min) ? null : $min + intdiv($limit - $min, $step) * $step;
    }

    protected function item(int $itemId): CartItem
    {
        $cart = $this->carts->current();
        $item = $cart?->items()->with('variant.product', 'cart')->find($itemId);
        if ($item === null) {
            throw new CartException(__('commerce::storefront.cart.not_in_cart'), 'not_found');
        }

        return $item;
    }
}
