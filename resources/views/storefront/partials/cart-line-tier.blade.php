{{--
    0.6.37: a cart line's bulk price ($tier: CartView::lineTier($row), $line, $money, $taxDisplay): what its bulk
    price or pricing rule saves ("Bulk price -5% · you save Rp390.000") and the next step it can reach ("Add 2
    more to pay Rp1.755.000 each (save 10%)"; "in any option" when the product's options count together). Used
    by cart.line and partials.mini-cart-line; nothing without a $tier (bulk-pricing pattern off, no bulk price).
--}}
@if ($tier)
    <span class="commerce-line-tier" data-commerce-line-tier>
        @if ($tier['saving'] > 0)
            <span class="commerce-line-tier__saving">{{ $tier['percent'] !== null
                ? __('commerce::storefront.cart.tier_saving', ['percent' => \Sunrice\Commerce\Promotions\TierLadder::formatPercent($tier['percent']), 'amount' => $money->format($taxDisplay->line($line, $tier['saving']))])
                : __('commerce::storefront.cart.tier_saving_amount', ['amount' => $money->format($taxDisplay->line($line, $tier['saving']))]) }}</span>
        @endif
        @if ($tier['next'])
            <span class="commerce-line-tier__next">{{ __($tier['next']['any'] ? 'commerce::storefront.price.tier_next_any' : 'commerce::storefront.price.tier_next', [
                'count' => $tier['next']['count'],
                'price' => $money->format($taxDisplay->line($line, $tier['next']['price'])),
                'percent' => $tier['next']['percent'] !== null ? \Sunrice\Commerce\Promotions\TierLadder::formatPercent($tier['next']['percent']) : '',
            ]) }}</span>
        @endif
    </span>
@endif
