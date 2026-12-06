{{--
    The flash sale on a product page (0.6.43), under the price: $product (ProductView) with
    $product->flashSale (Promotions\FlashSales\FlashSaleView).
    Running: the sale's badge or name, "Ends in 02:14:09" (reloads the page at zero, so the regular
    price shows), "12 sold · 3 left" with a bar for items with a cap (Show how much is sold), and the
    per-customer limit. Its sale price sold out: says the regular price applies. Upcoming (announced
    before it starts): "Starts in …" (reloads at zero) and "Remind me" (partials.flash-remind).
    Nothing in it is a live region: the clock ticks silently for screen readers.
--}}
@php($flash = $product->flashSale)
@if ($flash)
    @php($running = $flash['state'] === 'running')
    <div @class(['commerce-flash', 'commerce-flash--upcoming' => ! $running, 'commerce-flash--sold-out' => $flash['sold_out']]) data-commerce-flash>
        <p class="commerce-flash__head">
            @if ($flash['url'])
                <a class="commerce-flash__name" href="{{ $flash['url'] }}">{{ $flash['badge'] ?: $flash['name'] }}</a>
            @else
                <strong class="commerce-flash__name">{{ $flash['badge'] ?: $flash['name'] }}</strong>
            @endif
            @if (! $running)
                @if ($flash['countdown'])
                    @include(\Sunrice\Commerce\Storefront\Layout::view('partials.countdown'), ['until' => $flash['starts_at'], 'mode' => 'starts'])
                @else
                    <span class="commerce-flash__when">{{ __('commerce::storefront.flash.starts_at', ['date' => $flash['starts_label']]) }}</span>
                @endif
            @elseif (! $flash['sold_out'])
                @if ($flash['countdown'])
                    @include(\Sunrice\Commerce\Storefront\Layout::view('partials.countdown'), ['until' => $flash['ends_at']])
                @else
                    <span class="commerce-flash__when">{{ __('commerce::storefront.flash.ends_at', ['date' => $flash['ends_label']]) }}</span>
                @endif
            @endif
        </p>
        @if ($running && $flash['sold_out'])
            <p class="commerce-flash__note">{{ __('commerce::storefront.flash.sold_out') }}</p>
        @elseif ($running)
            @if ($flash['progress'] && $flash['left'] !== null && $flash['sold'] > 0)
                <div class="commerce-flash__progress">
                    <span class="commerce-flash__bar" aria-hidden="true"><span style="width: {{ max(4, (int) $flash['sold_percent']) }}%"></span></span>
                    <span class="commerce-flash__stock">{{ __('commerce::storefront.flash.sold_left', ['sold' => $flash['sold'], 'left' => $flash['left']]) }}</span>
                </div>
            @elseif ($flash['progress'] && $flash['left'] !== null)
                {{-- Nothing sold yet: "0 sold" and an empty bar would argue against buying; say what's left. --}}
                <p class="commerce-flash__stock">{{ __('commerce::storefront.flash.left', ['count' => $flash['left']]) }}</p>
            @endif
            @if ($flash['per_customer'])
                <p class="commerce-flash__note">{{ __('commerce::storefront.flash.per_customer', ['count' => $flash['per_customer']]) }}</p>
            @endif
        @else
            <p class="commerce-flash__note">{{ __('commerce::storefront.flash.upcoming_note', ['date' => $flash['starts_label']]) }}</p>
            @include(\Sunrice\Commerce\Storefront\Layout::view('partials.flash-remind'), ['saleId' => $flash['id'], 'startsLabel' => $flash['starts_label']])
        @endif
    </div>
@endif
