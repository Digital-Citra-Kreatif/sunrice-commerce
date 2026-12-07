{{--
    The voucher block of the cart's order summary. $cart (CartView); after a
    redirect, the session's voucherError / voucherMessage / voucherCode (or the
    same variables). Applied codes are chips with what they take off and a
    remove button; a refused code is an error tied to the field
    (aria-describedby); "Code … applied." shows under it (partials.voucher-status,
    a live region). Every form
    posts without JavaScript; commerce.js sends them in the background and
    swaps the summary.
--}}
@php
    $money = app(\Sunrice\Commerce\Support\MoneyFormatter::class);
    $voucherError = $voucherError ?? session('voucherError');
    $voucherMessage = $voucherMessage ?? session('voucherMessage');
    $voucherCode = $voucherCode ?? session('voucherCode');
    $amounts = $cart->voucherAmounts();
    $codes = array_values(array_unique([...array_keys($amounts), ...array_map('strval', (array) ($cart->cart?->vouchers ?? []))]));
    // Why a code in the cart stopped applying ("conditional" ones show as "Applies at checkout" on the chip).
    $notices = collect($cart->state->notices)->filter(fn (array $notice) => ($notice['voucher'] ?? null) !== null && $notice['code'] !== 'voucher_conditional');
    $freeShippingCodes = collect($cart->state->data['free_shipping'] ?? [])->map(fn ($voucher) => $voucher->enteredCode())->filter()->all();
@endphp
<section id="cart-vouchers" class="commerce-summary-vouchers" data-commerce-cart-vouchers aria-labelledby="cart-vouchers-title">
    <h3 class="commerce-summary-vouchers__title" id="cart-vouchers-title">{{ __('commerce::storefront.cart.voucher_title') }}</h3>
    @if ($codes !== [])
        <ul class="commerce-summary-vouchers__codes" aria-label="{{ __('commerce::storefront.cart.vouchers_applied') }}">
            @foreach ($codes as $code)
                @php($amount = $amounts[$code] ?? null)
                <li @class(['commerce-voucher-chip', 'commerce-voucher-chip--pending' => $amount === null, 'commerce-voucher-chip--auto' => in_array($code, $cart->autoCodes, true)])>
                    <span class="commerce-voucher-chip__code">{{ $code }}</span>
                    @if ($amount > 0)
                        <span class="commerce-voucher-chip__amount">-{{ $money->format($amount) }}</span>
                    @elseif ($amount !== null && in_array($code, $freeShippingCodes, true))
                        <span class="commerce-voucher-chip__amount">{{ __('commerce::storefront.cart.voucher_free_shipping') }}</span>
                    @elseif ($amount !== null)
                        <span class="commerce-voucher-chip__amount">{{ __('commerce::storefront.cart.voucher_applies_later') }}</span>
                    @endif
                    @if (in_array($code, $cart->autoCodes, true))
                        <span class="commerce-voucher-chip__auto">{{ __('commerce::storefront.cart.voucher_auto') }}</span>
                    @endif
                    <form method="POST" action="{{ commerce_url('commerce.cart.voucher.remove', ['code' => $code]) }}" class="commerce-voucher-chip__form" data-commerce-voucher-form>
                        @csrf @method('DELETE')
                        <button type="submit" class="commerce-voucher-chip__remove" aria-label="{{ __('commerce::checkout.voucher.remove', ['code' => $code]) }}">@include(\Sunrice\Commerce\Storefront\Layout::view('partials.icon'), ['name' => 'close'])</button>
                    </form>
                </li>
            @endforeach
        </ul>
    @endif
    @foreach ($notices as $notice)
        <p class="commerce-summary-vouchers__note">{{ $notice['message'] }}</p>
    @endforeach
    <form method="POST" action="{{ commerce_url('commerce.cart.voucher') }}" class="commerce-summary-vouchers__form" data-commerce-voucher-form>
        @csrf
        <label for="cart-voucher-code" class="commerce-visually-hidden">{{ __('commerce::checkout.voucher.code') }}</label>
        <div class="commerce-inline-form">
            <input type="text" id="cart-voucher-code" name="code" value="{{ $voucherError ? $voucherCode : '' }}" autocomplete="off" maxlength="64" autocapitalize="characters" required
                placeholder="{{ __('commerce::checkout.voucher.code') }}" @if ($voucherError) aria-invalid="true" aria-describedby="cart-voucher-error" @endif>
            <button type="submit" class="commerce-button commerce-button--secondary">{{ __('commerce::storefront.cart.apply') }}</button>
        </div>
        @if ($voucherError)
            <p class="commerce-field__error" id="cart-voucher-error" data-commerce-field-error>{{ $voucherError }}</p>
        @endif
    </form>
    @include(\Sunrice\Commerce\Storefront\Layout::view('partials.voucher-status'), ['message' => $voucherMessage])
    @include(\Sunrice\Commerce\Storefront\Layout::view('partials.voucher-offers'), ['context' => 'cart', 'id' => 'cart-voucher-offers'])
</section>
