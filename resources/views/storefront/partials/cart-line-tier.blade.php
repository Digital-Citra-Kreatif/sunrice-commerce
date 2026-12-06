{{--
    0.6.37: a cart line's bulk price ($tier: CartView::lineTier($row), $line, $money, $taxDisplay): what its bulk
    price or pricing rule saves and the next step it can reach. Used by cart.line and partials.mini-cart-line;
    nothing without a $tier (bulk-pricing pattern off, no bulk price).
    0.6.44: compact, at most two short lines: a small tag and the saving ("[Bulk −5%] Saved Rp390.000"), then the
    nudge ("Add 2 more to save 10%"). Screen readers get the full sentences ("Bulk price -5% · you save Rp390.000",
    "Add 2 more, in any option, to pay Rp1.755.000 each (save 10%)") instead of the shortened copy.
--}}
@if ($tier)
    @php
        $tierPercent = fn (?float $percent): string => $percent !== null ? \Sunrice\Commerce\Promotions\TierLadder::formatPercent($percent) : '';
        $tierSaved = $money->format($taxDisplay->line($line, $tier['saving']));
        $tierNextPrice = $tier['next'] ? $money->format($taxDisplay->line($line, $tier['next']['price'])) : '';
    @endphp
    <span class="commerce-line-tier" data-commerce-line-tier>
        @if ($tier['saving'] > 0)
            <span class="commerce-line-tier__saving">
                <span class="commerce-line-tier__tag" aria-hidden="true">{{ $tier['percent'] !== null ? __('commerce::storefront.cart.tier_tag', ['percent' => $tierPercent($tier['percent'])]) : __('commerce::storefront.cart.tier_tag_plain') }}</span>
                <span class="commerce-line-tier__saved" aria-hidden="true">{{ __('commerce::storefront.cart.tier_saved', ['amount' => $tierSaved]) }}</span>
                <span class="commerce-visually-hidden">{{ $tier['percent'] !== null
                    ? __('commerce::storefront.cart.tier_saving', ['percent' => $tierPercent($tier['percent']), 'amount' => $tierSaved])
                    : __('commerce::storefront.cart.tier_saving_amount', ['amount' => $tierSaved]) }}</span>
            </span>
        @endif
        @if ($tier['next'])
            <span class="commerce-line-tier__next">
                <svg class="commerce-line-tier__icon" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M3 12V4h8l10 10-8 8z"/><circle cx="7.5" cy="8.5" r="1.5"/></svg>
                <span aria-hidden="true">{{ $tier['next']['percent'] !== null
                    ? __('commerce::storefront.cart.tier_next_short', ['count' => $tier['next']['count'], 'percent' => $tierPercent($tier['next']['percent'])])
                    : __('commerce::storefront.cart.tier_next_short_price', ['count' => $tier['next']['count'], 'price' => $tierNextPrice]) }}</span>
                <span class="commerce-visually-hidden">{{ __($tier['next']['any'] ? 'commerce::storefront.price.tier_next_any' : 'commerce::storefront.price.tier_next', [
                    'count' => $tier['next']['count'],
                    'price' => $tierNextPrice,
                    'percent' => $tierPercent($tier['next']['percent']),
                ]) }}</span>
            </span>
        @endif
    </span>
@endif
