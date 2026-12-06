<?php

declare(strict_types=1);

namespace Sunrice\Commerce\Pricing\Stages;

use Sunrice\Commerce\Pricing\CalcLine;
use Sunrice\Commerce\Pricing\CalculationState;
use Sunrice\Commerce\Pricing\Contracts\CalculationStage;
use Sunrice\Commerce\Pricing\PriceCandidate;
use Sunrice\Commerce\Pricing\PriceProviders;

/**
 * The lowest candidate price wins (ties keep the earlier provider).
 *
 * 0.6.77: a flash sale price for fewer units than the line holds (the customer's allowance or the cap's
 * rest: its candidate's `sale_quantity`) splits the line: the first units stay on it at the sale price,
 * the rest move to a line of their own (key + CalcLine::SPLIT_SUFFIX, `splitOf`) priced without the sale
 * (the regular price, or a bulk price the whole quantity reaches). The order gets both as items.
 */
class UnitPrices implements CalculationStage
{
    public function __construct(protected PriceProviders $providers) {}

    public function run(CalculationState $state): void
    {
        $splits = [];
        foreach ($state->lines as $key => $line) {
            $best = $this->price($line, $state);
            if ($best === null || $line->priceSource['type'] !== 'flash_sale' || ! isset($line->priceSource['id'])) {
                continue;
            }
            $saleQuantity = isset($best->meta['sale_quantity']) ? min($line->quantity, max(0, (int) $best->meta['sale_quantity'])) : $line->quantity;
            if ($saleQuantity < $line->quantity) {
                $splits[$key] = $saleQuantity;
                unset($line->priceMeta['sale_quantity']);
            }
            $itemId = (int) $line->priceSource['id'];
            $state->data['flash_sale_qty'][$itemId] = (int) ($state->data['flash_sale_qty'][$itemId] ?? 0) + $saleQuantity;
        }
        if ($splits === []) {
            return;
        }

        // Split after every line is priced, so quantity tiers counted the lines as the shopper filled them.
        $lines = [];
        $rests = [];
        foreach ($state->lines as $key => $line) {
            $lines[$key] = $line;
            if (isset($splits[$key])) {
                $rest = $line->splitRest($line->quantity - $splits[$key]);
                $line->quantity = $splits[$key];
                $lines[$rest->key] = $rests[] = $rest;
            }
        }
        $state->lines = $lines;
        foreach ($rests as $rest) {
            $this->price($rest, $state);
        }
    }

    /** Sets the line's unit price from the best candidate; null when no provider has one. */
    protected function price(CalcLine $line, CalculationState $state): ?PriceCandidate
    {
        /** @var PriceCandidate|null $best */
        $best = null;
        $base = null;
        foreach ($this->providers->all() as $provider) {
            foreach ($provider->candidates($line, $state) as $candidate) {
                $base ??= $candidate;
                if ($best === null || $candidate->amount < $best->amount) {
                    $best = $candidate;
                }
            }
        }
        if ($best === null) {
            return null;
        }
        $regular = max($base->amount ?? $best->amount, (int) $line->variant->compare_at_price);
        $line->unitPrice = max(0, $best->amount);
        $line->regularUnitPrice = max($regular, $line->unitPrice);
        $line->priceSource = $best->source;
        $line->priceMeta = $best->meta;
        $line->onSale = $best->source['type'] === 'flash_sale' || $line->unitPrice < (int) $line->variant->compare_at_price;

        return $best;
    }
}
