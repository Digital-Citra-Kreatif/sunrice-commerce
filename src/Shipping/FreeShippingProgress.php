<?php

declare(strict_types=1);

namespace Sunrice\Commerce\Shipping;

use Sunrice\Commerce\Features\Features;
use Sunrice\Commerce\Pricing\CalculationState;
use Sunrice\Commerce\Promotions\Vouchers\Voucher;
use Sunrice\Commerce\Promotions\Vouchers\VoucherEligibility;
use Sunrice\Commerce\Regions\Countries;
use Sunrice\Commerce\Regions\Region;
use Sunrice\Commerce\Shipping\Models\ShippingMethod;
use Sunrice\Commerce\Shipping\Models\ShippingZone;
use Sunrice\Commerce\Shipping\Types\FreeShipping;

/**
 * How far a cart is from free shipping, from the store's own rules:
 *
 * - Free shipping methods (Settings → Shipping) that are free always or
 *   from a minimum subtotal, with the method's own availability (minimum
 *   and maximum subtotal, maximum weight). With a destination, only its
 *   zone's methods; without one, every zone's, named by their regions.
 * - Free-shipping vouchers the shopper gets without typing anything
 *   (automatic), shows on product pages (listed codes), or has applied,
 *   checked as checkout checks them (dates, audience, uses, items); a
 *   minimum subtotal is the one condition the shopper can still meet.
 *
 * The goal reached already wins; otherwise the one with the least left to
 * add. Null when nothing ships free, shipping is off, nothing in the cart
 * ships, or the price is on request.
 */
class FreeShippingProgress
{
    /** How many region names a goal lists before it uses the zone's name (or "and N more"). */
    public const MAX_REGION_NAMES = 3;

    public function __construct(protected ZoneMatcher $zones, protected VoucherEligibility $eligibility, protected Features $features) {}

    public function for(CalculationState $state): ?FreeShippingGoal
    {
        if (! $this->features->active('shipping') || $state->isEmpty() || $state->onRequest() || ! $state->needsShipping()) {
            return null;
        }
        $goals = [...$this->fromMethods($state), ...$this->fromVouchers($state)];
        if ($goals === []) {
            return null;
        }
        usort($goals, fn (FreeShippingGoal $a, FreeShippingGoal $b) => [$a->remaining(), $a->regions !== null, $a->code !== null, $a->threshold]
            <=> [$b->remaining(), $b->regions !== null, $b->code !== null, $b->threshold]);

        return $goals[0];
    }

    /** @return array<int, FreeShippingGoal> */
    protected function fromMethods(CalculationState $state): array
    {
        $request = ShippingRequest::fromState($state);
        $zone = $request->destination === null ? null : $this->zones->match($request->destination);
        if ($request->destination !== null && $zone === null) {
            return [];
        }
        $goals = [];
        foreach ($zone === null ? $this->zones->zones() : [$zone] as $candidate) {
            foreach ($candidate->methods as $method) {
                if (! $method->active || $method->type !== FreeShipping::key()) {
                    continue;
                }
                $threshold = $this->methodThreshold($method, $request);
                if ($threshold !== null) {
                    $goals[] = new FreeShippingGoal($threshold, $request->subtotal, $this->zoneRegions($candidate));
                }
            }
        }

        return $goals;
    }

    /** The subtotal the method ships free from, or null when this cart can't get it (by a voucher only, too heavy, over its maximum). */
    protected function methodThreshold(ShippingMethod $method, ShippingRequest $request): ?int
    {
        $requires = (string) $method->setting('requires', 'always');
        if ($requires === 'voucher') {
            return null;
        }
        // One setting serves both: the type's "Minimum subtotal" and the method's availability.
        $threshold = (int) ($method->setting('min_subtotal') ?: 0);
        $max = (int) ($method->setting('max_subtotal') ?: 0);
        $maxWeight = (float) ($method->setting('max_weight') ?: 0);
        if (($max > 0 && $threshold > $max) || ($max > 0 && $request->subtotal > $max)
            || ($maxWeight > 0 && $request->package->weight() > $maxWeight * 1000)) {
            return null;
        }

        return $threshold;
    }

    /** @return array<int, FreeShippingGoal> */
    protected function fromVouchers(CalculationState $state): array
    {
        if (! $this->features->active('vouchers')) {
            return [];
        }
        $entered = $state->codes;
        $vouchers = Voucher::query()->with('targets')->where('type', 'free_shipping')->where('active', true)
            ->where(fn ($q) => $q->whereNull('ends_at')->orWhere('ends_at', '>', $state->ctx->now()))
            ->where(fn ($q) => $q->where('automatic', true)->orWhere('show_on_storefront', true)->when($entered !== [], fn ($w) => $w->orWhereIn('code', $entered)))
            ->orderByDesc('priority')->orderBy('id')->get();
        $goals = [];
        foreach ($vouchers as $voucher) {
            $result = $this->eligibility->check($voucher, $state);
            if (! $result->ok() && $result->reason !== 'min_subtotal') {
                continue;
            }
            $basis = $voucher->subtotal_basis === 'eligible' ? $result->lines : array_keys($state->lines);
            if ($result->reason === 'min_subtotal') {
                // Not checked past the minimum: the eligible lines, as the check would have found them.
                $basis = $voucher->subtotal_basis === 'eligible' ? $this->eligibleLines($voucher, $state) : array_keys($state->lines);
            }
            $amount = array_sum(array_map(fn (string $k) => $state->lines[$k]->subtotal, $basis));
            $code = $voucher->automatic || in_array((string) $voucher->code, $entered, true) ? null : $voucher->code;
            $goals[] = new FreeShippingGoal((int) ($voucher->min_subtotal ?? 0), $amount, $this->voucherRegions($voucher), $code);
        }

        return $goals;
    }

    /** @return array<int, string> */
    protected function eligibleLines(Voucher $voucher, CalculationState $state): array
    {
        $copy = $voucher->replicate(['min_subtotal']);
        $copy->setRelation('targets', $voucher->targets);
        $copy->min_subtotal = null;
        $copy->id = $voucher->id;

        return $this->eligibility->check($copy, $state)->lines;
    }

    /** The zone's places, or null for "everywhere else" and zones that cover whole countries it can't name. */
    protected function zoneRegions(ShippingZone $zone): ?string
    {
        if ($zone->everywhere_else || $zone->regions->isEmpty()) {
            return null;
        }
        if ($zone->regions->count() > self::MAX_REGION_NAMES && trim($zone->name) !== '') {
            return trim($zone->name);
        }

        return $this->names($zone->regions->map(fn ($r) => ['country' => $r->country, 'region_code' => $r->region_code])->all());
    }

    protected function voucherRegions(Voucher $voucher): ?string
    {
        return empty($voucher->destinations) ? null : $this->names((array) $voucher->destinations);
    }

    /**
     * The places' names, or null when they're just the store's own country (a "whole of Indonesia"
     * zone in an Indonesian store limits nothing worth saying).
     *
     * @param  array<int, array{country: string, region_code?: string|null}>  $places
     */
    protected function names(array $places): ?string
    {
        $home = strtoupper(ShippingOrigins::store()->country());
        if (array_all($places, fn (array $p) => empty($p['region_code']) && strtoupper((string) $p['country']) === $home)) {
            return null;
        }
        $codes = array_values(array_filter(array_map(fn (array $p) => $p['region_code'] ?? null, $places)));
        $regions = $codes === [] ? [] : Region::query()->whereIn('code', $codes)->pluck('name', 'code')->all();
        $names = array_values(array_unique(array_map(
            fn (array $p) => ! empty($p['region_code']) ? (string) ($regions[$p['region_code']] ?? $p['region_code']) : Countries::name((string) $p['country']),
            $places,
        )));
        $more = count($names) - self::MAX_REGION_NAMES;
        if ($more > 0) {
            return __('commerce::storefront.free_shipping.regions_more', [
                'regions' => implode(', ', array_slice($names, 0, self::MAX_REGION_NAMES)), 'count' => $more,
            ]);
        }
        if (count($names) === 1) {
            return $names[0];
        }

        return implode(', ', array_slice($names, 0, -1)).' '.__('commerce::storefront.free_shipping.and').' '.end($names);
    }
}
