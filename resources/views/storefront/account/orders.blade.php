{{--
    My Account → Orders. $orders (paginated), $thumbnails, $type: order, $hasOrders: the
    customer has any order (the filters show only then).
--}}
@extends(\Sunrice\Commerce\Storefront\Layout::view('account.layout'))

@section('commerce-account')
    <h1>{{ $type === 'quote' ? __('commerce::account.orders.quotes') : __('commerce::account.orders.title') }}</h1>
    <x-commerce::slot name="account.overview" :customer="$customer" />
    @if (isset($orderFilters) && ($hasOrders ?? true))
        @include(\Sunrice\Commerce\Storefront\Layout::view('account.order-filters'))
    @endif
    @if ($orders->isEmpty())
        @php($empty = ($filtersActive ?? false) || $orders->total() > 0 ? 'filters.empty' : ($type === 'quote' ? 'no_quotes' : 'empty'))
        @include(\Sunrice\Commerce\Storefront\Layout::view('partials.empty'), ['title' => __('commerce::account.orders.'.$empty), 'icon' => 'bag',
            'text' => $empty === 'empty' ? __('commerce::account.orders.empty_text') : null,
            'action' => $empty === 'empty' ? ['url' => app(\Sunrice\Commerce\Storefront\ShoppingDestination::class)->url(), 'label' => __('commerce::account.orders.start_shopping')] : null])
    @else
        @include(\Sunrice\Commerce\Storefront\Layout::view('account.order-list'))
    @endif
    @if ($orders->hasPages())
        <nav class="commerce-pagination" aria-label="{{ __('commerce::storefront.listing.pages') }}">{{ $orders->onEachSide(1)->links(\Sunrice\Commerce\Storefront\Layout::view('partials.pagination')) }}</nav>
    @endif
@endsection
