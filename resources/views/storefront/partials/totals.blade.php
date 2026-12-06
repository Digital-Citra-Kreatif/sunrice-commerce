{{-- Totals of a calculation. $state: Sunrice\Commerce\Pricing\CalculationState --}}
@php($money = app(\Sunrice\Commerce\Support\MoneyFormatter::class))
@php($shippingPending = $state->shipping['needed'] && ! $state->shipping['rate'])
@if ($state instanceof \Sunrice\Commerce\Pricing\CalculationState && $state->onRequest())
    {{-- A price on request: no totals; staff send them in the quote. --}}
    <dl class="commerce-totals commerce-totals--on-request">
        <div class="commerce-totals__total"><dt>{{ __('commerce::storefront.cart.total') }}</dt><dd>{{ __('commerce::storefront.cta.price_on_request') }}</dd></div>
    </dl>
    <p class="commerce-muted commerce-totals__note">{{ __('commerce::storefront.cart.on_request_note') }}</p>
@else
<dl class="commerce-totals">
    <div><dt>{{ __('commerce::storefront.cart.subtotal') }}</dt><dd>{{ $money->format($state->totals['subtotal']) }}</dd></div>
    @foreach ($state->adjustmentsOfType('discount') as $adjustment)
        <div class="commerce-totals__discount"><dt>{{ $adjustment->label }}</dt><dd>-{{ $money->format($adjustment->amount) }}</dd></div>
    @endforeach
    @if ($state->shipping['needed'])
        {{-- Shipping: the chosen option's name under the label (e.g. "Free delivery and placement"), and
             "Free" instead of a zero amount. --}}
        @php($shippingRate = $state->shipping['rate'])
        @php($shippingFree = $shippingRate && (int) $state->totals['shipping'] === 0)
        <div @class(['commerce-totals__shipping', 'commerce-totals__shipping--free' => $shippingFree])>
            <dt>{{ __('commerce::storefront.cart.shipping') }}@if ($shippingRate && filled($shippingRate['label'] ?? null))<small class="commerce-totals__method">{{ $shippingRate['label'] }}@if (filled($shippingRate['eta'] ?? null)) · {{ $shippingRate['eta'] }}@endif</small>@endif</dt>
            <dd>{{ $shippingRate ? ($shippingFree ? __('commerce::checkout.free') : $money->format($state->totals['shipping'])) : __(! empty($atCheckout) ? 'commerce::checkout.shipping_pending' : 'commerce::storefront.cart.shipping_later') }}</dd>
        </div>
    @endif
    @foreach ($state->adjustmentsOfType('shipping_discount') as $adjustment)
        <div class="commerce-totals__discount"><dt>{{ $adjustment->label }}</dt><dd>-{{ $money->format($adjustment->amount) }}</dd></div>
    @endforeach
    @foreach ([...$state->adjustmentsOfType('fee'), ...$state->adjustmentsOfType('unique_code')] as $adjustment)
        <div><dt>{{ $adjustment->label }}</dt><dd>{{ $money->format($adjustment->amount) }}</dd></div>
    @endforeach
    @if ($state->totals['tax'] > 0)
        <div><dt>{{ __('commerce::storefront.cart.tax') }}</dt><dd>{{ ($state->data['prices_include_tax'] ?? true) ? __('commerce::storefront.cart.tax_included', ['amount' => $money->format($state->totals['tax'])]) : $money->format($state->totals['tax']) }}</dd></div>
    @endif
    @foreach ($state->adjustmentsOfType('points') as $adjustment)
        <div class="commerce-totals__discount"><dt>{{ $adjustment->label }}</dt><dd>-{{ $money->format($adjustment->amount) }}</dd></div>
    @endforeach
    <div class="commerce-totals__total"><dt>{{ __($shippingPending ? 'commerce::storefront.cart.estimated_total' : 'commerce::storefront.cart.total') }}</dt><dd>{{ $money->format($state->totals['total']) }}</dd></div>
    @if (($deposit = $state->depositDue()) !== null)
        <div class="commerce-totals__deposit"><dt>{{ $state->deposit['label'] ?? __('commerce::payments.deposit_now') }}</dt><dd>{{ $money->format($deposit) }}</dd></div>
        <div class="commerce-totals__balance"><dt>{{ ($state->deposit['balance_due_at'] ?? null) ? __('commerce::payments.balance_due_by', ['date' => \Illuminate\Support\Carbon::parse($state->deposit['balance_due_at'])->translatedFormat('j F Y')]) : __('commerce::payments.balance_later') }}</dt><dd>{{ $money->format($state->totals['total'] - $deposit) }}</dd></div>
    @endif
</dl>
@if ($state instanceof \Sunrice\Commerce\Pricing\CalculationState && ($state->data['loyalty']['earn'] ?? 0) > 0 && app(\Sunrice\Commerce\Loyalty\ProductPoints::class)->shown())
    {{-- What the order earns once completed (loyalty module; the points-earn pattern). Guests are asked to sign in. --}}
    @php($earnPoints = number_format((int) $state->data['loyalty']['earn'], 0, ',', '.'))
    <p class="commerce-totals__points-earn" data-commerce-points-earn-order>
        @if ($state->data['loyalty']['signed_in'] ?? false)
            {{ __('commerce::storefront.points.order', ['points' => $earnPoints]) }}
        @else
            {{ __('commerce::storefront.points.order_guest', ['points' => $earnPoints]) }}
            @if (commerce_feature('accounts'))
                <a href="{{ \Sunrice\Account\Facades\Account::signInUrl(portal: \Sunrice\Commerce\Storefront\StoreAccount::portal()) }}">{{ __('commerce::storefront.points.sign_in') }}</a>
            @endif
        @endif
    </p>
@endif
@endif
