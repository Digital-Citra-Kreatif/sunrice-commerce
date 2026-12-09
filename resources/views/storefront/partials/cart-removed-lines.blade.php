{{--
    Lines that had to leave the cart (the product was unpublished, or none is left): $cart
    (CartView::removedLineNotices()). Each message names the product. Above the lines on the cart
    page and in the drawer, rather than at the top of the page.
--}}
@php($removed = $cart->removedLineNotices())
@if ($removed !== [])
    <div class="commerce-line-notice commerce-line-notice--removed" role="status" data-commerce-removed-lines>
        @foreach ($removed as $notice)
            <p class="commerce-line-notice__message commerce-line-notice__message--{{ $notice['code'] }}">@include(\Sunrice\Commerce\Storefront\Layout::view('partials.icon'), ['name' => 'alert']){{ $notice['message'] }}</p>
            @isset($notice['action'])
                @include(\Sunrice\Commerce\Storefront\Layout::view('partials.restock-action'), ['action' => $notice['action'], 'named' => count($removed) > 1])
            @endisset
        @endforeach
    </div>
@endif
