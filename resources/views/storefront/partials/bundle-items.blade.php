{{--
    What a bundle holds (Commerce 0.6.46): each component's photo, link, quantity and what it is
    worth bought separately; a selectable component (a chair's finish) gets a choice that posts
    as bundle[position] with the add to cart. $product: ProductView; $bundleOffer:
    BundleOffers::for(); $choose: whether to show the choices (inside the add to cart form).
    An option reads "Oatmeal Linen / 3-Seater (+Rp1.500.000)"; a sold-out one only "… (sold out)", without
    the price it would add. The select takes its column's full width (see commerce.css).
    With choices, data-commerce-bundle holds every combination's price, saving and stock
    for commerce.js (the bundle-picker pattern); without the script the choices still post
    and the bag prices them.
--}}
@if (($bundleOffer ?? null) !== null)
    @php($choose = ($choose ?? false) && $bundleOffer['selectable'])
    @php($bundleData = $choose && $bundleOffer['combinations'] !== null && \Sunrice\Commerce\Storefront\Patterns::enabled('bundle-picker') ? collect($bundleOffer['combinations'])->map(fn (array $c) => array_intersect_key($c, array_flip(['available', 'max', 'price', 'price_formatted', 'worth_formatted', 'savings', 'savings_formatted', 'percent', 'items'])))->all() : null)
    <div class="commerce-bundle-offer" @if ($bundleData !== null) data-commerce-bundle="{{ json_encode(['combinations' => $bundleData], JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES) }}" @endif>
        <h2 class="commerce-bundle-offer__title">
            {{ __('commerce::storefront.bundle.contents') }}
            <span class="commerce-bundle-offer__count">{{ trans_choice('commerce::storefront.bundle.pieces', $bundleOffer['pieces'], ['count' => $bundleOffer['pieces']]) }}</span>
        </h2>
        <ul class="commerce-bundle-offer__items">
            @foreach ($bundleOffer['items'] as $index => $item)
                <li class="commerce-bundle-offer__item" data-commerce-bundle-item="{{ $index }}">
                    @if ($item['url'])
                        <a class="commerce-bundle-offer__thumb" href="{{ $item['url'] }}" tabindex="-1" aria-hidden="true">@if ($item['image'])<img src="{{ $item['image'] }}" alt="" width="64" height="64" loading="lazy" data-commerce-bundle-image>@endif</a>
                    @else
                        <span class="commerce-bundle-offer__thumb">@if ($item['image'])<img src="{{ $item['image'] }}" alt="" width="64" height="64" loading="lazy" data-commerce-bundle-image>@endif</span>
                    @endif
                    <span class="commerce-bundle-offer__body">
                        <span class="commerce-bundle-offer__name">
                            <span class="commerce-bundle-offer__qty">{{ $item['quantity'] }} ×</span>
                            @if ($item['url'])<a href="{{ $item['url'] }}">{{ $item['title'] }}</a>@else<span>{{ $item['title'] }}</span>@endif
                        </span>
                        @if ($choose && $item['selectable'])
                            @php($label = __('commerce::storefront.bundle.choose', ['option' => $item['label'] !== '' ? mb_strtolower($item['label']) : __('commerce::storefront.bundle.option')]))
                            <label class="commerce-bundle-offer__choice">
                                <span class="commerce-visually-hidden">{{ $label }} · {{ $item['title'] }}</span>
                                <select name="bundle[{{ $item['position'] }}]" data-commerce-bundle-choice>
                                    @foreach ($item['options'] as $option)
                                        <option value="{{ $option['id'] }}" @selected($option['id'] === $item['variant_id'])
                                            @if ($option['image']) data-image="{{ $option['image'] }}" @endif
                                            @if ($option['unit_formatted']) data-unit="{{ $option['unit_formatted'] }}" @endif>{{ $option['available'] ? $option['title'] : __('commerce::storefront.bundle.sold_out_option', ['option' => $option['title']]) }}@if ($option['available'] && $option['extra_formatted']) ({{ $option['extra_formatted'] }})@endif</option>
                                    @endforeach
                                </select>
                            </label>
                        @elseif ($item['variant_title'] !== '')
                            <span class="commerce-bundle-offer__variant">{{ $item['variant_title'] }}</span>
                        @endif
                        @if ($item['worth_formatted'])
                            <span class="commerce-bundle-offer__worth">
                                {!! __('commerce::storefront.bundle.worth', ['amount' => '<span data-commerce-bundle-item-worth>'.e($item['worth_formatted']).'</span>']) !!}
                                @if ($item['quantity'] > 1)
                                    <span class="commerce-bundle-offer__each">({!! __('commerce::storefront.bundle.each', ['quantity' => $item['quantity'], 'price' => '<span data-commerce-bundle-item-unit>'.e($item['unit_formatted']).'</span>']) !!}@if ($item['bulk'] ?? false){{ __('commerce::storefront.bundle.bulk') }}@endif)</span>
                                @endif
                            </span>
                        @endif
                    </span>
                </li>
            @endforeach
        </ul>
        @if ($choose)
            <p class="commerce-bundle-offer__unavailable" data-commerce-bundle-unavailable role="status" hidden>{{ __('commerce::storefront.bundle.combination_sold_out') }}</p>
        @endif
    </div>
@endif
