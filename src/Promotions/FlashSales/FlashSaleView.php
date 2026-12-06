<?php

declare(strict_types=1);

namespace Sunrice\Commerce\Promotions\FlashSales;

use Illuminate\Support\Facades\Route;
use Sunrice\Commerce\Catalog\Models\Variant;
use Sunrice\Commerce\Catalog\ProductView;
use Sunrice\Commerce\Storefront\StorefrontRoutes;

/**
 * Adds the running flash sale (or, announced before it starts, the
 * upcoming one) to product views: `$view->flashSale`.
 *
 * Keys: id, name, badge, url, state (`running` | `upcoming`), starts_at,
 * ends_at (ISO 8601), starts_label / ends_label (in the store's timezone,
 * "13 Dec, 23:59 WIB"), countdown (show it), progress (show sold · left),
 * sold, limit (the cap, or null), left (sale units still to sell: the
 * cap's rest, at most the stock; null without a cap), sold_percent,
 * sold_out (the cap is used up: the regular price applies), per_customer
 * (units per customer at the sale price, or null). 0.6.43 added state,
 * starts_*, *_label, progress, left, sold_out and per_customer; an
 * upcoming sale adds no `sale` badge and changes no price.
 */
final class FlashSaleView
{
    public static function extend(ProductView $view): ProductView
    {
        if ($view->price['hidden']) {
            return $view;
        }
        $sales = app(ActiveSales::class);
        $item = $view->product->variants->map(fn (Variant $v) => $sales->for($v))->filter()->first();
        $state = 'running';
        if (! $item instanceof FlashSaleItem) {
            $item = $view->product->variants->map(fn (Variant $v) => $sales->upcomingFor($v))->filter()->first();
            $state = 'upcoming';
        }
        if (! $item instanceof FlashSaleItem) {
            return $view;
        }
        $sale = $item->sale;
        $left = self::left($view, $item);
        $soldOut = $item->remaining() !== null && $item->remaining() <= 0;
        $data = [
            'id' => $sale->id,
            'name' => $sale->name,
            'badge' => $sale->badge,
            'state' => $state,
            'starts_at' => $sale->starts_at->toIso8601String(),
            'ends_at' => $sale->ends_at->toIso8601String(),
            'starts_label' => FlashSaleDates::label($sale->starts_at),
            'ends_label' => FlashSaleDates::label($sale->ends_at),
            'countdown' => $sale->show_countdown,
            'progress' => $sale->show_progress && $item->quantity_limit !== null && $state === 'running',
            'sold' => $item->sold_quantity,
            'limit' => $item->quantity_limit,
            'left' => $left,
            // Of what the sale can still sell: sold / (sold + left), so a cap above the stock doesn't read as "hardly sold".
            'sold_percent' => $sale->show_progress && $item->quantity_limit ? min(100, (int) floor(100 * $item->sold_quantity / max(1, $item->sold_quantity + ($left ?? 0)))) : null,
            'sold_out' => $soldOut,
            'per_customer' => $item->customerLimit(),
            'url' => Route::has('commerce.flash-sale.show') ? StorefrontRoutes::url('commerce.flash-sale.show', ['sale' => $sale->slug]) : null,
        ];

        // A sale whose sale price sold out, or one still to come, isn't a sale on this product (yet).
        $badges = $state === 'running' && ! $soldOut ? array_values(array_unique([...$view->badges, 'sale'])) : $view->badges;

        return $view->with(flashSale: $data, badges: $badges);
    }

    /** Sale units still to sell: the cap's rest, but never more than the stock of the variants it covers. */
    protected static function left(ProductView $view, FlashSaleItem $item): ?int
    {
        $remaining = $item->remaining();
        if ($remaining === null) {
            return null;
        }
        $variants = $view->product->variants->filter(fn (Variant $v) => $item->variant_id === null || $v->id === $item->variant_id);
        if ($variants->isEmpty() || $variants->contains(fn (Variant $v) => ! $v->track_stock || $v->backorders !== 'no')) {
            return $remaining;
        }

        return min($remaining, (int) $variants->sum(fn (Variant $v) => max(0, (int) $v->stock_quantity)));
    }
}
