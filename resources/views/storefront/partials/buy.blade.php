{{-- The buying block (<x-commerce::product>). $product: ProductView. --}}
@php($default = $product->defaultVariant())
@if ($product->isVariable() && isset($errors) && $errors->hasAny(['variant', 'email']))
    @php($default = $product->product->variants->first(fn ($variant) => $variant->active && $variant->id === (int) old('variant')) ?? $default)
@endif
@php($variantPrice = $product->isVariable() && ! $product->price['hidden'] && $default ? collect($product->variants)->firstWhere('id', $default->id) : null)
{{-- A bundle: its components and what the set saves (0.6.46), with the shopper's choices after an error or from a bag link. --}}
@php($bundleOffer = $product->isBundle() ? app(\Sunrice\Commerce\Catalog\BundleOffers::class)->for($product, is_array($bundleChoices = old('bundle', request()->query('bundle'))) ? $bundleChoices : null) : null)
@if (($bundleOffer['price'] ?? null) !== null && ! $product->price['hidden'])
    @php($variantPrice = ['price_formatted' => app(\Sunrice\Commerce\Support\MoneyFormatter::class)->format($bundleOffer['price']), 'compare_at' => $product->price['compareFormatted']])
@endif
@if ($product->price['isRange'] && ! request()->filled('variant') && ! old('variant'))
    @php($variantPrice = null)
@endif
{{-- commerce-buy--sold-out (0.6.21): the chosen variant is sold out; partials.sold-out takes the quantity's and Add to cart's place. --}}
<div @class(['commerce-buy', 'commerce-buy--sold-out' => $product->cta['type'] === 'cart' && $product->variantSoldOut($default)]) data-commerce-product="{{ $product->id() }}">
    @include(\Sunrice\Commerce\Storefront\Layout::view('partials.badges'), ['variantPrice' => $variantPrice])
    @include(\Sunrice\Commerce\Storefront\Layout::view('partials.price'), ['variantPrice' => $variantPrice, 'updateVariantPrice' => $product->isVariable() || ($bundleOffer['selectable'] ?? false), 'bundleOffer' => $bundleOffer])
    @include(\Sunrice\Commerce\Storefront\Layout::view('partials.bundle-savings'))
    {{-- 0.6.43: the running or upcoming flash sale (countdown, sold · left, limit, Remind me). --}}
    @include(\Sunrice\Commerce\Storefront\Layout::view('partials.flash-block'))

    @include(\Sunrice\Commerce\Storefront\Layout::view('partials.points-earn'))

    <x-commerce::slot name="product.after_price" :entry="$product->entry" :product="$product" />

    @if ($product->hasBulkPrices())
        @include(\Sunrice\Commerce\Storefront\Layout::view('partials.bulk-pricing'), ['tiers' => $product->tiers])
    @endif

    @if ($product->cta['type'] === 'cart')
        @php($action = Route::has('commerce.cart.add') ? commerce_url('commerce.cart.add') : null)
        <form class="commerce-add" method="POST" action="{{ $action }}" data-commerce-add data-commerce-cart-api="{{ Route::has('commerce.api.cart.add') ? commerce_url('commerce.api.cart.add') : '' }}">
            @csrf
            <x-honeypot />
            <input type="hidden" name="variant" value="{{ $default?->id }}" data-commerce-variant>
            @if ($product->isVariable())
                @include(\Sunrice\Commerce\Storefront\Layout::view('partials.variant-picker'))
            @endif
            @if ($product->product->gift_card && commerce_feature('loyalty'))
                {{-- A gift card can go straight to someone: their email gets the code once the order is paid. --}}
                <fieldset class="commerce-gift-card">
                    <legend>{{ __('commerce::storefront.gift_card.title') }}</legend>
                    <p class="commerce-muted">{{ __('commerce::storefront.gift_card.intro') }}</p>
                    <label class="commerce-field"><span>{{ __('commerce::storefront.gift_card.name') }}</span>
                        <input type="text" name="gift_card[name]" value="{{ old('gift_card.name') }}" maxlength="120" autocomplete="off" {{ commerce_field_error_attributes('gift_card.name') }}>
                        @include(\Sunrice\Commerce\Storefront\Layout::view('partials.field-error'), ['name' => 'gift_card.name'])</label>
                    <label class="commerce-field"><span>{{ __('commerce::storefront.gift_card.email') }}</span>
                        <input type="email" name="gift_card[email]" value="{{ old('gift_card.email') }}" maxlength="190" autocomplete="off" {{ commerce_field_error_attributes('gift_card.email') }}>
                        @include(\Sunrice\Commerce\Storefront\Layout::view('partials.field-error'), ['name' => 'gift_card.email'])</label>
                    <label class="commerce-field"><span>{{ __('commerce::storefront.gift_card.message') }}</span>
                        <textarea name="gift_card[message]" rows="3" maxlength="{{ \Sunrice\Commerce\Loyalty\GiftCardRecipient::MESSAGE_MAX }}" {{ commerce_field_error_attributes('gift_card.message') }}>{{ old('gift_card.message') }}</textarea>
                        @include(\Sunrice\Commerce\Storefront\Layout::view('partials.field-error'), ['name' => 'gift_card.message'])</label>
                </fieldset>
            @endif
            @include(\Sunrice\Commerce\Storefront\Layout::view('partials.bundle-items'), ['choose' => true])
            @include(\Sunrice\Commerce\Storefront\Layout::view('product.buy-controls'))
            {{-- The sticky buy bar's product summary (thumbnail, title, variant, price): commerce.js copies it into the bar. --}}
            @include(\Sunrice\Commerce\Storefront\Layout::view('partials.buy-bar'))
            @if (app(\Sunrice\Commerce\Storefront\Slots::class)->views('product.buy_bar') !== [])
                {{-- Added to the sticky buy bar by commerce.js (the product.buy_bar slot). --}}
                <template data-commerce-buy-bar-extra><x-commerce::slot name="product.buy_bar" :entry="$product->entry" :product="$product" /></template>
            @endif
            @if (Route::has('commerce.cart'))
                @include(\Sunrice\Commerce\Storefront\Layout::view('partials.add-recovery'))
            @endif
        </form>
        @include(\Sunrice\Commerce\Storefront\Layout::view('partials.sold-out'))
    @else
        @if ($product->isVariable())
            <div class="commerce-add">@include(\Sunrice\Commerce\Storefront\Layout::view('partials.variant-picker'))</div>
        @endif
        @include(\Sunrice\Commerce\Storefront\Layout::view('partials.bundle-items'), ['choose' => false])
        @include(\Sunrice\Commerce\Storefront\Layout::view('partials.cta'))
    @endif

    @include(\Sunrice\Commerce\Storefront\Layout::view('partials.stock'))
    @if ($product->cta['type'] !== 'cart')
        @include(\Sunrice\Commerce\Storefront\Layout::view('partials.stock-alert'))
    @endif
    @if (app(\Sunrice\Cms\Site\WhatsApp::class)->floatingEverywhere())
        {{-- Settings → Site → WhatsApp shows a floating button on every page: here, one that knows the product (at the
             end of the body, outside any containing block; the CMS then leaves out its own). --}}
        @once
            @push('scripts')
                <x-commerce::whatsapp :entry="$product->entry" variant="floating" />
            @endpush
        @endonce
    @endif
    @if (! $product->isVariable() && $default?->sku)
        <p class="commerce-sku">{{ __('commerce::storefront.product.sku') }}: <span data-commerce-sku>{{ $default->sku }}</span></p>
    @endif
</div>
