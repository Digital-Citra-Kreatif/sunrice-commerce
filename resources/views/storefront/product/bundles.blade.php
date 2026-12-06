{{--
    On a product's own page, the sets that hold it (Commerce 0.6.46): "Buy it as a set and save" with
    each published, available bundle's photo, price and saving, best saving first (up to 3).
    $product: ProductView (nothing for a bundle itself). Turned off with commerce.catalog.bundle_cross_links.
--}}
@php($bundleSets = $product && ! $product->isBundle() && config('commerce.catalog.bundle_cross_links', true) ? app(\Sunrice\Commerce\Catalog\BundleOffers::class)->containing($product->product) : [])
@if ($bundleSets !== [])
    <section class="commerce-bundle-sets" aria-labelledby="commerce-bundle-sets-title">
        <h2 class="commerce-bundle-sets__title" id="commerce-bundle-sets-title">{{ __('commerce::storefront.bundle.cross_title') }}</h2>
        <ul class="commerce-bundle-sets__list">
            @foreach ($bundleSets as $set)
                @php($setThumb = $set->thumbnails()['default'])
                @php($setSavings = $set->bundleSavings())
                <li>
                    <a class="commerce-bundle-sets__item" href="{{ $set->url() }}">
                        <span class="commerce-bundle-sets__thumb">@if ($setThumb)<img src="{{ $setThumb }}" alt="" width="64" height="64" loading="lazy">@endif</span>
                        <span class="commerce-bundle-sets__body">
                            <span class="commerce-bundle-sets__name">{{ $set->title() }}</span>
                            <span class="commerce-bundle-sets__price">
                                @unless ($set->price['hidden'])<span>{{ $set->price['formatted'] }}</span>@endunless
                                @if ($setSavings !== null)
                                    <span class="commerce-bundle-sets__save">{{ $setSavings['percent'] > 0 ? __('commerce::storefront.bundle.cross_save', ['percent' => $setSavings['percent']]) : __('commerce::storefront.bundle.cross_save_amount', ['amount' => $setSavings['savings_formatted']]) }}</span>
                                @endif
                            </span>
                        </span>
                        @include(\Sunrice\Commerce\Storefront\Layout::view('partials.icon'), ['name' => 'chevron'])
                    </a>
                </li>
            @endforeach
        </ul>
    </section>
@endif
