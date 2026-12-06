{{--
    The flash sale line on a product card (0.6.38): $product (ProductView). Running: "Ends in 02:14:09"
    (or the end date without a countdown), turning into "Sale ended" at zero without reloading the
    listing. Upcoming: "Starts in …" turning into "On now". Nothing once the sale price has sold out.
    The % off is the sale badge (partials.badges).
--}}
@php($cardFlash = $product?->flashSale)
@if ($cardFlash && ($cardFlash['state'] === 'upcoming' || ! $cardFlash['sold_out']))
    @php($cardFlashRunning = $cardFlash['state'] === 'running')
    <p class="commerce-card__flash commerce-card__flash--{{ $cardFlash['state'] }}" data-commerce-flash-card>
        @if ($cardFlash['countdown'])
            @include(\Sunrice\Commerce\Storefront\Layout::view('partials.countdown'), ['until' => $cardFlashRunning ? $cardFlash['ends_at'] : $cardFlash['starts_at'], 'mode' => $cardFlashRunning ? 'ends' : 'starts', 'zero' => 'ended'])
        @else
            {{ $cardFlashRunning ? __('commerce::storefront.flash.ends_at', ['date' => $cardFlash['ends_label']]) : __('commerce::storefront.flash.starts_at', ['date' => $cardFlash['starts_label']]) }}
        @endif
    </p>
@endif
