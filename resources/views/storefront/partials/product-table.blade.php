{{--
    The listing's list view (?view=table), one row per product (0.6.86). $products: the current page of
    product entries. Each row: the photo; the category, name, rating, a short description, key
    specifications (dimensions, material), colour swatches with the option counts ("3 finishes ·
    2 sizes"), the stock line (or the lead time the specifications name) and the card badges; then
    the price, the main action and the wishlist heart. The row's data is Catalog\ProductRow, built
    from what the listing already loaded (no queries per row). Phones: photo left, text right,
    the price and action under the text.
--}}
@php
    $L = \Sunrice\Commerce\Storefront\Layout::class;
    $wishlist = commerce_feature('wishlist') && \Illuminate\Support\Facades\Route::has('commerce.wishlist.add');
    $cartAdd = commerce_feature('cart') && \Illuminate\Support\Facades\Route::has('commerce.cart.add');
    $voucherCards = app(\Sunrice\Commerce\Promotions\Vouchers\StoreVouchers::class)->onCards();
    $maxSwatches = (int) config('commerce.storefront.list_view.max_swatches', 5);
@endphp
<ul class="commerce-product-table" aria-label="{{ __('commerce::storefront.listing.table') }}">
    @foreach ($products as $entry)
        @php
            $product = commerce_product($entry);
            $row = $product ? \Sunrice\Commerce\Catalog\ProductRow::for($product) : null;
            $image = collect(commerce_values($entry)['gallery'] ?? [])->first(fn ($value) => is_object($value));
            $url = $entry->url();
            $summary = $row?->optionSummary() ?? '';
        @endphp
        <li @class(['commerce-product-row', 'commerce-product-row--sold-out' => $product?->soldOut()])>
            <a href="{{ $url }}" class="commerce-product-row__media" tabindex="-1" aria-hidden="true">
                @if ($image)
                    <img src="{{ $image->url('thumbnail') }}" @if ($srcset = $image->srcset('thumbnail', 'medium')) srcset="{{ $srcset }}" sizes="(min-width: 48rem) 180px, 112px" @endif
                        alt="" width="300" height="300" @if ($loop->index > 1) loading="lazy" @endif decoding="async">
                @endif
            </a>
            <div class="commerce-product-row__body">
                @if ($row?->category)
                    <p class="commerce-product-row__category">{{ $row->category['label'] }}</p>
                @endif
                <h3 class="commerce-product-row__title"><a href="{{ $url }}">{{ $entry->title }}</a></h3>
                @if ($row?->rating)
                    <p class="commerce-rating commerce-product-row__rating" aria-label="{{ __('commerce::storefront.reviews.average', ['rating' => number_format($row->rating['average'], 1), 'count' => $row->rating['count']]) }}"><span aria-hidden="true">★ {{ number_format($row->rating['average'], 1) }} ({{ $row->rating['count'] }})</span></p>
                @endif
                @if ($row?->excerpt)
                    <p class="commerce-product-row__excerpt">{{ $row->excerpt }}</p>
                @endif
                @if ($row && $row->specs !== [])
                    <p class="commerce-product-row__specs">@foreach ($row->specs as $spec)<span><span class="commerce-visually-hidden">{{ $spec['label'] }}: </span>{{ $spec['value'] }}</span>@endforeach</p>
                @endif
                @if ($row && ($row->swatches !== [] || $summary !== '' || $row->stock['message'] !== '' || $row->leadTime))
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
                        @if ($summary !== '')
                            <span class="commerce-product-row__options">{{ $summary }}</span>
                        @endif
                        @if ($row->leadTime && $row->stock['status'] !== 'out_of_stock')
                            <span class="commerce-product-row__stock commerce-product-row__stock--lead">{{ $row->leadTime }}</span>
                        @elseif ($row->stock['message'] !== '')
                            <span @class(['commerce-product-row__stock', 'commerce-product-row__stock--'.$row->stock['status'], 'commerce-product-row__stock--low' => $row->stock['low']])>{{ $row->stock['message'] }}</span>
                        @endif
                    </div>
                @endif
                @if ($product)
                    <div class="commerce-product-row__tags">
                        @include($L::view('partials.badges'), ['product' => $product])
                        @if ($voucherCards)
                            <x-commerce::vouchers :product="$product" :compact="true" />
                        @endif
                    </div>
                    @include($L::view('partials.flash-card'), ['product' => $product])
                    @include($L::view('partials.bulk-hint'), ['product' => $product])
                @endif
            </div>
            <div class="commerce-product-row__aside">
                @if ($product)
                    @include($L::view('partials.price'), ['product' => $product, 'priceDisplay' => config('commerce.storefront.card_price'), 'hideIncludedTax' => true])
                @endif
                <div class="commerce-product-row__actions">
                    @if ($product?->canAddToCart() && ! $product->isVariable() && $cartAdd)
                        <form method="POST" action="{{ commerce_url('commerce.cart.add') }}" data-commerce-add data-commerce-cart-api="{{ \Illuminate\Support\Facades\Route::has('commerce.api.cart.add') ? commerce_url('commerce.api.cart.add') : '' }}">
                            @csrf <x-honeypot />
                            <input type="hidden" name="variant" value="{{ $product->defaultVariant()?->id }}">
                            <input type="hidden" name="quantity" value="{{ $product->defaultVariant()?->minOrderQuantity() ?? 1 }}">
                            <button type="submit" class="commerce-button commerce-button--primary">{{ $product->cta['label'] }}<span class="commerce-visually-hidden">: {{ $entry->title }}</span></button>
                            @include($L::view('partials.add-recovery'))
                        </form>
                    @elseif ($product?->purchasable && $product->isVariable())
                        <a class="commerce-button commerce-button--primary" href="{{ $url }}">{{ __('commerce::storefront.theme.choose_options') }}<span class="commerce-visually-hidden">: {{ $entry->title }}</span></a>
                    @else
                        <a class="commerce-button commerce-button--secondary" href="{{ $url }}">{{ __('commerce::storefront.listing.row.view') }}<span class="commerce-visually-hidden">: {{ $entry->title }}</span></a>
                    @endif
                    @if ($product && $wishlist)
                        @include($L::view('partials.wishlist-button'), ['productId' => $product->id(), 'saved' => app(\Sunrice\Commerce\Wishlist\WishlistManager::class)->has($product->id()), 'compact' => true])
                    @endif
                </div>
            </div>
        </li>
    @endforeach
</ul>
