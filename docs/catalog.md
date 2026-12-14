# Catalog

Products are ordinary Sunrice entries. Commerce adds one field, **Product data**, that holds the
prices, variants, stock settings and the rest. When you publish a product, commerce copies that
field into its own tables so carts, orders and listings can read it fast.

## Contents

- [The store structure](#the-store-structure)
- [Products are entries](#products-are-entries)
- [The product field](#the-product-field)
- [Product types and kinds](#product-types-and-kinds)
- [Options and variants](#options-and-variants)
- [Purchase modes and calls to action](#purchase-modes-and-calls-to-action)
- [Stock](#stock)
- [Bundles](#bundles)
- [Digital products](#digital-products)
- [Bulk prices](#bulk-prices)
- [Price visibility](#price-visibility)
- [Badges and the stock message](#badges-and-the-stock-message)
- [Categories, tags, brands and attributes](#categories-tags-brands-and-attributes)
- [Listings and filters](#listings-and-filters)
- [Wishlist and compare](#wishlist-and-compare)
- [Reviews](#reviews)
- [Product feeds](#product-feeds)
- [The projection](#the-projection)
- [Admin pages](#admin-pages)

## The store structure

`php artisan commerce:install` runs `commerce:scaffold`, which creates the store structure in
Sunrice. You can run it again at any time:

```bash
php artisan commerce:scaffold            # add what's missing
php artisan commerce:scaffold --dry-run  # report only
php artisan commerce:scaffold --force    # also overwrite items you changed in the admin
```

It is safe to repeat: it adds what's missing and reports items you changed instead of overwriting
them (unless `--force`). It creates:

| Item | Handle | Details |
| --- | --- | --- |
| Collection | `products` | Entries at `/products/{slug}`, listing (the Shop page) at `/products`, translatable, blueprint `product` |
| Blueprint | `product` | `product` (Product data), `excerpt`, `description`, `gallery`, `specifications` (label/value), `faq` (question/answer), `related_products`, `upsells`, `cross_sells`, `size_guide` |
| Taxonomy | `product_categories` | Hierarchical; term pages at `/products/category/{slug}`; image, banner, description |
| Taxonomy | `product_tags` | Flat; term pages at `/products/tag/{slug}` |
| Taxonomy | `brands` | Flat; term pages at `/brands/{slug}`; logo, banner, description, website |
| Form | `product_inquiry` | Name, email, phone, quantity, message, and hidden product fields |
| Pages | — | Privacy Policy, Terms & Conditions, Returns & Refunds, Shipping Policy, as drafts, only when a `pages` collection exists |
| Menu | `shop` | Shop, Brands, Cart, Account — only when no `shop` menu exists |

Afterwards you can change it in Sunrice: add fields, rename titles, change routes. Commerce only
depends on the handles in `config/commerce.php`:

| Key | Default | |
| --- | --- | --- |
| `catalog.collections` | `['products']` | Collections whose entries are products |
| `catalog.field` | `product` | The handle of the Product data field |
| `catalog.description_field` | `description` | The products blueprint's description field, filled by the import's `description` column |
| `catalog.category_taxonomy` | `product_categories` | Category filter and term pages |
| `catalog.tag_taxonomy` | `product_tags` | Tag filter and term pages |
| `catalog.brand_taxonomy` | `brands` | Brand filter and term pages |
| `catalog.inquiry_form` | `product_inquiry` | The form behind the inquiry call to action |
| `catalog.size_guide_presentation` | `accordion` | Default for size guides that use the storefront setting. See [Product information](#product-information). |
| `catalog.max_options` | `3` | Options per product |
| `catalog.max_variants` | `100` | Variants per product |

See [configuration.md](configuration.md) for the rest of the file and
[installation.md](installation.md) for the install steps.

## Products are entries

Title, slug, description, images, SEO, translations, categories, tags and brand work as in any
Sunrice entry. Drafts, preview, revisions and edit locks apply to Product data too: a changed
price or a new variant goes live when the entry is published. In preview, the product page shows
the draft's prices and variants without saving anything.

Two exceptions:

- **Stock** is changed directly (Shop → Inventory), never through a draft. See [Stock](#stock).
- **Publication** is Sunrice's call. Only entries Sunrice shows as published can be bought:
  scheduled, unpublished, trashed entries and entries of hidden collections can't. This is checked
  against Sunrice on every request.

Product data is shared by all languages. Translated text comes from the entry's translations and
from taxonomy terms.

## The product field

The field type is `commerce_product`. Its value is JSON; unknown keys are dropped and missing keys
get their defaults. Amounts are integers in the smallest currency unit (see
[pricing.md](pricing.md#money)), and percentages are basis points (`1000` = 10%).

```json
{
  "type": "variable",
  "purchase_mode": "default",
  "external_links": [{ "preset": "tokopedia", "label": null, "url": "https://tokopedia.com/…" }],
  "requires_shipping": true,
  "downloadable": false,
  "featured": false,
  "tax_class": null,
  "options": [
    { "id": "01JA…", "name": "Size", "taxonomy": null,
      "values": [{ "id": "01JB…", "label": "M" }, { "id": "01JC…", "label": "L" }] },
    { "id": "01JD…", "name": "Color", "taxonomy": "colors",
      "values": [{ "id": "01JE…", "term_id": 12 }] }
  ],
  "variants": [
    { "id": "01JF…", "options": { "01JA…": "01JB…", "01JD…": "01JE…" },
      "sku": "TS-M-RED", "barcode": null,
      "price": 150000, "compare_at_price": 200000, "cost": 80000,
      "weight": 250, "length": 300, "width": 200, "height": 20, "image": 45,
      "requires_shipping": null, "downloadable": null,
      "track_stock": true, "initial_stock": 10, "backorders": "no", "low_stock_threshold": null,
      "stock_status": "in_stock", "min_qty": 1, "max_qty": null, "qty_step": 1, "active": true,
      "downloads": [] }
  ],
  "bundle": null,
  "downloads": [],
  "delivery": null,
  "tiers": [{ "min_qty": 10, "type": "percent_off", "value": 500, "variant": null }]
}
```

| Key | Values | Default |
| --- | --- | --- |
| `type` | `simple`, `variable`, `bundle` | `simple` |
| `purchase_mode` | `default`, `cart`, `inquiry`, `whatsapp`, `external`, `none` | `default` |
| `external_links` | Up to 10 `{preset, label, url}`; `url` starts with `http://` or `https://` | `[]` |
| `requires_shipping`, `downloadable`, `featured` | booleans | `true`, `false`, `false` |
| `tax_class` | A tax class, or `null` for `standard` | `null` |
| `options`, `variants` | See [Options and variants](#options-and-variants) | one empty variant |
| `bundle` | `{pricing, value, items}` for bundles | `null` |
| `downloads`, `delivery` | See [Digital products](#digital-products) | `[]`, `null` |
| `tiers` | Up to 20 bulk prices, see [Bulk prices](#bulk-prices) | `[]` |

Per variant:

| Key | Meaning | Default |
| --- | --- | --- |
| `id` | Stable id (a ULID is assigned to new variants). Keep it when editing: carts and orders follow it. | new |
| `options` | `{optionId: valueId}` | `{}` |
| `sku` | Unique across the store when filled in (case-insensitive), up to 100 characters | `null` |
| `barcode` | GTIN | `null` |
| `price`, `compare_at_price`, `cost` | Minor units. `cost` is for profit reports and never shown. | `0`, `null`, `null` |
| `weight` | Grams | `null` |
| `length`, `width`, `height` | Millimetres (the editor's labels) | `null` |
| `image` | A Sunrice asset id | `null` |
| `requires_shipping`, `downloadable` | Override the product's flag; `null` follows the product | `null` |
| `track_stock`, `initial_stock`, `backorders`, `low_stock_threshold`, `stock_status` | See [Stock](#stock) | `false`, `null`, `no`, `null`, `in_stock` |
| `min_qty`, `max_qty`, `qty_step` | Quantity rules: at least `min_qty`, at most `max_qty` per order, in steps of `qty_step` counted from `min_qty` | `1`, `null`, `1` |
| `active` | Inactive variants can't be bought and are left out of prices and pickers | `true` |
| `downloads` | Files for this variant only | `[]` |

The editor validates the value before saving, with messages such as "SKU TS-M-RED is used by
another product." or "Variant 2 (TS-L): Choose a value for every option.". Negative amounts, a
maximum below the minimum, unknown stock statuses and duplicate option combinations are refused.

To read the stored value in a template, the field hydrates to `Sunrice\Commerce\Catalog\ProductData`
(`type()`, `variants()`, `activeVariants()`, `priceRange()`…). For live prices, stock and badges use
`commerce_product($entry)` instead, which reads the published projection (see
[helpers.md](helpers.md)).

To change product data outside the editor (bulk actions, MCP tools), use
`Catalog\Actions\UpdateProductValues`: it changes the live value and any pending draft, then
re-projects a published entry.

```php
app(UpdateProductValues::class)->handle($entry, fn (array $value) => [...$value, 'featured' => true]);
```

## Product types and kinds

| Type | What it is | Needs |
| --- | --- | --- |
| `simple` | One product, one hidden variant | — |
| `variable` | Options (Size, Color…) and a variant per combination | `variants` module |
| `bundle` | A fixed set of other products, sold together | `bundles` module |

A simple product and a bundle always have exactly one variant without options; extra variants and
options are dropped.

On top of the type, two **kind flags** say what is being sold. Set them on the product; a variant
can override them:

- **Requires shipping** (`requires_shipping`): a physical product. Lines with it need a shipping
  method at checkout. The editor shows the Shipping tab for weight and dimensions.
- **Downloadable** (`downloadable`): a digital product. The editor turns off shipping and shows the Digital tab. Downloadable variants also skip shipping at checkout. Their default limit is one unit per variant per order. A variant with an explicit maximum can use a different limit. See
  [Digital products](#digital-products).

A product that is neither is **virtual**: a service, a ticket or a booking. There is no separate
"digital" type: a digital product is a simple or variable product with Downloadable on (and usually
Requires shipping off).

Taxonomy-backed variant options default to the taxonomy title. You can edit the displayed option
name for an individual product.

### Storefront content and media

Use **Shop → Settings → Catalog** to set store defaults for specifications, questions and answers,
and the size guide. Category and brand rules are on the same page. Each field follows the closest
nonempty setting, in this order: product, brand, category, store. If several rules in the same scope
match, the first rule with a value for that field wins. A local specification or FAQ list overrides
the inherited list in full. Compare uses the same specifications as the product page.

The size guide starts hidden. Set its visibility to **Show** and provide content at that scope or
inherit a guide from a broader scope. Visibility can be set independently from the guide content.
On the product editor, **Display options and video** can hide each section or override size guide
visibility. Previously saved size guide content appears once its effective visibility is **Show**.

### Product information

In the product editor, open **Product information** and add a row for each topic. Give it a title
and formatted content, then choose **Accordion** for an inline disclosure or **Popup** for a
dialog. Use the repeater controls to reorder or remove rows, then save the draft and publish.
Rows appear in editor order in the product details.

For existing measurements, edit **Size guide** where it is currently stored. On the product, use
**Display options and video → Size guide presentation** to choose Accordion, Popup, or Use
storefront default. This choice applies to both product-specific and inherited guides. The
storefront default is Accordion. See [the storefront integration](templates.md#product-information-and-size-guide)
for theme configuration and shortcut placement.

Drag the images in the product editor to reorder them. The first image is the cover. The product
gallery extends the CMS media field and stores the same ordered list of image IDs. The storefront
displays one photo at a time, with thumbnails and a lightbox. It appends each variant photo not
already in the gallery. Choosing a variant jumps to its photo. A product video is one more item of
the gallery (see [Product video](#product-video)).

### Product video

On the product, open **Display options and video** and choose **Product video**:

- **Media library**: pick or upload an MP4 (H.264 + AAC plays everywhere; keep it short and small,
  e.g. 720p, under ~10 MB, saved with "fast start" so it plays before it has fully downloaded).
- **External link**: an HTTPS link. YouTube links (`youtube.com/watch?v=…`, `youtu.be/…`, `/shorts/…`,
  `/embed/…`) play in the gallery from `youtube-nocookie.com`; any other link (Vimeo, a page) opens in
  a new tab from the gallery.
- **Video cover image** (optional): the picture shown before the video plays. Without one the gallery
  uses YouTube's own thumbnail (sharpened to the HD one when the shopper reaches the video), or the
  first product photo for a store's own file or another link.

On the product page the video is an item of the gallery, **after the cover photo** by default: its
thumbnail carries a play badge, the photo counter counts it ("2 / 5"), and the stage shows the cover
with a large play button ("Play product video" for screen readers). A tap plays it in place: YouTube's
player loads only then and starts at once, a store's own file streams from its first frame
(`preload="none"`, `playsinline`, controls with sound and full screen). Swiping or arrowing to another
photo, choosing a variant (which still jumps to its photo) or opening/closing the lightbox pauses it.
The lightbox shows the video as a slide in the same place, playing there too. The player takes the
poster's box, so nothing on the page moves. Without JavaScript the play button is a link to the video.

Nothing is loaded from YouTube before the tap (no iframe, no script, no cookies); the HTML grows by
about 100 bytes on a product with a video and not at all without one.

Settings and theming:

| What | Where |
|---|---|
| Position in the gallery | `commerce.storefront.gallery_video_position` / `COMMERCE_GALLERY_VIDEO_POSITION`: `1` after the cover (default), `0` first, `-1` last |
| Markup | `partials.product-gallery-video` (the slide), `partials.product-gallery` (thumbnail `.commerce-gallery__thumb-video`) |
| Look | `--commerce-gallery-play-size` (64px), `--commerce-gallery-play-bg`, `--commerce-gallery-play-fg`, `--commerce-gallery-video-bg` (YouTube thumbnail ground and player background), `--commerce-gallery-player-bottom` (room for a panel overlapping the bottom of the stage on phones, so the controls stay tappable) |
| Script hooks | `data-commerce-video="youtube|local|external"` on the slide, `data-commerce-video-player` on the player, `.is-playing`, `.commerce-gallery--video` on the gallery while the video's slide is shown, `commerce:gallery` → `detail.video` |
| Data | `ProductContent::forEntry($entry)['video']`: `type`, `url` (what plays), `link` (no-JS link), `poster`, `thumb`, `cover` |

The previous separate "Product video" section under the photos (`.commerce-product-video`) is gone; a
theme that copied `partials.product-gallery` before 0.6.81 keeps it until the copy is updated.

Run migrations when upgrading. The existing product blueprint gains the display and video group and
sortable gallery while keeping existing field handles and saved content. Update published product
and compare templates and the theme stylesheet to pick up the storefront changes.

Products can also be **featured** (`featured`): they sort first in the default listing order and
get the `featured` badge.

## Options and variants

A variable product has up to 3 options (`catalog.max_options`) and up to 100 variants
(`catalog.max_variants`). Each option is one of:

- **Custom**: values are typed in the product (`{"id": …, "label": "M"}`). They are not translated.
- **Global**: linked to a Sunrice taxonomy listed in Settings → Store → Catalog → **Attribute
  taxonomies** (for example `colors`). Values are that taxonomy's terms (`{"id": …, "term_id":
  12}`), so their names are translated and they can be filtered on the storefront.

Option names are up to 60 characters, every option needs values, and a value can appear only once
per option. The editor generates the combinations; each variant has its own SKU, price, stock,
quantity rules, weight, image and downloads. Every variant must choose a value for every option,
and two variants can't have the same combination.

A variant's title is its option values joined with " / ", for example `M / Red`. On the product
page the picker lists the options with their values; with JavaScript, the price, stock and image
follow the chosen variant.

## Purchase modes and calls to action

`purchase_mode` decides the product's button:

| Purchase mode | Button |
| --- | --- |
| `default` | Use the first applicable rule in Brand, Category, or Store settings |
| `cart` | Add to cart when available, otherwise use the store's Catalog-mode call to action |
| `inquiry` | The inquiry form |
| `whatsapp` | A WhatsApp chat about the product |
| `external` | Links to other shops (`external_links`); the store's call to action when the product has no links |
| `none` | No button |

Modes with a cart are Online store, Quotation and WhatsApp order, while the Cart module is active
(see [features.md](features.md#selling-modes)). So in Online store mode one product can show "Ask
for a price" (inquiry) or "Buy on Tokopedia" (external) instead of Add to cart.

Set the store default in **Settings → Store → Catalog → Default storefront button** (at the top;
**Add to cart** until changed) and the category and brand rules further down. An explicit product choice wins, then an assigned brand, then an assigned
category, then the store default. When several assigned terms have rules in the same scope, the
first matching rule in that list wins. The editor shows the inherited action and its source using
the saved draft classifications. The storefront and cart use published classifications.

**Add to cart** and **Follow selling mode** do the same: the cart button where the selling mode
has a cart, the store's call to action where it doesn't. Choosing **Links to other shops** still
uses each product's own links. An inherited rule can choose the button type, and the product
editor exposes the links when that type requires them.

The store's call to action is Settings → Store → Catalog → **Call to action in Catalog mode**
(`catalog.call_to_action`): `inquiry` (default), `whatsapp`, `external` or `none`. `external` uses
each product's own links and shows nothing for products without them.

**External links** have a preset or a label. Presets: `shopee` (Shopee), `tokopedia` (Tokopedia),
`tiktok` (TikTok Shop), `lazada`, `blibli`, `bukalapak`, `website`. A link without a label is shown
as "Buy on {preset}", or the link's host when there is no preset.

Clicks on WhatsApp, external and inquiry buttons go through `/go/{type}/{entry}`, which counts the
click for analytics and redirects to the product's own target (never a URL from the request). The
WhatsApp number and message come from Settings → Store → General → WhatsApp (see
[checkout.md](checkout.md)), else the site's number (Settings → Site → WhatsApp). The WhatsApp
call to action is [`<x-commerce::whatsapp>`](blade-components.md#commercewhatsapp): the same link,
with the WhatsApp glyph, following the chosen variant; its message names the product, the variant
and its options, the price, SKU and address.

Only products whose button resolves to the cart can be added to a cart. In templates:

```blade
@php($product = commerce_product($entry))
@if ($product->canAddToCart())
    {{-- quantity and Add to cart --}}
@else
    {{-- $product->cta: type, label, url, links --}}
@endif
```

## Stock

Stock settings are per variant, and need the **Stock tracking** (`inventory`) module.

| Key | Values |
| --- | --- |
| `track_stock` | On: count a quantity. Off: set `stock_status` by hand. |
| `stock_status` | `in_stock`, `out_of_stock` or `backorder`, for untracked variants. Tracked variants get it from the quantity. |
| `initial_stock` | The starting quantity, used once: when the variant is first tracked. |
| `backorders` | `no` (stop selling at zero), `allow` (keep selling), `notify` (keep selling and tell customers) |
| `low_stock_threshold` | When the variant counts as low; empty uses the store's (Settings → Store → Catalog → Low stock at, default 5) |

A tracked variant with stock above zero is in stock; at zero or below it is out of stock with
backorders `no`, otherwise on backorder.

**Changing stock.** Product data never changes the quantity after `initial_stock`; publishing a
product leaves stock alone. Change it in **Shop → Inventory** (permissions
`commerce.inventory.view` and `commerce.inventory.adjust`): add or subtract an amount, or set it, with a
reason (`manual`, `correction`, `import`, `refund`) and an optional note. In code:

```php
use Sunrice\Commerce\Inventory\Actions\AdjustStock;

app(AdjustStock::class)->handle($variant, 5);                    // add 5
app(AdjustStock::class)->handle($variant, -2, reason: 'correction', note: 'Damaged');
app(AdjustStock::class)->handle($variant, 40, set: true);        // set to 40
```

Setting below zero is refused. Every change is also recorded in Sunrice's activity log.

**Movements.** Every change is a stock movement with its delta, the quantity after, the reason, the
user and what caused it (an order, for example). Reasons are `initial`, `order`, `cancel`, `expire`,
`refund`, `manual`, `import` and `correction`. Shop → Inventory shows each variant's last 100.

**Orders.** Placing an order takes the stock in one atomic step per variant, so two checkouts can't
sell the same last unit; if one variant is short, nothing is taken and checkout says so. Cancelled
and expired orders give it back. See [orders.md](orders.md).

**Events.** Each change dispatches `Inventory\Events\StockChanged`. Crossing the low-stock
threshold dispatches `StockLow`, reaching zero `StockOut`, and going back above zero `StockBackIn`.
`StockLow` and `StockOut` send the staff emails "low stock" and "out of stock" (see
[emails.md](emails.md)).

**Store settings** (Settings → Store → Catalog):

| Setting | Key | Default |
| --- | --- | --- |
| Show stock | `catalog.show_stock`: `always` ("12 in stock"), `low` ("Only 3 left"), `never` | `low` |
| Low stock at | `catalog.low_stock_threshold` | `5` |
| Hide out-of-stock products from listings | `catalog.hide_out_of_stock` | off |

**Sold out on the product page** (0.6.21): while the selected variant (or a product without
options) is out of stock with no backorders, the sold-out block (`partials.sold-out`) takes the place
of the quantity and Add to cart: "Sold out", a short note (":variant is sold out.") and the
back-in-stock form as its main action; picking a variant that can be bought brings the controls back
at once. Backorder and preorder variants are not sold out. Listing cards are sold out
(`ProductView::soldOut()`, `commerce-card--sold-out`) only when no variant can be bought.

**Back-in-stock alerts** (`stock_alerts` module, needs Stock tracking): the form appears in the
sold-out block when the selected variant is sold out and asks guests for an email
(`partials.stock-alert`, sent in place with JavaScript). Within a minute of the variant
becoming available again (in stock or on backorder, by any route: a stock adjustment, an order
cancelled, the product editor), `commerce:tick` sends the "Back in stock" email
([emails.md](emails.md)) once to everyone waiting, 200 a minute, linking to the product page opened
on that variant (`?variant=<uid>`). Shop → Inventory shows how many
wait for each variant (the **Waiting** column and the **Alerts** filter). `commerce:prune` deletes
alerts 30 days after they were sent, and unsent ones after 180 days. One address can ask 20 times an
hour; the email is one-off (no unsubscribe link: nothing else is sent to that address).

With Stock tracking off, quantities are ignored and kept: only `stock_status` counts and orders
don't take stock. To use stock from another system, bind your own `Contracts\Inventory` (see
[extending.md](extending.md#swappable-services)).

## Bundles

A bundle is a fixed list of 1 to 20 variants of other products, simple or variable, each with a
quantity: "buy together for a special price" (a dining table and six chairs). Bundles can't contain
bundles.

```json
"bundle": { "pricing": "percent_off", "value": 1200, "items": [
    { "variant_id": 14, "quantity": 1, "choose": true },
    { "variant_id": 20, "quantity": 6, "choose": true }
] }
```

`variant_id` is the component's variant id in `commerce_variants` (from the product picker or the
`commerce_get_product` MCP tool). `choose` (the editor's **Shopper picks the variant**) lets the
shopper pick another live variant of that product (the chairs' finish, the table's length); the saved
variant is the one picked when they don't.

| `pricing` | Price |
| --- | --- |
| `fixed` | The bundle's own variant price |
| `percent_off` | The components' sum minus `value` basis points (at most 100%), rounded half up to the rupiah |
| `amount_off` | The components' sum minus `value` minor units (not below zero) |

The sum is the components' own prices (`price`, not a flash sale or bulk price) times their
quantities, for the variants chosen. A `percent_off` or `amount_off` set follows its components'
prices; a `fixed` one doesn't (keep choosable variants of a fixed set at one price).

- **Choices** travel with the add to cart as `bundle[position]=variant id` (position: the item's
  place in the list, from 0). The bag line keeps every selectable component's variant in its meta
  (`bundle` => [position => variant id], `Catalog\Bundles::META`), so the same set in two finishes is
  two lines. A choice that isn't a live variant of the component's product is ignored; a component
  whose saved variant can't fill it (sold out) takes the first variant that can.
- **Availability**: a bundle can be bought while every component (as chosen) can. A component that is
  gone, inactive or unpublished stops it. Its stock is the smallest `component stock ÷ quantity` among
  tracked components without backorders. Bag lines share stock: a set and the same chairs on their own
  line (or in another set) draw on one count, in line order, and a line that would take more is lowered
  with a notice before checkout, not refused at it. A bag line's quantity stepper stops at what is left
  once the other lines have theirs (0.6.90, `Cart\LineStock`): with a set holding 2 of 6 coffee tables a
  loose coffee-table line goes up to 4, and asking the server for more sets 4 with "Only 4 of … left";
  likewise a set line stops at what loose lines and other sets leave of its components.
- **Weight**: the bundle's own weight, or else the chosen components' weights times their
  quantities; shipping rates, the order's weight and the product feed use it (before 0.6.46 shipping
  read the bundle's own weight only, so a set without one shipped at 0 g).
- **Orders** take the chosen components' stock. The order shows the bundle with its components as
  child lines (on the order page, emails, invoice and packing slip), and downloadable components
  deliver their files. Cancelling or refunding with restock gives back the components the set was sold
  with, even when the bundle has changed since; staff editing the order keep its choices. A refund is
  of whole sets (the bundle line); to refund one damaged piece of a set, refund an amount and adjust
  that piece's stock by hand.
- **Promotions** treat the bundle as a product of its own: its tiers, pricing rules, flash sales and
  vouchers that target it apply to the set's price; a voucher or flash sale on a component doesn't.
- **Taxes** use the bundle's own tax class.

### What the shopper sees

- **Product page**: under the price, "Save Rp 2.472.000 (12%) vs buying separately · Bought
  separately: ~~Rp 20.600.000~~" (`partials.bundle-savings`), then "In this set · 7 pieces": each
  component's photo, link, quantity and worth ("worth Rp 11.700.000 (6 × Rp 1.950.000)"), and for a
  selectable one a select of its variants (`partials.bundle-items`). Picking one updates the price,
  saving, worth and photo in place ([bundle-picker](theming.md#bundle-picker)).
- **"Bought separately"** is what the chosen components cost on their own now, at the quantity in the
  set: their current price (flash sales, pricing rules) or a lower bulk price at that quantity (six
  chairs get the chair's own "from 6" price), as taxes are displayed. The saving is that minus the
  set's shown price; the percent is rounded down so it is never overstated. A set that saves nothing
  (a fixed price above the sum, or components on sale) shows no saving. So a set at 12% off its
  components' list prices whose six chairs reach a 10% bulk price on their own saves only ~6% against
  buying separately, and says 6%: the chairs' line then reads "(6 × Rp 1.755.000, bulk price)"
  (`items[].bulk`), so the struck-through total adds up. Give such a set a deeper discount (or a fixed
  price) if it should stay the better deal.
- **Cards and the product page** carry a "Set · Save 12%" badge (`.commerce-badge--bundle`,
  `ProductView::bundleSavings()`).
- **Bag, drawer and checkout summary**: a bundle line folds its contents, "7 pieces in this set"
  (`partials.bundle-contents`, `CartView::components($row)`), and links to the set with its choices.
- **A component's page** lists the sets that hold it, "Buy it as a set and save", best saving first
  (`product.bundles`, `BundleOffers::containing()`; off with `catalog.bundle_cross_links`). Since 0.6.75
  each row is buyable there: the saving as an amount ("Save Rp470.000"), what the set holds ("Teduh Bed,
  2 × Teduh Bedside Table — 3 pieces") and an **Add set to cart** button (aria-label "Add Teduh Bedroom
  Set to cart") under a finish line, "In Smoked Teak · change finishes".
  - **Which finish:** the variant chosen on the piece's page for its own item when the set offers it; for
    every other selectable item the option sharing the most of its values (matched on the variant titles,
    "Smoked Teak / Queen" ↔ "Smoked Teak"), keeping the item's default for the rest (its size); fixed
    items stay as they are (`BundleOffers::forPiece($setView, $piece)`, one entry per piece variant).
  - **Out of stock:** a combination the stock can't fill falls back to the set's default (in-stock)
    choices and says so: "In Natural Teak (Smoked Teak sold out)". When nothing can be sold the button
    is disabled and the line reads "Sold out".
  - **Adding:** commerce.js posts `variant` (the set), `quantity=1` and `bundle[position]` to the cart API,
    exactly as the set's own Add to cart: same price rules (flash sale, bulk, pricing rules, per-order
    limits), the same toast and mini-cart update, `add_to_cart` tracking for the set line, and the bag
    line lists its pieces. Guests and signed-in shoppers alike. The photo and name still link to the set;
    "change finishes" sends the row's form as a GET of the set's page with those choices preselected
    (`?bundle[0]=24&bundle[1]=27`). Without JS the button does the same.
  - **Page weight:** the row is rendered for the variant on show only. When the shopper picks another,
    commerce.js asks `GET {api}/sets/{product id}` once (`commerce.api.sets`, `BundleOffers::rowOffers()`:
    `{sets: {set product id: {piece variant id: [choices, price, saving, finish line, available]}}}`),
    which keeps the product page's first HTML inside its budget.
  - Rows show no button when the store has no cart, the set's prices are hidden or it can't be added
    (`ProductView::canAddToCart()`). Theme hooks: `.commerce-bundle-sets__contents`, `__buy`, `__finish`,
    `__add` (since 0.6.95 the page's Add to cart button, `.commerce-add__button`, so a theme's main button style and
    its hover, focus, disabled and busy states apply; full width of the row's text on phones, its own width
    from 600px).
- **Search and listings** show bundles like any product; their structured data is a Product with the
  set's price and availability.

```php
use Sunrice\Commerce\Catalog\BundleOffers;

$offer = app(BundleOffers::class)->for(commerce_product($entry)); // items, pieces, price, worth, savings, percent, combinations
$sets = app(BundleOffers::class)->containing(commerce_product($entry)->product); // ProductViews of the sets holding it
$buy = app(BundleOffers::class)->forPiece($sets[0], commerce_product($entry)->product); // variant, pieces, contents, positions, offers[piece variant id]
```

```blade
{{-- A theme's own card badge --}}
@if ($saving = $product->bundleSavings())
    <span class="my-badge">{{ __('commerce::storefront.bundle.badge', ['percent' => $saving['percent']]) }}</span>
@endif
```

"Frequently bought together" (pick add-ons on a product page, a discount when bought together) is not
a bundle: use a bundle with selectable components for a fixed set, and the product's upsells and a
pricing rule or automatic discount for loose add-ons.

## Digital products

Digital products need the **Digital products** (`digital`) module. Turn on **Downloadable** and add
files on the Digital tab:

```json
"downloads": [
  { "id": "01JG…", "type": "file", "file_id": 77, "name": "E-book (PDF)" },
  { "id": "01JH…", "type": "url", "url": "https://course.example.com/…", "name": "Course" }
],
"delivery": { "modes": ["link", "account"], "download_limit": 3, "expiry_days": 30 }
```

- **Files** are uploaded to `commerce.downloads.disk` (default `local`), up to
  `commerce.downloads.max_upload_mb` (default 512), or entered as external links. A file can
  belong to the product or to one variant (`variants.*.downloads`). Keep the upload disk outside
  the public web root and keep cloud objects private. External links follow the destination's
  access rules.
- **Delivery** (`delivery.modes`), any of: `attachment` (attached to the "your downloads" email
  when the file is at most `commerce.downloads.attachment_max_mb`, default 10 MB; otherwise a link
  is sent), `link` (a personal link in the email), `account` (My Account → Downloads). Without
  `delivery`, the store's default applies.
- **Access** is granted when the order is paid, or when it is completed (setting). One grant per
  order line and file, with a 64-character token.
- **Limits**: `download_limit` downloads per file (multiplied by the quantity bought) and
  `expiry_days`. Empty means unlimited and never.

Store defaults, Settings → Store → Digital products:

| Setting | Key | Default |
| --- | --- | --- |
| Delivery | `digital.delivery` | `['link', 'account']` |
| Give access when the order is | `digital.grant_on`: `paid` or `completed` | `paid` |
| Downloads per file | `digital.download_limit` | unlimited |
| Links expire after (days) | `digital.expiry_days` | never |

**Download access.** My Account → Downloads lists files for orders belonging to the signed-in
customer. The order page also shows its download links. The download endpoint,
`/downloads/{token}`, checks the grant, records the request and deducts one use from the remaining
limit, if set. It streams local files (`Support\FileStream`, without `fpassthru()`, so it works on
[restricted hosting](installation.md#restricted-hosting)) or redirects to a five-minute cloud URL when the disk
supports temporary URLs. External files redirect to their configured destination, which must
be an http(s) address (anything else answers 404 without counting a download). Revoked,
expired and used-up grants return HTTP 410. This route stays available when the Digital products
module is off.

The token itself grants access, so customers can download from email without signing in. Anyone
who receives a forwarded link can use it while the grant is valid. If a store requires proof of
the buyer's identity on every download, it needs an additional ownership or email verification
check before serving the file.

On the order page staff can resend the links, extend a grant by some days, reset its count or
revoke it (`Digital\Actions\ManageGrant`). Each action goes on the order timeline.
`Digital\Events\DownloadsGranted` is dispatched with the new grants. Orders with only digital or
virtual items skip shipping, and can complete when paid (Settings → Store → Checkout → Complete
digital-only orders when paid, on by default).

## Bulk prices

A product's own bulk prices (the **Bulk prices** tab) apply to everyone, with the **Pricing rules**
(`pricing_rules`) module:

```json
"tiers": [
  { "min_qty": 10, "type": "percent_off", "value": 500, "variant": null },
  { "min_qty": 50, "type": "fixed_price", "value": 120000, "variant": null }
]
```

- `type` is `percent_off` (basis points), `amount_off` or `fixed_price` (minor units per unit).
- `min_qty` starts at 2.
- `variant` is a variant `id` for a tier of one variant, or `null` for all. Tiers for all variants
  count the product's lines together (a medium and a large count as two); a variant's own tiers count
  that variant only.

Pricing rules for groups of products and customer roles are in
[pricing.md](pricing.md#pricing-rules). The product page shows the quantity ladder that applies to
the visitor ("1–9 pcs Rp100.000, 10+ pcs Rp90.000 -10%"), following the quantity and the variant;
cards and cart lines show it too: [Bulk prices on the storefront](pricing.md#bulk-prices-on-the-storefront).

## Price visibility

Settings → Store → Catalog → **Who sees prices** (`catalog.price_visibility`):

| Value | Who sees prices |
| --- | --- |
| `everyone` | Everyone (default) |
| `signed_in` | Signed-in customers |
| `roles` | Customers with one of `catalog.price_visibility_roles` |
| `nobody` | Nobody ("prices on request") |

When prices are hidden from a visitor, nothing reveals them: listings, the product page, the tier
table, flash sale data, structured data, price sorting and filtering, the compare page and the JSON
endpoints all leave them out. Add to cart is replaced by "Sign in to see prices" (`signed_in` and
`roles`, for guests) or by the call to action, and the cart refuses the product, unless the
visitor's checkout can end in a quote request (see [Price on request](#price-on-request)).

### Price on request

A variant may have **no price**: leave **Price** empty in the product editor ("On request"; stored
as `price` `null`, `Variant::hasPrice()`). A product whose variants all have none shows "Price on
request". Unpriced variants are left out of price sorting, filtering, the feeds and the price range.
In the CSV export the price cell is empty. A product with a price of 0 is free, not on request.

A cart line is **on request** (`CalcLine::$onRequest`, `CalculationState::onRequest()`) when its
variant has no price or prices are hidden from the customer. Such a product can only go into the
cart when the customer's checkout can become a quote request
(`CheckoutMode::quoteAvailable()`): Quotation mode, or **Customers can also request a quote** in
Online store mode ([checkout.md](checkout.md#quote-requests)). Otherwise the cart refuses it
("Mug has no price yet: ask us for a quote." or "Sign in to buy this product.").

With a line on request:

- The cart, mini cart, drawer, checkout summary and their JSON show "Price on request" for that line
  and no totals (amounts are sent as 0). Nothing reveals the price.
- Checkout is a quote request, whichever button sends it, with no payment step. Placing it as an
  order is refused.
- The quote request keeps the line marked (`meta.on_request`). Until staff price it, the quote page
  and the "quote request received" email show "To be quoted" instead of prices and totals
  (`Order::awaitsPrices()`).
- In the quote editor a line whose product has no price starts empty ("Set a price"), and the quote
  can't be sent until it has one. Lines that only had hidden prices start from the catalog price.

`Catalog\PriceVisibility` answers it in code: `visible()` for the current visitor,
`visibleTo($user)` for anyone.

## Badges and the stock message

`commerce_product($entry)->badges` lists:

| Badge | When |
| --- | --- |
| `sale` | A variant's current price is below its compare-at price, or a flash sale runs (only while prices are visible) |
| `new` | Published within the last `catalog.new_badge_days` days (default 14; 0 turns it off) |
| `out_of_stock`, `backorder` | No active variant is in stock |
| `featured` | The product is featured |

Templates show them with `$product->hasBadge('sale')`. The stock message (`$product->stock`) follows
`catalog.show_stock` (`$product->stock['low']` is true while it shows a low count). For a product
with options each picker row (`$product->variants`) carries its own `stock_message` and `low_stock`,
worked out the same way with the variant's own low-stock threshold (no count when Show stock is
`never`), and `max`: the most one add can take, `max_qty` lowered to the stock left when stock is
tracked without backorders (a bundle: what its components make). `$product->orderMax($variant)`
gives the same number for the buy form's quantity. The price display of variable products follows `catalog.price_range`:
`range` (Rp10.000 – Rp25.000), `from` (From Rp10.000) or `min` (the lowest only).

## Categories, tags, brands and attributes

These are Sunrice taxonomies; assign terms in the entry editor.

- **Categories** are hierarchical. Filtering by a category includes its subcategories, and so do
  pricing rules and vouchers that target it.
- **Tags** and **brands** are flat.
- **Attribute taxonomies** (Settings → Store → Catalog) are the global options. A product has an
  attribute term when one of its active variants uses it.

**Term pages** are Sunrice's: `/products/category/{slug}`, `/products/tag/{slug}` and
`/brands/{slug}`. Without templates of your own, commerce's views render them as product listings.
The brands index `/brands` lists the brands and needs the **Brands** module. Publish the templates
to change them (see [templates.md](templates.md)).

## Listings and filters

`<x-commerce::products>` renders a product grid, and `<x-commerce::product-filter>` the filter form
(see [blade-components.md](blade-components.md)). Both read the query string:

| Parameter | Filter |
| --- | --- |
| `category`, `brand`, `tag` | Term slugs, several joined by commas: `brand=acme,nusa` |
| `color`, `size`, `material`… | Terms of an attribute taxonomy, named after it (`colors` → `color`): `color=oak,walnut` |
| `q` | Title, summary or SKU (up to 100 characters) |
| `min_price`, `max_price` | In whole currency units (`100000` is Rp100.000) |
| `in_stock`, `on_sale` | `1` to keep only those |
| `sort` | `featured` (default: featured first, then manual order, then newest), `newest`, `price`, `-price`, `best_selling`, `name` |

For example `/products/category/dining-chairs?brand=acme&color=oak,walnut&min_price=100000&in_stock=1&sort=price`.
While prices are hidden from the visitor, the price filter, the on-sale filter and price sorting are
ignored.

The filter shows facet counts for categories, brands, tags and attributes, each counted over the
other filters, plus the price bounds. Counts are cached for five minutes and refreshed when the
catalog changes.

### Filter addresses

One class reads and writes every filter address: `Catalog\FilterUrls`. The filter form (with and
without `commerce.js`), the active filter chips, page links, the sort, the grid and table views,
`ProductQuery::fromRequest()`, the facets, the product search count API, the shop and term pages
and the page cache all go through it, so the same filters always give the same address:

- Terms by **slug**, in the visitor's language. A slug from another language, a term's
  **former slug** (kept when an editor renames it), or an **id** still reads, and redirects to the
  current slug. A slug that holds the separator is written as its id.
- Each filter **once**, its values **sorted** and joined by the separator (`,`), in a fixed order:
  categories, brands, tags, attributes (in the store's order), price, stock, sale, sort. The other
  parameters follow as they came (`q`, `view`, `page`, `utm_*`, an extension's filters).
- **Old addresses** (`brand[]=14`, `attr[colors][]=18`, `category=5`), a form sent without
  JavaScript (`brand[]=acme&min_price=&sort=featured`), values out of order and unknown values
  **301-redirect** to the clean address on GET, keeping the other parameters. The redirect never
  points at an address that wouldn't read back as clean.

```php
use Sunrice\Commerce\Catalog\FilterState;
use Sunrice\Commerce\Catalog\FilterUrls;

$urls = app(FilterUrls::class);
$state = $urls->current();                                   // this request's filters (FilterState)
$urls->url($state->without('brands', $acme->id));            // a chip's remove link
$urls->url($state->withoutOther(['page']), $categoryUrl);    // the same filters on another category
$urls->url(new FilterState(terms: ['brands' => [$acme->id]], inStock: true), url('/products'));
// → https://shop.test/products?brand=acme&in_stock=1
$urls->param('colors');                                      // "color"
ProductQuery::fromState($urls->parse('brand=acme,nusa&color=oak'))->count();
```

Configure it in `config/commerce.php` under `catalog.filter_urls`:

| Key | Default | |
| --- | --- | --- |
| `slugs` | `true` | Terms by slug; `false` writes ids (`brand=14,15`) |
| `separator` | `,` | Between a filter's values. One character, not a letter, digit, `-` or `_` |
| `params` | `[]` | Parameter names by key: `category`, `brand`, `tag`, `min_price`, `max_price`, `in_stock`, `on_sale`, `sort`, or an attribute taxonomy's handle. `['in_stock' => 'stock', 'colors' => 'colour']`. The old names still read and redirect |
| `redirect` | `true` | 301 old and untidy addresses to the clean one |
| `noindex_from` | `2` | From how many filter values a listing is `noindex, follow` (`0`: never) |
| `indexable` | `[]` | Keys (`brand`, an attribute's handle) whose single-value pages stay indexable |

An attribute filter is named after its taxonomy's handle in the singular (`colors` → `color`,
`product_materials` → `product-material`); when that name is taken by another filter or by `q`,
`page`, `view` or `attr`, its dashed handle, then `attr-` and its handle.

To adjust what is written, add a closure in a service provider. It gets parameter name => values
(unencoded) and the state, and returns them. What it writes must read back the same, or old
addresses aren't redirected to it:

```php
app(FilterUrls::class)->customize(function (array $query, FilterState $state): array {
    unset($query['sort']);   // never carry the sort in links

    return $query;
});
```

**Search engines.** A listing's canonical is its own address without filters (the CMS's rule), so
filtered views aren't indexed as copies. With `noindex_from` filter values or more (by default two:
`?brand=acme&color=oak`, or `?brand=acme,nusa`), the page also gets `X-Robots-Tag: noindex, follow`
(and `<meta name="robots" content="noindex">` in Commerce's layout), so crawlers follow its links
but leave the combination out. A single value of an `indexable` filter (`'indexable' => ['brand']`,
`?brand=acme`) is left indexable, with a `Link: <…?brand=acme>; rel="canonical"` header. The HTML
`<link rel="canonical">` comes from `<x-sunrice-cms::seo>`, which can't be told another address yet,
so check that both agree before turning `indexable` on.

**Page cache.** The filter parameters (and `view`) join `sunrice-cms.cache.query`, so a filtered
listing is kept apart from the unfiltered one, and only its clean address is kept.

**Path segments.** Filters stay in the query string. Addresses like
`/products/category/dining-chairs/color/oak` would need routes inside the CMS's term pages, which
Sunrice owns, so they aren't offered.

### Term page addresses

The term pages' paths are Sunrice's, not Commerce's. Commerce's structure gives the shared pages
`/products/category/{slug}`, `/products/tag/{slug}` and `/brands/{slug}`. A store whose products
collection has its own term pages (Structure → Taxonomies → *Product categories* → Collections →
*Products* → **Term pages**) gets them under the collection: `{listing}/{handle}/{slug}`, which is
`/products/product-categories/dining-chairs` by default. Set that collection's **Term page URL** to
`/products/category/{slug}`, or `/{slug}` for `/dining-chairs` (each language can have its own).
Sunrice doesn't redirect a collection's former term page URLs, so add a wildcard redirect under
Structure → Redirects (`/products/product-categories/*` → `/products/category/*`) when you change it.

In PHP, use `Catalog\ProductQuery`:

```php
use Sunrice\Commerce\Catalog\ProductQuery;

$entries = ProductQuery::make()->category('shirts')->inStock()->sort('price')->paginate(24);
$facets = ProductQuery::fromRequest($request)->facets();
```

Listings load prices, stock and sale data in bulk, so a page costs the same number of queries
whatever its size.

## Wishlist and compare

**Wishlist** (`wishlist` module): a heart button (`<x-commerce::wishlist-button :entry="$entry" />`)
on cards and the product page, and a page at `/wishlist`.

- Guests' wishlists are kept by a cookie (`commerce_wishlist`) and merge into the account at sign-in.
- Up to 200 items. The page has add-to-cart buttons.
- Customers can share a read-only link (`/wishlist/shared/{token}`).
- **Sorting** (since 0.6.22): the page and the shared page list the newest added first, and a
  sort above the products (with two or more saved) offers `?sort=` `recent` (Recently added),
  `oldest`, `price`, `-price` (low to high, high to low), `name` (A–Z) and `available` (in
  stock first). An unknown value falls back to the default, `commerce.wishlist.default_sort`
  (`COMMERCE_WISHLIST_DEFAULT_SORT`, `recent`); price sorts disappear while prices are hidden.
  Price is what the shopper pays now (flash sales and pricing rules included): the saved
  variant's price, else the product's from-price; products without a price come last. Added
  order and availability are sorted in SQL; price and name come from the product views and
  titles the page loads anyway, so sorting adds no query per product. Items keep the time they
  were saved when a guest wishlist merges into an account. In code:
  `app(\Sunrice\Commerce\Wishlist\WishlistProducts::class)->get($wishlist, 'price')`.

**Compare** (`compare` module): `<x-commerce::compare-button :entry="$entry" />` and a page at
`/compare`.

- Up to `catalog.compare_max` products (default 4, from 2 to 6), kept in the session, so it works for
  guests.
- The page lists image, price, stock and the product's specifications matched by label, plus the
  fields chosen in `catalog.compare_fields` (`sku`, `brand`, `categories`, `stock`, `weight`,
  `dimensions`, `attributes`, `excerpt`).

Both pages are `noindex`.

## Continue shopping

In Settings → Store → Catalog, **Continue shopping** sets one destination for Compare, Wishlist,
Cart and order confirmation. **Automatic** uses the first available catalog listing in the
shopper’s language. Without one, it uses that language’s homepage. **Choose a page** can point to
a CMS page or collection listing. If the chosen page becomes unavailable, the button uses
the automatic destination.

## Reviews

**Reviews** (`reviews` module, on by default): verified buyers rate a product from 1 to 5 stars and
write a review on its page (`<x-commerce::reviews :entry="$entry" />`).

- Buyers must sign in and have a paid order for that product in Processing or Completed status.
  Writing again replaces the buyer's existing review and applies the approval setting again.
- Settings → Store → Catalog → Reviews → **Reviews show** (`catalog.reviews_approval`) controls publication
  after approval (`manual`) or immediately (`none`). Existing `buyers` values still publish immediately.
- Settings → Store → Catalog → Reviews → **Reviews shown on the product page**
  (`catalog.reviews_on_product`, 1–50, default 5): the product page shows that many of the newest
  approved reviews. With more, "See all reviews (23)" links to the reviews page
  (`/reviews/{product}`, 10 a page, `noindex, follow`) and, with `commerce.js`, opens them in a
  dialog with Previous and Next (`storefront.reviews_dialog`). The rating summary always counts them all.
- Staff with `commerce.reviews.manage` can record a review from a buyer in Shop → Products → Reviews.
  Enter the paid order number and select its product. The system takes the buyer identity from the
  order. Staff can edit the rating, title, text, reply and status, or delete a review.
- The Reviews list's search finds the reviewer's name or email, the review's title or text, and the
  product: its title (any language), a variant's SKU or name. `?product=<id>` (a `commerce_products`
  id, also `filters[product]`) opens the list for one product, shown as a removable
  "Product: Senja Sofa ×" chip that **Clear** removes too; it combines with the search and the other
  filters. The product editor links there as **Reviews (n)** when the product has reviews.
- The storefront form has a honeypot and takes 5 reviews an hour from an address.
- Approved reviews make the product's rating (`commerce_products.rating_count` and
  `rating_average`), shown on cards, under the product's title and in its JSON-LD
  (`aggregateRating`).
- When a customer is anonymised, their reviews stay without their name, email and address; review
  IP addresses are pruned with the others (`commerce.privacy.ip_retention_days`).
- `Reviews\Events\ReviewSubmitted` fires for storefront submissions. Staff changes are recorded in the activity log.

## Product feeds

**Product feeds** (`product_feeds` module, off by default): `/feeds/products.xml` lists the catalog
for Google Merchant Center and Meta (Facebook and Instagram) catalogs, in Google's RSS 2.0 format
with `g:` fields. The Store health page shows its address.

- One item per active variant of every live product that can be added to the cart with its price
  shown, as a guest sees the store; nothing when prices are hidden. `g:id` is `V` and the variant's
  id (never the SKU, so two items can't share one); a variable product's variants share
  `g:item_group_id` and their titles name the variant.
- `g:price` is the regular price as the store shows it (before flash sales and pricing rules, the
  compare-at price when higher) and `g:sale_price` the price the product page shows, when lower; `g:availability` is `in_stock`, `out_of_stock` or
  `backorder`; also `g:link` (a variable product's variant links with `?variant=<uid>`, and the
  product page opens on that variant), `g:image_link` (the variant's image, else the first of the gallery),
  `g:description` (the excerpt), `g:brand`, `g:shipping_weight`, `g:condition` (`new`) and
  `g:identifier_exists` (`no`).
- Built 100 products at a time and kept an hour, or until something it shows changes (a product
  synced, published or removed, any stock change, prices, store settings, a flash sale's cap);
  30 requests a minute per address. A bundle without its own weight gets its components' weight.

## The projection

On `EntryPublished` for an entry of a product collection, `Catalog\ProductProjector` copies the live
Product data into the commerce tables (`commerce_products`, `commerce_variants`, options, tiers,
bundle items, download files):

- It validates the value with the same rules as the editor.
- It skips the work when nothing changed since the last successful sync.
- Rows are updated in place by their ids, so carts and orders keep pointing at them. Variants
  removed from the product are soft-deleted and come back if they reappear.
- Stock is set only once (`initial_stock`, as an `initial` movement).
- It refreshes the listing index: lowest and highest current price (flash sales included), regular
  prices, on sale and in stock.

If the value can't be applied (for example a SKU taken by another product meanwhile), the projection
never throws. The product is marked failed with the reason: it can't be bought, the product editor
and Shop → Products show the error, and `Catalog\Events\ProductSyncFailed` is dispatched. A
successful sync dispatches `ProductSynced`.

Unpublishing and trashing change nothing in the tables: Sunrice decides what can be bought. When an
entry is deleted for good, its variants are soft-deleted and the product is marked removed, so old
orders keep their references.

Re-project by hand:

```bash
php artisan commerce:sync-products                 # every published product entry
php artisan commerce:sync-products --entry=12 --entry=15
php artisan commerce:sync-products --force         # even when unchanged
```

It prints each failure and exits with an error code when any failed.

## Admin pages

- **Shop → Products** lists products with image, title, type, SKU, price range, stock, status (from
  Sunrice) and categories; filters by type, stock status, category, brand, published state and
  failed sync;
  searches title and SKU; bulk actions mark featured, unmark featured, and set the stock status.
  Opening a product goes to Sunrice's entry editor.
- **Export CSV / Import CSV** on Shop → Products: export requires `commerce.products.export` and
  access to view the product collection. It includes internal costs and has one row per variant of the
  products the user may see, bundles left out. The export, the template and the import share one
  column set, `ProductCsv::COLUMNS`: `sku`, `product`, `category`, `option1`, `value1`, `option2`,
  `value2`, `option3`, `value3`, `price`, `compare_at_price`, `cost`, `stock`, `weight`, `active`,
  `description`, `images`. The export fills each variant's option names and values (taxonomy
  values by their term's title) and leaves `category`, `description` and `images` blank. An import matches rows by SKU and changes
  `price`, `compare_at_price`, `cost`, `stock`, `weight` and `active`: a blank cell keeps the value,
  amounts are in the store's currency with a dot for decimals, 0 clears a compare-at price or cost,
  `stock` sets a tracked variant's quantity to 0 or more (a movement with the reason "import"; only
  with `commerce.inventory.adjust` and the inventory module on, both checked again on **Apply**).
  Amounts above the product price limit are refused. Rows are exported in the order the variants
  were created. The import shows every change and every row it can't use (unknown
  SKU, a SKU on two rows, a product the user may not edit, a bad value, a compare-at price not
  above the price) before **Apply**; a cell the export wrote with a leading apostrophe (so a
  spreadsheet doesn't read `-2` as a formula) is read without it; the changes go into the
  product field's live value and its draft, as the bulk actions do. Up to 5,000 rows.
  Apply compares the current values with the preview under a database lock. If a regular order,
  stock adjustment, or another edit changes a value after the preview, the affected row is skipped
  and the import page explains which SKU needs a fresh preview.
- **Download the template** on the import page (`GET /admin/commerce/products/import/template`, same
  access as the import page, no store data in it) is a CSV with every column and two example
  products: a simple one and a T-shirt in two colors × two sizes with a two-paragraph description,
  filed under the store's first category (blank if there is none). Example prices look like real
  ones in the store's currency (150000 with 0 decimals, 15.00 with 2); `images` is left blank, so the
  unchanged file previews cleanly with **Create products** ticked. An export with no products still
  has its header row. The page itself says one line (template or export, matched by SKU, blank
  cells keep the value, up to 5,000 rows); a closed **Columns** list
  (`ProductCsv::columnNotes()`) explains each column.
- **Creating products by import**: with **Create products for new SKUs** ticked (for users who
  may create products), a row whose SKU no product has and that names a `product` is a new
  product. Rows with the same `product` are one product, one variant per row, told apart by up to
  three options: `option1`/`value1` … `option3`/`value3` (e.g. Warna Hitam/Putih × Ukuran S/M = 4
  rows, one product with 2 options and 4 variants). Older files still work: `option`/`variant`
  read as `option1`/`value1`, and a first value without a name is a Size. One row without values
  is a simple product. The preview refuses the same value combination twice, a row missing a
  value its product's other rows have, option names that differ between a product's rows, a
  fourth option, and two different descriptions or image lists for one product; when one row of
  a new product is refused this way, its other rows are too, so a product is never created with
  half its variants. `price` is required; `compare_at_price`, `cost`, `weight`, `stock` (a tracked
  variant's starting stock) and `active` are used as for updates, and `category` files the
  product under a category by its name or slug.
  - `description` (new products only, on any one row of the product): plain text, a blank line
    starts a paragraph. It goes into the products blueprint's description field
    (`commerce.catalog.description_field`, default `description`): as `<p>` paragraphs (line
    breaks as `<br>`, typed HTML kept as text) for a rich text field, as typed for a textarea.
  - `images` (new products only): file names or ids of files already in Media, separated by `|`;
    the first is the main photo. They go into the blueprint's product gallery field (the first
    `commerce_gallery` field, else a multiple media field called `gallery`). The preview refuses a
    name no file has ("upload it to Media first"), a name two files share ("use the media id"), a
    file that isn't an image and web addresses (the import doesn't download photos).
  - Updates by SKU ignore every column they don't change (`product`, the options, `category`,
    `description`, `images`).
  New products are drafts unless **Publish new products** is ticked; a draft's SKUs reach the
  store when it's published.
- **The Product data field** has tabs: General, Variants (variable products), Bundle (bundles),
  Inventory, Shipping (when it requires shipping), Bulk prices and Digital (when downloadable).
  Extensions add tabs with `api.registerProductTab()` (see
  [extending.md](extending.md#admin-javascript)).
- **Shop → Inventory** lists the variants (bundles excluded) with their stock, filters low, out of
  stock and untracked, and adjusts stock inline with a reason.
- **Shop → Products → Reviews** lists reviews with their product, rating and status; filters by
  status, rating and verified purchase; searches the reviewer and text; bulk actions approve, reject
  and delete. Opening a review shows what was written and sets its status and the store's reply.
