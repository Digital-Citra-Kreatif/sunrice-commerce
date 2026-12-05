{{--
    $wishlist, $products, $shareUrl, $readOnly and $ownerName for a shared account wishlist;
    $sort and $sorts for the sort above the products (partials.wishlist-sort; newest added first
    unless the shopper picks another, commerce.wishlist.default_sort).
    Each product is a card (its heart removes it) with Add to cart, or
    "Choose options" for products with variants.
--}}
@extends(\Sunrice\Commerce\Storefront\Layout::name())

@section('content')
    @php($L = \Sunrice\Commerce\Storefront\Layout::class)
    @include($L::view('partials.assets'))
    <section class="commerce-wishlist">
        @php($sharedNotice = __('commerce::storefront.wishlist.shared'))
        <div class="commerce-wishlist__header">
            <h1 class="commerce-page-title">{{ $readOnly && filled($ownerName ?? null)
                ? __('commerce::storefront.wishlist.owner_title', ['name' => $ownerName])
                : __('commerce::storefront.wishlist.title') }}
                @if ($products->isNotEmpty())<span class="commerce-page-title__meta">{{ trans_choice('commerce::storefront.wishlist.saved_count', $products->count(), ['count' => $products->count()]) }}</span>@endif
            </h1>
            @if (! $readOnly && ($shareUrl || $products->isNotEmpty()))
                @php($sharesName = $wishlist?->customer_id !== null)
                @include($L::view('partials.wishlist-share'), ['sharedNotice' => $sharesName ? __('commerce::storefront.wishlist.shared_with_name') : $sharedNotice])
            @endif
        </div>
        @include($L::view('partials.messages'), ['showSuccess' => ! $shareUrl || session('commerce.success') !== $sharedNotice])
        @if ($products->isEmpty())
            @include($L::view('partials.empty'), ['title' => __('commerce::storefront.wishlist.empty'), 'text' => __('commerce::storefront.theme.wishlist_empty_text'), 'icon' => 'heart',
                'action' => ['url' => app(\Sunrice\Commerce\Storefront\ShoppingDestination::class)->url(), 'label' => __('commerce::storefront.cart.continue')]])
        @else
            @if ($products->count() > 1 && isset($sort, $sorts))
                @include($L::view('partials.wishlist-sort'))
            @endif
            <div class="commerce-grid commerce-grid--wide">
                @foreach ($products as $entry)
                    @php($view = commerce_product($entry))
                    <div class="commerce-wishlist__item">
                        @include($L::view('partials.product-card'), ['entry' => $entry])
                        @if ($view?->canAddToCart() && ! $view->isVariable() && commerce_feature('cart') && Route::has('commerce.cart.add'))
                            <form method="POST" action="{{ commerce_url('commerce.cart.add') }}" class="commerce-wishlist__add" data-commerce-add data-commerce-cart-api="{{ Route::has('commerce.api.cart.add') ? commerce_url('commerce.api.cart.add') : '' }}">
                                @csrf <x-honeypot />
                                <input type="hidden" name="variant" value="{{ $view->defaultVariant()?->id }}">
                                <input type="hidden" name="quantity" value="{{ $view->defaultVariant()?->minOrderQuantity() ?? 1 }}">
                                <button type="submit" class="commerce-button commerce-button--primary commerce-button--block">{{ $view->cta['label'] }}</button>
                                @include($L::view('partials.add-recovery'))
                            </form>
                        @elseif ($view?->purchasable)
                            <a class="commerce-button commerce-button--secondary commerce-button--block" href="{{ $entry->url() }}">{{ __('commerce::storefront.theme.choose_options') }}</a>
                        @endif
                    </div>
                @endforeach
            </div>
        @endif
    </section>
@endsection
