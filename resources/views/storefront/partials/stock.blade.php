{{--
    The stock line ("In stock", "Only 3 left"…). $product: ProductView. For a product with options it
    shows the selected variant's line (its row's stock_message, as catalog.show_stock allows), and the
    variant picker swaps it on change. commerce-stock--low marks a low count ("Only 2 left").
    data-low-count (0.6.21): that count, so the quantity's limit line doesn't say it a second time
    ("Only 2 available") when + stops at it; commerce.js marks the line commerce-stock--at-max instead.
--}}
@php($selectedRow = $product->isVariable() ? collect($product->variants)->firstWhere('id', ($default ?? $product->defaultVariant())?->id) : null)
@php($selectedStock = $selectedRow['stock'] ?? null)
@php($lowStock = $selectedStock ? (bool) ($selectedRow['low_stock'] ?? false) : (bool) ($product->stock['low'] ?? false))
@php($lowCount = $selectedStock ? ($selectedRow['low_count'] ?? null) : (($product->stock['low'] ?? false) ? $product->stock['quantity'] : null))
<p @class(['commerce-stock', 'commerce-stock--'.($selectedStock ?? $product->stock['status']), 'commerce-stock--low' => $lowStock]) data-commerce-stock aria-live="polite" @if ($lowStock && $lowCount !== null) data-low-count="{{ $lowCount }}" @endif
    data-in-stock="{{ __('commerce::storefront.stock.in_stock') }}"
    data-out-of-stock="{{ __('commerce::storefront.stock.out_of_stock') }}"
    data-backorder="{{ __('commerce::storefront.stock.backorder') }}">{{ $selectedStock ? ($selectedRow['stock_message'] ?? __('commerce::storefront.stock.'.$selectedStock)) : $product->stock['message'] }}</p>
