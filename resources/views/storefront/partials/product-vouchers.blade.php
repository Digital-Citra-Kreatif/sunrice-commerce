{{--
    The store vouchers in their product page slot (commerce.storefront.vouchers_slot,
    product.after_price by default) while Settings → Catalog → Store vouchers shows them.
    $product (ProductView) or $entry.
--}}
@if (app(\Sunrice\Commerce\Promotions\Vouchers\StoreVouchers::class)->onProductPages())
    @if (isset($product) && $product instanceof \Sunrice\Commerce\Catalog\ProductView)
        <x-commerce::vouchers :product="$product" />
    @elseif (isset($entry))
        <x-commerce::vouchers :entry="$entry" />
    @endif
@endif
