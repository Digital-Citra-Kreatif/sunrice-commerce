{{--
    The voucher block of the checkout's order summary (inside the checkout form: its
    buttons post with formaction, so the shopper's entries are kept). $cart (CartView);
    voucherError / voucherMessage / voucherCode from the session or the refresh.
    Applied codes are chips with what they take off ("Applied automatically" on the listed codes
    AutoVouchers picked); a refused code is an error tied to
    the field (aria-describedby); "Code … applied." shows under it (partials.voucher-status,
    a live region).
    commerce.js swaps it ([data-commerce-checkout-vouchers]) after a code changes.
--}}
@php
    $money = app(\Sunrice\Commerce\Support\MoneyFormatter::class);
    $amounts = $cart->voucherAmounts();
    $codes = array_values(array_unique([...array_keys($amounts), ...array_map('strval', (array) ($cart->cart?->vouchers ?? []))]));
    $freeShippingCodes = collect($cart->state->data['free_shipping'] ?? [])->map(fn ($voucher) => $voucher->enteredCode())->filter()->all();
    $voucherError = $voucherError ?? session('voucherError');
    $voucherMessage = $voucherMessage ?? session('voucherMessage');
    $voucherCode = $voucherCode ?? session('voucherCode');
@endphp
<section id="checkout-vouchers" class="commerce-checkout__vouchers commerce-summary-vouchers" data-commerce-checkout-vouchers aria-labelledby="checkout-voucher-title">
    <h2 class="commerce-checkout__voucher-title commerce-summary-vouchers__title" id="checkout-voucher-title">
        {{ __('commerce::checkout.voucher.title') }}
    </h2>
    @if ($codes !== [])
        <ul class="commerce-checkout__voucher-codes commerce-summary-vouchers__codes" aria-label="{{ __('commerce::storefront.cart.vouchers_applied') }}">
            @foreach ($codes as $code)
                @php($amount = $amounts[$code] ?? null)
                <li @class(['commerce-voucher-chip', 'commerce-voucher-chip--pending' => $amount === null, 'commerce-voucher-chip--auto' => in_array($code, $cart->autoCodes, true)])>
                    <span class="commerce-voucher-chip__code">{{ $code }}</span>
                    @if ($amount > 0)
                        <span class="commerce-voucher-chip__amount">-{{ $money->format($amount) }}</span>
                    @elseif ($amount !== null && in_array($code, $freeShippingCodes, true))
                        <span class="commerce-voucher-chip__amount">{{ __('commerce::storefront.cart.voucher_free_shipping') }}</span>
                    @endif
                    @if (in_array($code, $cart->autoCodes, true))
                        <span class="commerce-voucher-chip__auto">{{ __('commerce::storefront.cart.voucher_auto') }}</span>
                    @endif
                    <button type="submit" formaction="{{ commerce_url('commerce.checkout.voucher') }}" name="remove_voucher" value="{{ $code }}" class="commerce-voucher-chip__remove"
                        data-commerce-voucher-submit aria-label="{{ __('commerce::checkout.voucher.remove', ['code' => $code]) }}">@include(\Sunrice\Commerce\Storefront\Layout::view('partials.icon'), ['name' => 'close'])</button>
                </li>
            @endforeach
        </ul>
    @endif
    <label for="checkout-voucher-code" class="commerce-visually-hidden">{{ __('commerce::checkout.voucher.code') }}</label>
    <div class="commerce-inline-form">
        <input type="text" id="checkout-voucher-code" name="voucher_code" value="{{ $voucherError ? $voucherCode : '' }}" autocomplete="off" maxlength="64" autocapitalize="characters"
            placeholder="{{ __('commerce::checkout.voucher.code') }}" @if ($voucherError) aria-invalid="true" aria-describedby="checkout-voucher-error" @endif>
        <button type="submit" formaction="{{ commerce_url('commerce.checkout.voucher') }}" name="apply_voucher" value="1"
            class="commerce-button commerce-button--secondary" data-commerce-voucher-submit>{{ __('commerce::storefront.cart.apply') }}</button>
    </div>
    @if ($voucherError)
        <p class="commerce-field__error" id="checkout-voucher-error" data-commerce-field-error>{{ $voucherError }}</p>
    @endif
    @include(\Sunrice\Commerce\Storefront\Layout::view('partials.voucher-status'), ['message' => $voucherMessage])
    @include(\Sunrice\Commerce\Storefront\Layout::view('partials.voucher-offers'), ['context' => 'checkout', 'id' => 'checkout-voucher-offers'])
</section>
