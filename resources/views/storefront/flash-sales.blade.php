{{--
    All running and upcoming flash sales. $running, $upcoming: FlashSale[].
    Upcoming ones (announced before they start) show when they start and "Remind me" (0.6.43).
--}}
@extends(\Sunrice\Commerce\Storefront\Layout::name())

@section('content')
    @include(\Sunrice\Commerce\Storefront\Layout::view('partials.assets'))
    <section class="commerce-flash-sales">
        <h1 class="commerce-page-title">{{ __('commerce::storefront.flash.title') }}</h1>
        @forelse ($running as $sale)
            <x-commerce::flash-sale :slug="$sale->slug" :limit="24" />
        @empty
            @include(\Sunrice\Commerce\Storefront\Layout::view('partials.empty'), ['title' => __('commerce::storefront.flash.none')])
        @endforelse
        @if ($upcoming->isNotEmpty())
            <h2>{{ __('commerce::storefront.flash.upcoming') }}</h2>
            <ul class="commerce-flash-sales__upcoming">
                @foreach ($upcoming as $sale)
                    <li>
                        <a class="commerce-flash-sales__name" href="{{ commerce_url('commerce.flash-sale.show', ['sale' => $sale->slug]) }}">{{ $sale->name }}</a>
                        <span class="commerce-flash-sales__when">@include(\Sunrice\Commerce\Storefront\Layout::view('partials.countdown'), ['until' => $sale->starts_at->toIso8601String(), 'mode' => 'starts'])</span>
                        @include(\Sunrice\Commerce\Storefront\Layout::view('partials.flash-remind'), ['saleId' => $sale->id])
                    </li>
                @endforeach
            </ul>
        @endif
    </section>
@endsection
