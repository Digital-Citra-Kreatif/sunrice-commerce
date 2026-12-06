{{--
    A bundle line's contents (Commerce 0.6.46), folded: "7 pieces in this set" opens the list of
    components as the shopper chose them (one set). $components: CartView::components($row);
    optional $modifier (a class suffix: cart, summary, mini-cart). Nothing for other lines.
--}}
@if (($components ?? []) !== [])
    @php($bundlePieces = array_sum(array_column($components, 'quantity')))
    <details @class(['commerce-bundle-contents', 'commerce-bundle-contents--'.($modifier ?? 'cart')])>
        <summary>
            <span>{{ trans_choice('commerce::storefront.bundle.cart_contents', $bundlePieces, ['count' => $bundlePieces]) }}</span>
            @include(\Sunrice\Commerce\Storefront\Layout::view('partials.icon'), ['name' => 'chevron'])
        </summary>
        <ul class="commerce-bundle-contents__items">
            @foreach ($components as $component)
                <li>
                    <span class="commerce-bundle-contents__qty">{{ $component['quantity'] }} ×</span>
                    @if ($component['url'])<a href="{{ $component['url'] }}">{{ $component['title'] }}</a>@else<span>{{ $component['title'] }}</span>@endif
                    @if ($component['variant_title'])<span class="commerce-bundle-contents__variant">{{ $component['variant_title'] }}</span>@endif
                </li>
            @endforeach
        </ul>
    </details>
@endif
