# The listing's list view

A product listing (shop, category, brand, tag and search pages) has two views, switched by the
two icons next to **Sort by**: the photo **grid** (default) and the **list** (`?view=table`; the
query value stays `table` for old links). Since 0.6.86 each list row uses the width a grid card
doesn't have for real shopping information, all of it read from data the product already has —
no new admin fields:

| Part of the row | Where it comes from |
|---|---|
| Photo (180px desktop, 112px phones, `srcset`) | first gallery image (`thumbnail` + `medium` sizes) |
| Category label above the name | the product's most specific category term (one with a parent first) |
| ★ rating (count) | `rating_average` / `rating_count` on the product, when it has reviews and Reviews is on |
| Short description (2 lines) | the first of `excerpt`, `summary`, `short_description`, `description` with text (HTML stripped, 160 characters) |
| Key specifications | rows of the **Specifications** field whose label names dimensions/size, then material/frame/fabric (at most 2; the label stays for screen readers) |
| Swatches and option counts | the first option whose terms have a `swatch` colour (up to 5 dots, then `+N`), and "3 finishes · 2 sizes" for each option with more than one choice |
| Stock | the store's stock line (`In stock`, `Only 2 left`, `Available on backorder`, `Out of stock`; Settings → Catalog → Show stock applies) |
| Lead time | a Specifications row labelled e.g. "Lead time", "Ships in", "Made to order", "Waktu produksi": shown instead of the stock line (not when sold out) |
| Badges | the card badges (`partials.badges`: sale −%, new…), compact store vouchers (when Settings → Catalog shows them on cards), the flash-sale countdown and the bulk price hint |
| Right column | the price (range or "From", as `commerce.storefront.card_price`), then **Add to cart** (a product without options), **Choose options** (with options) or **View**, and the wishlist heart |

On phones (under 48rem) the photo sits left and the text right; the price, the action (full
width, 44px) and the heart run under them. The grid view is unchanged.

Everything a row reads is loaded with the page: the product views (`ProductViewFactory::forEntries`)
and the entries' terms (one query for the page, one per distinct category). Rows add no queries.

## Settings

`config/commerce.php` → `storefront.list_view` (a store that published its config before 0.6.86
gets the defaults below; add the block to change them):

```php
'list_view' => [
    'excerpt_fields' => ['excerpt', 'summary', 'short_description', 'description'],
    'excerpt_length' => 160,
    'specifications_field' => 'specifications',
    // One spec per group of label words, in this order (lower case, "contains").
    'spec_labels' => [
        ['dimension', 'size', 'ukuran', 'dimensi'],
        ['material', 'bahan', 'frame', 'rangka', 'fabric', 'kain', 'upholstery'],
    ],
    'max_specs' => 2,
    'lead_time_labels' => ['lead time', 'ships in', 'dispatch', 'made to order', 'production', 'waktu produksi', 'estimasi', 'pre-order', 'preorder', 'pre order'],
    'max_swatches' => 5,
],
```

To show a lead time, add a Specifications row to the product, e.g. **Lead time** → `6–8 weeks`;
the row reads "Lead time: 6–8 weeks".

Option counts use `storefront.listing.row.option_names.{name}` (by the option's name, then its id:
finish, color/colour/warna, size/ukuran, material/bahan, fabric, style); any other option reads
"Shelves: 3" (`listing.row.option_other`). Add your own words in
`lang/vendor/commerce/{locale}/storefront.php`:

```php
'listing' => ['row' => ['option_names' => ['legs' => '{1} :count leg style|[2,*] :count leg styles']]],
```

## In your own template

The row data is `Sunrice\Commerce\Catalog\ProductRow`:

```blade
@php($row = \Sunrice\Commerce\Catalog\ProductRow::for(commerce_product($entry)))
{{ $row->category['label'] ?? '' }}  {{ $row->excerpt }}
@foreach ($row->specs as $spec) {{ $spec['label'] }}: {{ $spec['value'] }} @endforeach
{{ $row->optionSummary() }}  {{ $row->leadTime ?? $row->stock['message'] }}
@if ($row->rating) ★ {{ $row->rating['average'] }} ({{ $row->rating['count'] }}) @endif
```

Override `resources/views/commerce/partials/product-table.blade.php` to change the markup, or
restyle the BEM classes: `.commerce-product-table` (the `<ul>`), `.commerce-product-row`
(`--sold-out`), `__media`, `__body`, `__category`, `__title`, `__rating`, `__excerpt`, `__specs`,
`__meta`, `__swatches`, `__more`, `__options`, `__stock` (`--in_stock`, `--low`, `--backorder`,
`--out_of_stock`, `--lead`), `__tags`, `__aside`, `__actions`. Tokens on `.commerce-product-table`:
`--commerce-row-image` (photo width), `--commerce-row-gap`, `--commerce-row-aside` (right column).

## The chosen view

The view is part of the address (`?view=table`), so it stays while the shopper sorts, filters,
picks a category in the filter panel or pages through (the list keeps numbered pages), survives
Back/Forward and shared links, and the whole-page cache keeps both views apart. A plain link to
another listing (menu, breadcrumbs) opens the grid.
