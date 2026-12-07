{{--
    The store vouchers under a voucher field (voucher-offers, commerce.storefront.voucher_offers):
    $cart (CartView), $context 'cart' | 'checkout', $id. The vouchers listed to shoppers that this
    visitor can use (VoucherOffers), as the product page's compact rows (partials.voucher-row, 0.6.99):
    what each gives and one muted line of conditions, plus a short muted state on the right —
    "Applied", or "Spend Rp450.000 more" when only the minimum spend is missing. No code, Use or Copy
    button: listed codes apply by themselves (AutoVouchers); a private code is typed in the field.
    With automatic vouchers switched off, the state shows the code instead, so it can be typed.
    "See store vouchers (N)" opens them in a bottom sheet; without JavaScript they're a <details> below.
--}}
@php
    $offers = \Sunrice\Commerce\Storefront\Patterns::enabled('voucher-offers') ? $cart->voucherOffers() : [];
    $auto = app(\Sunrice\Commerce\Promotions\Vouchers\AutoVouchers::class)->enabled();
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
                    @php
                        $state = match (true) {
                            $offer->applied() => __('commerce::storefront.voucher_offers.applied'),
                            $offer->missing !== null => __('commerce::storefront.voucher_offers.spend_more', ['amount' => $offer->missing]),
                            ! $auto => __('commerce::storefront.voucher_offers.code', ['code' => $offer->voucher->code]),
                            default => null,
                        };
                    @endphp
                    @include(\Sunrice\Commerce\Storefront\Layout::view('partials.voucher-row'), ['voucher' => $offer->voucher, 'id' => null, 'tag' => 'li', 'state' => $state, 'status' => $offer->status])
                @endforeach
            </ul>
        </details>
        <x-commerce::dialog :id="$id.'-dialog'" :title="__('commerce::storefront.voucher_offers.title')" class="commerce-dialog--sheet commerce-voucher-offers__dialog" />
    </div>
@endif
