{{--
    <x-commerce::product-filter>: a GET form on the current page. $facets, $titles, $prices, $without,
    $param() (a taxonomy's or filter's query parameter), $value() (a term's value: its slug), $isAttribute(),
    $leavesOut() (the page's own facet), $state (Catalog\FilterState), $sort (whether the sort select is in
    the form), $openSections, $instant, $activeCount, $slot (extra sections from between the component's tags).
    Fields are named after FilterUrls' parameters (brand[], color[], min_price, in_stock); submitted without
    commerce.js the address redirects to the clean one (?brand=acme,nusa), which commerce.js writes itself
    from data-commerce-filter-params and data-commerce-filter-separator.
    Short attribute sets are one-line chips (label and count), long ones a checkbox list. Apply reads
    "Apply"; in the small-screen drawer commerce.js fills data-commerce-filters-show ("Show 12 products").
    Every section is a <details> accordion (data-commerce-filter-section): the first $openSections
    start open, and any with a filter in use. Categories show their parent paths, colour terms (those
    with a `swatch` hex field) are swatches, other attributes (sizes) are boxes in their term order,
    the rest are checkboxes; then the price range and availability. With commerce.js it is the
    filter drawer on small screens (data-commerce-filters), applies at once on wide screens when
    $instant, and keeps open sections across updates; without, a plain form with an Apply button.
--}}
@php
    $L = \Sunrice\Commerce\Storefront\Layout::class;
    $termIds = collect($facets['terms'])->flatten(1)->pluck('id')->all();
    $termData = $termIds === [] ? collect() : \Sunrice\Cms\Models\Term::query()->with('translations')->whereIn('id', $termIds)->get()->keyBy('id');
    $swatchOf = fn (int $id) => ($hex = $termData->get($id)?->translations->first()?->data['swatch'] ?? null) && preg_match('/^#[0-9a-fA-F]{3,8}$/', (string) $hex) ? $hex : null;
    $section = 0;
    $currentSort = $state->sort ?? 'featured';
    $clearUrl = $urls->url($sort ? $state->cleared() : new \Sunrice\Commerce\Catalog\FilterState(sort: $state->sort, other: $state->cleared()->other));
@endphp
<form class="commerce-filters" method="GET" action="{{ url()->current() }}" id="commerce-filters" data-commerce-filters
    @foreach ($urls->formAttributes() as $attribute => $attributeValue) {{ $attribute }}="{{ $attributeValue }}" @endforeach
    @if ($instant) data-commerce-filters-instant @endif aria-labelledby="commerce-filters-title">
    <div class="commerce-filters__head">
        <h2 class="commerce-filters__title" id="commerce-filters-title">{{ __('commerce::storefront.theme.filter') }}@if ($activeCount > 0) <span class="commerce-filters__badge" data-commerce-filters-badge>{{ $activeCount }}</span>@endif</h2>
        <button type="button" class="commerce-filters__close" data-commerce-filters-close>
            @include($L::view('partials.icon'), ['name' => 'close'])
            <span class="commerce-visually-hidden">{{ __('commerce::storefront.cart.close') }}</span>
        </button>
    </div>
    <div class="commerce-filters__body">
        @if (request()->filled('q'))
            <input type="hidden" name="q" value="{{ request('q') }}">
        @endif
        @if (request('view') === 'table')
            <input type="hidden" name="view" value="table">
        @endif
        @if ($sort)
            <label class="commerce-filters__sort">
                <span>{{ __('commerce::storefront.listing.sort') }}</span>
                <select name="{{ $param('sort') }}">
                    @foreach (\Sunrice\Commerce\Catalog\ProductQuery::SORTS as $option)
                        @continue(! $prices && str_contains($option, 'price'))
                        <option value="{{ $option }}" @selected($currentSort === $option)>{{ __('commerce::storefront.listing.sorts.'.$option) }}</option>
                    @endforeach
                </select>
            </label>
        @endif

        {{ $slot ?? '' }}
        <x-commerce::slot name="filters.start" :facets="$facets" :without="$without" />

        @foreach ($facets['terms'] as $taxonomy => $terms)
            {{-- A facet with no terms here (no product in this listing has a size) gets no empty section. --}}
            @continue($leavesOut($taxonomy) || $terms === [] || $terms === null)
            @php
                $name = $param($taxonomy);
                $models = $termData->only(array_column($terms, 'id'));
                $nested = $models->contains(fn ($term) => $term->parent_id !== null);
                $isSwatches = ! $nested && collect($terms)->contains(fn ($t) => $swatchOf($t['id']) !== null);
                // Short attribute sets (sizes, seats) are one-line chips; long ones stay a checkbox list.
                $isBoxes = ! $nested && ! $isSwatches && $isAttribute($taxonomy)
                    && count($terms) <= 12 && collect($terms)->every(fn ($t) => mb_strlen((string) $t['name']) <= 16);
                if ($isBoxes) {
                    $terms = collect($terms)->sortBy(fn ($t) => [$termData->get($t['id'])?->sort_order ?? 0, $t['id']])->values()->all();
                }
                $facetKey = $urls->taxonomies()[$taxonomy] ?? $taxonomy;
                $title = in_array($facetKey, ['category', 'brand', 'tag'], true) ? __('commerce::storefront.theme.facet_'.$facetKey) : ($titles[$taxonomy] ?? $taxonomy);
                $open = collect($terms)->contains('selected', true) || $section++ < $openSections;
            @endphp
            <details class="commerce-filters__group" data-commerce-filter-section="{{ $name }}" @if ($open) open @endif>
                <summary>{{ $title }}</summary>
                <fieldset @class(['commerce-filters__options', 'commerce-filters__options--swatches' => $isSwatches, 'commerce-filters__options--boxes' => $isBoxes])>
                    <legend class="commerce-visually-hidden">{{ $title }}</legend>
                    @if ($nested)
                        @include($L::view('partials.filter-tree'), ['nodes' => $categoryTree($models, $terms), 'parentPath' => ''])
                    @else
                        @foreach ($terms as $term)
                            @include($L::view('partials.filter-option'), ['label' => $term['name'], 'path' => null])
                        @endforeach
                    @endif
                </fieldset>
            </details>
        @endforeach

        @if ($prices && $facets['price'])
            @php($factor = 10 ** (int) app(\Sunrice\Commerce\Settings\StoreSettings::class)->get('general.currency.decimals', 0))
            @php($open = $state->minPrice !== null || $state->maxPrice !== null || $section++ < $openSections)
            <details class="commerce-filters__group commerce-filters__price" data-commerce-filter-section="price" @if ($open) open @endif>
                <summary>{{ __('commerce::storefront.listing.price') }}</summary>
                <fieldset class="commerce-filters__options commerce-filters__range">
                    <legend class="commerce-visually-hidden">{{ __('commerce::storefront.listing.price') }}</legend>
                    <label><span class="commerce-visually-hidden">{{ __('commerce::storefront.listing.min_price') }}</span>
                        <input type="number" name="{{ $param('min_price') }}" value="{{ $state->minPrice }}" placeholder="{{ intdiv($facets['price']['min'], $factor) }}" aria-label="{{ __('commerce::storefront.listing.min_price') }}" min="0" inputmode="numeric"></label>
                    <span aria-hidden="true">–</span>
                    <label><span class="commerce-visually-hidden">{{ __('commerce::storefront.listing.max_price') }}</span>
                        <input type="number" name="{{ $param('max_price') }}" value="{{ $state->maxPrice }}" placeholder="{{ intdiv($facets['price']['max'], $factor) }}" aria-label="{{ __('commerce::storefront.listing.max_price') }}" min="0" inputmode="numeric"></label>
                </fieldset>
            </details>
        @endif
        @php($open = $state->inStock || ($prices && $state->onSale) || $section++ < $openSections)
        <details class="commerce-filters__group commerce-filters__availability" data-commerce-filter-section="availability" @if ($open) open @endif>
            <summary>{{ __('commerce::storefront.theme.availability') }}</summary>
            <fieldset class="commerce-filters__options commerce-filters__toggles">
                <legend class="commerce-visually-hidden">{{ __('commerce::storefront.theme.availability') }}</legend>
                <label class="commerce-filters__option"><input type="checkbox" name="{{ $param('in_stock') }}" value="1" @checked($state->inStock)> <span>{{ __('commerce::storefront.listing.in_stock') }}</span></label>
                @if ($prices)
                    <label class="commerce-filters__option"><input type="checkbox" name="{{ $param('on_sale') }}" value="1" @checked($state->onSale)> <span>{{ __('commerce::storefront.listing.on_sale') }}</span></label>
                @endif
            </fieldset>
        </details>

        <x-commerce::slot name="filters.end" :facets="$facets" :without="$without" />
    </div>
    <div class="commerce-filters__foot">
        @if ($activeCount > 0 || ($sort && $currentSort !== 'featured'))
            <a class="commerce-link commerce-link--action commerce-filters__clear" href="{{ $clearUrl }}" data-commerce-filters-clear>{{ __('commerce::storefront.listing.clear_all') }}</a>
        @endif
        <button type="submit" class="commerce-button commerce-button--primary" data-commerce-filters-apply><span class="commerce-filters__show" data-commerce-filters-show></span><span class="commerce-filters__apply-label">{{ __('commerce::storefront.listing.apply') }}</span></button>
    </div>
</form>
