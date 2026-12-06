{{--
    <x-commerce::flash-sale>: $sale, $products (entries).
    Running: the name, "Ends in 02:14:09" (turns into "Sale ended" at zero; the page itself expires from
    the full-page cache at that moment) and the sale's products. Upcoming (0.6.38, `upcoming` on the
    component): "Starts in …" and "Remind me".
--}}
@php($saleUpcoming = $sale->starts_at->isFuture())
<section @class(['commerce-flash-sale', 'commerce-flash-sale--upcoming' => $saleUpcoming]) data-commerce-flash-sale="{{ $sale->id }}">
    <header class="commerce-flash-sale__header">
        <h2>{{ $sale->name }}</h2>
        @if ($saleUpcoming)
            <p class="commerce-flash-sale__timer">@include(\Sunrice\Commerce\Storefront\Layout::view('partials.countdown'), ['until' => $sale->starts_at->toIso8601String(), 'mode' => 'starts', 'zero' => 'ended'])</p>
        @elseif ($sale->show_countdown)
            <p class="commerce-flash-sale__timer">@include(\Sunrice\Commerce\Storefront\Layout::view('partials.countdown'), ['until' => $sale->ends_at->toIso8601String(), 'zero' => 'ended'])</p>
        @endif
        @if (\Illuminate\Support\Facades\Route::has('commerce.flash-sale.show'))
            <a class="commerce-flash-sale__more" href="{{ commerce_url('commerce.flash-sale.show', ['sale' => $sale->slug]) }}">{{ __('commerce::storefront.flash.view') }} →</a>
        @endif
    </header>
    @if ($saleUpcoming)
        @include(\Sunrice\Commerce\Storefront\Layout::view('partials.flash-remind'), ['saleId' => $sale->id])
    @endif
    <div class="commerce-grid commerce-grid--wide">
        @foreach ($products as $entry)
            @include(\Sunrice\Commerce\Storefront\Layout::view('partials.product-card'), ['entry' => $entry])
        @endforeach
    </div>
</section>
