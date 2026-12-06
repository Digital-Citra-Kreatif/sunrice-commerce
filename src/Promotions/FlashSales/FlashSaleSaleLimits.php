<?php

declare(strict_types=1);

namespace Sunrice\Commerce\Promotions\FlashSales;

use Illuminate\Contracts\Auth\Authenticatable;
use Sunrice\Commerce\Catalog\Models\Variant;
use Sunrice\Commerce\Contracts\SaleLimits;
use Sunrice\Commerce\Pricing\PricingContext;

/**
 * The per-customer limit of a running flash sale: how many more units this
 * customer's orders leave at the sale price (null: no limit, or none left).
 * 0.6.77: it never refuses a purchase (Catalog no longer asks): units past
 * it are priced at the regular price on a line of their own (FlashSalePrice,
 * UnitPrices). What the bag already holds is counted by the calculation.
 */
class FlashSaleSaleLimits implements SaleLimits
{
    public function __construct(protected ActiveSales $sales, protected FlashSaleLimits $limits) {}

    public function remaining(Variant $variant, mixed $customer = null): ?int
    {
        $item = $this->sales->for($variant);
        if ($item === null || ($item->remaining() !== null && $item->remaining() <= 0)) {
            return null;
        }
        $ctx = $customer instanceof Authenticatable ? PricingContext::for($customer) : PricingContext::current();

        $remaining = $this->limits->customerRemaining($item, $ctx);

        // Allowance used up: no sale price for them, so no limit either.
        return $remaining === 0 ? null : $remaining;
    }
}
