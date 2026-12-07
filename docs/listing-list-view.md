# The listing's list view

A product listing (shop, category, brand, tag and search pages) has two views, switched by the
two icons next to **Sort by**: the photo **grid** (default) and the **list** (`?view=table`; the
query value stays `table` for old links). Since 0.6.86 each row shows a little more than a grid
card; since 0.6.92 it is deliberately calm — one glance per product, about five rows per desktop
screen — and everything comes from data the product already has (no new admin fields):

| Part of the row | Where it comes from |
|---|---|
| Photo (140px desktop, 112px phones, `srcset`) | first gallery image (`thumbnail` + `medium` sizes) |
| Name, with ★ rating (count) beside it in small muted text | `rating_average` / `rating_count` on the product, when it has reviews and Reviews is on |
| One line of description (cut with "…"; hidden on phones) | the first of `excerpt`, `summary`, `short_description`, `description` with text (HTML stripped, 120 characters) |
| Swatches + stock, one line | the first option whose terms have a `swatch` colour (up to 5 dots, then `+N`), then the store's stock line (`In stock`, `Only 2 left`, `Available on backorder`, `Out of stock`; Settings → Catalog → Show stock applies) |
| Lead time (instead of the stock line) | a **Specifications** row labelled e.g. "Lead time", "Ships in", "Made to order", "Waktu produksi" (not when sold out) |
| Right column | the sale badge (`-24%`, or the set's saving) beside the price (range or "From", as `commerce.storefront.card_price`) with the old price struck through; a running flash sale's countdown in small text under it (as on grid cards); then **Add to cart** (a product without options), **Choose options** (with options) or **View**, and the wishlist heart |

Rows are vertically centred. Not on rows (grid cards keep them): the category, key
specifications, option counts ("3 finishes · 2 sizes"), store voucher chips and the "Buy more,
save" bulk hint.

On phones (under 48rem) the photo sits left with the name, swatches + stock and the price beside
it; the action (full width, 44px) and the heart run under them. The grid view is unchanged.

Everything a row reads is loaded with the page (the product views, `ProductViewFactory::forEntries`).
Rows add no queries.

## Settings

`config/commerce.php` → `storefront.list_view` (a store that published its config before 0.6.86
gets the defaults below; add the block to change them):

```php
'list_view' => [
    'excerpt_fields' => ['excerpt', 'summary', 'short_description', 'description'],
    'excerpt_length' => 120,
    'specifications_field' => 'specifications',
    'lead_time_labels' => ['lead time', 'ships in', 'dispatch', 'made to order', 'production', 'waktu produksi', 'estimasi', 'pre-order', 'preorder', 'pre order'],
    'max_swatches' => 5,
],
```

`spec_labels` and `max_specs` (0.6.86–0.6.91) are no longer read; a published config that still
has them is harmless.

To show a lead time, add a Specifications row to the product, e.g. **Lead time** → `6–8 weeks`;
the row reads "Lead time: 6–8 weeks".

## In your own template

The row data is `Sunrice\Commerce\Catalog\ProductRow`:

```blade
@php($row = \Sunrice\Commerce\Catalog\ProductRow::for(commerce_product($entry)))
{{ $row->excerpt }}  {{ $row->leadTime ?? $row->stock['message'] }}
@foreach ($row->swatches as $swatch) {{ $swatch['label'] }} {{ $swatch['hex'] }} @endforeach
@if ($row->rating) ★ {{ $row->rating['average'] }} ({{ $row->rating['count'] }}) @endif
```

Want more on your rows (the category, key specifications)? Override
`resources/views/commerce/partials/product-table.blade.php` and read them from the entry
(`commerce_values($entry)['specifications']`, `$entry->termsOf('product_categories')` — load the
terms with the page to avoid a query per row). Or restyle the BEM classes:
`.commerce-product-table` (the `<ul>`), `.commerce-product-row` (`--sold-out`), `__media`,
`__body`, `__title`, `__rating` (inside the title), `__excerpt`, `__meta`, `__swatches`, `__more`,
`__stock` (`--in_stock`, `--low`, `--backorder`, `--out_of_stock`, `--lead`), `__aside`, `__price`
(badge + price; `.commerce-price` inside is `display: contents`), `__actions`. Tokens on
`.commerce-product-table`: `--commerce-row-image` (photo width), `--commerce-row-gap`,
`--commerce-row-aside` (right column).

## The chosen view

The view is part of the address (`?view=table`), so it stays while the shopper sorts, filters,
picks a category in the filter panel or pages through (the list keeps numbered pages), survives
Back/Forward and shared links, and the whole-page cache keeps both views apart. A plain link to
another listing (menu, breadcrumbs) opens the grid.
