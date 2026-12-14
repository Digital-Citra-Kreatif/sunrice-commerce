{{--
    The store vouchers under a voucher field (voucher-offers, commerce.storefront.voucher_offers):
    $cart (CartView), $context 'cart' | 'checkout', $id. The vouchers listed to shoppers that this
    visitor can use, each tried on the cart (VoucherOffers), as tickets (partials.voucher-row, 0.6.142):
    what it gives, its conditions and a status line, with the action in the ticket's stub — Use on every
    voucher the cart can use (also one the shopper removed: listed codes apply by themselves until then),
    Applied + Remove on the applied ones, a disabled Use with the reason ("Add Rp450.000 more to use") on
    the rest. Applied first, then usable, then the rest. "See store vouchers (N)" opens them in a bottom
    sheet; without JavaScript they're a <details> below and every button still posts.
--}}
@php
    $offers = \Sunrice\Commerce\Storefront\Patterns::enabled('voucher-offers') ? $cart->voucherOffers() : [];
@endphp
@if ($offers !== [])
    <div class="commerce-voucher-offers" data-commerce-voucher-offers>
        <button type="button" class="commerce-voucher-offers__open" data-commerce-dialog-open="{{ $id }}-dialog" hidden>
            @include(\Sunrice\Commerce\Storefront\Layout::view('partials.icon'), ['name' => 'tag'])
            <span>{{ __('commerce::storefront.voucher_offers.open', ['count' => count($offers)]) }}</span>
            @include(\Sunrice\Commerce\Storefront\Layout::view('partials.icon'), ['name' => 'arrow'])
        </button>
        <details class="commerce-accordion commerce-voucher-offers__fallback" data-commerce-dialog-fallback="{{ $id }}-dialog">
            <summary>{{ __('commerce::storefront.voucher_offers.open', ['count' => count($offers)]) }}</summary>
            <ul class="commerce-voucher-offers__list" data-commerce-dialog-content>
                @foreach ($offers as $offer)
                    @include(\Sunrice\Commerce\Storefront\Layout::view('partials.voucher-row'), ['voucher' => $offer->voucher, 'id' => null, 'tag' => 'li', 'offer' => $offer, 'context' => $context])
                @endforeach
            </ul>
        </details>
        <x-commerce::dialog :id="$id.'-dialog'" :title="__('commerce::storefront.voucher_offers.title')" class="commerce-dialog--sheet commerce-voucher-offers__dialog" />
    </div>
@endif
