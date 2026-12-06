<?php

declare(strict_types=1);

namespace Sunrice\Commerce\Cart;

use Sunrice\Commerce\Cart\Models\CartItem;
use Sunrice\Commerce\Pricing\CalcLine;

/**
 * 0.6.77: what an add to cart says. Usually ":product was added to your cart."; an add that went past the
 * flash sale allowance says how the units added are priced, so the toast never contradicts the
 * quantity: "Added 3. 2 at the sale price, 1 at the regular price." or, with the allowance used before,
 * "Added 1 at the regular price. You've used your sale limit.". The line's sale units come first, so the
 * units just added are its last ones.
 */
final class AddedMessage
{
    public static function for(CartView $view, CartItem $item, int $added, string $product): string
    {
        $key = 'i'.$item->id;
        $line = $view->state->lines[$key] ?? null;
        $added = max(1, min($added, (int) $item->quantity));
        if ($line === null) {
            return __('commerce::storefront.cart.added', ['product' => $product]);
        }
        $rest = $view->state->lines[$key.CalcLine::SPLIT_SUFFIX] ?? null;
        $restQuantity = $rest !== null && $rest->splitOf === $key ? $rest->quantity : 0;
        $limited = $restQuantity === 0 && collect($view->state->notices)
            ->contains(fn (array $n): bool => $n['code'] === 'flash_sale_limit' && ($n['line'] ?? null) === $key);
        if ($restQuantity === 0 && ! $limited) {
            return __('commerce::storefront.cart.added', ['product' => $product]);
        }
        $total = $line->quantity + $restQuantity;
        $sale = $limited ? 0 : max(0, min($added, $line->quantity - ($total - $added)));
        $regular = $added - $sale;

        return match (true) {
            $regular === 0 => __('commerce::storefront.cart.added', ['product' => $product]),
            $sale === 0 => __('commerce::storefront.cart.added_regular', ['count' => $added]),
            default => __('commerce::storefront.cart.added_split', ['count' => $added, 'sale' => $sale, 'regular' => $regular]),
        };
    }
}
