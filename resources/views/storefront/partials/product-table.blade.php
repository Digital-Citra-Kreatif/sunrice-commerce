{{--
    The listing's list view (?view=table), one calm row per product (0.6.86, simpler since 0.6.92).
    $products: the current page of product entries. Each row: the photo; the name with the rating
    beside it, one line of description, one meta line (colour swatches + the stock line, or the lead
    time the specifications name), then the main action, left under them (0.6.94) as a quiet text link with
    a small icon, not a button ("Choose options →", "Add to cart +", "View →"; 0.6.97); the price
    ("From …" for a range, as grid cards) with the sale badge beside it and a running flash sale's
    countdown under it, top right beside the name. No wishlist heart (grid cards keep theirs). The
    row's data is Catalog\ProductRow, built from what the listing already loaded (no queries per row).
    Phones: photo left; name, meta, price and the action beside it; no description.
--}}
@php
    $L = \Sunrice\Commerce\Storefront\Layout::class;
    $cartAdd = commerce_feature('cart') && \Illuminate\Support\Facades\Route::has('commerce.cart.add');
    $maxSwatches = (int) config('commerce.storefront.list_view.max_swatches', 5);
    // A product whose variants cost different amounts: "From Rp…" by default, like product cards (0.6.94).
    $priceDisplay = config('commerce.storefront.list_view.price', 'from') ?? config('commerce.storefront.card_price');
@endphp
<ul class="commerce-product-table" aria-label="{{ __('commerce::storefront.listing.table') }}">
    @foreach ($products as $entry)
        @php
            $product = commerce_product($entry);
            $row = $product ? \Sunrice\Commerce\Catalog\ProductRow::for($product) : null;
            $image = collect(commerce_values($entry)['gallery'] ?? [])->first(fn ($value) => is_object($value));
            $url = $entry->url();
            $setSavings = $product?->bundleSavings();
            $percentOff = $product && in_array('sale', $product->badges, true) ? $product->percentOff() : null;
        @endphp
        <li @class(['commerce-product-row', 'commerce-product-row--sold-out' => $product?->soldOut()])>
            <a href="{{ $url }}" class="commerce-product-row__media" tabindex="-1" aria-hidden="true">
                @if ($image)
                    <img src="{{ $image->url('thumbnail') }}" @if ($srcset = $image->srcset('thumbnail', 'medium')) srcset="{{ $srcset }}" sizes="(min-width: 48rem) 140px, 112px" @endif
                        alt="" width="300" height="300" @if ($loop->index > 2) loading="lazy" @endif decoding="async">
                @endif
            </a>
            <div class="commerce-product-row__body">
                <h3 class="commerce-product-row__title"><a href="{{ $url }}">{{ $entry->title }}</a>@if ($row?->rating) <span class="commerce-rating commerce-product-row__rating" role="img" aria-label="{{ __('commerce::storefront.reviews.average', ['rating' => number_format($row->rating['average'], 1), 'count' => $row->rating['count']]) }}">★ {{ number_format($row->rating['average'], 1) }} ({{ $row->rating['count'] }})</span>@endif</h3>
                @if ($row?->excerpt)
                    <p class="commerce-product-row__excerpt">{{ $row->excerpt }}</p>
                @endif
                @if ($row && ($row->swatches !== [] || $row->stock['message'] !== '' || $row->leadTime))
                    <div class="commerce-product-row__meta">
                        @if ($row->swatches !== [])
                            <ul class="commerce-product-row__swatches" aria-label="{{ trans_choice('commerce::storefront.theme.colors', count($row->swatches), ['count' => count($row->swatches)]) }}">
                                @foreach (array_slice($row->swatches, 0, $maxSwatches) as $swatch)
                                    <li style="--swatch: {{ $swatch['hex'] }}" title="{{ $swatch['label'] }}"><span class="commerce-visually-hidden">{{ $swatch['label'] }}</span></li>
                                @endforeach
                                @if (count($row->swatches) > $maxSwatches)
                                    <li class="commerce-product-row__more">{{ __('commerce::storefront.listing.row.more_swatches', ['count' => count($row->swatches) - $maxSwatches]) }}</li>
                                @endif
                            </ul>
                        @endif
                        @if ($row->leadTime && $row->stock['status'] !== 'out_of_stock')
                            <span class="commerce-product-row__stock commerce-product-row__stock--lead">{{ $row->leadTime }}</span>
                        @elseif ($row->stock['message'] !== '')
                            <span @class(['commerce-product-row__stock', 'commerce-product-row__stock--'.$row->stock['status'], 'commerce-product-row__stock--low' => $row->stock['low']])>{{ $row->stock['message'] }}</span>
                        @endif
                    </div>
                @endif
                @if ($product)
                    <div class="commerce-product-row__aside">
                        <div class="commerce-product-row__price">
                            @if ($setSavings !== null)
                                <span class="commerce-badge commerce-badge--bundle">{{ $setSavings['percent'] > 0 ? __('commerce::storefront.bundle.badge', ['percent' => $setSavings['percent']]) : __('commerce::storefront.bundle.badge_plain') }}</span>
                            @elseif ($percentOff !== null)
                                <span class="commerce-badge commerce-badge--sale">{{ __('commerce::storefront.price.percent_off', ['percent' => $percentOff]) }}</span>
                            @endif
                            @include($L::view('partials.price'), ['product' => $product, 'priceDisplay' => $priceDisplay, 'hideIncludedTax' => true])
                        </div>
                        @include($L::view('partials.flash-card'), ['product' => $product])
                    </div>
                @endif
                <div class="commerce-product-row__actions">
                    @if ($product?->canAddToCart() && ! $product->isVariable() && $cartAdd)
                        <form method="POST" action="{{ commerce_url('commerce.cart.add') }}" data-commerce-add data-commerce-cart-api="{{ \Illuminate\Support\Facades\Route::has('commerce.api.cart.add') ? commerce_url('commerce.api.cart.add') : '' }}">
                            @csrf <x-honeypot />
                            <input type="hidden" name="variant" value="{{ $product->defaultVariant()?->id }}">
                            <input type="hidden" name="quantity" value="{{ $product->defaultVariant()?->minOrderQuantity() ?? 1 }}">
                            <button type="submit" class="commerce-product-row__action">{{ $product->cta['label'] }}<span class="commerce-visually-hidden">: {{ $entry->title }}</span>@include($L::view('partials.icon'), ['name' => 'plus'])</button>
                            @include($L::view('partials.add-recovery'))
                        </form>
                    @elseif ($product?->purchasable && $product->isVariable())
                        <a class="commerce-product-row__action" href="{{ $url }}">{{ __('commerce::storefront.theme.choose_options') }}<span class="commerce-visually-hidden">: {{ $entry->title }}</span>@include($L::view('partials.icon'), ['name' => 'arrow'])</a>
                    @else
                        <a class="commerce-product-row__action" href="{{ $url }}">{{ __('commerce::storefront.listing.row.view') }}<span class="commerce-visually-hidden">: {{ $entry->title }}</span>@include($L::view('partials.icon'), ['name' => 'arrow'])</a>
                    @endif
                </div>
            </div>
        </li>
    @endforeach
</ul>
