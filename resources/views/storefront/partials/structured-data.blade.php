{{--
    schema.org Product JSON-LD for the product page head. $product: ProductView.
    With the store's SEO on (commerce.seo.enabled, the default) the Product is part
    of the page's structured data graph that <x-sunrice-cms::seo /> prints
    (Seo\StoreSeo), so this prints nothing: two Product nodes would be read as two
    products. Kept for templates that include it.
--}}
@if (! \Sunrice\Commerce\Seo\StoreSeo::enabled() && ($commerceProductData = $product->structuredData()) !== [])
<script type="application/ld+json">{!! json_encode($commerceProductData, JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE | JSON_HEX_TAG) !!}</script>
@endif
