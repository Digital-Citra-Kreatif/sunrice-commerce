{{--
    On a product's own page, the sets that hold it (Commerce 0.6.46): "Buy it as a set and save" with
    each published, available bundle's photo, price and saving, best saving first (up to 3).
    $product: ProductView (nothing for a bundle itself). Turned off with commerce.catalog.bundle_cross_links.

    0.6.95: Add set to cart wears the page's Add to cart class (.commerce-add__button) so it looks and behaves like it.

    0.6.75: each set can go straight into the bag ("Add set to cart", BundleOffers::forPiece()), with the
    option chosen here for the matching pieces and the set's default for the rest, said in the row ("In
    Smoked Teak · change finishes": a GET of the set's page with those choices). The row is rendered for the
    variant shown; when the shopper picks another, commerce.js asks the cart API's sets/{product} once
    (BundleOffers::rowOffers(), kept out of the HTML for its size budget) and follows. Add set to cart posts
    through the cart API (toast, mini cart, tracking); without JS it opens the set's page with the same
    choices. The photo and name still link to the set.
--}}
@php($bundleSets = $product && ! $product->isBundle() && config('commerce.catalog.bundle_cross_links', true) ? app(\Sunrice\Commerce\Catalog\BundleOffers::class)->containing($product->product) : [])
@if ($bundleSets !== [])
@php($pieceVariant = $product->defaultVariant()?->id)
@php($setsApi = commerce_feature('cart') && Route::has('commerce.api.cart.add') && Route::has('commerce.api.sets') ? commerce_url('commerce.api.cart.add') : null)
<section class="commerce-bundle-sets" aria-labelledby="commerce-bundle-sets-title" data-commerce-sets="{{ $product->id() }}" @if ($setsApi) data-commerce-sets-api="{{ $setsApi }}" data-commerce-sets-offers="{{ commerce_url('commerce.api.sets', ['product' => $product->id()]) }}" data-piece="{{ $pieceVariant }}" @endif>
<h2 class="commerce-bundle-sets__title" id="commerce-bundle-sets-title">{{ __('commerce::storefront.bundle.cross_title') }}</h2>
<ul class="commerce-bundle-sets__list">
@foreach ($bundleSets as $set)
@php($setThumb = $set->thumbnails()['default'])
@php($setSavings = $set->bundleSavings())
@php($buy = $setsApi && $set->canAddToCart() ? app(\Sunrice\Commerce\Catalog\BundleOffers::class)->forPiece($set, $product->product) : null)
@php($offers = $buy ? app(\Sunrice\Commerce\Catalog\BundleOffers::class)->rowOffers($buy) : [])
@php($now = $offers[$pieceVariant] ?? ($offers === [] ? null : reset($offers)))
<li class="commerce-bundle-sets__row">
<a class="commerce-bundle-sets__item" href="{{ $set->url() }}">
<span class="commerce-bundle-sets__thumb">@if ($setThumb)<img src="{{ $setThumb }}" alt="" width="64" height="64" loading="lazy">@endif</span>
<span class="commerce-bundle-sets__body">
<span class="commerce-bundle-sets__name">{{ $set->title() }}</span>
<span class="commerce-bundle-sets__price">@unless ($set->price['hidden'])<span data-commerce-set-price>{{ $now[1] ?? $set->price['formatted'] }}</span>@endunless
@if ($now !== null)<span class="commerce-bundle-sets__save" data-commerce-set-save>{{ $now[2] }}</span>
@elseif ($setSavings !== null)<span class="commerce-bundle-sets__save">{{ __('commerce::storefront.bundle.cross_save_amount', ['amount' => $setSavings['savings_formatted']]) }}</span>
@endif</span>
@if ($buy)<span class="commerce-bundle-sets__contents">{{ __('commerce::storefront.bundle.cross_contents', ['items' => $buy['contents'], 'pieces' => trans_choice('commerce::storefront.bundle.pieces', $buy['pieces'], ['count' => $buy['pieces']])]) }}</span>@endif
</span>
@include(\Sunrice\Commerce\Storefront\Layout::view('partials.icon'), ['name' => 'chevron'])
</a>
@if ($now !== null)
<form class="commerce-bundle-sets__buy" action="{{ $set->url() }}" data-commerce-set="{{ $set->id() }}" data-variant="{{ $buy['variant'] }}">
@foreach (array_combine($buy['positions'], $now[0]) as $position => $id)<input type="hidden" name="bundle[{{ $position }}]" value="{{ $id }}">@endforeach
<p class="commerce-bundle-sets__finish"><span data-commerce-set-finish>{{ $now[3] }}</span> · <button class="commerce-bundle-sets__change" data-commerce-set-change>{{ __('commerce::storefront.bundle.cross_change') }}</button></p>
<button class="commerce-add__button commerce-bundle-sets__add" aria-label="{{ __('commerce::storefront.bundle.cross_add_label', ['name' => $set->title()]) }}" @disabled(! $now[4])>{{ __('commerce::storefront.bundle.cross_add') }}</button>
</form>
@endif
</li>
@endforeach
</ul>
</section>
@endif
