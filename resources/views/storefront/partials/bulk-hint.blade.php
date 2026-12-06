{{--
    0.6.37: a product card's bulk-price hint ("Buy more, save up to 10%"). $product: the card's ProductView.
    Shown when the product's bulk prices or pricing rules lower the price for this visitor (the bulk-hint
    pattern, commerce.storefront.bulk_hint; data-commerce-disable="bulk-hint" hides it on part of a page).
--}}
@php($bulkSaving = \Sunrice\Commerce\Storefront\Patterns::enabled('bulk-hint') ? $product->bulkSaving() : null)
@if ($bulkSaving !== null)
    <p class="commerce-card__bulk" data-commerce-bulk-hint>{{ __('commerce::storefront.price.tier_hint', ['percent' => \Sunrice\Commerce\Promotions\TierLadder::formatPercent($bulkSaving)]) }}</p>
@endif
