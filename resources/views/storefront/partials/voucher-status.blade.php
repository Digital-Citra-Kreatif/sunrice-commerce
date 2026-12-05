{{--
    "Code … applied." / "Code removed." under a voucher field (cart.vouchers, partials.checkout-vouchers):
    $message (or null). A visible, polite live region (role=status) with a check icon, in the success
    colour (--commerce-voucher-success). commerce.js fills [data-commerce-voucher-status-text] after it
    swaps the block in, so screen readers announce it, and shows the icon with it.
--}}
<p class="commerce-voucher-status" role="status" data-commerce-voucher-status><span class="commerce-voucher-status__icon" data-commerce-voucher-status-icon @if (blank($message)) hidden @endif>@include(\Sunrice\Commerce\Storefront\Layout::view('partials.icon'), ['name' => 'check'])</span><span class="commerce-voucher-status__text" data-commerce-voucher-status-text>{{ $message }}</span></p>
