<?php

declare(strict_types=1);

namespace Sunrice\Commerce\Pricing\Providers;

use Sunrice\Commerce\Pricing\CalcLine;
use Sunrice\Commerce\Pricing\CalculationState;
use Sunrice\Commerce\Pricing\Contracts\PriceCandidateProvider;
use Sunrice\Commerce\Pricing\PriceCandidate;
use Sunrice\Commerce\Promotions\FlashSales\ActiveSales;
use Sunrice\Commerce\Promotions\FlashSales\FlashSaleLimits;

/**
 * The running flash sale price. 0.6.77: the cap and the per-customer limit cap how many units get it,
 * never the purchase: with fewer sale units left than the line holds (the customer's allowance less what
 * earlier lines took, or the cap's rest), the candidate carries `sale_quantity` and UnitPrices splits
 * the line (those units at the sale price, the rest at the regular price). With none left: nothing (the
 * regular price applies) with a notice.
 */
class FlashSalePrice implements PriceCandidateProvider
{
    public function __construct(protected ActiveSales $sales, protected FlashSaleLimits $limits) {}

    public function candidates(CalcLine $line, CalculationState $state): iterable
    {
        // The regular-price part of a split line.
        if ($line->splitOf !== null) {
            return;
        }
        $item = $this->sales->for($line->variant);
        if ($item === null) {
            return;
        }
        $used = (int) ($state->data['flash_sale_qty'][$item->id] ?? 0);
        $label = $item->sale->name;
        $cap = $item->remaining() === null ? null : max(0, $item->remaining() - $used);
        if ($cap === 0) {
            $state->notice('flash_sale_sold_out', __('commerce::storefront.flash.sold_out'), $line->key);

            return;
        }
        $customer = $this->limits->customerRemaining($item, $state->ctx);
        $customer = $customer === null ? null : max(0, $customer - $used);
        if ($customer === 0) {
            $state->notice('flash_sale_limit', __('commerce::storefront.flash.limit_used', ['sale' => $label]), $line->key);

            return;
        }
        $left = min($cap ?? PHP_INT_MAX, $customer ?? PHP_INT_MAX);

        yield new PriceCandidate($item->priceFor($line->basePrice()), ['type' => 'flash_sale', 'id' => $item->id, 'label' => $label],
            ['flash_sale_id' => $item->flash_sale_id, 'ends_at' => $item->sale->ends_at->toIso8601String(),
                ...($left < $line->quantity ? ['sale_quantity' => $left] : [])]);
    }
}
