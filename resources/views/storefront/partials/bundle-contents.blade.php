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
                {{-- 0.6.80: "1×" in its own narrow column; the name, then the finish, which moves under the name as a
                     whole when the line is too narrow (its options "Oatmeal Linen / 2-Seater" each kept in one piece). --}}
                <li>
                    <span class="commerce-bundle-contents__qty">{{ $component['quantity'] }}×</span>
                    <span class="commerce-bundle-contents__piece">
                        @if ($component['url'])<a class="commerce-bundle-contents__name" href="{{ $component['url'] }}">{{ $component['title'] }}</a>@else<span class="commerce-bundle-contents__name">{{ $component['title'] }}</span>@endif
                        @if ($component['variant_title'])<span class="commerce-bundle-contents__variant">@foreach (explode(' / ', $component['variant_title']) as $option)@if (! $loop->first) / @endif<span>{{ $option }}</span>@endforeach</span>@endif
                    </span>
                </li>
            @endforeach
        </ul>
    </details>
@endif
