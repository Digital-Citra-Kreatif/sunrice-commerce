{{--
    The stock line ("In stock", "Only 3 left"…). $product: ProductView. For a product with options it
    shows the selected variant's line (its row's stock_message, as catalog.show_stock allows), and the
    variant picker swaps it on change. commerce-stock--low marks a low count ("Only 2 left").
--}}
@php($selectedRow = $product->isVariable() ? collect($product->variants)->firstWhere('id', ($default ?? $product->defaultVariant())?->id) : null)
@php($selectedStock = $selectedRow['stock'] ?? null)
@php($lowStock = $selectedStock ? (bool) ($selectedRow['low_stock'] ?? false) : (bool) ($product->stock['low'] ?? false))
<p @class(['commerce-stock', 'commerce-stock--'.($selectedStock ?? $product->stock['status']), 'commerce-stock--low' => $lowStock]) data-commerce-stock aria-live="polite"
    data-in-stock="{{ __('commerce::storefront.stock.in_stock') }}"
    data-out-of-stock="{{ __('commerce::storefront.stock.out_of_stock') }}"
    data-backorder="{{ __('commerce::storefront.stock.backorder') }}">{{ $selectedStock ? ($selectedRow['stock_message'] ?? __('commerce::storefront.stock.'.$selectedStock)) : $product->stock['message'] }}</p>
