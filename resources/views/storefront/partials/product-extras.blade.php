{{--
    Under the buying block: how a digital product is delivered, and whether
    it ships. $product: ProductView. (A bundle's contents moved into the
    buying block, partials.bundle-items, in 0.6.46.)
--}}
@php($model = $product->product)
@if ($model->downloadable)
    @php($delivery = (array) ($model->delivery ?? []))
    <section class="commerce-extras commerce-digital" aria-labelledby="commerce-digital-title">
        <h2 class="commerce-extras__title" id="commerce-digital-title">{{ __('commerce::storefront.theme.digital_title') }}</h2>
        <ul class="commerce-extras__list">
            <li>{{ __('commerce::storefront.theme.digital_after_payment') }}</li>
            @if ($model->downloads->isNotEmpty())
                <li>{{ __('commerce::storefront.theme.digital_files', ['files' => $model->downloads->pluck('name')->implode(', ')]) }}</li>
            @endif
            @if (! empty($delivery['download_limit']))<li>{{ __('commerce::storefront.theme.digital_limit', ['count' => $delivery['download_limit']]) }}</li>@endif
            @if (! empty($delivery['expiry_days']))<li>{{ __('commerce::storefront.theme.digital_expiry', ['days' => $delivery['expiry_days']]) }}</li>@endif
        </ul>
    </section>
@elseif ($model->requires_shipping && $product->cta['type'] === 'cart')
    <ul class="commerce-extras commerce-extras__list commerce-extras--plain">
        <li>@include(\Sunrice\Commerce\Storefront\Layout::view('partials.icon'), ['name' => 'truck']) {{ __('commerce::storefront.theme.ships_from') }}</li>
    </ul>
@elseif (! $model->requires_shipping)
    <ul class="commerce-extras commerce-extras__list commerce-extras--plain">
        <li>@include(\Sunrice\Commerce\Storefront\Layout::view('partials.icon'), ['name' => 'check']) {{ __('commerce::storefront.theme.no_shipping') }}</li>
    </ul>
@endif
