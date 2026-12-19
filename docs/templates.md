# Storefront templates

Commerce renders a working store without publishing anything. Every page is a Blade view in the
package. You can restyle it with CSS, or publish the templates and edit them. For the Blade
components the templates use, see [blade-components.md](blade-components.md). For the helpers, see
[helpers.md](helpers.md).

## Contents

- [Storefront ownership and extension contract](storefront-architecture.md)
- [Theming: tokens, classes, hooks and events](theming.md)
- [Which pages commerce renders](#which-pages-commerce-renders)
- [The store layout](#the-store-layout)
- [Publishing templates](#publishing-templates)
- [Choosing an override](#choosing-an-override)
- [Checkout and cart areas](#checkout-and-cart-areas)
- [My Account and order areas](#my-account-and-order-areas)
- [Starter themes](#starter-themes)
- [Bottom navigation and the buy bar](#bottom-navigation-and-the-buy-bar)
- [Mega menu](#mega-menu)
- [Translations](#translations)
- [Template reference](#template-reference): pages, account pages, partials, payment partials
- [Theme assets](#theme-assets): commerce.css, commerce.js
- [Storefront slots](#storefront-slots)
- [Storefront URL paths](#storefront-url-paths)
- [SEO](#seo)
- [Accessibility](#accessibility)
- [Full-page cache](#full-page-cache)
- [Theming without publishing](#theming-without-publishing)

## Which pages commerce renders

There are two kinds of store page.

**Product, shop and term pages are Sunrice pages.** Products are Sunrice entries, so Sunrice routes
and renders them, with its SEO, translations and sitemap. Commerce only picks the template. When
Sunrice would fall back to a generic template (`sunrice.show`, `sunrice.index`,
`sunrice.taxonomies.show` or its built-in defaults), commerce swaps in its own view
(`Storefront\TemplateFallback`):

| Page | When | View |
| --- | --- | --- |
| Product page | An entry of a product collection (`commerce.catalog.collections`) | `product` |
| Shop | The product collection's listing (archive) | `shop` |
| Category page | A term of `commerce.catalog.category_taxonomy` | `category` |
| Brand page | A term of `commerce.catalog.brand_taxonomy` | `brand` |
| Tag page | A term of `commerce.catalog.tag_taxonomy` | `tag` |

Anything more specific wins and is kept: an entry's or term's own template, the collection's or
taxonomy's template setting, or a template in your app such as
`resources/views/cms/collections/products/show.blade.php`. The CMS passes these templates its usual
variables: `$entry` and `$collection` on product pages, `$entries` and `$collection` on the shop,
`$term`, `$taxonomy`, `$collection` and `$entries` on term pages, plus `$locale`, `$pageType` and
`$sunricePage`.

**Every other store page is a commerce route.** They are in `routes/storefront.php` and
`routes/account.php`, registered once without a prefix (main language) and once under `/{locale}`
for every other language, like Sunrice's pages. Route names are `commerce.*` and
`commerce.*.locale`; use [`commerce_url()`](helpers.md#commerce_url) to get the right one.

| Path (default) | Route name | View | Needs feature |
| --- | --- | --- | --- |
| `/cart` | `commerce.cart` | `cart` | `cart` |
| `/checkout` | `commerce.checkout` | `checkout` | `checkout` |
| `/order/{key}` | `commerce.order` | `order` | `orders` |
| `/order/{key}/pay` | `commerce.order.pay` | `pay` | `orders`, `payments` |
| `/order/{key}/invoice` | `commerce.order.invoice` | a PDF, once paid ([documents.md](documents.md)) | `orders`, `documents` |
| `/quote/{key}` | `commerce.quote` | `order` (as a quote) | `orders` |
| `/confirm-payment` | `commerce.confirm-payment` | `confirm-payment` | `manual_payments` |
| `/wishlist` | `commerce.wishlist` | `wishlist` | `wishlist` |
| `/wishlist/shared/{token}` | `commerce.wishlist.shared` | `wishlist` (read only) | `wishlist` |
| `/compare` | `commerce.compare` | `compare` | `compare` |
| `/brands` | `commerce.brands` | `brands` | `brands` |
| `/flash-sale` | `commerce.flash-sale` | `flash-sales` | `flash_sales` |
| `/flash-sale/{sale}` | `commerce.flash-sale.show` | `flash-sale` | `flash_sales` |
| `/go/{type}/{entry}` | `commerce.go` | a redirect (WhatsApp, external shop, inquiry) | — |
| `/downloads/{token}` | `commerce.download` | a file (works even while `digital` is off) | — |

The checkout, order, pay, invoice, quote and payment confirmation pages are for signed-in accounts
(`sunrice.account.auth`); a visitor is sent to sign in and comes back.

The store's My Account pages need the `accounts` feature and a signed-in account. They live under
the account package's prefix (`/account` by default):

| Path (default) | Route name | View |
| --- | --- | --- |
| `/account/addresses` | `commerce.account.addresses` | `account.addresses` |
| `/account/orders` | `commerce.account.orders` | `account.orders` (needs `orders`) |
| `/account/quotes` | `commerce.account.quotes` | `account.quotes` (needs `orders`) |
| `/account/orders/{order}` | `commerce.account.orders.show` | `account.order` (needs `orders`) |
| `/account/downloads` | `commerce.account.downloads` | `account.downloads` |
| `/account/points` | `commerce.account.points` | `account.points` (needs `loyalty`) |

`/account` itself opens Orders. The sign-in, registration, password and profile pages, and their
templates, are the account package's (`resources/views/vendor/account/` in your app).

A page whose feature is off returns 404. See [accounts.md](accounts.md) for sign-in and the account
menu, and [extending.md](extending.md#my-account-pages) to add your own account page.

Views resolve app first: `Layout::view('cart')` is `commerce.cart` when your app has
`resources/views/commerce/cart.blade.php`, else the package's `commerce::storefront.cart`. Every
template includes its partials the same way, so a published partial is used everywhere.

## The store layout

Store pages extend `Storefront\Layout::name()`:

- the view in `commerce.storefront.layout` when it exists (default `cms.layout`, the site layout
  of the CMS's starter templates or of a [starter theme](#starter-themes),
  `resources/views/cms/layout.blade.php`);
- otherwise `resources/views/commerce/layouts/store.blade.php` when present, then the package's minimal layout.

```php
// config/commerce.php
'storefront' => [
    'layout' => 'layouts.site',   // your own layout
],
```

Your layout needs:

- `@yield('content')` for the page;
- `@stack('head')` in `<head>`: the theme stylesheet, the CSRF meta tag and the product JSON-LD go
  there;
- `@stack('scripts')` before `</body>`: `commerce.js`, the variant picker and the countdown go there;
- `<x-sunrice-cms::seo :default-title="$seoTitle ?? null" />`: store pages pass their title as
  `$seoTitle`;
- `<script>document.documentElement.classList.add('js');</script>` early in `<head>` (with
  `nonce="{{ cms_nonce() }}"`): styles that need `commerce.js`, such as the filter drawer, key off
  `html.js`. `commerce.js` adds the class too, but only after the page has shown, so without the
  early script the filter column flashes in the page on phones.

The minimal layout also renders the `head` slot (`<x-commerce::slot name="head" />`) and passes
`noindex` to the SEO component on private pages. The CMS's
starter layout does neither: add them
to your layout if you need them. Use `@bodyClass` on `<body>` to get the
[page classes](#theming-without-publishing).

To link the cart and account from your site header, include the header links partial. It adds the
account link, the wishlist link and the mini cart, each only while its feature is on:

```blade
@include(\Sunrice\Commerce\Storefront\Layout::view('partials.header-links'))
```

## Publishing templates

```bash
php artisan commerce:install --templates          # with the rest of the install; add --force to overwrite
php artisan vendor:publish --tag=commerce-templates
```

`Storefront\Templates::publishable()` copies:

| From | To |
| --- | --- |
| `storefront/product.blade.php` | `resources/views/cms/collections/{collection}/show.blade.php` |
| `storefront/shop.blade.php` | `resources/views/cms/collections/{collection}/index.blade.php` |
| `storefront/category.blade.php` | `resources/views/cms/taxonomies/{category taxonomy}/show.blade.php` |
| `storefront/brand.blade.php` | `resources/views/cms/taxonomies/{brand taxonomy}/show.blade.php` |
| `storefront/tag.blade.php` | `resources/views/cms/taxonomies/{tag taxonomy}/show.blade.php` |
| `layouts/store.blade.php` | `resources/views/commerce/layouts/store.blade.php` |
| every other `storefront/**/*.blade.php` | `resources/views/commerce/…` (same relative path) |
| `stubs/theme/` | `public/commerce-theme/` (`commerce.css`, `commerce.js`) |

`{collection}` is the first of `commerce.catalog.collections` (default `products`). The taxonomy
folders use `commerce.catalog.*_taxonomy` (defaults `product_categories`, `brands`,
`product_tags`). CMS templates follow CMS resolution. Other published views are found by
`Layout::view()`. Removing an app override restores the package fallback.

## Choosing an override

Work down this ladder and stop at the first step that can make the change. The full version, with
a worked example that restyles a whole store from one skin, is in
[theming.md](theming.md#the-override-ladder).

1. **Tokens and skin CSS.** Set the [`--commerce-*` design tokens](theming.md#design-tokens) and
   restyle the [stable classes](theming.md#css-classes) in a [CSS skin](#css-skins) or the theme's
   stylesheet: colours, type, corners, spacing and the look of any block.
2. **Component props and config.** Compose [Blade components](blade-components.md) such as
   `<x-commerce::product-gallery>`, `<x-commerce::product>` and `<x-commerce::product-card>` in the
   theme's layout and CMS templates, and set `commerce.storefront.*` options (`layout`,
   `card_price`, `gallery_counter`, `bottom_nav`). Set `commerce.storefront.layout` or use a
   [starter theme](#starter-themes) for the header, footer and page frame.
3. **Slots.** Add content at a supported position with a [storefront slot](#storefront-slots).
4. **Translations.** [Override the text](#translations).
5. **Copy a template.** Only when the markup itself must differ. Copy the smallest file: one
   partial to the same relative path under `resources/views/commerce`, a page, or the
   [CMS template](#which-pages-commerce-renders) for product, shop and term pages. Keep the
   [hooks a copy must keep](theming.md#what-a-copied-template-must-keep), list the copy in the
   theme's docs and check it after upgrades with
   [`commerce:overrides`](theming.md#tracking-copied-templates).

Emails and printed documents have their own templates: see [emails.md](emails.md) and
[documents.md](documents.md).

For example, copy `resources/views/storefront/checkout/shipping-address.blade.php` from the
package to `resources/views/commerce/checkout/shipping-address.blade.php` in your app and edit
that copy. If your app already has a published checkout, cart, product, or account page, merge the
updated `@include` calls into your copy to adopt the new overrides. Publishing without `--force`
adds missing files and keeps existing copies. `php artisan commerce:overrides` lists your copies
and flags those Commerce has changed since you copied them. If the site uses full-page caching, clear the
storefront cache when checking a template change.

## Checkout and cart areas

Names below are relative to the app's `resources/views/commerce` directory. Replace the dots
with slashes and add `.blade.php`.

| View | Data and responsibility |
| --- | --- |
| `checkout` | The page frame and single checkout form. Holds the CSRF token, totals hash, feature checks and checkout slots. |
| `checkout.contact` | `$data` (its email is the signed-in account's), `$settings`, `$needsAddress`, `$extraFields`. The account's email, read-only, the name and phone (for pickup in `data-commerce-pickup-contact`, hidden while delivering) and optional company fields. |
| `checkout.shipping-address` | `$data`, `$settings`, `$savedAddresses`, `$extraFields`. Saved addresses and the address editor; hidden while pickup is chosen (`data-commerce-delivery-only`, `data-commerce-shipping-address`). |
| `checkout.billing-address` | `$data`. The "Use a different billing address" disclosure (`data-commerce-billing`) with the `billing_same` radio pair and the billing fields; hidden for pickup. |
| `checkout.address-dialog` | Dialog shell (`partials.address-dialog` since 0.6.13). The storefront script mounts the shipping address editor here. |
| `partials.address-location` | "Use my location" for an address form: `$url` (nothing renders without it). Included by `checkout.shipping-address` and `account.address-form`. |
| `partials.address-dialog` | The address popup shared by checkout and My Account → Addresses (0.6.13): `$id`, `$title`, `$apply`, optional `$class`, `$attributes`, `$errorAttributes`, `$body`. Title with a close button (`data-commerce-close-address`, does what Cancel does), body, error line, footer with Cancel and the primary button. |
| `checkout.delivery`, `partials.shipping-methods` | `$data`, `$state`, optional `$deliveryOffered`. Delivery section and rates list, with the chosen pickup location's instructions and "Delivery to an address" while only pickup is listed. |
| `checkout.payment`, `partials.payment-methods` | `$state`, `$data`, `$paymentMethods` in the section. The list uses `$data` and `$paymentMethods` and is shared with the pay page. |
| `checkout.points`, `partials.checkout-vouchers` | Available points and voucher controls. Points use `$data` and `$loyaltyPoints`. Vouchers use `$cart` and the voucher actions: applied codes as chips with what they take off, a refused code as an error tied to the field, and "Code … applied." in a live region (`voucherError`, `voucherMessage`, `voucherCode`). |
| `checkout.notes` | `$data`, `$settings`, `$extraFields`, optional `$notesOpen` (0.6.136). Order notes, dropship details and extension fields. The order notes disclosure starts closed unless it has a note or an error; pass `'notesOpen' => true` to show it open on load (shoppers can still close it). |
| `checkout.summary`, `partials.checkout-summary` | `$cart`, `$state`. The summary wrapper and its contents, used on the page and by checkout refresh. With `commerce.storefront.free_shipping_progress.checkout`, the free-shipping progress shows above the totals. |
| `checkout.submit` | `$data`, `$termsUrl`, `$termsContent`, `$captcha`, `$submitLabel`. Terms, CAPTCHA, status and submit controls. |
| `checkout.terms-dialog` | `$termsContent`. Published CMS title, locale, intro and sanitized body. The checkout terms link opens this dialog. |
| `cart`, `partials.cart` | The page and cart component frame. The component receives `$cart` and the paginated `$lines`. |
| `cart.empty` | Shared empty state for the cart page and drawer. `$continueShopping` is optional and defaults to the configured shopping destination. |
| `cart.items`, `cart.line` | The paginated lines and one row. A row receives `$row` with `line`, `item` and `entry`, plus `$cart`, `$money`, `$taxDisplay` and `$variantImages` keyed by media ID. The quantity's `max` is what the line can hold (`$cart->lineMax($row)`: the per-order maximum, and the stock left once the other lines, sets' components included, have theirs) and its message shows under it (`partials.cart-line-messages`). The first product photo is the fallback. A line's total is its price before order discounts, struck through from the regular price only for a product sale; the name links to the variant (`$cart->lineUrl($row)`). |
| `cart.summary`, `partials.totals` | The order summary (`data-commerce-summary`): the voucher block, the `cart.summary_before_totals` slot (the free-shipping progress), the totals and the checkout link, from `$cart`. The shared totals view takes `$state`. |
| `cart.vouchers` | `$cart`, and `voucherError`, `voucherMessage`, `voucherCode` from the session. The summary's voucher block: the code field (`#cart-voucher-code`, its error `#cart-voucher-error`), applied codes as removable chips with what they take off, notices about codes in the cart, and a live region. Left out with `commerce.storefront.cart_vouchers` off. |
| `partials.free-shipping-progress`, `partials.cart-free-shipping` | `$goal` (`Shipping\FreeShippingGoal`): the body of `<x-commerce::free-shipping-progress>`. The second renders the component for a storefront slot (`$cart`, or a `live` shell in `product.buy_bar`). |
| `cart.remove-dialog`, `cart.cross-sells` | The shared confirmation dialog and the recommendations resolved from `$cart`. |
| `partials.mini-cart` | `$count`, `$drawer`. Header cart trigger and, with `$drawer`, the drawer shell: header with the count, an empty body, the empty template, a status live region, and a footer with an empty summary box and Checkout / View cart. |
| `partials.mini-cart-lines` | `$cart`, `$shown` (lines to list). The drawer body: the empty state, or the first `$shown` lines (one `partials.mini-cart-line` each) and "and 3 more". |
| `partials.mini-cart-line` | `$row` (`line`, `item`, `entry`, `product`), `$cart`, `$image` (thumbnail URL or `null`), `$money`, `$taxDisplay`, `$feedback` (optional `Cart\LineFeedback`). One drawer line: thumbnail, name, variant, quantity stepper (its `max` and disabled + from `$cart->lineMax($row)`), Remove, the line's message and price. Copy this one file to change a line's layout. |
| `partials.cart-line-messages` | `$messages` (`$cart->lineMessages($row)`: `code`, `message`, `error`), `$id`. What to say under one line's quantity, on the cart page and in the drawer: the answer to its last change ("Only 2 of Kaos Kopi (M) left.", "You can buy up to 3 …", a refusal as `--error`) and the calculation's notices about it (fewer left, a new price). A `role="status"` box the quantity points at with `aria-describedby`. |
| `partials.cart-removed-lines` | `$cart`. Lines that had to leave the cart (`$cart->removedLineNotices()`), each naming the product, above the lines on the cart page and in the drawer. The top of the page keeps only messages that aren't about one line or the summary (`$cart->pageNotices()`). |
| `partials.mini-cart-summary` | `$cart`. The drawer footer's subtotal, discounts and total, and the free-shipping progress. |
| `partials.toast` | The toast `commerce.js` clones (`data-commerce-toast`). Included by `partials.assets`. |
| `partials.stepper-button` | `$step` (`-1` or `1`), `$label`. A quantity stepper's − or + button, hidden until `commerce.js` wires it. |

Keep form routes and methods, CSRF fields, field names, validation messages, and the
`data-commerce-*` hooks when reusing the built-in interactions. The refresh script replaces
`data-commerce-rates`, `data-commerce-payments`, `data-commerce-summary`, and
`data-commerce-checkout-vouchers` by their root element. Keep each hook on one root and
keep the checkout address dialog outside the main form. Cart quantity and removal use separate
forms per row. On the cart page, voucher forms (`data-commerce-voucher-form`) post in the
background and the script swaps the summary's root (`data-commerce-summary`); answers about codes
stay in the summary's voucher block, and the page-top messages (`partials.messages`) are for
everything else. Test checkouts with a new and saved address, pickup, vouchers, and payment refresh
after overriding those areas.

## My Account and order areas

| View | Data and responsibility |
| --- | --- |
| `account.layout` | The frame of the store's pages in My Account: it extends the account package's layout (which draws the menu, the messages and the announcement) and adds the store's styles and messages. Custom account pages can extend `account.layout` and fill `@section('commerce-account')`. |
| `account.orders`, `account.quotes`, `account.order-list` | Order and quote pages and their shared list of order cards. The list receives the paginated `$orders` (items loaded) and `$thumbnails` (order item id => photo URL, from `Orders\OrderThumbnails`). `account.order-table`, the table these pages used before 0.6.11, still ships for templates that include it. |
| `account.order-filters` | `$orderFilters`, `$orderCategories` (category ID to label from the customer's orders), `$orderFilterErrors`, `$filtersActive`. Order search, status, product category and date controls. |
| `account.address-form`, `account.address-card` | `$editing` for the address form (`$inDialog`: only the `<form>`, for the popup). The card takes `$address`, `$addresses`, and `$showAddressForm`; its Edit link carries `commerce_address_dialog_attributes($address)` (0.6.13). |
| `account.address-list`, `account.address-dialog` | 0.6.13. The list: `$addresses`, `$showAddressForm` (the cards or the empty state; also the JSON answer's `html`). The dialog: `$editing`, `$showAddressForm`; the address popup (`account_address_dialog`) with the form in it when the page shows none. |
| `account.order`, `account.order-returns` | Account order detail and its return history and form. Returns receive `$order`, `$returns` and `$returnable`. |
| `order.confirmation`, `order.thanks`, `order.actions` | 0.6.111: the compact header (status icon + "Order …", date and email line, the thank-you on the first view after checkout only — `order.thanks`, small enough to override for a store's own copy — and the quiet actions: Buy again, Download invoice, Cancel). `$order`, `$cancelled`, `$justPlaced`, `$invoiceUrl`, `$buyAgainUrl`, `$canCancel`. |
| `order.progress`, `order.summary`, `order.details` | 0.6.111: the step tracker (`$progress` from `Orders\OrderProgress`, with shipments and tracking links; the status and who cancelled for cancelled/refunded orders), the aside (totals + Payment card) and the Delivery card (billing address only when it differs). `$order`. |
| `order.sidebar` | Before 0.6.111 the order page's side column (states, addresses, actions). Still shipped for themes that include it; `order` no longer does. |
| `partials.order-payment`, `partials.order-items`, `partials.downloads` | Shared payment, order items, and download markup for order and account screens. |

Points and downloads are also independently overridable. See the
[account view reference](#account-pages) for their view names. Keep the existing account POST
actions. Reuse the controller-provided
order and download links so the server can enforce ownership and access.

## Starter themes

Commerce no longer bundles a site theme. Starter themes (KAIN, Sela) live in
[sunrice-commerce-starter](https://github.com/Digital-Citra-Kreatif/sunrice-commerce-starter). Each
starter owns its layout, header, footer, home and content pages, styling, sample assets and data,
and registers an importer that `php artisan commerce:starter <slug>` runs (for example
`commerce:starter kain`). See [the storefront architecture](storefront-architecture.md#starter-packages-and-imports)
and [the command reference](commands.md#commercestarter). Commerce keeps its plain store views and
minimal layout as fallbacks.

A starter restyles the shared store components with CSS, components and slots, and overrides a
template only when the layout really differs. See [the rule for new work](storefront-architecture.md#the-rule-for-new-work).

**Colours and font.** The store components read design tokens from the top of `commerce.css`. Set
them in a [CSS skin](#css-skins) or your theme's stylesheet:

```css
:root {
    --commerce-bg: #ffffff;        /* page */
    --commerce-surface: #f4f4f4;   /* image grounds, summaries */
    --commerce-fg: #1b1b1b;        /* text, primary buttons, lines that matter */
    --commerce-muted: #666666;
    --commerce-line: #dddddd;
    --commerce-accent: #d7001d;    /* sale prices and badges, the main call to action */
    --commerce-radius: 0;          /* square corners; try 6px */
    --commerce-font: "Helvetica Neue", Helvetica, Arial, system-ui, sans-serif;
}
```

The store's brand colour (Settings → Store → General) colours emails, not the storefront.

**JavaScript** (`commerce.js`, no build step) adds the menu drawer for a header that uses the
`data-commerce-nav` hooks, the filter drawer on small screens, quantity steppers (a cart line saves
itself after a change), the product gallery, the sticky buy bar and the
[bottom navigation](#bottom-navigation-and-the-buy-bar). Without JavaScript, filters are shown in
the page. Each of these can be switched off in config or on part of a page, restyled or replaced:
see [storefront UI patterns](theming.md#storefront-ui-patterns). The basic form submissions are described under [Accessibility](#accessibility).

## Bottom navigation and the buy bar

Small screens get two sticky bars from Commerce, and only one shows at a time:

- **Bottom navigation** (`<x-commerce::bottom-nav />`, `partials.bottom-nav`): Home, Shop, Saved
  (the wishlist), Bag (the cart, with the live count) and Account. Commerce's own store layout
  renders it while `commerce.storefront.bottom_nav.enabled` is on. A theme layout places the
  component where it wants it, usually just before `@stack('scripts')`. See
  [Blade components](blade-components.md#commercebottom-nav).
- **Buy bar** on the product page: `commerce.js` copies the quantity and add button of the buy
  form into a bar along the bottom. It shows once the form's controls leave the screen and hides
  when they are back. With the bottom navigation on screen, it waits until the controls have
  scrolled up past the top: before the shopper reaches the form, the navigation stays. The bar
  follows where the form is, so a jump that skips over it (Home/End, an anchor link, tapping the
  status bar to go to the top) still swaps the bars back. The form still owns quantity, validation
  and the submission. While it shows, `<html data-commerce-sticky="buy-bar">` hides the bottom
  navigation and makes it inert.

Both bars reserve the bottom of the page: the body's bottom padding and the scroll padding are
`--commerce-sticky-space`, the taller of the two bars, safe area included. Neither bar changes the
layout when they swap. `commerce.js` measures them into `--commerce-bottom-nav-space` and
`--commerce-buy-bar-space`, so a theme can change their height. A theme that adds its own floating
element (a chat button, a cookie bar) offsets it by `var(--commerce-sticky-space)`.

| Hook | Use |
| --- | --- |
| `.commerce-bottom-nav`, `__list`, `__item`, `__item--{key}`, `__link`, `__icon`, `__label`, `__count` | Restyle the navigation; `[aria-current]` marks the current destination |
| `--commerce-bottom-nav-height` (60px), `-bg`, `-fg`, `-line`, `-active`, `-count-bg`, `-count-fg`, `-font-size` | Size and colours without new rules |
| `.commerce-buy-bar`, `.is-visible`, `--summary`, `__summary`, `__image`, `__text`, `__title`, `__variant`, `__price`, `__controls`, `__extra` | Restyle the buy bar |
| `--commerce-buy-bar-shadow`, `-stepper-border`, `-button-transform` (`none`), `-controls-width` (420px) | Tune the bar without new rules; set `-button-transform: uppercase` for a shouting label |
| `html[data-commerce-sticky=buy-bar]` | Style anything else while the buy bar is up |
| `commerce:sticky-bar` event (`detail.bar`: `buy-bar` or `bottom-nav`) | React when the bars swap |
| `product.buy_bar` slot (`$entry`, `$product`) | Add to the buy bar: a cart link, the price |

### The product summary in the buy bar

From 768px the buy bar is a full product line: on the left a small photo, the product title, the
chosen variant ("3-Seater · Oat linen", or "Choose options" while an option is still open) and the
live price (the sale price with the original struck through); on the right the quantity and the add
button. Its content lines up with the page container (`--commerce-container` and
`--commerce-gutter`), not the middle of the screen. Phones keep the compact bar (quantity and the
button across the width): at 390px a title and an Indonesian price would squeeze the button or make
the bar taller over the page, and the same line is one scroll away.

The summary comes from `partials/buy-bar.blade.php`, a `<template data-commerce-buy-bar-summary>` in
the buy form that `commerce.js` copies into the bar. It follows the variant picker through its
`commerce:variant` event, with no extra requests:

| Hook | What it holds |
| --- | --- |
| `data-commerce-buy-bar-images` (on the template) | `{"default": url, "variants": {id: url}}`: the product's first photo and each variant's own (`ProductView::thumbnails()`) |
| `data-choose-label` (on the template) | The text while an option is still to choose (`storefront.product.choose_options`) |
| `[data-commerce-buy-bar-image]` | The photo; it switches to the selected variant's own, else the product's |
| `[data-commerce-buy-bar-variant]` | The chosen values, joined with " · " (variable products only) |
| `[data-commerce-buy-bar-price]` | A copy of the form's `[data-commerce-price]`, refreshed with each variant, without its `data-commerce-*` hooks |

While the shopper still has to choose an option, the bar stays up and its button scrolls to the
first open option group and focuses it instead of adding. A theme that already puts the price in the
`product.buy_bar` slot can drop it there or hide `.commerce-buy-bar__price`.

An app that overrides `partials/buy.blade.php` gets the summary by adding, inside the buy form after
`product.buy-controls`:

```blade
@include(\Sunrice\Commerce\Storefront\Layout::view('partials.buy-bar'))
```

Without it the bar keeps only the quantity and the add button.

The navigation is hidden from 1024px up. To show it there too, or to hide it earlier, override
`.commerce-bottom-nav { display: … }` in your stylesheet.

**Gallery.** The product gallery shows a "2 / 5" counter on the photo
(`commerce.storefront.gallery_counter`, `.commerce-gallery__counter`, styled with
`--commerce-gallery-counter-bg`, `-fg`, `-radius` and `-inset`). The thumbnails already say which
photo is selected, so screen readers skip the counter. When the selected photo changes, the gallery
sends `commerce:gallery` with `detail.index` (from 0) and `detail.count`, and sets
`--commerce-gallery-index` and `--commerce-gallery-count` on itself. The `product.gallery_stage`
slot (`$entry`, `$gallery`) adds to the photo stage, for example a badge or a share button. The
lightbox has its own counter (`.commerce-gallery__counter--lightbox`, the same
`data-commerce-gallery-current` hook, `--commerce-lightbox-counter-*`). Since 0.6.3 its photos sit
on a native scroll-snap track (`data-commerce-gallery-track`, one `data-commerce-gallery-lightbox-slide`
per photo), so a swipe scrolls like the page's gallery. A published copy from before 0.6.3 keeps
working without the swipe; copy the track into its `<dialog>` in place of
`<img data-commerce-gallery-zoom>` to get it. A published `partials.product-gallery` from before 0.6.1 keeps working
without the lightbox counter; copy the `<p class="commerce-gallery__counter commerce-gallery__counter--lightbox">`
into its `<dialog>` to get it.

## Mega menu

`<x-commerce::mega-menu>` is an optional category menu for a theme header
([component and props](blade-components.md#commercemega-menu), [tokens, hooks and a worked
example](theming.md#mega-menu)). Commerce's own minimal layout doesn't render it; a theme places it
in its header, usually instead of a hand-built `data-commerce-nav` list. It renders five partials,
each of which an app can copy alone to `resources/views/commerce/partials/mega-menu/`:

| Partial | Renders | Copy it to |
| --- | --- | --- |
| `menu` | The `<nav data-commerce-mega>`, the phone menu button and drawer, the top list | Move the drawer head, add a search field |
| `item` | A top item: its link, the panel's button, the panel | Put an icon before the label |
| `panel` | The columns, the featured block and "Shop all" | Put the featured block first, drop "Shop all" |
| `column` | A child: image, heading and count, its links, "N more" | Put the image under the links, show counts differently |
| `featured` | The promo block | A different promo card |

Keep the `data-commerce-mega-*` hooks, the `aria-expanded` and `aria-controls` buttons and the
panel ids when copying. Restyling, more columns, another order or other data need no copy: use the
tokens, props, slots and hooks first.

Without JavaScript the labels stay links, a panel opens with `:hover` and `:focus-within`, and on
phones the list shows in the page. To keep the markup but not the script, pass
`:interactive="false"`; to leave the menu out everywhere, set
`commerce.storefront.mega_menu.enabled` to `false`.

## Translations

All storefront text is in translation files (`commerce::storefront.cart.title`…), in English and
Indonesian:

```bash
php artisan vendor:publish --tag=commerce-translations
```

This copies `resources/lang/{en,id}/*.php` to `lang/vendor/commerce/`: `account`, `checkout`,
`digital`, `documents`, `emails`, `orders`, `payments`, `storefront` and `validation`. Edit the
lines you want; Laravel uses your copy first.

## Template reference

Each template starts with a comment listing its variables. The tables below follow those comments
and the controllers that render them. Every store page also gets `$seoTitle`.

### Pages

| Template | Variables |
| --- | --- |
| `product` | `$entry` (from Sunrice). Reads the product with `commerce_product($entry)`; shows the gallery, title, excerpt, `<x-commerce::product>`, wishlist and compare buttons, description, `specifications`, `size_guide`, `faq`, the inquiry form (when the call to action is an inquiry) and `related_products`. |
| `shop` | `$collection` (from Sunrice). A search box (`q`) and `<x-commerce::products :filters="true" />`. |
| `category` | `$term`: the category. Banner, description, child categories, filters (without its own facet) and products. |
| `brand` | `$term`: the brand. Logo, description, website, filters and products. |
| `tag` | `$term`: the tag. |
| `brands` | `$brands`: brands with live products, each `['name', 'url', 'logo', 'count']`. |
| `cart` | `$cart`: `CartView`, rendered with `<x-commerce::cart>`. |
| `checkout` | `$cart` (CartView), `$state` (CalculationState), `$data` (CheckoutData), `$mode` (CheckoutMode), `$settings`, `$needsAddress`, `$deliveryOffered` (a courier method exists), `$paymentMethods`, `$savedAddresses`, `$loyaltyPoints`, `$extraFields`, `$termsUrl`, `$submitLabel`, `$captcha` (optional widget HTML). See [checkout.md](checkout.md). |
| `order` | `$order`, `$payment`, `$instructionsView`, `$payUrl`, `$whatsappUrl`, `$openWhatsApp`, `$downloads`, `$invoiceUrl`, `$canCancel`. Also renders quotes. See [orders.md](orders.md). |
| `pay` | `$order`, `$methods`: pay an unpaid order, or choose another method. |
| `confirm-payment` | The form for `$order` (the signed-in account's) and its pending `$payment`; `$accounts` (bank accounts paid into), `$proofRequired`, `$captcha` (widget data or null). |
| `wishlist` | `$wishlist`, `$products` (product entries), `$shareUrl`, `$readOnly` (true on a shared list), `$ownerName` on a shared account wishlist. |
| `partials.order-cancel` | `$cancelUrl`. Order cancellation confirmation shared by My Account and the order confirmation page. |
| `compare` | `$entries` (product entries side by side), `$fields` (the compared attributes), `$specLabels`. |
| `flash-sales` | `$running` and `$upcoming`: FlashSale models. |
| `flash-sale` | `$sale`: FlashSale, `$products`: product entries. |

### Account pages

Account pages extend `account.layout` and fill `@section('commerce-account')`. They all get
`$customer` and `$user`. The menu is the account package's, so extension pages can extend the
layout directly.

| Template | Variables |
| --- | --- |
| `account.layout` | The account package's layout around the page, with the store's styles and flash messages. |
| `account.addresses` | `$addresses`, `$editing` (the address being edited, or null), `$showAddressForm` (true for `?add=1` or a valid `?edit={id}`). Since 0.6.13 `data-commerce-address-book` around it, the list in `data-commerce-address-list` (`account.address-list`) and `account.address-dialog`. |
| `account.orders` | `$orders` (paginated, with filter query parameters), `$type`: `order`, `$orderFilters` (entered values), `$orderCategories`, `$orderFilterErrors` (validation messages), `$filtersActive` (whether any filters were applied). Renders the legacy `account.overview` slot. |
| `account.quotes` | `$orders` (paginated), `$type`: `quote`. |
| `account.order` | The `order` page's variables. |
| `account.downloads` | `$grants`: DownloadGrant models. |

### Partials

| Partial | Variables |
| --- | --- |
| `partials.assets` | — Links the published theme. Included once by every store page. |
| `partials.captcha` | `$captcha`: the configured Sunrice widget HTML and its form error. Include inside the form. |
| `partials.header-links` | — Account, wishlist, comparison and mini cart links for your header. |
| `partials.mega-menu.menu` | `$items`, `$layout`, `$columns`, `$interactive`, `$menuId`, `$menuLabel`, `$attributes`; slots `$before`, `$after`, `$links`, `$featured`, `featured-{key}`. The body of `<x-commerce::mega-menu>`: the `<nav>`, the phone drawer and the top list. |
| `partials.mega-menu.item` | `$item`, `$menuId`, `$slots`: a top item (its link, the panel button, the panel). |
| `partials.mega-menu.panel` | `$item`, `$panelId`, `$slots`: the columns, the featured block and "Shop all". |
| `partials.mega-menu.column` | `$column`: its image, heading link and count, its links and "N more". |
| `partials.mega-menu.featured` | `$item`, `$slots`: the promo block (the item's `featured`, the `mega_menu.featured` storefront slot and the menu's featured slots). |
| `partials.buy` | `$product` (ProductView). The body of `<x-commerce::product>`. |
| `partials.bulk-pricing` | `$tiers`: resolved rows with `min_qty`, the formatted unit `price` and a discount `label`. Override `resources/views/commerce/partials/bulk-pricing.blade.php` to change the display. The buying block includes it when there are tiers to show. |
| `partials.price` | `$product`, optional `$priceDisplay` (`range` or `from`). The body of `<x-commerce::price>`; product cards pass `commerce.storefront.card_price`. |
| `partials.product-table` | `$products`: the current page of product entries. The list view (`?view=table`): one calm row per product, data from `Catalog\ProductRow` (0.6.86, simpler since 0.6.92, see [listing-list-view.md](listing-list-view.md)). Override `resources/views/commerce/partials/product-table.blade.php` to change the rows. Filters, sorting and pagination are handled by the listing. |
| `partials.badges` | `$product`: sale, new, stock and featured badges. |
| `partials.vouchers` | `$vouchers`, `$product`, `$compact`, `$limit`, `$id`. The body of `<x-commerce::vouchers>`: store voucher badges and their details dialog. |
| `partials.voucher-row` | `$voucher` (`StoreVoucher`), optional `$id`, `$tag` (`article` / `li`), `$offer` (`VoucherOffer`), `$context` (`cart` / `checkout`); older `$state`, `$status`. One store voucher as a ticket (0.6.142): `label()`, `summary()` and a status line; with `$offer` a stub with Use (applies it, `use=1`), Remove, or a disabled Use with the reason. Shared by the product page's vouchers dialog and the cart/checkout list. |
| `partials.voucher-offers` | `$cart`, `$context` (`cart` / `checkout`), `$id`. "See store vouchers (N)" under the voucher field and its bottom sheet of `partials.voucher-row` tickets: Applied + Remove, Use, or why not (0.6.142). |
| `partials.product-vouchers` | `$product` or `$entry`. Renders `<x-commerce::vouchers>` in the product page's voucher slot while Settings → Catalog shows store vouchers. |
| `partials.stock` | `$product`: "In stock", "Only 3 left"… |
| `partials.variant-picker` | `$product`: one radio group per option. |
| `partials.cta` | `$product`: WhatsApp, external shop or inquiry, when the product isn't sold by cart. |
| `partials.inquiry-form` | `$product`: the Sunrice form `commerce.catalog.inquiry_form`. |
| `partials.structured-data` | `$product`: schema.org Product JSON-LD. |
| `partials.product-card` | `$entry`: a product in a listing. |
| `partials.products` | `$products` (paginator of entries), `$query`, `$paginate`, `$filters`, `$limit`, `$table`, `$pagination` (`infinite`, `load_more` or `pages`). The body of `<x-commerce::products>`. A paginated grid carries `data-commerce-products-grid` and includes `partials.listing-pager` before (`'position' => 'start'`) and after it (`'end'`). |
| `partials.listing-pager` | `$products`, `$pagination`, `$position` (`start` or `end`). Start: the fragment mark and, past page 1, "Show previous products". End: the numbered page links (always), then for infinite scroll and Load more the pager (`data-commerce-pager`: the Load more link, progress, loading and error states, live region) and the end mark. See [listing-pagination.md](listing-pagination.md#theming). Since 0.6.26. |
| `partials.filters` | `$facets`, `$titles`, `$prices`, `$without`, `$param()` (a taxonomy's or filter's query parameter: `brand`, `color`, `min_price`), `$value()` (a facet term's value: its slug), `$isAttribute()`, `$leavesOut()` (the page's own facet), `$state` (`Catalog\FilterState`), `$urls` (`Catalog\FilterUrls`), `$sort`, `$openSections`, `$instant`, `$activeCount`, `$slot`. The body of `<x-commerce::product-filter>`: accordion sections, Clear all and Apply. The form carries `$urls->formAttributes()`. |
| `partials.flash-sale` | `$sale`, `$products` (entries), `$limit`. The body of `<x-commerce::flash-sale>`. |
| `partials.countdown` | `$until`: an ISO 8601 time. |
| `partials.cart` | `$cart` (CartView), `$lines` (this page of `$cart->lines`, a paginator: loop over it and show `$lines->links()`). The body of `<x-commerce::cart>`. |
| `partials.mini-cart` | `$count`. The body of `<x-commerce::mini-cart>`, with the drawer (`data-commerce-drawer-lines`, `data-commerce-drawer-item-api`). Its lines and totals come from `partials.mini-cart-lines`, `partials.mini-cart-line` and `partials.mini-cart-summary`. |
| `partials.bottom-nav` | `$links` (`key`, `label`, `url`, `icon`, `current`, `count`). The body of `<x-commerce::bottom-nav>`. |
| `partials.wishlist-button` | `$productId`, `$saved`. |
| `partials.whatsapp` | `$product` (a ProductView, or null away from a product), `$href` (`/go/whatsapp/{entry}?variant=…` on a product), `$phone` (away from a product), `$variant`, `$label`, `$position`, `$message`, `$query`. `<x-commerce::whatsapp>`: renders Sunrice CMS's `<x-sunrice-cms::whatsapp>`; a copy keeps `data-commerce-whatsapp` (the product id) so `commerce.js` keeps `?variant=` and `?qty=` current. |
| `partials.compare-button` | `$productId`, `$added`. |
| `partials.totals` | `$state` (CalculationState). |
| `partials.checkout-summary` | `$cart`, `$state`. Lines after `commerce.cart.preview_lines` are folded in a `<details>`. |
| `partials.checkout-field` | `$field`: an extension checkout field (`handle`, `label`, `type`, `options`, `instructions`). |
| `partials.shipping-methods` | `$state`, `$data`, optional `$deliveryOffered`. |
| `partials.payment-methods` | `$paymentMethods` (`[{key, title, description}]`), `$data`. |
| `partials.address-fields` | `$address`, `$prefix`: country → province → city → district (→ village) selects filled from the regions API. |
| `partials.order-items` | `$order`: the lines (one row per order item) and totals; used by My Account's order page. |
| `partials.order-lines` | 0.6.111, the order page: `$order`, `$lines` (`Orders\OrderLines`, a flash sale split joined as in the cart), `$thumbnails`. |
| `partials.order-totals` | 0.6.111: `$order`, optional `$balance` (adds Paid and Balance due while a deposit leaves some to pay). |
| `partials.downloads` | `$grants`. |
| `partials.messages` | — Flash messages (`commerce.success`, `commerce.error` in the session). |
| `partials.listing` | `$query`, `$without`: the filter column (a drawer on phones), the toolbar (Filters button with its count, sort, grid or table), the active filters and the products. Used by the shop, category, brand and tag pages. |
| `partials.active-filters` | `$query`, `$without`: the filters in use as removable chips, each linking to the clean address without it (`FilterUrls::url($state->without(...))`). |
| `partials.product-extras` | `$product`: a bundle's contents, a digital product's delivery, shipping notes. |
| `partials.product-gallery` | `$entry`, `$gallery`, `$variantImages`, `$content`. Carousel, photo counter, `product.gallery_stage` slot, lightbox and video. |
| `partials.product-gallery-video` | `$video`, `$index`, `$eager`, `$fallback`. The product video's gallery slide: poster, play button, link to the video (0.6.81, [Product video](catalog.md#product-video)). |
| `partials.product-summary`, `product.heading` | Product information and purchase section. The heading uses `$entry`, `$product`, `$brand` and `$locale`. |
| `partials.product-details`, `product.description`, `product.specifications`, `product.questions`, `product.size-guide`, `product.information`, `product.information-block` | The detail group and its individual panels. Description uses `$entry`. The other panels use the product's resolved `$content`. |
| `product.buy-controls`, `product.actions` | Quantity and add-to-cart controls use `$product`, `$default` and `$action`; since 0.6.5 the quantity's `max` is `$product->addMax($default, $product->inCart())` (what one add can take less what the cart holds) and `[data-commerce-quantity-limit]` carries `data-in-cart` and the in-cart messages (see [theming](theming.md#quantity-stepper)). A copied `buy-controls` without them keeps the 0.6.4 behaviour, with the server's "Only N of … left." as the fallback. Wishlist and Compare controls use `$entry` and `$projectedProduct`. |
| `partials.reviews`, `product.review-form` | Reviews use `$product`, `$reviews` (the newest `$limit`, `catalog.reviews_on_product`), `$total`, `$allUrl`, `$dialogUrl`, `$breakdown`, `$blocked` and `$ownReview`. The latter contains the signed-in buyer's own review and drives the private moderation status and edit form. With more reviews than it shows, it links "See all reviews (N)" (`data-commerce-reviews-all`) and includes `partials.reviews-dialog`. Since 0.6.6 a copy without the link still shows only the newest reviews (`$reviews->links()` renders nothing): add the link from the package's partial. |
| `partials.review` | `$review`: one approved review (stars, date, title, name, verified purchase, text, the store's reply). Shared by the product page, the reviews page and the dialog's pages. Since 0.6.6. |
| `reviews` | `$product`, `$entry` (the product's page in this language), `$productUrl`, `$reviews` (a paginator, 10 a page, `?page=2`). The reviews page `GET reviews/{product}`: every approved review, newest first, marked `noindex, follow`. Since 0.6.6. |
| `partials.reviews-dialog` | `$url` (the fragment endpoint). The All reviews `<x-commerce::dialog>` (`data-commerce-reviews-dialog`, `data-commerce-reviews-dialog-content`). Since 0.6.6. |
| `partials.reviews-page` | `$reviews` (a paginator, 10 a page). What `GET reviews/{product}/list?page=N` answers: the reviews (`data-commerce-reviews-list`), and Previous and Next buttons (`data-commerce-reviews-page`) around "Page 2 of 5". Since 0.6.6. |
| `product.upsells`, `product.related`, `partials.recommendations` | Each product list takes `$entry`. The shared renderer receives `$items`, `$kind` and `$heading`. Cards use `partials.product-card`. |
| `partials.compare-table`, `partials.wishlist-share` | Comparison receives `$entries`, `$fields`, `$specLabels` and `$specValues`. Sharing receives `$shareUrl`, `$sharedNotice` and `$sharesName`; see [Wishlist sharing](#wishlist-sharing). |
| `partials.wishlist-sort` | The wishlist's sort (since 0.6.22): a GET form (`data-commerce-wishlist-sort`) with the catalog toolbar's `.commerce-listing__sort` markup, receiving `$sort` and `$sorts` (the `wishlist` view gets both). It keeps the page's other query parameters; commerce.js submits it on change. |
| `partials.breadcrumbs` | `$items`: `[{label, url}]`, the last one the current page. |
| `partials.empty` | `$title`, `$text`, `$action` (`{url, label}`), `$icon`: an empty state. |
| `partials.pagination` | The page links (`$paginator->links(Layout::view('partials.pagination'))`). Product listings wrap them in `partials.listing-pager`; the cart, account orders and the reviews page use them directly ([listing-pagination.md](listing-pagination.md#other-paginated-pages)). |
| `partials.icon` | `$name`: a decorative line icon (search, user, heart, bag, menu, close, filter, share, link…). |
| `partials.field-error` | `$name`, optional `$id`: a field's validation message under the field, with the id `commerce_field_error_id($name)` that the input's `commerce_field_error_attributes($name)` points at. See [Form errors](theming.md#form-errors). |
| `partials.checkout-contact-fields` | `$data` (CheckoutData), `$settings`, optional `$contactDefaults` (`name`, `phone`). The name and phone fields with their errors, shared by `checkout.contact` and its pickup contact (`data-commerce-pickup-contact`, which passes the shipping address as defaults). The phone is required while `checkout.require_phone` is on. Keep the field names `name` and `phone`: the pickup switch copies them from the shipping address. |
| `partials.collection-button` | `$collection` (`wishlist` or `compare`), `$productId`, `$selected`, `$icon`, `$selectedLabel` (the translation key used once selected: `saved` or `remove`), `$compact`. The shared add-or-remove form behind `partials.wishlist-button` and `partials.compare-button`: it posts to `commerce.{collection}.add` or `.remove` and carries the `data-commerce-collection` hooks that save without a reload. Restyle `.commerce-wishlist-button` or `.commerce-compare-button` rather than copying it. |
| `partials.filter-option` | `$term` (`{id, name, slug, count, selected}`), `$label`, `$name` (the query-string name, such as `category` or `color`; the checkbox is `{$name}[]` with `$value($term)`, the term's slug), `$path` (the parent path for the screen reader label, or null), `$branch` (a parent category), `$isSwatches`, `$swatchOf()`. One checkbox of `partials.filters` with its swatch and count. A parent category's checkbox gets `data-commerce-filter-parent` and no count. |
| `partials.filter-tree` | `$nodes` (each `{term, label, selected, children}`), `$parentPath`, `$L`, plus the `partials.filter-option` variables. The nested category facet: a parent's checkbox, a `<details class="commerce-filters__branch">` that opens while something inside is selected, and the children, sorted by name. Includes itself for each level. |
| `partials.product-search-feedback` | — The live match count under the shop search (`role="status"`): `data-commerce-search-result`, `data-commerce-search-count` and the `data-commerce-search-link` "View results" link. Include it inside the search form that has `data-commerce-product-search`. |

The storefront script fetches the selected catalog URL and replaces the filter panel and results in
place. Keep `data-commerce-listing`, `data-commerce-filter-panel`, `data-commerce-listing-results`
and the status and filter controls when overriding the listing. The filter form and result links
also work as regular GET navigation. Filter changes, sorting, view switches and pagination use the
browser's history so the chosen catalog URL can be bookmarked or shared. How the grid goes past its
first page (infinite scroll by default, Load more or numbered pages) is in
[listing-pagination.md](listing-pagination.md).

Every filter link is a clean address from `Catalog\FilterUrls` (`?brand=acme,nusa&color=oak`; see
[Filter addresses](catalog.md#filter-addresses)). Build your own links with it rather than
`request()->except()` and `url()->query()`, which write `brand%5B0%5D=14` or `%2C`:

```blade
@php($urls = app(\Sunrice\Commerce\Catalog\FilterUrls::class))
<a href="{{ $urls->url($urls->current()->withoutOther(['page']), $category->url()) }}">{{ $category->title() }}</a>
```

Without JavaScript the form sends `brand[]=acme&brand[]=nusa&min_price=` and the page redirects to
the clean address; `commerce.js` writes the clean address itself from the form's
`data-commerce-filter-params` (the parameters in order) and `data-commerce-filter-separator`, and
follows the server's redirect when it differs.

The listing's hooks, for themes that restyle it rather than override it:

| Hook | What it does |
| --- | --- |
| `data-commerce-filters` (the form, `id="commerce-filters"`) | The filter form; `data-commerce-filters-instant` applies changes at once on wide screens; `data-commerce-filter-params` and `data-commerce-filter-separator` say how to write its address |
| `data-commerce-filter-section="…"` | A `<details>` section whose open state is remembered |
| `data-commerce-filters-apply`, `data-commerce-filters-clear`, `data-commerce-filters-close` | Apply, Clear all, the drawer's close button. Apply reads "Apply"; in the drawer `commerce.js` fills its `data-commerce-filters-show` span with "Show 12 products" |
| `data-commerce-filters-badge` | The number of filters in use, in the panel heading |
| `data-commerce-filters-open`, `data-commerce-filters-count` | The toolbar's Filters button (shown with JavaScript) and its count, kept in sync after updates |
| `data-commerce-sort` (`form="commerce-filters"`), `data-commerce-sort-apply` | The toolbar sort, applied on change; its Apply button is the no-JavaScript fallback |
| `data-commerce-wishlist-sort` (a form around `data-commerce-sort`) | The wishlist's sort (`partials.wishlist-sort`): submitted on change; its Apply button is the no-JavaScript fallback |
| `data-commerce-filters-side="right\|left"` (on the listing) | The drawer's side |
| `data-commerce-show-label`, `data-commerce-total` (on `.commerce-products`) | The results' "Show N products" label and total |

Restyle them with `--commerce-filters-width` (the column, 240px),
`--commerce-filters-drawer-width` (`min(100% - 48px, var(--commerce-drawer-width))`) and `--commerce-filter-chip-radius`
(the size chips' corners, `--commerce-radius` by default), plus the usual colour tokens.

In a category tree, the checkbox on a parent selects the category and all of its descendants.
The adjacent control expands the branch. Selecting a subcategory replaces any selected ancestors
within that branch, while filters selected in separate branches remain applied.

The checkout partials are also rendered by `POST /checkout/refresh`, so keep their outer elements
(`data-commerce-rates`, `data-commerce-payments`, `data-commerce-summary`) when you edit them.

### Product information and size guide

`Sunrice\Commerce\Catalog\ProductContent::forEntry($entry)` returns the resolved `size_guide`
HTML (or `null` when hidden or empty), its `size_guide_presentation`, and the ordered
`information` list of `title`, `content` (hydrated CMS rich text), and `presentation`.
Both presentation values use `accordion` or `popup`. A theme can set
`commerce.catalog.size_guide_presentation` to `popup` for products whose size guide uses the
storefront default. An explicit choice in the product editor takes priority.

Register a view on `product.after_summary` for a shortcut above the product options. The slot
receives `$entry`. Render the link only when the guide is available.

```blade
@if (filled(app(\Sunrice\Commerce\Catalog\ProductContent::class)->forEntry($entry)['size_guide']))
    <a href="#size-guide" data-commerce-dialog-open="size-guide-dialog">
        {{ __('commerce::storefront.product.size_guide') }}
    </a>
@endif
```

Keep `product.size-guide` in the details group once. `#size-guide` is the fragment for both modes,
including pages without JavaScript. With the Commerce script and a popup, the link opens the
dialog in place and focus returns to that link on close. With an accordion, or when the browser
cannot open a modal, the link goes to the guide's disclosure. The guide HTML is rendered once.
Table columns that are empty in every row (a "Notes" column nobody filled in) are left out of
size guides and information blocks; tables with merged cells are shown as written.

For another dialog, use `<x-commerce::dialog :id="$id" :title="$title">…</x-commerce::dialog>`
with a unique ID. Put that same ID in `data-commerce-dialog-open` on its trigger. Give links a
working `href` fallback, or render buttons with `hidden` so the script reveals them when the
dialog can open. The component offers a labeled native modal, an icon-only close button and a
scrollable body. The close button (`.commerce-dialog__close`) is an X with `aria-label` "Close" ("Tutup"),
a 44px tap target (`--commerce-dialog-close-size`) and a focus ring only for keyboard focus
(`:focus-visible`); Escape and a click on the backdrop close the dialog too. Style `.commerce-dialog`,
`.commerce-dialog__header`, `.commerce-dialog__close`, `.commerce-dialog__body`, and
`.commerce-information__trigger` in the theme. Keep the updated Commerce JS and CSS loaded.
Add the `commerce-dialog--sheet` class for a dialog that becomes a bottom sheet under 600px wide
(full width, rounded top corners from `--commerce-sheet-radius`, safe-area padding, a slide-up that
respects reduced motion). The phone rule is `.commerce-dialog.commerce-dialog--sheet`, so it wins over a
width you give the dialog's own class.

### Wishlist sharing

`partials.wishlist-share` renders in the wishlist header, next to the title and product count:

- A quiet **Share** action (icon and text, `.commerce-wishlist-share__trigger`). While the list is
  private it is the submit button of the `commerce.wishlist.share` form (`on=1`). With the Commerce
  script the form is sent as JSON and the share dialog opens with the new link; without it the page
  reloads with the link shown under the header.
- A small **Shared** state (`.commerce-wishlist-share__status`, `data-commerce-share-status`) while
  the link is on. The Share action then opens the dialog.
- The share dialog, `<x-commerce::dialog>` with `commerce-dialog--sheet`: the privacy note as plain
  helper text, a read-only link field that selects itself on focus, **Copy link** (shows "Copied" for
  two seconds and announces it in a polite live region; on plain http it falls back to
  `execCommand('copy')`, and if that fails it selects the link and shows "Press Ctrl+C to copy."), the device share sheet button where
  `navigator.share` exists, and **Stop sharing** as a quiet text action that asks for confirmation
  first. Stopping closes the dialog, returns focus to Share and shows a toast. Without JavaScript the
  same content renders in the page (`data-commerce-dialog-fallback`) and Stop sharing posts straight
  away.

The share route answers JSON requests (`Accept: application/json`) with `shared`, `url` (or `null`)
and `message`, and still redirects back for form posts. It only changes the visitor's own wishlist.

Restyle it with the `.commerce-wishlist-share__*` classes (`actions`, `trigger`, `status`,
`fallback`, `panel`, `note`, `label`, `link`, `buttons`, `copy`, `native`, `stop`, `stop-ask`,
`confirm`, `dialog`), `.commerce-wishlist__header`, the `--commerce-*` tokens and
`[data-commerce-copied]` on the copy button. The script finds its parts by the
`data-commerce-wishlist-share`, `data-commerce-share-*` hooks, so keep those if you publish the
partial. Strings live under `commerce::storefront.wishlist.*` (`share_action`, `share_title`,
`shared_status`, `copy_link`, `link_copied`, `share_via`, `stop_confirm`, `keep_sharing`,
`share_failed`) in English and Indonesian.

### Payment partials

Shown on the order and pay pages for a payment's method ([payments.md](payments.md)). Each gets
`$order` and `$payment`.

| Partial | Shows |
| --- | --- |
| `payments.bank-transfer` | The amount and accounts from the payment's snapshot, with copy buttons |
| `payments.instructions` | Instructions (QRIS, e-wallet…) from the payment's snapshot |
| `payments.cod` | Cash on delivery |
| `payments.confirm-link` | The "I have paid" link, when the method asks for a confirmation |
| `payments.gateway` | The payment gateway's customer instructions |

Published Commerce payment partials are used on order confirmation and in My Account.
Third-party gateways can return their own namespaced Blade view via `instructionsView()`.

## Theme assets

The theme ships in `public/vendor/commerce/theme/`, next to the admin bundle's
`public/vendor/commerce/admin/` (`commerce:install`, `commerce:publish-assets` and Sunrice's
`sunrice:assets` copy it; see [Deploying](installation.md#deploying)). Publishing the templates also copies it to
`public/commerce-theme/` for you to edit; `partials.assets` links that copy when it exists, else the
shipped one, with a version from the file time. See [Upgrading](upgrading.md#published-templates)
for updates to a published theme.

**`commerce.css`** styles the `commerce-*` classes, in sections (tokens, base, header links,
sections, components, cards, listings, cart, drawer, checkout, order, account, lists, product,
bottom navigation and sticky bars).
Its colours, corners and font are variables (`--commerce-bg`, `--commerce-surface`,
`--commerce-fg`, `--commerce-muted`, `--commerce-line`, `--commerce-accent`, `--commerce-sale`,
`--commerce-ok`, `--commerce-warn`, `--commerce-radius`, `--commerce-font`); see
[the design tokens](theming.md#design-tokens) for all of them. Base element styles (fonts, inputs) only apply in Commerce's
minimal store layout, whose `<html>` has the class `commerce-site`, so the store components fit
into your own layout's look.

**`commerce.js`** is plain JavaScript with no build step. It works from `data-commerce-*`
attributes:

- **Add to cart** (`[data-commerce-add]`): posts the form to the cart API and stays on the page,
  updates every `[data-commerce-cart-count]` and shows a toast at the top with a link to the cart after a
  successful add. A submit button named `buy_now` still posts normally. If the API response cannot
  confirm what happened, Commerce does not resend the request. Include `partials.add-recovery` in
  published add-to-cart forms for the success toast link and the inline recovery notice.
- **Floating product controls** (the buy bar) appear at the bottom of a `.commerce-product` page
  when `data-commerce-buy-controls` scrolls out of view. Both sets share the selected quantity and
  submit the same form. The controls disappear again when the original controls return to view.
  While they show, the [bottom navigation](#bottom-navigation-and-the-buy-bar) steps aside.
- **Wishlist and Compare** use the existing form routes. The storefront updates the selection
  without reloading product and listing pages, then shows a shortcut in the success toast.
- **Cart removal** uses a trash button and a shared confirmation dialog from `partials.cart`.
  With JavaScript off, the trash control opens an inline confirmation.
- **Checkout refresh** (`[data-commerce-checkout]`): changes to pricing inputs post the form to
  `/checkout/refresh` and replace the shipping rates, payment methods and summary. Choosing pickup
  asks no address: it hides the shipping address, saved addresses, "save address" and billing
  (`data-commerce-delivery-only`) and shows the name and phone (`data-commerce-pickup-contact`) and the
  location's instructions (`data-commerce-pickup-detail`). The hidden address stays in the form so the
  courier rates stay listed; the server neither validates nor stores it for pickup. While only pickup
  rates are listed, "Delivery to an address" brings the address back. "Use a different billing
  address" (`data-commerce-billing`) sets `billing_same` and refreshes the totals. Applying or removing
  a voucher updates both the voucher panel and totals. The checkout keeps the latest selections when
  requests overlap, announces progress via `data-commerce-checkout-status` and shows the
  `data-commerce-update` form button if refreshing fails.
- **Store vouchers** (`[data-commerce-voucher-open]`): a badge opens the vouchers dialog
  (`data-commerce-dialog-open`) and marks its voucher with `data-current`.
- **Copy buttons** (`[data-commerce-copy-button]`): copy the `data-commerce-copy` value next to them
  (amounts, account numbers) to the clipboard.
- **Gallery**: when the variant picker picks a variant with its own image, the gallery moves to
  that photo. Thumbnails, arrows, swiping and the arrow keys move between photos, the
  `[data-commerce-gallery-counter]` follows, and `commerce:gallery` reports the selected photo.
- **Bottom navigation** (`[data-commerce-bottom-nav]`): hidden and inert while the buy bar shows;
  its height is kept in `--commerce-bottom-nav-space`.
- **Mega menu** (`[data-commerce-mega]`): hover with an intent delay, click and keyboard panels, one
  at a time, and the drawer on phones. See [Mega menu](#mega-menu).
- **Menu and filters**: the menu drawer and mega panels of a header using `data-commerce-nav`, the
  filter drawer on small screens ("Show N products", close when unchanged), instant filtering on
  wide screens, the live sort, remembered filter sections, and quantity steppers (`[data-commerce-stepper]`; with
  `data-commerce-autosubmit` a cart line saves itself; − and + are disabled at the input's `min` and `max`).
- **Mini-cart drawer**: a click on `[data-commerce-mini-cart]` asks the cart API for the drawer
  (`?drawer=1&lines=N`, with `N` from `data-commerce-drawer-lines`, i.e.
  `commerce.cart.preview_lines`) and opens the `<dialog>`. The answer's `drawer.body` is
  `partials.mini-cart-lines` and `drawer.summary` is `partials.mini-cart-summary`, both rendered on
  the server; the script only puts them in `[data-commerce-drawer-body]` and
  `[data-commerce-drawer-summary]` and shows the footer when the cart has lines. A line's quantity
  form (`data-commerce-drawer-quantity`, with `step` buttons `-1` and `1`) and Remove form
  (`data-commerce-drawer-remove`) post through the API and the drawer is swapped again; without
  the script they post to the cart routes. To change a line, copy `partials.mini-cart-line` to
  `resources/views/commerce/partials/mini-cart-line.blade.php` and keep those hooks, the
  `data-commerce-drawer-line` attribute and the `quantity` field. A change the line can't fully take
  comes back with `line` (`item`, `message`, `code`, `error`): the message is already in the swapped
  line's HTML, and the script also puts it in `[data-commerce-drawer-status]` so it is announced.
  Ctrl- or Cmd-click opens the cart page. On an error it goes to the cart page.

After an AJAX add, it dispatches `commerce:cart-updated` (and the older `commerce:cart`) on
`document`, with the cart as `detail`:

```js
document.addEventListener('commerce:cart-updated', (event) => {
    const cart = event.detail; // { count, line_count, lines: [{ title, url, quantity, total: { formatted } }], totals, … }
    document.querySelector('.my-cart-badge').textContent = cart.count;
});
```

Two small scripts live in their partials instead, so they work without the theme: the variant
picker (it updates the price, compare-at price, SKU and button, and dispatches `commerce:variant`
with the chosen variant, bubbling from the buying block) and the countdown (it ticks every second).

### CSS skins

Save a stylesheet such as `public/themes/studio.css`, then set `'skin' => 'themes/studio.css'`
in the `storefront` array of `config/commerce.php`. Commerce loads it after the base stylesheet and
adds the file's modification time to its URL. A starter layout can load it across CMS and
Commerce pages. If your own layout loads assets, include `partials.assets` before its head and scripts
stacks render. Clear Laravel's config cache when changing the configured path.

```css
:root {
    --commerce-accent: #294b40;
    --commerce-radius: 6px;
}

.commerce-quantity-offer {
    border-radius: var(--commerce-radius);
}
```

## Storefront slots

Templates leave room for extensions with `<x-commerce::slot name="…" />`. The slots, where they
are and the variables they get are listed in
[extending.md](extending.md#storefront-slots).

## Storefront URL paths

Change a path in `commerce.storefront.paths`. Paths have no language prefix; other languages get
Sunrice's `/{locale}` prefix.

| Key | Default | Used by |
| --- | --- | --- |
| `cart` | `cart` | Cart |
| `checkout` | `checkout` | Checkout and its refresh |
| `order` | `order` | Order, pay, payment return, invoice, cancel |
| `confirm_payment` | `confirm-payment` | Payment confirmation |
| `quote` | `quote` | Quote page |
| `wishlist` | `wishlist` | Wishlist and shared wishlists |
| `compare` | `compare` | Compare |
| `brands` | `brands` | Brands index |
| `flash_sale` | `flash-sale` | Flash sales |
| `downloads` | `downloads` | Download links |
| `go` | `go` | Call-to-action redirects |
| `api` | `commerce/api` | The JSON API used by `commerce.js` and the address fields |
| `webhooks` | `commerce/webhooks` | Payment webhooks (not localized) |

```php
'storefront' => [
    'paths' => ['cart' => 'keranjang', 'checkout' => 'bayar'],
],
```

Paths must not clash with your Sunrice pages: commerce routes win over Sunrice's catch-all route.
Rebuild the route cache (`php artisan route:cache`) after a change. Always build links with `commerce_url()`, never by hand.

## SEO

- **Private pages stay out of search engines.** Cart, checkout, order, pay, quote,
  payment confirmation, account, wishlist, compare, downloads, `/go` and the cart API run the
  `commerce.noindex` middleware: the response gets `X-Robots-Tag: noindex, nofollow`, and the
  minimal layout also outputs a robots meta tag. Brands and flash sale pages are indexable.
- **Product JSON-LD.** The product template pushes `partials.structured-data` to the `head` stack:
  a schema.org `Product` with name, URL, SKU (simple products), gallery images and excerpt. Offers
  are added only when prices are visible: an `Offer`, or an `AggregateOffer` with low and high
  prices for a range, with availability (`InStock`, `OutOfStock`, `BackOrder`). See
  [`structuredData()`](helpers.md#productview).
- **Canonical URLs** come from `<x-sunrice-cms::seo>`. A product page points at the entry's URL in its
  language. A listing points at its own URL without the filter and sort parameters, keeping only
  the page number, so filtered views aren't indexed as copies. Combinations of filters are also
  `noindex, follow` (see [Filter addresses](catalog.md#filter-addresses)).
- **Sitemap.** Products, the shop and product terms are Sunrice entries and terms, so they are in
  Sunrice's `sitemap.xml` with their translations. Commerce's own routes aren't in it.
- **Titles.** Store pages pass `$seoTitle` (the cart page passes "Cart", an order page its number).

## Accessibility

- Add to cart, the variant picker, wishlist and compare have standard form submissions. Product
  filters and My Account order filters use GET forms. Address summaries expand with native HTML
  and the address book opens the add or edit form through a normal link.
- Checkout offers a standard **Update total** submission. Entering a new Indonesian address
  in checkout or My Account requires JavaScript to load provinces, cities and districts. See
  [Regions](regions.md#the-regions-json-endpoint).
- Inputs have labels; icon-only buttons (×) have an `aria-label`; the shop search has
  `role="search"`.
- The variant picker is a `fieldset` per option with radio buttons. A sold-out value is described
  with `aria-describedby`; "This combination is not available." is a polite live region.
- The mini-cart drawer is a native `<dialog>` opened with `showModal()`: focus moves to the close
  button and stays inside, Escape closes it, and focus returns to the cart link. Its body is a polite
  live region.
- The wishlist share dialog keeps focus inside, labels the link field and describes it with the
  privacy note, announces "Link copied" in a polite live region and asks before stopping sharing.
- Wishlist and compare buttons use `aria-pressed`. The account menu marks the current page with
  `aria-current="page"`.
- Success messages use `role="status"`; errors and field errors use `role="alert"`.
- Account and checkout fields use `autocomplete` (`email`, `name`, `tel`, `postal-code`,
  `one-time-code`, `current-password`, `new-password`…).
- Product images use the asset's alt text, or the product title. The first gallery image loads
  eagerly, the rest lazily.

Keep these when you edit published templates.

## Full-page cache

On Sunrice versions with full-page cache control, you can keep Sunrice's full-page cache
(`sunrice.cache.full_page`) on. Commerce decides what it may keep
(`Sunrice\Commerce\Storefront\PageCache`):

- **Commerce's own pages** (cart, checkout, account, order pages…) are never cached.
- **Visitors with something of their own** — a cart, a wishlist, a comparison, or signed in as a
  customer — always get a freshly rendered page, and theirs isn't kept. So a cached page is always
  the one an anonymous visitor sees: no one is shown another shopper's cart count or account.
- **Product, shop and product term pages**, and any page that shows a product (a products block on
  the home page), are cached for anonymous visitors for `commerce.cache.product_pages_ttl` seconds
  (default 300, `0` leaves them out). The first cacheable visit after a lifetime change
  invalidates the CMS page cache, since any page can contain product cards. Other cache
  areas stay intact. Product pages are cleared at once when a product sells out, runs low or
  comes back in stock, when a product is saved, and when pricing rules or flash sales change or a
  flash sale starts or ends, or a voucher listed on product pages changes or gets used up. A stock count shown on the page ("Only 3 left") and a pricing rule
  that starts or ends on a schedule catch up within the lifetime. Prices, stock and the totals check
  at checkout always use live data.

A custom component that shows prices or stock calls `PageCache::markDynamic()`, so its page gets
the shorter lifetime. Keeping product pages in the cache needs Sunrice's
`Sunrice::bypassPageCacheUsing()`; on Sunrice versions without it, product pages and the visitors
above are left out as before. This works with Sunrice's cache profile
(`Sunrice\Cache\FullPageCacheProfile`, used unless your site set its own
`responsecache.cache_profile`).

On older Sunrice versions, or with another cache profile, keep the full-page cache off while the
store is open: product pages, the header cart count, prices for signed-in customers and stock would
be served stale. The store health check `full_page_cache` warns about it on the store dashboard and
in `php artisan commerce:doctor`. Prices are never cached otherwise: Sunrice's query cache only
stores entry ids.

## Theming without publishing

You don't need to publish templates to restyle the store: the shipped theme is linked on every
store page, and your own stylesheet can override the `commerce-*` classes and the variables below.

Which classes are a stable styling surface, and which are internal, is listed in
[theming.md](theming.md#css-classes), with every [design token](theming.md#design-tokens),
[hook](theming.md#javascript-hooks) and [event](theming.md#events).

**Classes** are BEM-ish and all start with `commerce-`: a block (`commerce-product`,
`commerce-cart`, `commerce-card`, `commerce-filters`, `commerce-drawer`…), its elements
(`commerce-product__gallery`, `commerce-cart__lines`, `commerce-price__amount`) and modifiers
(`commerce-badge--sale`, `commerce-stock--out_of_stock`, `commerce-button--primary`). The minimal
layout wraps pages in `<main class="container commerce">`.

**Body classes.** On commerce routes, `@bodyClass` adds `page-commerce` and `commerce-{page}`, from
the route name without the `commerce.` prefix and the language suffix, dots turned into dashes:

| Route | Body classes |
| --- | --- |
| `commerce.cart` | `page-commerce commerce-cart` |
| `commerce.checkout` | `page-commerce commerce-checkout` |
| `commerce.account.orders` | `page-commerce commerce-account-orders` |

Product, shop and term pages are Sunrice pages and get Sunrice's own body classes.

```css
.page-commerce .commerce-add__button { background: var(--brand); border-radius: 999px; }
.commerce-badge--sale { background: #b91c1c; }
.commerce-checkout .commerce-checkout__summary { position: sticky; top: 1rem; }
```

**Text** comes from the translations: publish them to change wording without touching templates.
**Behaviour** hooks onto `data-commerce-*` attributes, so restyle freely but keep those attributes.
