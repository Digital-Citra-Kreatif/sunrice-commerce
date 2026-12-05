{{--
    The call to action when the product isn't sold by cart (WhatsApp, external shops, inquiry). $product: ProductView.
    WhatsApp is <x-commerce::whatsapp> (the CMS's WhatsApp button): its link goes through /go/whatsapp like the others.
--}}
@php($cta = $product->cta)
<div class="commerce-cta commerce-cta--{{ $cta['type'] }}">
    @if ($cta['type'] === 'external')
        @foreach ($cta['links'] as $link)
            <a class="commerce-cta__link" href="{{ $link['url'] }}" target="_blank" rel="noopener nofollow">{{ $link['label'] }}</a>
        @endforeach
    @elseif ($cta['type'] === 'whatsapp')
        {{-- The store's WhatsApp button (<x-commerce::whatsapp>): the same /go link, with the WhatsApp glyph, kept on the chosen variant. --}}
        <x-commerce::whatsapp :entry="$product->entry" variant="plain" :label="$cta['label']" class="commerce-cta__button" data-commerce-cta="whatsapp" />
    @elseif ($cta['url'])
        <a class="commerce-cta__button" href="{{ $cta['url'] }}" data-commerce-cta="{{ $cta['type'] }}">{{ $cta['label'] }}</a>
    @endif
</div>
