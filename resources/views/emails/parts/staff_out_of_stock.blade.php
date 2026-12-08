{{-- To staff: the variant running low (and staff_out_of_stock: run out): product, variant, SKU, what is left. --}}
@if ($variant)
<x-sunrice-mail::details :rows="[
    __('commerce::emails.labels.product', [], $lang) => trim($variant->product->entry()?->translations()->value('title').($variant->title ? ' · '.$variant->title : '')),
    __('commerce::emails.labels.sku', [], $lang) => $variant->sku ?? '—',
    __('commerce::emails.labels.stock', [], $lang) => (string) (int) $variant->fresh()?->stock_quantity,
]" />
@endif
