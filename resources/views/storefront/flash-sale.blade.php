{{--
    One flash sale with its products and countdown. $sale: FlashSale, $products: the product entries,
    $ended (0.6.43): it ended (in the last 30 days); the products show their prices now.
    Before it starts (a teaser): "Starts in …" and "Remind me". The countdowns reload the page at zero,
    so the sale prices appear on the second it starts and go when it ends.
--}}
@extends(\Sunrice\Commerce\Storefront\Layout::name())

@section('content')
    @include(\Sunrice\Commerce\Storefront\Layout::view('partials.assets'))
    @php($saleEnded = $ended ?? $sale->ends_at->isPast())
    <section @class(['commerce-flash-sale-page', 'commerce-flash-sale-page--ended' => $saleEnded])>
        <header class="commerce-flash-sale__banner">
            <p class="commerce-eyebrow">{{ __('commerce::storefront.flash.title') }}</p>
            <h1 class="commerce-page-title">{{ $sale->name }}</h1>
            @if (filled($description = $sale->descriptionFor()))
                <p>{{ $description }}</p>
            @endif
            @if ($saleEnded)
                <p class="commerce-flash-sale__timer commerce-flash-sale__timer--ended">{{ __('commerce::storefront.flash.ended') }} · {{ \Sunrice\Commerce\Promotions\FlashSales\FlashSaleDates::label($sale->ends_at) }}</p>
                @if (\Illuminate\Support\Facades\Route::has('commerce.flash-sale'))
                    <p><a href="{{ commerce_url('commerce.flash-sale') }}">{{ __('commerce::storefront.flash.title') }} →</a></p>
                @endif
            @elseif ($sale->starts_at->isFuture())
                <p class="commerce-flash-sale__timer">@include(\Sunrice\Commerce\Storefront\Layout::view('partials.countdown'), ['until' => $sale->starts_at->toIso8601String(), 'mode' => 'starts'])</p>
                @include(\Sunrice\Commerce\Storefront\Layout::view('partials.flash-remind'), ['saleId' => $sale->id])
            @elseif ($sale->show_countdown)
                <p class="commerce-flash-sale__timer">@include(\Sunrice\Commerce\Storefront\Layout::view('partials.countdown'), ['until' => $sale->ends_at->toIso8601String()])</p>
            @else
                <p class="commerce-flash-sale__timer">{{ __('commerce::storefront.flash.ends_at', ['date' => \Sunrice\Commerce\Promotions\FlashSales\FlashSaleDates::label($sale->ends_at)]) }}</p>
            @endif
        </header>
        <div class="commerce-grid commerce-grid--wide">
            @foreach ($products as $entry)
                @include(\Sunrice\Commerce\Storefront\Layout::view('partials.product-card'), ['entry' => $entry])
            @endforeach
        </div>
    </section>
@endsection
