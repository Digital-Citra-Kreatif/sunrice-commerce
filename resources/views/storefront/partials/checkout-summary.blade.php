{{--
    The order summary at checkout. $cart (CartView), $state. Lines after
    the first commerce.cart.preview_lines are folded in a <details>. The free-shipping
    progress shows above the totals with commerce.storefront.free_shipping_progress.checkout.
--}}
@php($money = app(\Sunrice\Commerce\Support\MoneyFormatter::class))
@php($preview = max(1, (int) config('commerce.cart.preview_lines', 10)))
<h2 class="commerce-checkout__summary-title">{{ __('commerce::checkout.sections.summary') }}</h2>
@foreach (['shown' => array_slice($cart->lines, 0, $preview), 'more' => array_slice($cart->lines, $preview)] as $part => $rows)
    @continue($part === 'more' && $rows === [])
    @if ($part === 'more')<details class="commerce-summary__more"><summary>{{ __('commerce::storefront.cart.more_lines', ['count' => count($rows)]) }}</summary>@endif
    <ul class="commerce-summary__lines">
        @foreach ($rows as $row)
            <li>
                @php($image = $row['entry'] ? collect((commerce_values($row['entry'])['gallery'] ?? null) ?? [])->first() : null)
                <span class="commerce-summary__thumb">@if (is_object($image))<img src="{{ $image->url() }}" alt="" width="48" height="60" loading="lazy">@endif<span class="commerce-summary__badge">{{ $row['line']->quantity }}</span></span>
                <span class="commerce-summary__qty">{{ $row['line']->quantity }} ×</span>
                <span class="commerce-summary__name">{{ $row['entry']?->title ?? $row['entry']?->draft_title }}@if ($row['line']->variant->title !== '') ({{ $row['line']->variant->title }})@endif @foreach (app(\Sunrice\Commerce\Cart\LineDetails::class)->for($row['line']->meta) as $detail)<small class="commerce-summary__detail">{{ $detail }}</small>@endforeach</span>
                <span class="commerce-summary__price">{{ $row['line']->onRequest ? __('commerce::storefront.cta.price_on_request') : $money->format($row['line']->subtotal) }}</span>
            </li>
        @endforeach
    </ul>
    @if ($part === 'more')</details>@endif
@endforeach
@foreach (collect($state->notices)->where('code', '!=', 'price_changed') as $notice)
    <p class="commerce-notice">{{ $notice['message'] }}</p>
@endforeach
@if (config('commerce.storefront.free_shipping_progress.checkout', false))
    <x-commerce::free-shipping-progress :cart="$cart" />
@endif
@include(\Sunrice\Commerce\Storefront\Layout::view('partials.totals'), ['state' => $state, 'atCheckout' => true])
