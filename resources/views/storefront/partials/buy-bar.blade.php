{{--
    The sticky buy bar's product summary, in the buy form (partials/buy). $product: ProductView,
    $default: the variant shown first. commerce.js copies it into the bar beside the quantity and
    the add button and keeps it in step with the variant picker (the `commerce:variant` event):
    the variant's own photo, the chosen values ("3-Seater · Oat linen", or "Choose options" while
    one is missing) and a copy of the live price. Without this template the bar has only the controls.
    data-commerce-buy-bar-images: {"default": url|null, "variants": {variant id: url}} (0.6.36: only the
    variants whose photo isn't the default one; the others use the default).
--}}
@php
    $buyBarImages = $product->thumbnails();
    $buyBarRow = $default ? collect($product->variants)->firstWhere('id', $default->id) : null;
    $buyBarImage = ($buyBarRow ? $buyBarImages['variants'][$buyBarRow['id']] ?? null : null) ?? $buyBarImages['default'];
    $buyBarChosen = collect($product->options)->map(fn ($option) => collect($option['values'])->firstWhere('id', $buyBarRow['options'][$option['id']] ?? null)['label'] ?? null);
@endphp
<template data-commerce-buy-bar-summary data-commerce-buy-bar-images="{{ json_encode(['default' => $buyBarImages['default'], 'variants' => (object) array_filter($buyBarImages['variants'], fn ($src) => $src !== $buyBarImages['default'])], JSON_HEX_TAG | JSON_HEX_APOS | JSON_HEX_QUOT | JSON_HEX_AMP | JSON_UNESCAPED_SLASHES) }}" data-choose-label="{{ __('commerce::storefront.product.choose_options') }}">
    <div class="commerce-buy-bar__summary">
        <img class="commerce-buy-bar__image" data-commerce-buy-bar-image @if ($buyBarImage) src="{{ $buyBarImage }}" @else hidden @endif alt="" width="48" height="60" loading="lazy" decoding="async">
        <div class="commerce-buy-bar__text">
            <p class="commerce-buy-bar__title">{{ $product->title() }}</p>
            @if ($product->isVariable())
                <p class="commerce-buy-bar__variant" data-commerce-buy-bar-variant>{{ $buyBarChosen->contains(null) ? __('commerce::storefront.product.choose_options') : $buyBarChosen->implode(' · ') }}</p>
            @endif
        </div>
        {{-- commerce.js puts a copy of the product's price ([data-commerce-price]) here and refreshes it with each variant. --}}
        <div class="commerce-buy-bar__price" data-commerce-buy-bar-price></div>
    </div>
</template>
