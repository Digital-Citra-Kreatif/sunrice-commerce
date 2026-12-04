<?php

declare(strict_types=1);

namespace Sunrice\Commerce\Cart\Actions;

use Sunrice\Commerce\Cart\CartException;
use Sunrice\Commerce\Cart\LineFeedback;

/**
 * A quantity asked for on a cart line (the cart page's stepper, the drawer's − and +). More than the
 * line can hold (stock, a flash sale's allowance, the per-order maximum) sets the most it can, and
 * says so on that line: "Only 2 of Kaos Kopi (M) left." A change it can't make at all throws, with
 * the line in the exception's details for the caller to show it there.
 */
class SetCartItemQuantity
{
    public function __construct(protected UpdateCartItem $update) {}

    /** @return LineFeedback|null what to say on the line when the quantity was lowered, null when it is as asked */
    public function handle(int $itemId, int $quantity): ?LineFeedback
    {
        try {
            $this->update->handle($itemId, $quantity);

            return null;
        } catch (CartException $e) {
            $max = $e->details['line_max'] ?? null;
            if (! is_int($max) || $max >= $quantity) {
                throw $e;
            }
            $this->update->handle($itemId, $max);

            return new LineFeedback($itemId, $e->getMessage(), $e->reason);
        }
    }
}
