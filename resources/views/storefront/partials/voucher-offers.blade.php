{{--
    The store vouchers under a voucher field (voucher-offers, commerce.storefront.voucher_offers):
    $cart (CartView), $context 'cart' | 'checkout', $id. The vouchers listed to shoppers that this
    visitor can use, each tried on the cart (VoucherOffers): Applied, Use + what it saves, or why it
    doesn't apply yet, with its end date; the one saving the most is marked. Above, while no code is
    applied, "Save Rp… with CODE" + Use. "See store vouchers (N)" opens them in a bottom sheet; without
    JavaScript they're a <details> below. Use posts the code like the field does: the cart's form
    (commerce.js swaps the summary), or checkout's formaction button (the form's entries are kept).
--}}
@php
    $offers = \Sunrice\Commerce\Storefront\Patterns::enabled('voucher-offers') ? $cart->voucherOffers() : [];
    $money = app(\Sunrice\Commerce\Support\MoneyFormatter::class);
    $best = collect($offers)->first(fn ($offer) => $offer->best);
    $apply = function (string $code, string $label, string $class) use ($context) {
        if ($context === 'checkout') {
            return '<button type="submit" formaction="'.e(commerce_url('commerce.checkout.voucher')).'" name="voucher_code" value="'.e($code).'" class="'.e($class).'" data-commerce-voucher-submit formnovalidate>'.e($label).'</button>';
        }

        return '<form method="POST" action="'.e(commerce_url('commerce.cart.voucher')).'" class="commerce-voucher-offer__form" data-commerce-voucher-form>'
            .csrf_field().'<input type="hidden" name="code" value="'.e($code).'"><button type="submit" class="'.e($class).'">'.e($label).'</button></form>';
    };
@endphp
@if ($offers !== [])
    <div class="commerce-voucher-offers" data-commerce-voucher-offers>
        @if ($best !== null && $cart->state->appliedCodes === [])
            <div class="commerce-voucher-suggestion" data-commerce-voucher-suggestion>
                <span class="commerce-voucher-suggestion__text">@include(\Sunrice\Commerce\Storefront\Layout::view('partials.icon'), ['name' => 'tag'])
                    {!! str_replace(e($money->format($best->saving)), '<strong>'.e($money->format($best->saving)).'</strong>', e(__('commerce::storefront.voucher_offers.suggestion', ['amount' => $money->format($best->saving), 'code' => $best->voucher->code]))) !!}</span>
                {!! $apply((string) $best->voucher->code, __('commerce::storefront.voucher_offers.apply'), 'commerce-voucher-suggestion__apply') !!}
            </div>
        @endif
        <button type="button" class="commerce-voucher-offers__open" data-commerce-dialog-open="{{ $id }}-dialog" hidden>
            @include(\Sunrice\Commerce\Storefront\Layout::view('partials.icon'), ['name' => 'tag'])
            <span>{{ __('commerce::storefront.voucher_offers.open', ['count' => count($offers)]) }}</span>
            @include(\Sunrice\Commerce\Storefront\Layout::view('partials.icon'), ['name' => 'arrow'])
        </button>
        <details class="commerce-accordion commerce-voucher-offers__fallback" data-commerce-dialog-fallback="{{ $id }}-dialog">
            <summary>{{ __('commerce::storefront.voucher_offers.open', ['count' => count($offers)]) }}</summary>
            <ul class="commerce-voucher-offers__list" data-commerce-dialog-content>
                @foreach ($offers as $offer)
                    @php($voucher = $offer->voucher)
                    <li @class(['commerce-voucher-offer', 'commerce-voucher-offer--'.$offer->status, 'commerce-voucher-offer--best' => $offer->best]) data-commerce-voucher-offer="{{ $voucher->code }}">
                        <div class="commerce-voucher-offer__main">
                            <p class="commerce-voucher-offer__label">{{ $voucher->label() }}@if ($minimum = $voucher->minimum())<span class="commerce-voucher-offer__min">{{ $minimum }}</span>@endif</p>
                            <p class="commerce-voucher-offer__name">{{ $voucher->name }} · <span class="commerce-voucher-offer__code">{{ $voucher->code }}</span></p>
                            @if ($offer->best)
                                <p class="commerce-voucher-offer__best">{{ __('commerce::storefront.voucher_offers.best') }}</p>
                            @endif
                            @if ($offer->available() && $offer->saving > 0)
                                <p class="commerce-voucher-offer__saving">{{ __('commerce::storefront.voucher_offers.save', ['amount' => $money->format($offer->saving)]) }}</p>
                            @elseif ($offer->available() && $voucher->type === 'free_shipping')
                                <p class="commerce-voucher-offer__saving">{{ __('commerce::storefront.voucher_offers.free_shipping') }}</p>
                            @endif
                            @if ($offer->reason)
                                <p class="commerce-voucher-offer__reason">{{ $offer->reason }}</p>
                            @elseif ($offer->status === \Sunrice\Commerce\Promotions\Vouchers\VoucherOffer::UNAVAILABLE)
                                <p class="commerce-voucher-offer__reason">{{ __('commerce::storefront.voucher_offers.unavailable') }}</p>
                            @endif
                            @if ($soon = $voucher->endsSoon())
                                <p class="commerce-voucher-offer__expiry commerce-voucher-offer__expiry--soon">{{ $soon }}</p>
                            @elseif ($expiry = $voucher->expiry())
                                <p class="commerce-voucher-offer__expiry">{{ $expiry }}</p>
                            @endif
                        </div>
                        <div class="commerce-voucher-offer__action">
                            @if ($offer->applied())
                                <span class="commerce-voucher-offer__applied">@include(\Sunrice\Commerce\Storefront\Layout::view('partials.icon'), ['name' => 'check']) {{ __('commerce::storefront.voucher_offers.applied') }}</span>
                            @elseif ($offer->available())
                                {!! $apply((string) $voucher->code, __('commerce::storefront.voucher_offers.apply'), 'commerce-button commerce-button--secondary commerce-voucher-offer__apply') !!}
                            @endif
                        </div>
                    </li>
                @endforeach
            </ul>
        </details>
        <x-commerce::dialog :id="$id.'-dialog'" :title="__('commerce::storefront.voucher_offers.title')" class="commerce-dialog--sheet commerce-voucher-offers__dialog" />
    </div>
@endif
