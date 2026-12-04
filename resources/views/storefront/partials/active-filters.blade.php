{{--
    The filters in use as chips above a listing, each a link that removes
    it, plus "Clear filters". $query (Catalog\ProductQuery), $without (the
    page's own facet, e.g. "category" on a category page). Links come from
    Catalog\FilterUrls, so they are the clean addresses (?brand=acme,nusa).
--}}
@php
    $filter = new \Sunrice\Commerce\View\Components\ProductFilter($query, $without ?? '');
    $urls = app(\Sunrice\Commerce\Catalog\FilterUrls::class);
    $state = $urls->current()->withoutOther(['page']);
    $chips = [];
    foreach ($filter->facets['terms'] as $taxonomy => $terms) {
        if ($filter->leavesOut($taxonomy)) {
            continue;
        }
        foreach ($terms as $term) {
            if ($term['selected']) {
                $chips[] = ['label' => $term['name'], 'url' => $urls->url($state->without($taxonomy, (int) $term['id']))];
            }
        }
    }
    $money = app(\Sunrice\Commerce\Support\MoneyFormatter::class);
    $factor = 10 ** (int) app(\Sunrice\Commerce\Settings\StoreSettings::class)->get('general.currency.decimals', 0);
    $prices = app(\Sunrice\Commerce\Catalog\PriceVisibility::class)->visible();
    if ($prices && $state->minPrice !== null) {
        $chips[] = ['label' => '≥ '.$money->format((int) round((float) $state->minPrice * $factor)), 'url' => $urls->url($state->without('min_price'))];
    }
    if ($prices && $state->maxPrice !== null) {
        $chips[] = ['label' => '≤ '.$money->format((int) round((float) $state->maxPrice * $factor)), 'url' => $urls->url($state->without('max_price'))];
    }
    if ($state->inStock) {
        $chips[] = ['label' => __('commerce::storefront.listing.in_stock'), 'url' => $urls->url($state->without('in_stock'))];
    }
    if ($prices && $state->onSale) {
        $chips[] = ['label' => __('commerce::storefront.listing.on_sale'), 'url' => $urls->url($state->without('on_sale'))];
    }
@endphp
@if ($chips !== [])
    <ul class="commerce-chips" aria-label="{{ __('commerce::storefront.theme.active_filters') }}">
        @foreach ($chips as $chip)
            <li><a class="commerce-chip" href="{{ $chip['url'] }}">{{ $chip['label'] }} <span aria-hidden="true">×</span><span class="commerce-visually-hidden">{{ __('commerce::storefront.cart.remove') }}</span></a></li>
        @endforeach
        <li><a class="commerce-chips__clear" href="{{ $urls->url($state->cleared()) }}">{{ __('commerce::storefront.listing.reset') }}</a></li>
    </ul>
@endif
