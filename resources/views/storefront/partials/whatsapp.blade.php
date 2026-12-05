{{--
    <x-commerce::whatsapp> (Sunrice\Commerce\View\Components\WhatsApp): Sunrice CMS's WhatsApp button. On a product,
    its link is /go/whatsapp/{entry}?variant=… (the click counted, the store's number and product message), and
    data-commerce-whatsapp (the product id, as on [data-commerce-product]) lets commerce.js keep ?variant= and ?qty=
    current. Elsewhere, the CMS component with the store's (else the site's) number and the site's message.
--}}
@if ($href !== null)
<x-sunrice-cms::whatsapp :variant="$variant" :position="$position" :href="$href"
    :label="$label ?? __('commerce::storefront.whatsapp.ask')"
    {{ $attributes->class(['commerce-whatsapp'])->merge(['rel' => 'noopener nofollow', 'data-commerce-whatsapp' => $product?->id()]) }} />
@else
<x-sunrice-cms::whatsapp :variant="$variant" :position="$position" :phone="$phone" :label="$label" :message="$message" :query="$query"
    {{ $attributes->class(['commerce-whatsapp']) }} />
@endif
