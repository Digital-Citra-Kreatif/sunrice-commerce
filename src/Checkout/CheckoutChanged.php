<?php

declare(strict_types=1);

namespace Sunrice\Commerce\Checkout;

use RuntimeException;

/**
 * The order wasn't placed: what the customer would pay changed since they
 * saw it (a price, a sale ending, a voucher, shipping, stock). Checkout
 * shows the changes and the new totals.
 */
class CheckoutChanged extends RuntimeException
{
    /**
     * @param  array<int, string>  $changes
     * @param  string|null  $total  the new total, formatted (null: a price on request)
     */
    public function __construct(public readonly array $changes, public readonly ?string $total = null)
    {
        parent::__construct($total !== null
            ? __('commerce::checkout.errors.changed_total', ['total' => $total])
            : __('commerce::checkout.errors.changed'));
    }
}
