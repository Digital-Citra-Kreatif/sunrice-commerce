{{--
    One store voucher as a ticket (0.6.142; a compact row since 0.6.99), shared by the product page's vouchers
    dialog (partials.vouchers) and the cart's and checkout's "See store vouchers" list (partials.voucher-offers).

    $voucher (StoreVoucher); optional $id (the ticket's id, for the product page's badges), $tag ('article' | 'li'),
    $offer (a VoucherOffer: the cart's and checkout's list) and $context ('cart' | 'checkout').

    The body: what it gives ($voucher->label(), "10% off up to Rp1M") as the headline, one muted line of key
    conditions and end date ($voucher->summary()) and, in the cart's list, a status line: "Applied", why it
    can't be used ("Add Rp450.000 more to use", "No product in your cart qualifies for this code.") or what
    Use changes ("Replaces HEMAT10"). With an $offer, a stub after a perforated line holds the action:
    Use (posts the code like the field, with use=1: it takes the place of codes it can't be combined
    with), Remove on the applied one, a disabled Use on one the cart can't use. The cart's buttons are forms
    commerce.js sends in the background ([data-commerce-voucher-form]); the checkout's are formaction buttons
    of its form ([data-commerce-voucher-submit]). Restyle with the --commerce-voucher-* tokens and the
    .commerce-voucher* classes (docs/theming.md). Older callers' $state (a short line) and $status (a
    modifier) still work.
--}}
@php
    $tag = ($tag ?? 'article') === 'li' ? 'li' : 'article';
    $id ??= null;
    $offer ??= null;
    $context ??= 'cart';
    $status = $offer?->status ?? ($status ?? null);
    $summary = $voucher->summary();
    $code = (string) $voucher->code;
    $noteId = $offer !== null ? ($context.'-voucher-'.$voucher->id.'-note') : null;
    $note = $offer === null ? ($state ?? null) : match (true) {
        $offer->applied() => __('commerce::storefront.voucher_offers.applied'),
        $offer->missing !== null => __('commerce::storefront.voucher_offers.add_more', ['amount' => $offer->missing]),
        $offer->reason !== null => $offer->reason,
        $offer->replaces !== [] => __('commerce::storefront.voucher_offers.replaces', ['codes' => implode(', ', $offer->replaces)]),
        ! $offer->available() => __('commerce::storefront.voucher_offers.unavailable'),
        default => null,
    };
@endphp
<{{ $tag }} @class(['commerce-voucher', 'commerce-voucher--'.$voucher->type, 'commerce-voucher--'.$status => $status !== null, 'commerce-voucher--ticket' => $offer !== null])@if ($id !== null) id="{{ $id }}" tabindex="-1" aria-labelledby="{{ $id }}-name"@endif data-commerce-voucher="{{ $voucher->id }}"@if ($status !== null) data-commerce-voucher-offer="{{ $code }}"@endif>
    <div class="commerce-voucher__body">
        <p class="commerce-voucher__offer"@if ($id !== null) id="{{ $id }}-name"@endif>{{ $voucher->label() }}</p>
        @if ($summary)
            <p class="commerce-voucher__summary">{{ $summary }}</p>
        @endif
        @if ($note !== null)
            <p class="commerce-voucher__note"@if ($noteId) id="{{ $noteId }}"@endif>@if ($offer?->applied())@include(\Sunrice\Commerce\Storefront\Layout::view('partials.icon'), ['name' => 'check'])@endif<span>{{ $note }}</span></p>
        @endif
    </div>
    @if ($offer !== null)
        <div class="commerce-voucher__stub">
            @if ($offer->applied())
                @if ($context === 'checkout')
                    <button type="submit" formaction="{{ commerce_url('commerce.checkout.voucher') }}" name="remove_voucher" value="{{ $code }}" formnovalidate
                        class="commerce-voucher__action commerce-voucher__action--remove" data-commerce-voucher-submit
                        aria-label="{{ __('commerce::storefront.voucher_offers.remove_label', ['voucher' => $voucher->label()]) }}">{{ __('commerce::storefront.voucher_offers.remove') }}</button>
                @else
                    <form method="POST" action="{{ commerce_url('commerce.cart.voucher.remove', ['code' => $code]) }}" class="commerce-voucher__form" data-commerce-voucher-form>
                        @csrf @method('DELETE')
                        <button type="submit" class="commerce-voucher__action commerce-voucher__action--remove"
                            aria-label="{{ __('commerce::storefront.voucher_offers.remove_label', ['voucher' => $voucher->label()]) }}">{{ __('commerce::storefront.voucher_offers.remove') }}</button>
                    </form>
                @endif
            @elseif ($offer->available())
                @if ($context === 'checkout')
                    <button type="submit" formaction="{{ commerce_url('commerce.checkout.voucher', ['use' => 1]) }}" name="voucher_code" value="{{ $code }}" formnovalidate
                        class="commerce-voucher__action commerce-voucher__action--use" data-commerce-voucher-submit data-commerce-voucher-use
                        aria-label="{{ __('commerce::storefront.voucher_offers.use_label', ['voucher' => $voucher->label()]) }}"@if ($noteId && $note !== null) aria-describedby="{{ $noteId }}"@endif>{{ __('commerce::storefront.voucher_offers.use') }}</button>
                @else
                    <form method="POST" action="{{ commerce_url('commerce.cart.voucher') }}" class="commerce-voucher__form" data-commerce-voucher-form>
                        @csrf
                        <input type="hidden" name="code" value="{{ $code }}">
                        <input type="hidden" name="use" value="1">
                        <button type="submit" class="commerce-voucher__action commerce-voucher__action--use" data-commerce-voucher-use
                            aria-label="{{ __('commerce::storefront.voucher_offers.use_label', ['voucher' => $voucher->label()]) }}"@if ($noteId && $note !== null) aria-describedby="{{ $noteId }}"@endif>{{ __('commerce::storefront.voucher_offers.use') }}</button>
                    </form>
                @endif
            @else
                <button type="button" class="commerce-voucher__action commerce-voucher__action--use" disabled
                    aria-label="{{ __('commerce::storefront.voucher_offers.use_label', ['voucher' => $voucher->label()]) }}"@if ($noteId && $note !== null) aria-describedby="{{ $noteId }}"@endif>{{ __('commerce::storefront.voucher_offers.use') }}</button>
            @endif
        </div>
    @endif
</{{ $tag }}>
