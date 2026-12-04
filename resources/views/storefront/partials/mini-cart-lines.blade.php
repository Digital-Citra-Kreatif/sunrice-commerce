{{--
    The mini-cart drawer's body, rendered by the cart API for commerce.js (`?drawer=1`).
    $cart (CartView), $shown (lines to list, commerce.cart.preview_lines), $feedback (optional
    Cart\LineFeedback). Notices about lines that had to go come first (partials.cart-removed-lines),
    then each line is partials.mini-cart-line; then "and 3 more" to the cart page. An empty cart shows cart.empty.
--}}
@php
    $L = \Sunrice\Commerce\Storefront\Layout::class;
    $rows = array_slice($cart->lines, 0, $shown);
    $images = $cart->images($rows);
    $money = app(\Sunrice\Commerce\Support\MoneyFormatter::class);
    $taxDisplay = app(\Sunrice\Commerce\Taxes\TaxDisplay::class);
    $more = count($cart->lines) - count($rows);
@endphp
@include($L::view('partials.cart-removed-lines'))
@if ($cart->isEmpty())
    @include($L::view('cart.empty'))
@else
    <ul class="commerce-drawer__lines">
        @foreach ($rows as $row)
            @include($L::view('partials.mini-cart-line'), ['image' => $images[(int) $row['item']->id] ?? null])
        @endforeach
    </ul>
    @if ($more > 0)
        <a class="commerce-drawer__more" href="{{ commerce_url('commerce.cart') }}">{{ __('commerce::storefront.cart.more_lines', ['count' => $more]) }}</a>
    @endif
@endif
