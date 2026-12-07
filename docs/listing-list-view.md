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
| The action, left under the swatches + stock line | **Add to cart +** (a product without options), **Choose options →** (with options) or **View →**: a quiet text link (ink, medium weight, the meta line's size, a small icon, underlined on hover and keyboard focus — not a button, since 0.6.97), with a 44px tap height that takes no extra room in the row |
| Right column, level with the name | the sale badge (`-24%`, or the set's saving), the price and the old price struck through on one line when they fit; a running flash sale's countdown in small text under it (as on grid cards). Variants with different prices read **"From Rp10.950.000"** ("Mulai dari …" in Indonesian) — the same label as product cards (`ProductView::priceLabel('from')`, lang key `storefront.price.from`) — whatever the store's *Price of variable products* setting; `list_view.price` changes it |

Rows are vertically centred against the photo. Not on rows (grid cards keep them): the wishlist
heart (since 0.6.94), the category, key specifications, option counts ("3 finishes · 2 sizes"),
store voucher chips and the "Buy more, save" bulk hint.

On phones (under 48rem) the photo sits left; beside it the name, swatches + stock, the price and
then the action (the same text link, left-aligned). The grid view is unchanged.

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
    'price' => 'from', // 0.6.94: 'from', 'range', or null to follow storefront.card_price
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
`__stock` (`--in_stock`, `--low`, `--backorder`, `--out_of_stock`, `--lead`), `__aside` (price +
flash countdown; inside `__body` since 0.6.94, placed in the right column from 48rem), `__price`
(badge + price; `.commerce-price` inside is `display: contents`), `__actions` (last in `__body`)
with `__action` (the text link or Add to cart button; its icon is `partials.icon` `arrow` / `plus`).
Add to cart keeps its form (`data-commerce-add`): while it posts the button is `aria-disabled` and
faded, then the toast and mini cart answer as anywhere else.
Tokens on `.commerce-product-table`: `--commerce-row-image` (photo width), `--commerce-row-gap`,
`--commerce-row-aside` (price column width, 280px).

A theme copy of the partial from 0.6.86–0.6.92 (aside as the row's third child, with the action
and heart) keeps working with the old CSS only; copy the new partial when updating. A copy from
0.6.94 or older keeps its `commerce-button` actions (that rule stays); re-copy it for the text link.

## The chosen view

The view is part of the address (`?view=table`), so it stays while the shopper sorts, filters,
picks a category in the filter panel or pages through (the list keeps numbered pages), survives
Back/Forward and shared links, and the whole-page cache keeps both views apart. A plain link to
another listing (menu, breadcrumbs) opens the grid.
