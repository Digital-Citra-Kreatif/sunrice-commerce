# Blade components

Commerce's Blade components put store blocks into any template: a product's buy box on a landing
page, a product grid on the home page, the mini cart in your header. They hold the logic only. The
markup is in a partial, found app first like every store view, so a published
`resources/views/commerce/partials/…` copy changes the component everywhere (see
[templates.md](templates.md#publishing-templates)).

```blade
<x-commerce::products category="shirts" sort="newest" :limit="8" :paginate="false" />
```

Pass strings as plain attributes and everything else (booleans, numbers, models) with a colon.
Constructor arguments in camelCase are kebab-case attributes: `onSale` is `on-sale`.

## Contents

- [Overview](#overview)
- [`commerce::slot`](#commerceslot)
- [`commerce::product`](#commerceproduct)
- [`commerce::price`](#commerceprice)
- [`commerce::product-gallery`](#commerceproduct-gallery)
- [`commerce::product-card`](#commerceproduct-card)
- [`commerce::products`](#commerceproducts)
- [`commerce::product-filter`](#commerceproduct-filter)
- [`commerce::flash-sale`](#commerceflash-sale)
- [`commerce::vouchers`](#commercevouchers)
- [`commerce::cart`](#commercecart)
- [`commerce::mini-cart`](#commercemini-cart)
- [`commerce::free-shipping-progress`](#commercefree-shipping-progress)
- [`commerce::discount-progress`](#commercediscount-progress)
- [`commerce::bottom-nav`](#commercebottom-nav)
- [`commerce::mega-menu`](#commercemega-menu)
- [`commerce::wishlist-button`](#commercewishlist-button)
- [`commerce::compare-button`](#commercecompare-button)
- [`commerce::reviews`](#commercereviews)
- [`commerce::deferred`](#commercedeferred)
- [`commerce::whatsapp`](#commercewhatsapp)
- [`@commerceFeature`](#commercefeature)

## Overview

| Component | Attributes | Renders | Shows nothing when |
| --- | --- | --- | --- |
| `<x-commerce::slot>` | `name`, any others | Partials registered for the slot | Nothing is registered |
| `<x-commerce::product>` | `entry` | `partials.buy` | The entry has no product |
| `<x-commerce::price>` | `entry` or `product`, `price-display` | `partials.price` | No product |
| `<x-commerce::product-gallery>` | `entry` | `partials.product-gallery` | — (no photos: only the video, if any) |
| `<x-commerce::product-card>` | `entry` | `partials.product-card` | No product |
| `<x-commerce::products>` | `category`, `brand`, `tag`, `sort`, `featured`, `on-sale`, `limit`, `paginate`, `filters`, `query`, `table`, `pagination`, `listing` | `partials.products` | — (an empty message) |
| `<x-commerce::product-filter>` | `query`, `without`, `sort`, `open`, `instant` | `partials.filters` | — |
| `<x-commerce::flash-sale>` | `slug`, `limit`, `upcoming` | `partials.flash-sale` | `flash_sales` is off, or no sale runs (and, with `upcoming`, none is announced) |
| `<x-commerce::vouchers>` | `entry` or `product`, `compact`, `limit` | `partials.vouchers` | `vouchers` is off, or the visitor can use no listed voucher on the product |
| `<x-commerce::cart>` | `cart` | `partials.cart` | `cart` is off |
| `<x-commerce::mini-cart>` | `drawer` | `partials.mini-cart` | `cart` is off |
| `<x-commerce::free-shipping-progress>` | `cart` | `partials.free-shipping-progress` | No free-shipping rule applies, `shipping` is off, nothing in the cart ships, or a price is on request |
| `<x-commerce::discount-progress>` | `cart` | `partials.discount-progress` | No automatic discount or spend tier to reach, `vouchers` is off, or `storefront.discount_progress.cart` is `false` |
| `<x-commerce::bottom-nav>` | `items` | `partials.bottom-nav` | No item is available, or `storefront.bottom_nav.enabled` is `false` |
| `<x-commerce::mega-menu>` | `items`, `source`, `menu`, `roots`, `exclude`, `plain`, `depth`, `limit`, `order`, `hide-empty`, `counts`, `images`, `shop-all`, `query`, `layout`, `columns`, `interactive`, `label`, `id` | `partials.mega-menu.menu` | `commerce.storefront.mega_menu.enabled` is off, or there is nothing to show |
| `<x-commerce::mega-menu.panel>` | `item`, `id` | `partials.mega-menu.panel` | The item has no children |
| `<x-commerce::wishlist-button>` | `entry` | `partials.wishlist-button` | `wishlist` is off, or no product |
| `<x-commerce::compare-button>` | `entry` | `partials.compare-button` | `compare` is off, or no product |
| `<x-commerce::reviews>` | `entry` | `partials.reviews` | `reviews` is off, or no product |
| `<x-commerce::whatsapp>` | `entry`, `variant`, `label`, `position`, `message`, `query` | `partials.whatsapp` (Sunrice CMS's `<x-sunrice-cms::whatsapp>`) | No WhatsApp number (the store's or the site's) |

"No product" means the entry isn't a synced product of a product collection
([catalog.md](catalog.md)).

## commerce::slot

Renders the partials extensions registered for a slot, in order. Every attribute except `name` is
passed to each partial as a variable.

| Attribute | Type | Default | |
| --- | --- | --- | --- |
| `name` | string | required | The slot name |
| anything else | mixed | — | Variables for the partials |

```blade
<x-commerce::slot name="product.after_add_to_cart" :entry="$entry" />
```

The slots the templates render, and their variables, are listed in
[extending.md](extending.md#storefront-slots). You can add your own slot names to your templates;
extensions register partials for them with `Commerce::registerStorefrontSlot()`.

## commerce::product

The buying block of a product, as on the product page:

- badges and the price;
- the flash sale block (`partials.flash-block`: its badge or name, the countdown, sold · left, the per-customer limit; "Starts in" and Remind me for an announced sale);
- the bulk price table;
- for products sold by cart: the add-to-cart form with the variant picker and quantity (minimum,
  step and maximum from the variant), and the add button, or "Sign in to see prices";
- otherwise the call to action: WhatsApp, external shop links or an inquiry;
- the stock line and the SKU (simple products).

| Attribute | Type | Default | |
| --- | --- | --- | --- |
| `entry` | `Sunrice\Cms\Models\Entry` | required | The product entry |

```blade
<x-commerce::product :entry="$entry" />
```

In the partial, `$entry` is the entry and `$product` its [ProductView](helpers.md#productview).
The form posts to the cart without JavaScript; with `commerce.js` it adds by AJAX
([templates.md](templates.md#theme-assets)).

## commerce::price

The product's price: the sale price with the compare-at price struck through, a range or "from"
price for variable products, and the tax suffix. When prices are hidden it shows "Sign in to see
prices" (linked to sign-in) or "Price on request".

| Attribute | Type | Default | |
| --- | --- | --- | --- |
| `entry` | `?Sunrice\Cms\Models\Entry` | `null` | The product entry |
| `product` | `?ProductView` | `null` | A product view you already have; wins over `entry` |
| `price-display` | `?string` | `null` | `range` or `from` for a product whose variants cost different amounts; `null` follows the store setting |

```blade
<x-commerce::price :entry="$entry" />
<x-commerce::price :entry="$entry" price-display="from" />   {{-- From Rp99.000 / Mulai dari Rp99.000 --}}

@php($product = commerce_product($entry))
<x-commerce::price :product="$product" />
```

The store setting **Catalog → Price of variable products** (`catalog.price_range`: `range`, `from`
or `min`) sets the default everywhere. Product cards can differ: set
`commerce.storefront.card_price` to `from` to show "From Rp99.000" on cards while the product
page keeps the range, or to `range` for the reverse. The default, `null`, follows the setting, so
existing stores keep the range. `ProductView::priceLabel('from')` gives the same text in your own
markup.

## commerce::product-gallery

The product page's gallery: the photos in order, then each variant photo not already in the
gallery, with thumbnails, arrows, the "2 / 5" counter (`commerce.storefront.gallery_counter`), the
`product.gallery_stage` slot, the lightbox (a native scroll-snap track of the full-size photos, with its own "2 / 5" counter) and the product video. With `commerce.js` it moves to a
variant's photo when the shopper picks that variant in the same `.commerce-product`.

| Attribute | Type | Default | |
| --- | --- | --- | --- |
| `entry` | `Sunrice\Cms\Models\EntryTranslation` | required | The product entry, as CMS templates get it |

Use it to change where the gallery sits without copying `partials.product-gallery`, for example in
the theme's product template:

```blade
<article class="commerce-product my-product">
    <div class="my-product__media"><x-commerce::product-gallery :entry="$entry" /></div>
    <div class="commerce-product__summary">
        <h1 class="commerce-product__title">{{ $entry->title }}</h1>
        <x-commerce::product :entry="$entry" />
    </div>
</article>
```

Keep the gallery and the buying block inside one `.commerce-product` so variant photos and the buy
bar work. The partial gets `$entry`, `$gallery` (Media), `$variantImages` (variant id => photo
index) and `$content` ([product content](templates.md#product-information-and-size-guide)). The
same photo list is `Sunrice\Commerce\Catalog\ProductGallery::forEntry($entry, $product)`. Hooks
and events are in [theming.md](theming.md#gallery).

## commerce::product-card

One product as listings show it: the photo (the second on hover), colour swatches and sizes,
badges, title, price (`commerce.storefront.card_price`), rating and the wishlist heart. Use it for
a grid or carousel of your own.

| Attribute | Type | Default | |
| --- | --- | --- | --- |
| `entry` | `Sunrice\Cms\Models\EntryTranslation` | required | The product entry |

```blade
<div class="commerce-grid my-carousel">
    @foreach ($entries as $entry)
        <x-commerce::product-card :entry="$entry" />
    @endforeach
</div>
```

It renders `partials.product-card`, the same card as `<x-commerce::products>`, so restyling
`.commerce-card` ([stable classes](theming.md#product-cards-and-grids)) changes both. Load a
listing's entries with `ProductQuery` so the cards add no queries
([catalog.md](catalog.md)).

## commerce::products

A grid of product cards (`partials.product-card`: image, title, badges, price) with pagination.

| Attribute | Type | Default | |
| --- | --- | --- | --- |
| `category` | `?string` | `null` | A category slug or id; its child categories are included |
| `brand` | `?string` | `null` | A brand slug or id |
| `tag` | `?string` | `null` | A tag slug or id |
| `sort` | `?string` | `null` | `featured`, `newest`, `price`, `-price`, `best_selling` or `name`; a `sort` in the query string wins |
| `featured` | bool | `false` | Only featured products |
| `on-sale` | bool | `false` | Only products on sale (also `?on_sale=1`) |
| `limit` | int | `24` | Products per page |
| `paginate` | bool | `true` | Read filters from the query string and show page links |
| `filters` | bool | `false` | Show `<x-commerce::product-filter>` above the grid |
| `query` | `?ProductQuery` | `null` | A query you built; the attributes above are added to it |
| `table` | bool | `false` | The list view (`partials.product-table`, rich rows since 0.6.86), with numbered pages |
| `pagination` | `?string` | `null` | How the grid goes past page 1: `infinite`, `load_more` or `pages`; `null`: the resolvers and `storefront.listing_pagination` decide ([listing-pagination.md](listing-pagination.md)) |
| `listing` | `?string` | `null` | The kind of listing the pagination resolvers see (`shop`, `category`, `brand`, `tag`, `search`…); `null`: read from the page |

With `paginate` (the default), the grid starts from the query string, so the filter form, sorting
and page links work. Past the first page it loads more products as the shopper scrolls (infinite
scroll, the default), with a Load more button, or as numbered pages, always on top of real `?page=N`
links ([listing-pagination.md](listing-pagination.md)). Without it, the grid ignores the query string's filters and shows the first
`limit` products, for blocks such as "New arrivals". It shows "No products found" when nothing
matches.

```blade
{{-- A shop page with filters --}}
<x-commerce::products :filters="true" />

{{-- A home page block --}}
<x-commerce::products :featured="true" :limit="4" :paginate="false" />
<x-commerce::products brand="acme" sort="best_selling" :limit="8" :paginate="false" />

{{-- A grid with a Load more button, whatever the store's default --}}
<x-commerce::products category="chairs" :limit="12" pagination="load_more" />
```

To share one query with the filter form, build it once and pass it to both, as the category, brand
and tag templates do:

```blade
@php($query = \Sunrice\Commerce\Catalog\ProductQuery::fromRequest(request())->category($term->id))
<x-commerce::product-filter :query="$query" without="category" />
<x-commerce::products :query="$query" />
```

The partial gets `$products` (a paginator of product entries), `$query`, `$limit`, `$paginate`
and `$filters`. Listings load prices, stock and sale data in bulk, so the number of queries doesn't
grow with the page size. See [catalog.md](catalog.md) for search and listing rules.

## commerce::product-filter

The filter form: a GET form on the current page that works without JavaScript.

- One section per facet, with counts: categories, brands, tags and the attribute taxonomies chosen
  in the catalog settings. Colour terms with a `swatch` are swatches (one column in a narrow
  sidebar, two in the drawer). Other attribute sets of up to 12 short options (sizes, seats) are
  one-line chips with a small count ("2-Seater 4"), filled with a check when selected; longer sets
  are a checkbox list.
- Minimum and maximum price, in the currency's main unit (only while prices are visible).
- Availability: in stock, and on sale (only while prices are visible).
- The sort select (price sorts only while prices are visible), unless `:sort="false"`.
- Clear all (keeps the search, the table view and a sort that isn't in the form) and Apply
  ("Apply"; "Show 12 products" in the small-screen drawer).
- The search text (`q`) is kept.

Every section is a `<details>` accordion with `data-commerce-filter-section` (`category`, `brand`,
`color`, `price`, `availability`…). The first `open` sections start open, and any with a
filter in use. With `commerce.js`:

- **Wide screens** (1024px and up): the form is a sticky column that scrolls on its own, without
  a "Filter" heading (it stays for screen readers). With `instant` a change applies at once, the
  listing updates in place and focus stays on the control; the Apply button is hidden.
- **Small screens**: the form is a drawer (`commerce.storefront.filters.drawer_side`) with its
  heading and close button, Clear all and a "Show 12 products" button. Each change counts the
  products it would show; Show applies it, or just closes the drawer when nothing changed.
- Open and closed sections are kept for the session (`sessionStorage`), across updates and pages.

| Attribute | Type | Default | |
| --- | --- | --- | --- |
| `query` | `?ProductQuery` | the current request's | The query whose facets to show |
| `without` | string | `''` | Leave out one facet: `category`, `brand`, `tag` or an attribute's parameter (`color`) |
| `sort` | bool | `true` | Include the sort select. The listing puts it in its toolbar instead |
| `open` | `?int` | `commerce.storefront.filters.open_sections` (3) | How many sections start open |
| `instant` | `?bool` | `commerce.storefront.filters.instant` (`true`) | Apply changes at once on wide screens |

```blade
<x-commerce::product-filter without="brand" :open="2" />
```

Content between the tags leads the panel, before the facets: category links, a note. Use the
same section markup so it looks and behaves like the others (and is remembered):

```blade
<x-commerce::product-filter :query="$query" without="category">
    <details class="commerce-filters__group" data-commerce-filter-section="rooms" open>
        <summary>Category</summary>
        <nav class="commerce-filters__links" aria-label="Categories">
            @foreach ($rooms as $room)
                <a href="{{ $room['url'] }}" @if ($room['active']) aria-current="page" @endif>{{ $room['label'] }}</a>
            @endforeach
        </nav>
    </details>
</x-commerce::product-filter>
```

To add to every listing's panel without overriding a template, register a view on the
`filters.start` or `filters.end` [storefront slot](extending.md#storefront-slots).

A sort select elsewhere on the page can join the form with `form="commerce-filters"`, as the
listing toolbar's does: it is sent with the filters, and with `data-commerce-sort` it applies as
soon as it changes.

The listing's address is the clean one (`/products?category=shoes&color=oak,walnut&sort=-price`,
see [Filter addresses](catalog.md#filter-addresses)): `commerce.js` writes it from the form, and
without JavaScript the form sends `category[]`, `brand[]`, `color[]`… (term slugs), `min_price`,
`max_price`, `in_stock`, `on_sale` and `sort`, which redirect to it. In the partial: `$facets`
(`terms` per taxonomy, each `{id, name, slug, count, selected}`, and `price` `{min, max}` or null),
`$titles` (taxonomy titles), `$prices` (whether prices are visible), `$without`,
`$param($taxonomy)` (the query-string name of a taxonomy or filter), `$value($term)` (a term's value,
its slug), `$isAttribute($taxonomy)`, `$leavesOut($taxonomy)`, `$state` (the address's
`FilterState`) and `$urls` (`FilterUrls`).

## commerce::flash-sale

The running flash sale with its countdown and products, linking to its page. Nothing while the
`flash_sales` feature is off or no sale runs.

| Attribute | Type | Default | |
| --- | --- | --- | --- |
| `slug` | `?string` | `null` | A particular sale; without it, the running sale that ends first |
| `limit` | int | `8` | How many products to show |
| `upcoming` | bool | `false` | 0.6.43: with no sale running, the next sale announced before it starts ("Starts in" and "Remind me") |

```blade
<x-commerce::flash-sale />
<x-commerce::flash-sale slug="payday" :limit="4" />
{{-- A home page section that is never empty between sales: --}}
<x-commerce::flash-sale :upcoming="true" :limit="4" />
```

The countdown shows only when the sale has it on; at zero the words change ("Sale ended", "On now")
and a kept copy of the page expires that second, so the next visitor gets the new state. The partial
gets `$sale` (`$sale->starts_at->isFuture()` for an announced one), `$products` (product entries) and
`$limit`. See [pricing.md](pricing.md#flash-sales) for flash sales and countdowns.

## commerce::vouchers

The store vouchers a shopper can use on a product ("Store vouchers" / "Voucher Toko"): a row of
compact badges such as "Diskon Rp10RB" or "Gratis Ongkir Min. Rp100RB". A badge is a button that
opens a dialog (the native `<x-commerce::dialog>`) with every listed voucher's name, terms,
conditions, minimum spend, end date, and its code with a **Use** ("Pakai") button. No line says how
a voucher is used (0.6.93: the "Applied automatically…" / "Enter the code…" lines and
`Vouchers::how()` are gone; `how()` stays as a deprecated no-op returning `''` for theme copies of
the 0.6.90 partial).

**Use** is a form (`data-commerce-voucher-use`) posting the code with `use=1` to the cart's voucher
route (`commerce.cart.voucher`, `CartController::useVoucher()`, `Cart\Actions\UseVoucher`). The
code goes on the shopper's cart, created when there is none (as adding to it does): applied at once
when the cart qualifies, otherwise kept on it and applied by itself once the order does (minimum
spend reached, items added, signed in); meanwhile the cart shows it as a pending chip with the
reason, like a code that stopped applying ([pricing.md](pricing.md#vouchers-applied-automatically)).
Using a code the shopper removed earlier takes it off `vouchers_declined`. Only a refusal no cart
change can fix (used up, once per customer, not for this account, expired: `VoucherLinks::FINAL`) is
an error; only listed codes are accepted. commerce.js sends it in the background: the button
becomes **Used** ("Dipakai"), disabled, and its `role=status` line says "Code X added to your
cart." (`storefront.vouchers.used_status`) for screen readers; a refusal shows under the code.
Without JavaScript (or when the request fails) the form posts and the shopper is sent back to the
product page with the same words as the page's message.

A code already on the cart (typed, kept by Use, or applied for the shopper) renders as **Used** from
the start (`$used($code)` in the partial). That is read only where the details render (the deferred
part, or in place), and the full-page cache never keeps or serves pages for visitors with a cart
(`Storefront\PageCache::personal()`), so the answer is the visitor's own; without a cart nothing is
used, the same for everyone. The form's CSRF token is swapped per visitor in kept pages
(responsecache's `CsrfTokenReplacer`).

The details are a deferred part on product pages (0.6.89); without JavaScript nothing loads them, so
commerce.css hides the empty "Voucher details" disclosure (`@media (scripting: none)`, 0.6.90) and
the badges still show each offer. With the deferred-sections pattern off, or right after a form post,
they render in place and the disclosure stays.

| Attribute | Type | Default | |
| --- | --- | --- | --- |
| `entry` | `?Sunrice\Cms\Models\Entry` | `null` | The product entry |
| `product` | `?ProductView` | `null` | A product view you already have; wins over `entry` |
| `compact` | bool | `false` | For product cards: badges only, linking to the product, no dialog |
| `limit` | `?int` | all; on cards Settings → Catalog → **Vouchers per product card** (2) | Badges shown before "+N" |

```blade
<x-commerce::vouchers :entry="$entry" />

{{-- In a product card --}}
<x-commerce::vouchers :product="commerce_product($entry)" :compact="true" :limit="3" />
```

A voucher is listed when **Show on product pages** is on in Shop → Vouchers, it is active and
running with uses left, it applies to the product (its **Only for**, **Except**, Buy X get Y
targets, and **Not for items already on sale**), and the current shopper can use it (its customer
rule and per-customer limit). Products whose prices are hidden or that aren't sold by cart list
none. See [pricing.md](pricing.md#store-vouchers-on-product-pages) for the rules, caching and
labels.

Where it shows by default:

- **Product pages**: in the storefront slot `commerce.storefront.vouchers_slot`
  (`product.after_price`, right below the price in the buying block), while Settings → Catalog →
  **Show store vouchers** is "On product pages" (the default) or "… and product cards". Set the
  config to another slot, for example `product.after_summary`, or to `null` and place the
  component in your own template.
- **Product cards**: the compact badges below the price, only with "On product pages and product
  cards" (off by default).

The partial gets `$vouchers` (`Promotions\Vouchers\StoreVoucher` objects with `label()`,
`minimum()`, `text()`, `conditions()`, `expiry()`, `code`, `name`, `terms`, `type`), `$product`,
`$compact`, `$limit` and `$id`. Style it with `.commerce-vouchers`, `.commerce-voucher-badge`
(modifier per type, such as `--free_shipping`; `__label`, `__min`), `.commerce-voucher` in the
dialog and the `--commerce-voucher` and `--commerce-voucher-shipping` colours; keep
`data-commerce-dialog-open`, `data-commerce-voucher-open` and the Use form's `data-commerce-voucher-use`
(its `button[type=submit]` with `data-used`, and `[data-commerce-voucher-status]`).

## commerce::cart

The cart page's body: lines with quantity and remove buttons, the order summary (the voucher block
while `vouchers` is on, the free-shipping progress, totals and the checkout button) and up to four
cross-sells. It renders the `cart.after_items`, `cart.summary_before_totals` and
`cart.totals_after` slots.

| Attribute | Type | Default | |
| --- | --- | --- | --- |
| `cart` | `?Sunrice\Commerce\Cart\CartView` | the visitor's cart | The cart to show |

```blade
<x-commerce::cart />
```

The forms post to the cart routes and come back with a message. See [checkout.md](checkout.md).

Line prices are before order discounts: a voucher is a row of the totals, not a lower line price.
A line is struck through from its regular price only when the product itself costs less (a sale
price or a flash sale). The product name links to the product page with the line's variant chosen
(`?variant=`).

**Vouchers in the order summary.** The summary's voucher block (`cart.vouchers`,
`#cart-vouchers`) has the code field and each applied code as a chip with what it takes off
("FURNI10 -Rp600.000", or "Free shipping") and a remove button. Answers stay in the block, never in
the page's messages:

- a refused code ("not found", minimum not met, expired…) is an error under the field, tied to it
  with `aria-describedby` and `aria-invalid`, and the code stays in the field;
- "Code FURNI10 applied." and "Code removed." show under the field as a small success line with a
  check icon (`partials.voucher-status`, `.commerce-voucher-status`, `--commerce-voucher-success`),
  which is also a live region (`role="status"`, `data-commerce-voucher-status`; since 0.6.2, before
  it was visually hidden); the checkout's voucher block does the same;
- notices about a code already in the cart (it stopped applying) show in the block too.

Without JavaScript the forms post and come back to `#cart-vouchers` with the answer in the session
(`voucherError`, `voucherCode`, `voucherMessage`). With `commerce.js` they post in the background:
`POST /cart/vouchers` and `DELETE /cart/vouchers/{code}` answer JSON requests with `message`,
`error`, `summary` (the summary's new HTML) and `cart`, and the script swaps the summary
(`[data-commerce-summary]`), fills the live region and keeps focus on the field or the new chip. Set
`commerce.storefront.cart_vouchers` to `false` to leave the field out of the cart (codes still apply
at checkout).

Lines are shown 25 at a time (`commerce.cart.per_page`), with page links below them (`?page=2`).
The vouchers, totals and cross-sells are always those of the whole cart. Changing or removing a
line comes back to the same page, or the last one when that page is now empty.

A cart holds up to 500 different products (`commerce.cart.max_lines`). Adding another is refused
with "Your cart is full (500 products). Remove one to add another." (`cart_full`); more of a product
already in the cart is still fine. The limit holds for the add-to-cart form, the cart API, "Buy
again" and merging a guest cart at sign-in (lines past the limit are left out, and the shopper is told how many).

## commerce::mini-cart

A link to the cart with the item count, for your header. `:drawer="false"` makes this link go
straight to the cart page (`commerce.storefront.mini_cart_drawer` does it for every link).

```blade
<x-commerce::mini-cart />
<x-commerce::mini-cart :drawer="false" />
```

The count is hidden while the cart is empty. The component also adds the cart drawer (a
`<dialog>`, once per page). With `commerce.js`, the link opens the drawer and the count follows AJAX
adds; without it, the link goes to the cart page. `partials.header-links` includes it, with the
account and wishlist links.

The drawer's header is "Cart" with the item count and an icon-only close button. It lists the first
10 lines (`commerce.cart.preview_lines`) and then "and 3 more", a link to the cart page. Each line
has a square thumbnail (the variant's photo, else the product's first), the product name (up to
two lines) and, on their own smaller lines, the variant ("Sage Linen / 3-Seater") and any line
details, a quantity stepper and Remove, and the line's price before order discounts (struck through
from the regular price only for a product sale). The thumbnail and name link to the product with
that variant. Quantity changes and Remove save through the cart API and redraw the drawer; when the
cart page is open behind it, the page reloads as the drawer closes.

The lines and totals are Blade, rendered on the server: `partials.mini-cart-lines` lists one
`partials.mini-cart-line` per line, and `partials.mini-cart-summary` has the totals. The cart API
returns them with `?drawer=1` and `commerce.js` only swaps them in, so to change a line's layout
copy `partials.mini-cart-line` alone (see [Templates](templates.md)). Without JavaScript the
stepper and Remove post to the cart routes.

The footer has the subtotal, each discount and the total after them, the
[free-shipping progress](#commercefree-shipping-progress)
(`commerce.storefront.free_shipping_progress.mini_cart`), then Checkout and View cart. An empty cart
shows the empty state with a link to keep shopping. The totals are the whole cart's.

## commerce::discount-progress

How much more the cart needs for a bigger discount, as one line over a thin bar: an automatic
discount's minimum spend ("Spend Rp1.200.000 more to get 5% off."), or the next spend tier of an
automatic discount or an applied code ("Spend Rp2.500.000 more to get 10% off (now 5% off)."), and
"You get 10% off with Belanja 20jt." at the top tier. Only discounts whose other conditions already
hold are promised (`Promotions\Vouchers\DiscountProgress`, [pricing.md](pricing.md#store-vouchers-in-the-cart-and-checkout)).
Commerce puts it in the cart's `cart.summary_before_totals` slot and the checkout summary
(`storefront.discount_progress`).

| Attribute | Type | Default | |
| --- | --- | --- | --- |
| `cart` | `?Sunrice\Commerce\Cart\CartView` | the visitor's cart | The cart to measure |

```blade
<x-commerce::discount-progress :cart="$cart" />
```

## commerce::free-shipping-progress

How much more the cart needs for free shipping, as one line of text over a thin bar: "Add
Rp2.000.000 more for free shipping" ("Tambah Rp2.000.000 lagi untuk gratis ongkir"), then "You
qualify for free shipping" ("Kamu dapat gratis ongkir") with a check once it's there.

| Attribute | Type | Default | |
| --- | --- | --- | --- |
| `cart` | `?Sunrice\Commerce\Cart\CartView` | the visitor's cart | The cart to measure |
| `live` | `bool` | `false` | Render a hidden, empty shell when no rule applies yet, so `commerce.js` can fill it after the shopper adds to the cart on the same page (the buy bar uses it) |

```blade
<x-commerce::free-shipping-progress :cart="$cart" />
```

The goal comes from the store's own rules (`Shipping\FreeShippingProgress`), never a number in a
template:

- **Free shipping methods** (Settings → Shipping) that are free always or from a minimum subtotal,
  within the method's own limits (minimum and maximum subtotal, maximum weight). "Only with a
  free-shipping voucher" methods don't count. Before the shopper gives an address every zone's
  methods count; at checkout, only their zone's.
- **Free-shipping vouchers** the shopper gets without typing (automatic), sees on product pages
  ("Show on product pages", the message then says "with code ONGKIR"), or has entered. They are
  checked as checkout checks them (dates, audience, uses, items); a minimum subtotal is the one
  condition still to meet.

The goal already reached wins, otherwise the one with the least left to add. Regions are named only
when that rule is limited to them, from the rule itself: a zone's regions ("to Jawa Barat and DKI
Jakarta"), or its name when it has more than three ("to Java & Bali"), or a voucher's destinations.
A rule for anywhere (or the "everywhere else" zone) names none. The amount counts as the rule counts
it: the subtotal after discounts.

Commerce places it in four places, set in `commerce.storefront.free_shipping_progress`:

| Key | Default | Where |
| --- | --- | --- |
| `cart` | `true` | The cart's order summary, above the totals, through the `cart.summary_before_totals` slot |
| `mini_cart` | `true` | The mini-cart drawer's footer, above the buttons |
| `checkout` | `false` | The checkout's order summary, above the totals (it follows the address) |
| `buy_bar` | `false` | The product page's sticky buy bar, through the `product.buy_bar` slot; it updates when the shopper adds to the cart |

To move it on the cart page, set `cart` to `false` and register the slot partial elsewhere,
`Commerce::registerStorefrontSlot('cart.after_items', 'commerce::storefront.partials.cart-free-shipping')`,
or place the component in your own template. With `commerce.js` it follows the cart: every
`commerce:cart-updated` event carries `free_shipping` (also in the cart JSON), and the script
updates the sentence and the bar, or hides it when no rule applies any more.

The markup is `.commerce-free-shipping` (`--qualified` once there),
`.commerce-free-shipping__message` (the amount in `<strong>`), `.commerce-free-shipping__track`
(`role="progressbar"` with `aria-valuenow`) and `.commerce-free-shipping__fill`. Restyle it with
`--commerce-progress-track`, `--commerce-progress-fill` and `--commerce-progress-height`
([theming](theming.md#design-tokens)).

## commerce::bottom-nav

The shopping bar along the bottom of small screens: Home, Shop, Saved (the wishlist), Bag (the
cart, with its live count) and Account. Commerce's own store layout renders it; put it in your
theme's layout, after the page content:

```blade
<x-commerce::bottom-nav />
<x-commerce::bottom-nav :items="['home', 'shop', 'cart', ['label' => 'Stores', 'url' => '/stores', 'icon' => 'store']]" />
```

| Attribute | Type | Default | |
| --- | --- | --- | --- |
| `items` | `?array` | `commerce.storefront.bottom_nav.items` | Built-in keys (`home`, `shop`, `wishlist`, `cart`, `account`) or custom items: `label` (a translation key works), `url`, `icon` (a `partials.icon` name) and optional `key` |

- **Feature gates**: `wishlist`, `cart` and `account` show only while the `wishlist`, `cart` and
  `accounts` features are on. `shop` needs the product collection's listing page.
- **Destinations**: Home is the current language's home page and Shop is the product listing. Saved
  and Bag link to the wishlist and cart pages. Account goes to My Account for a signed-in customer
  and to sign-in through the store portal for anyone else.
- **Current page**: the link gets `aria-current="page"` on its own page and `aria-current="true"`
  below it (a product inside Shop, an order inside Account).
- **Cart count**: `data-commerce-cart-count`, hidden at 0. `commerce.js` updates it after every add,
  like the mini cart's.
- **One sticky bar**: on a product page, `commerce.js` hides the navigation while the buy bar shows
  and brings it back when the buy form is in view. The page keeps the taller bar's height
  (`--commerce-sticky-space`) clear at the bottom, safe area included, so nothing jumps.
- It is hidden from 1024px up. Set `commerce.storefront.bottom_nav.enabled` to `false` to leave
  it out of Commerce's store layout.

Restyle it with CSS: the `commerce-bottom-nav__*` classes (each item has
`commerce-bottom-nav__item--{key}`) and the `--commerce-bottom-nav-*` custom properties. See
[Bottom navigation and the buy bar](templates.md#bottom-navigation-and-the-buy-bar).

## commerce::mega-menu

The store's category menu for a theme header: a row of top items on wide screens, each opening a
panel of columns (a subcategory with its image, its own links and "Shop all"), and a drawer with
the same links below 1024px. It is optional: nothing renders until a theme places it.

```blade
{{-- The top categories, three levels, from config --}}
<x-commerce::mega-menu />

{{-- These rooms only, with counts and photos, four columns --}}
<x-commerce::mega-menu :roots="['living', 'dining', 'bedroom', 'storage', 'lighting']" :counts="true" :images="true" :hide-empty="true" :columns="4" />

{{-- A CMS menu (Content → Menus), with each category link's count and image --}}
<x-commerce::mega-menu source="menu" menu="main" layout="dropdown" :columns="2" />

{{-- A tree from your own query: no Commerce query at all --}}
<x-commerce::mega-menu :items="$rooms" />
```

| Attribute | Type | Default (`commerce.storefront.mega_menu.*`) | |
| --- | --- | --- | --- |
| `source` | `string` | `categories` | `categories` (the product category taxonomy) or `menu` (the CMS menu named in `menu`; category links in it get their counts and images) |
| `menu` | `?string` | `null` | The CMS menu handle for `source="menu"` |
| `taxonomy` | `?string` | `commerce.catalog.category_taxonomy` | Another hierarchical taxonomy |
| `roots` | `array\|string\|null` | `null` (the top categories) | Top items: term ids or slugs (any language), in this order. A comma list works: `roots="living,dining"` |
| `exclude` | `array\|string` | `[]` | Categories left out with what's below them (ids, slugs; for a menu also labels or URLs) |
| `plain` | `array\|string` | `[]` | Top items shown as a plain link without a panel: the per-item off switch |
| `depth` | `int` | `3` | `1` top items only, `2` with the panel's columns, `3` with each column's links |
| `limit` | `int` | `8` | Links per column; the rest are behind an "N more" link to the column's category (`0`: all) |
| `order` | `string` | `manual` | `manual` (the CMS order), `name` or `count` (most products first) |
| `hide-empty` | `bool` | `false` | Leave out categories without listed products |
| `counts` | `bool` | `false` | Show each category's product count, subcategories included, each product once |
| `images` | `bool` | `false` | Show each column's category image (`image_field`, default `image`, at `image_size`, default `medium`) |
| `shop-all` | `bool` | `true` | A "Shop all …" link per panel and per column |
| `query` | `Closure` | — | `fn (Builder $terms, array $options)`: change this menu's categories query. Not cached |
| `items` | `?array` | — | A prebuilt tree (see below): Commerce runs no query |
| `layout` | `string` | `full` | `full`: the panel spans the window under the menu. `dropdown`: it opens under its item, `--commerce-mega-dropdown-width` wide |
| `columns` | `int` | `4` | Columns per panel (1–6), as `--commerce-mega-columns` |
| `interactive` | `bool` | `true` | `false` renders `data-commerce-mega="off"`: `commerce.js` leaves the menu alone and CSS `:hover` and `:focus-within` open the panels |
| `label` | `?string` | "Shop categories" | The `<nav>`'s `aria-label` and the drawer title |
| `id` | `?string` | `commerce-mega-1`… | Prefix of the drawer and panel ids |

Other attributes (`class`, `data-*`) go on the `<nav>`.

**Slots.** `$links` adds `<li class="commerce-mega__item">` entries after the top items (a "Sale"
or "Stores" link). `$before` and `$after` go inside the drawer around the list (an account link on
phones). `$featured` is shown in every panel, and `featured-{key}` only in that item's panel (the
key is the category's slug, or `item-1`, `item-2`… for a prebuilt tree):

```blade
<x-commerce::mega-menu :roots="['living', 'dining']">
    <x-slot name="featured-living">
        <a class="promo" href="/collections/oslo"><img src="/img/oslo.jpg" alt=""> The Oslo sofa</a>
    </x-slot>
    <x-slot:links>
        <li class="commerce-mega__item"><a class="commerce-mega__link" href="/sale">Sale</a></li>
    </x-slot:links>
</x-commerce::mega-menu>
```

A package can also register a partial for the `mega_menu.featured` storefront slot; it gets `$item`
for each panel. An item's own `featured` (`url`, `title`, `text`, `image`), set by a tree hook or in a
prebuilt tree, renders as a promo card.

**A prebuilt tree.** Each item needs `label` and may have `url`, `children`, `count`, `image` (a URL
or `url`, `alt`, `width`, `height`), `new_tab`, `all` (`true` for a "Shop all" link to its own URL,
or `['label' => …, 'url' => …]`), `featured`, `key` and `panel` (`false`: a plain link). An item
without a `url` becomes a button that opens its panel. Commerce marks the current page.

**Behaviour** (`commerce.js`). On wide screens a panel opens when the mouse rests on its item for
`--commerce-mega-open-delay` (120ms), switches at once while another is open and closes
`--commerce-mega-close-delay` (250ms) after the mouse leaves. The button beside each label (or the
label itself without a URL) opens it on click, Enter or Space. Only one panel is open. Escape closes
it and returns focus to its button, and so do a click outside and tabbing out. Left and Right move
along the top row, Home and End jump to its ends, and Down or Up open a panel at its first or last
link. In a panel, Down and Up move through the links, Left and Right move between columns, and Up
from the first link goes back to the button. The buttons carry `aria-expanded` and `aria-controls`.
Below 1024px the menu button opens a drawer (focus stays inside, Escape and the backdrop close it,
focus goes back to the button) and each button opens its section in place. Without JavaScript,
every label is a link, a panel opens on hover and while focus is inside it, and on phones the list
shows in the page.

**Turning it off.** `commerce.storefront.mega_menu.enabled` = `false` renders nothing, so
`commerce.js` has nothing to drive. `interactive="false"` (or the config key) keeps the markup and
drops the script. `plain` turns one item's panel off.

**Data without the component.** `Sunrice\Commerce\Storefront\MegaMenu` builds the tree for any
header markup:

```php
$items = app(\Sunrice\Commerce\Storefront\MegaMenu::class)->tree(['roots' => ['living', 'dining'], 'counts' => true]);
```

Each item has `key`, `id` (the term's), `label`, `url`, `new_tab`, `count`, `image`, `panel`,
`current` (`page`, `true` above the page shown, or `null`), `more` (links left out by `limit`), `all`
and `children`. `categories()` returns the cached flat map of every category. Hooks and caching are in
[theming.md](theming.md#mega-menu).

Restyle it with the `--commerce-mega-*` properties and the `commerce-mega__*` classes
([theming.md](theming.md#mega-menu)). Copy one part to change its markup:
`partials.mega-menu.menu`, `item`, `panel`, `column` or `featured`
([templates.md](templates.md#mega-menu)). `<x-commerce::mega-menu.panel :item="$item" id="…" />`
renders one panel inside a theme's own header markup.

## commerce::wishlist-button

Adds a product to the wishlist, or removes it when it's saved already.

| Attribute | Type | Default | |
| --- | --- | --- | --- |
| `entry` | `Sunrice\Cms\Models\Entry` | required | The product entry |

```blade
<x-commerce::wishlist-button :entry="$entry" />
```

It's a form that posts and comes back. The button has `aria-pressed`. The partial gets
`$productId` and `$saved`.

## commerce::compare-button

Adds a product to the comparison, or removes it.

| Attribute | Type | Default | |
| --- | --- | --- | --- |
| `entry` | `Sunrice\Cms\Models\Entry` | required | The product entry |

```blade
<x-commerce::compare-button :entry="$entry" />
```

It's a form that posts and comes back. The button has `aria-pressed`. The partial gets
`$productId` and `$added`.

## commerce::reviews

The product's rating, its newest approved reviews and the form to write one (see
[Reviews](catalog.md#reviews)). The default product page shows it after the details. It shows as
many reviews as Settings → Store → Catalog → Reviews → **Reviews shown on the product page**
(`catalog.reviews_on_product`, 1–50, default 5), with no page links. With more, "See all reviews
(23)" links to the reviews page (`/reviews/{product}`, 10 a page) and, with `commerce.js`, opens
the All reviews dialog instead (pattern `reviews-dialog`, see
[theming.md](theming.md#all-reviews-dialog)). Since 0.6.6; before, it showed 10 a page with
`?reviews=2` links.

| Attribute | Type | Default | |
| --- | --- | --- | --- |
| `entry` | `Sunrice\Cms\Models\Entry` | required | The product entry |

```blade
<x-commerce::reviews :entry="$entry" />
```

The section has `id="reviews"`, so `#reviews` links to it. The partial gets `$product` (its
`rating_count` and `rating_average`), `$reviews` (the newest `$limit` reviews, as a paginator with
one page), `$limit`, `$total` (approved reviews in all), `$allUrl` (the reviews page, or `null` when
every review shows), `$dialogUrl` (the dialog's fragment endpoint, or `null` while the
`reviews-dialog` pattern is off), `$breakdown` (rating => count), `$blocked` (`sign_in`,
`buyers_only` or `null` when the form shows), `$ownReview`, `$guest` and `$captcha`. Each review is
`partials.review`.

## commerce::deferred

`<x-commerce::deferred name="reviews" id="reviews">…</x-commerce::deferred>` (since 0.6.36): its slot
leaves the page's first HTML and loads when the shopper scrolls near (pattern `deferred-sections`).
`name` tells the parts apart, `id` (optional) goes on the placeholder so a `#reviews` link still
lands there. See [performance.md](performance.md#deferred-sections).

## commerce::whatsapp

A WhatsApp chat button that knows the product: Sunrice CMS's
`<x-sunrice-cms::whatsapp>` (Sunrice CMS docs: The site → Components; its look, its
`button`, `floating`, `link` and `plain` variants, its `--sunrice-whatsapp-*` tokens), with
`commerce-whatsapp` added to its classes. Needs `sunrice/cms` 0.8.2 or later.

| Attribute | Type | Default | |
| --- | --- | --- | --- |
| `entry` | `Sunrice\Cms\Models\Entry` or `EntryTranslation` | the page's entry | The product; on a product page it's found by itself |
| `variant` | `button`, `floating`, `link`, `plain` | `button` | `floating`: a round button fixed in a bottom corner; `plain`: no look of its own, for the theme's classes |
| `label` | string | "Ask on WhatsApp" (`commerce::storefront.whatsapp.ask`) | The text (visually hidden on `floating`, still its accessible name) |
| `position` | `right`, `left` | `right` | For `floating` |
| `message`, `query` | | | Away from a product only: passed to the CMS component |

```blade
{{-- Next to Add to cart, in a theme's product template or a product.* slot --}}
<x-commerce::whatsapp />
<x-commerce::whatsapp variant="floating" position="left" />
<x-commerce::whatsapp :entry="$entry" variant="plain" class="fs-button fs-button--ghost" label="Tanya stok" />
```

**On a product** its link is `/go/whatsapp/{entry}?variant=…&qty=…`, like the Catalog-mode call to
action: the click is counted (Analytics → Calls to action), the number is the store's next one in
rotation, and the message is the store's **Message about a product** (Settings → Store → General →
WhatsApp) for the visitor's language, filled on the server with the product as this visitor sees it:

| Placeholder | |
| --- | --- |
| `{product}` | The product's title |
| `{variant}` | The chosen variant's title ("Charcoal / L"); empty for a product without options |
| `{options}` | The chosen options, "Warna: Charcoal, Ukuran: L" |
| `{price}` | The variant's price (the product's one price before a variant is chosen); empty while prices are hidden from this visitor |
| `{sku}` | The variant's SKU |
| `{quantity}` | The quantity in the product page's quantity field; empty without one |
| `{url}` | The product page, with `?variant=` for a product with options |

A placeholder without a value is left out with what it leaves behind (the CMS's rules): a line of
only empty placeholders (`SKU: {sku}`), empty brackets, a dangling dash. The default message is
"Hello, I'm interested in {product} ({variant}) — {price}" with the quantity, SKU and address on
their own lines ("Halo, saya tertarik dengan …" in Indonesian).

`commerce.js` keeps `?variant=` and `?qty=` on the link current: it follows the picker's
`commerce:variant` events and the quantity field of the `[data-commerce-product]` block whose id
the link carries in `data-commerce-whatsapp` (a floating button can sit anywhere on the page).
Without JavaScript the link names the default variant. Nothing per visitor is in the rendered page,
so product pages stay cacheable.

**Away from a product** it's the CMS component as it is: the store's first number (else the
site's) and the site's message about the page (`{title}`, `{url}`, `{query.NAME}`).

**Numbers**: the store's (Settings → Store → General → WhatsApp, several in rotation) come first;
a store without its own uses the site's (Settings → Site → WhatsApp), for product buttons, the
Catalog-mode call to action and WhatsApp orders alike.

**Floating on every page**: with Settings → Site → WhatsApp → **Show a floating WhatsApp button on
every page** on, `<x-commerce::product>` adds the floating button that knows the product (pushed to
the `scripts` stack, so it sits at the end of the body) and the site's generic one is left out on
that page. `commerce.css` raises it above the bottom navigation and the buy bar
(`--sunrice-whatsapp-bottom` from `--commerce-sticky-space`).

## @commerceFeature

Shows a block only while a store module is on (Settings → Store → Features, see
[features.md](features.md)). It's a Blade `if` directive, so `@elsecommerceFeature` and
`@unlesscommerceFeature` work too.

```blade
@commerceFeature('wishlist')
    <a href="{{ commerce_url('commerce.wishlist') }}">Wishlist</a>
@endcommerceFeature

@commerceFeature('orders')
    <a href="{{ commerce_url('commerce.account.orders') }}">My orders</a>
@endcommerceFeature
```

In PHP, use [`commerce_feature()`](helpers.md#commerce_feature). Links to a route whose feature is
off would 404, so wrap them in the directive.
