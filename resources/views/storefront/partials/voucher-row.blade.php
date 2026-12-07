{{--
    One store voucher as a compact row (0.6.99), shared by the product page's vouchers dialog
    (partials.vouchers) and the cart's and checkout's "See store vouchers" list (partials.voucher-offers).
    $voucher (StoreVoucher); optional $id (the row's id, for the product page's badges), $tag
    ('article' | 'li'), $state (a short muted word on the right: "Applied", "Spend Rp450.000 more")
    and $status (a VoucherOffer status, as a modifier class). What it gives ($voucher->text(),
    "10% off up to Rp1M") and one muted line of key conditions and end date ($voucher->summary()).
    No code, copy or use button: listed codes apply by themselves in the cart and at checkout.
--}}
@php
    $tag = ($tag ?? 'article') === 'li' ? 'li' : 'article';
    $id ??= null;
    $state ??= null;
    $status ??= null;
    $summary = $voucher->summary();
@endphp
<{{ $tag }} @class(['commerce-voucher', 'commerce-voucher--'.$voucher->type, 'commerce-voucher--'.$status => $status !== null])@if ($id !== null) id="{{ $id }}" tabindex="-1" aria-labelledby="{{ $id }}-name"@endif data-commerce-voucher="{{ $voucher->id }}"@if ($status !== null) data-commerce-voucher-offer="{{ $voucher->code }}"@endif>
    <p class="commerce-voucher__offer"@if ($id !== null) id="{{ $id }}-name"@endif>{{ $voucher->text() }}</p>
    @if ($state !== null)
        <p class="commerce-voucher__state">{{ $state }}</p>
    @endif
    @if ($summary)
        <p class="commerce-voucher__summary">{{ $summary }}</p>
    @endif
</{{ $tag }}>
