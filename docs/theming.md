# Theming the storefront

Commerce is the engine and a theme restyles it. This page lists what a theme can rely on: the
design tokens, the CSS classes, the `data-commerce-*` hooks and `commerce:*` events, and the order
in which to try them. Most stores change their whole look with one stylesheet and never copy a
template. When a theme does copy one, [`commerce:overrides`](#tracking-copied-templates) shows when
Commerce later changes it.

The ownership rules are in [the storefront architecture](storefront-architecture.md). The pages,
partials and their variables are in [templates.md](templates.md), and the components are in
[blade-components.md](blade-components.md).

## Contents

- [The override ladder](#the-override-ladder)
- [Worked example: a whole store from one skin](#worked-example-a-whole-store-from-one-skin)
- [Design tokens](#design-tokens)
- [CSS classes](#css-classes)
- [JavaScript hooks](#javascript-hooks)
- [Events](#events)
- [What a copied template must keep](#what-a-copied-template-must-keep)
- [Tracking copied templates](#tracking-copied-templates)

## The override ladder

Start at the top and go down a step only when the step above can't make the change. Each step
down costs more at upgrade time.

| Step | Use it for | How |
| --- | --- | --- |
| 1. Tokens and skin CSS | Colours, font, corners, spacing, header height, and how any block looks | Set the [`--commerce-*` tokens](#design-tokens) and restyle the [stable classes](#css-classes) in a skin (`commerce.storefront.skin`) or the theme's stylesheet. |
| 2. Component props and config | Which blocks show and how they behave | Compose [`<x-commerce::…>` components](blade-components.md) in the theme's layout and pages, pass their attributes, and set the `commerce.storefront.*` options: `card_price`, `gallery_counter`, `bottom_nav.items`, `layout` ([configuration.md](configuration.md)). Store settings such as **Catalog → Price of variable products** apply too. |
| 3. Slots | Adding content at a fixed place: a size guide link, a trust badge, a share button | Register a partial with `Commerce::registerStorefrontSlot()` ([storefront slots](extending.md#storefront-slots)). |
| 4. Translations | Any wording | Publish `commerce-translations` and edit the lines ([translations](templates.md#translations)). |
| 5. Copy a template | Markup that really differs: a different structure, not only a different look | Copy one partial to `resources/views/commerce/…`, keep its [hooks](#what-a-copied-template-must-keep), and list the copy in the theme's docs. Track it with [`commerce:overrides`](#tracking-copied-templates). |

Some common changes and their step:

| Change | Step |
| --- | --- |
| Brand colours, rounded corners, another font | 1: `--commerce-accent`, `--commerce-radius`, `--commerce-font` |
| A taller sticky site header that the summary and filters must clear | 1: `--commerce-header` |
| Pill-shaped add-to-cart button, cards on a grey ground | 1: `.commerce-add__button`, `.commerce-card` |
| Hide the bottom navigation, or show it on desktop | 1: `.commerce-bottom-nav { display: … }`, or 2: `commerce.storefront.bottom_nav.enabled` |
| "From Rp99.000" on cards | 2: `commerce.storefront.card_price` = `from` |
| Different bottom navigation items | 2: `<x-commerce::bottom-nav :items="…">` or `commerce.storefront.bottom_nav.items` |
| Gallery beside the summary on one page and full width on another | 2: place `<x-commerce::product-gallery>` and `<x-commerce::product>` in the theme's product template |
| A product grid on the home page | 2: `<x-commerce::products>` or a loop of `<x-commerce::product-card>` |
| A badge on the gallery photo, a link above the options | 3: `product.gallery_stage`, `product.after_summary` |
| "Bag" instead of "Cart" | 4 |
| A product card with a different structure (price above the title, a quick-add form) | 5: copy `partials.product-card` |

### Worked example: a whole store from one skin

A coffee shop wants warm colours, a serif display font, rounded cards, pill buttons and a dark
mobile bar, with no template copies. Put the stylesheet in `public/themes/kopi.css`:

```php
// config/commerce.php
'storefront' => [
    'skin' => 'themes/kopi.css',
    'card_price' => 'from',          // step 2: "From Rp25.000" on cards
],
```

```css
/* public/themes/kopi.css: loaded after commerce.css */
@import url("https://fonts.googleapis.com/css2?family=Fraunces:wght@600;800&family=Inter:wght@400;600;700&display=swap");

/* 1. Tokens: most of the change happens here. */
:root {
    --commerce-bg: #fffaf3;
    --commerce-surface: #f3e9dc;
    --commerce-fg: #2b1d14;
    --commerce-muted: #7a6a5d;
    --commerce-line: #e6d8c6;
    --commerce-accent: #b4532a;
    --commerce-accent-fg: #fffaf3;
    --commerce-ok: #4d7c3a;
    --commerce-radius: 10px;
    --commerce-font: "Inter", system-ui, sans-serif;
    --commerce-header: 72px;                  /* the theme's sticky header */

    --commerce-bottom-nav-bg: #2b1d14;
    --commerce-bottom-nav-fg: #cbb9a8;
    --commerce-bottom-nav-active: #fffaf3;
    --commerce-bottom-nav-line: transparent;
    --commerce-gallery-counter-bg: rgb(43 29 20 / .8);
    --commerce-gallery-counter-fg: #fffaf3;
}
.commerce-reviews { --commerce-review-star: #b4532a; }

/* 2. Stable classes: shape and type. */
.commerce-page-title, .commerce-product__title, .commerce-section__title, .commerce-listing__title {
    font-family: "Fraunces", Georgia, serif; text-transform: none; letter-spacing: 0;
}
.commerce-button, .commerce-add__button { border-radius: 999px; text-transform: none; letter-spacing: 0; }
.commerce-button--primary:hover, .commerce-add__button:hover { background: var(--commerce-accent); border-color: var(--commerce-accent); }
.commerce-card { background: var(--commerce-surface); border-radius: var(--commerce-radius); padding: 8px 8px 12px; }
.commerce-card__media { border-radius: calc(var(--commerce-radius) - 4px); overflow: hidden; }
.commerce-badge--sale { background: var(--commerce-sale); color: var(--commerce-accent-fg); padding: 2px 8px; border-radius: 999px; }
.commerce-price__amount { font-family: "Fraunces", Georgia, serif; }
.commerce-gallery__thumbs a[aria-current] { outline: 2px solid var(--commerce-accent); }
.commerce-drawer { border-radius: var(--commerce-radius) 0 0 var(--commerce-radius); }
.commerce-toast { border-radius: var(--commerce-radius); }

/* 3. State hooks: style things while the buy bar is up. */
html[data-commerce-sticky="buy-bar"] .kopi-chat-button { bottom: calc(16px + var(--commerce-sticky-space)); }
```

Every page changes: listings, product pages, cart, mini-cart drawer, checkout, order and My Account
pages, and the bottom navigation. The skin uses only tokens, the stable classes and documented state
hooks, so a Commerce upgrade keeps it working, and `commerce:overrides` has nothing to report.
Check the result in a narrow window too: the bottom navigation only shows below 1024px, and the buy bar is compact (no product summary) below 768px.

## Design tokens

`commerce.css` reads these custom properties. Set them on `:root` in a skin or the theme's
stylesheet (the review star colour on `.commerce-reviews`). Tokens in the last two tables are set by
Commerce: read them, don't set them.

The value of every colour token should keep text readable on the background it is used on. Check
`--commerce-muted` on `--commerce-bg` and `--commerce-surface`, and `--commerce-accent-fg` on
`--commerce-accent` (4.5:1 for body text).

### Colours

| Token | Default | Controls | Example |
| --- | --- | --- | --- |
| `--commerce-bg` | `#ffffff` | Background of the page (in Commerce's layout), inputs, secondary buttons, the mini-cart and filter drawers, dialogs, variant values and the bottom navigation | `#fffaf3` |
| `--commerce-surface` | `#f4f4f4` | Image grounds, summaries, hover backgrounds, empty-state icons | `#f3e9dc` |
| `--commerce-fg` | `#1b1b1b` | Text, primary buttons, the lines that matter, focus outlines, toasts | `#2b1d14` |
| `--commerce-muted` | `#666666` | Secondary text, the compare-at price, eyebrows, counts, inactive bottom navigation items | `#7a6a5d` |
| `--commerce-line` | `#dddddd` | Hairlines and borders of cards, tables, groups and sections | `#e6d8c6` |
| `--commerce-accent` | `#d7001d` | The accent button, sale colour (through `--commerce-sale`), error text, the bottom navigation count | `#b4532a` |
| `--commerce-accent-fg` | `#ffffff` | Text on the accent colour | `#fffaf3` |
| `--commerce-sale` | `var(--commerce-accent)` | Sale prices and sale badges | `#c2410c` |
| `--commerce-ok` | `#1a7f37` | "In stock" and success colour on the account pages | `#4d7c3a` |
| `--commerce-warn` | `#9a5b00` | "Available on backorder" | `#a16207` |

`commerce.css` also maps these onto the Account package's `--account-*` properties, so the sign-in
and My Account pages follow the store's colours. Some states still use fixed colours: button hover
shades the white grounds of payment logos, and the success, error and notice message backgrounds. Restyle them with their classes
(`.commerce-button--primary:hover`, `.commerce-message--success`).

### Type, shape and layout

| Token | Default | Controls | Example |
| --- | --- | --- | --- |
| `--commerce-font` | `"Plus Jakarta Sans", "Helvetica Neue", Helvetica, Arial, system-ui, sans-serif` | The body font in Commerce's own store layout (`.commerce-site`) and the mini-cart drawer. In a theme layout, the theme's own font applies elsewhere | `"Inter", system-ui, sans-serif` |
| `--commerce-radius` | `0` | Corners of buttons, inputs (in Commerce's layout), toast actions and the payment box on order pages | `10px` |
| `--commerce-container` | `1440px` | Maximum width of `.commerce-main` (Commerce's store layout) | `1200px` |
| `--commerce-gutter` | `16px`, `32px` from 1024px | Side padding of the page and the buy bar. Full-width phone galleries pull out by this much | `20px` |
| `--commerce-dialog-close-size` | `44px` | Width and height of the icon-only close button in `<x-commerce::dialog>` | `40px` |
| `--commerce-sheet-radius` | `12px` | Top corners of a `.commerce-dialog--sheet` dialog shown as a bottom sheet on phones (the wishlist share dialog) | `0` |
| `--commerce-header` | `56px`, `68px` from 1024px | The height of the theme's sticky header. Sticky summaries (product, cart, checkout), the sticky filter column and scroll targets keep this much space at the top. Set it to the theme's header height | `72px` |
| `--commerce-filters-width` | `240px` | The listing's filter column on wide screens | `220px` |
| `--commerce-filter-chip-radius` | `var(--commerce-radius)` | Corners of the one-line option chips (sizes) in the filters | `999px` |
| `--commerce-filters-drawer-width` | `min(100% - 48px, 420px)` | The filter drawer on small screens | `min(100% - 48px, 400px)` |

### Bottom navigation and buy bar

| Token | Default | Controls | Example |
| --- | --- | --- | --- |
| `--commerce-bottom-nav-height` | `60px` | Height of a bottom navigation link, and the space reserved before `commerce.js` measures | `64px` |
| `--commerce-bottom-nav-bg` | `var(--commerce-bg)` | Navigation background | `#2b1d14` |
| `--commerce-bottom-nav-fg` | `var(--commerce-muted)` | Item colour | `#cbb9a8` |
| `--commerce-bottom-nav-active` | `var(--commerce-fg)` | Colour of the current item (`[aria-current]`) | `#fffaf3` |
| `--commerce-bottom-nav-line` | `var(--commerce-line)` | Top border | `transparent` |
| `--commerce-bottom-nav-count-bg` | `var(--commerce-accent)` | Cart count badge background | `#fffaf3` |
| `--commerce-bottom-nav-count-fg` | `var(--commerce-accent-fg)` | Cart count badge text | `#2b1d14` |
| `--commerce-bottom-nav-font-size` | `11px` | Label size | `12px` |

| `--commerce-buy-bar-shadow` | `0 -2px 12px rgb(0 0 0 / .04)` | The buy bar's shadow | `none` |
| `--commerce-buy-bar-stepper-border` | `var(--commerce-line)` | The colour of the buy bar's stepper border | `transparent` |
| `--commerce-buy-bar-button-transform` | `none` | The buy bar button's letter case (sentence case by default) | `uppercase` |
| `--commerce-buy-bar-controls-width` | `420px` | Width of the quantity and button next to the product summary (768px and up) | `360px` |

The navigation tokens other than the height have no value of their own: the defaults are fallbacks,
so setting `--commerce-bg` changes the navigation too until you set `--commerce-bottom-nav-bg`.

### Product page

| Token | Default | Controls | Example |
| --- | --- | --- | --- |
| `--commerce-gallery-counter-bg` | `rgb(255 255 255 / .9)` | The "2 / 5" photo counter background | `rgb(0 0 0 / .7)` |
| `--commerce-gallery-counter-fg` | `var(--commerce-fg)` | Counter text | `#ffffff` |
| `--commerce-gallery-counter-radius` | `999px` | Counter corners | `4px` |
| `--commerce-gallery-counter-inset` | `12px` | Distance from the photo's bottom-right corner | `8px` |
| `--commerce-review-star` | `#956300` (on `.commerce-reviews`) | Star colour in ratings, the review form and pending reviews | `#b4532a` |

### Set by Commerce

| Token | Set on | Value |
| --- | --- | --- |
| `--commerce-sticky-space` | `:root` | The taller of the two bottom bars, safe area included. The body's bottom padding and the scroll padding use it. Offset your own floating elements (chat button, cookie bar) by it |
| `--commerce-bottom-nav-space` | `<html>` | The bottom navigation's height while it shows, else `0px`, measured by `commerce.js` |
| `--commerce-buy-bar-space` | `<html>` | The buy bar's height while it shows, else `0px`, measured by `commerce.js` |
| `--commerce-toast-top` | the toast | Where the add-to-cart and wishlist toasts sit: below `.commerce-header` when the page has one |
| `--commerce-filter-height` | the filter column | The space left for the sticky filter column on wide screens |
| `--commerce-gallery-index`, `--commerce-gallery-count` | `[data-commerce-gallery]` | The selected photo (from 0) and the number of photos, for a theme's own progress bar |

```css
/* A thin progress line under the gallery from the set tokens */
.commerce-gallery__stage::after {
    content: ""; position: absolute; inset: auto 0 0 0; height: 2px; background: var(--commerce-fg);
    transform-origin: left; transform: scaleX(calc((var(--commerce-gallery-index, 0) + 1) / var(--commerce-gallery-count, 1)));
}
```

## CSS classes

Commerce's classes are BEM-style and start with `commerce-`: a block (`commerce-card`), its
elements (`commerce-card__title`) and modifiers (`commerce-button--primary`). Classes fall into two
groups:

- **Stable** classes are the public styling surface. Commerce keeps their names and what they mark
  up. A rename or removal is a breaking change: it is listed in the
  [changelog](../CHANGELOG.md) and in [upgrading](upgrading.md).
- **Internal** classes are everything not listed below: layout wrappers (`__layout`, `__primary`,
  `__main`, `__side`), parts of a control's inner structure (`commerce-cart__remove-*`,
  `commerce-checkout-address-dialog__*`) and the classes of pages that have one fixed use
  (`commerce-confirm-page`, `commerce-track-page`). They can change in any release. Style them if
  you need to, and check them after an upgrade.

Classes marked **JS** are also read by `commerce.js` or added by it. A copied template must keep
them on the same elements.

### Page and shared blocks

| Block | Stable elements and modifiers | Notes |
| --- | --- | --- |
| Page | `commerce-site` (on `<html>` in Commerce's layout), `commerce-main`, `commerce-bleed`, body classes `page-commerce` and `commerce-{page}` | Base element styles only apply inside `commerce-site` |
| `commerce-header` | — | A theme adds it to its sticky header. **JS**: the toast is placed below it |
| `commerce-header-links` | `__label` | The account, wishlist and cart links in a header |
| `commerce-page-title` | `__meta` | |
| `commerce-eyebrow`, `commerce-muted`, `commerce-visually-hidden`, `commerce-icon` | — | Helpers |
| `commerce-section` | `__head`, `__title`, `__more` | Cross-sells, recommendations, related products |
| `commerce-button` | `--primary`, `--secondary`, `--accent`, `--danger`, `--whatsapp`, `--block` | |
| `commerce-link` | `--action` | A text button |
| `commerce-price` | `__amount`, `__compare`, `__tax`, `__suffix` | |
| `commerce-badges`, `commerce-badge` | `--sale`, `--new`, `--featured`, `--out_of_stock`, `--backorder` | One modifier per badge type |
| `commerce-stock` | `--in_stock`, `--out_of_stock`, `--backorder` | One modifier per stock status |
| `commerce-message` | `--success`, `--error` | Flash messages |
| `commerce-notice` | `--changed` | |
| `commerce-toast` | `__message`, `__action`, `__cart`, `--error`, `--cart-success`, `--collection-success`, `--with-action` | **JS**: built by `commerce.js` |
| `commerce-empty` | `__icon`, `__code`, `__title`, `__actions`, `--page` | Empty states |
| `commerce-breadcrumbs` | — | |
| `commerce-chips`, `commerce-chip` | `__clear` | Active filters |
| `commerce-status` | `--{status}` (`--pending`, `--processing`, `--completed`, `--cancelled`…) | Order and return statuses |
| `commerce-dialog` | `__header`, `__close`, `__body`, `--sheet` | `<x-commerce::dialog>`; `--sheet` makes it a bottom sheet under 600px |
| `commerce-field` | `__error` | A labelled form field |
| `commerce-pages` | — | Pagination. **JS**: the listing loads these links in place |

### Product cards and grids

| Block | Stable elements and modifiers | Notes |
| --- | --- | --- |
| `commerce-grid` | `--wide` | The product grid |
| `commerce-card` | `__link`, `__media`, `__image`, `__image--alt`, `__wishlist`, `__title`, `__meta`, `__swatches`, `__sizes`, `__rating`, `__more` | `__image--alt` is the second photo shown on hover |
| `commerce-swatch` | — | A colour dot; its colour is `--swatch` |
| `commerce-products` | `__count` | **JS**: the listing announces `__count` |
| `commerce-wishlist-button`, `commerce-compare-button` | `__label`, `--compact` | The heart on a card is `--compact` |

### Listings and filters

| Block | Stable elements and modifiers | Notes |
| --- | --- | --- |
| `commerce-listing` | `__header`, `__title`, `__toolbar`, `__sort`, `__sort-apply`, `__views`, `__filters`, `__filter-button`, `__filter-count` | **JS**: `__views` links load in place |
| `commerce-filters` | `__head`, `__title`, `__badge`, `__close`, `__body`, `__group`, `__options`, `__options--swatches`, `__options--boxes`, `__option`, `__name`, `__count`, `__parent`, `__branch`, `__children`, `__range`, `__toggles`, `__availability`, `__links`, `__sort`, `__foot`, `__clear`, `__show`, `__apply-label` | **JS**: `__parent` and `__branch` drive the category tree |
| `commerce-filters-backdrop` | — | **JS**: added behind the filter drawer |
| `commerce-search` | `__feedback`, `__result` | The shop search and its live count |
| `commerce-term` | `__banner`, `__description`, `__children` | Category, brand and tag headers |
| `commerce-brands`, `commerce-brand` | `__list`, `__name`, `__count`; `__logo` | The brands page |
| `commerce-product-table` | — | The table view of a listing |

### Product page

| Block | Stable elements and modifiers | Notes |
| --- | --- | --- |
| `commerce-product` | `__gallery`, `__summary`, `__title`, `__excerpt`, `__actions`, `__details` | **JS**: the buy bar only runs inside `.commerce-product` |
| `commerce-gallery` | `__stage`, `__main`, `__slide`, `__arrow`, `__arrow--prev`, `__arrow--next`, `__counter`, `__thumbs`, `__lightbox`, `__close` | **JS**: `__main`, `__stage`, `__thumbs` and `__lightbox` |
| `commerce-picker` | `__option`, `__value`, `__swatch`, `__chosen`, `__soldout`, `__unavailable` | The variant picker |
| `commerce-add` | `__controls`, `__qty`, `__button` | The add-to-cart form |
| `commerce-stepper` | `__button` | **JS**: the − and + buttons are built by `commerce.js` |
| `commerce-buy-bar` | `__summary`, `__image`, `__text`, `__title`, `__variant`, `__price`, `__controls`, `__extra`, `--summary`, `.is-visible` | **JS**: built by `commerce.js`; the summary comes from `partials.buy-bar` and shows from 768px |
| `commerce-tiers` | — | Bulk prices |
| `commerce-flash`, `commerce-countdown` | — | Flash sale strip in the buying block |
| `commerce-cta` | `__button`, `__link` | WhatsApp, shop links or inquiry |
| `commerce-sku`, `commerce-extras`, `commerce-bundle` | `commerce-extras__title`, `__list`; `commerce-bundle__items` | |
| `commerce-information` | `__trigger`, `__content` | Product information popups and accordions |
| `commerce-stock-alert` | `__title` | "Tell me when it's back" |
| `commerce-reviews`, `commerce-review` | `commerce-reviews__summary`, `__score`, `__stars`, `__breakdown`, `__write`, `__form`, `__empty`; `commerce-review__meta`, `__body`, `__reply`, `__verified`; `commerce-rating` | |
| `commerce-inquiry`, `commerce-related`, `commerce-product-video` | — | |

### Cart, mini-cart and checkout

| Block | Stable elements and modifiers | Notes |
| --- | --- | --- |
| `commerce-cart` | `__lines`, `__thumb`, `__product`, `__variant`, `__price`, `__qty`, `__total`, `__remove`, `__summary`, `__summary-title`, `__checkout`, `__continue`, `__vouchers` | |
| `commerce-mini-cart` | `__label`, `__count` | The header cart link |
| `commerce-drawer` | `__header`, `__close`, `__body`, `__lines`, `__more`, `__footer`, `__total`, `__actions` | **JS**: `__lines`, `__more`, `__total` are filled by `commerce.js`; `__footer` is a fallback for `data-commerce-drawer-footer` |
| `commerce-totals` | `__discount`, `__total` | |
| `commerce-summary` | `__lines`, `__thumb`, `__name`, `__qty`, `__price`, `__more` | The checkout order summary |
| `commerce-checkout` | `__section`, `__summary`, `__submit`, `__status`, `__vouchers`, `__notes` | |
| `commerce-radio` | `__label`, `__detail`, `__price`, `__logo`, `__logos`, `__meta` | Shipping rate and payment method choices |
| `commerce-voucher-form`, `commerce-voucher-chip` | — | |

### Orders and My Account

| Block | Stable elements and modifiers | Notes |
| --- | --- | --- |
| `commerce-order` | `__title`, `__thanks`, `__items`, `__payment`, `__shipment`, `__address`, `__actions` | Order and quote pages |
| `commerce-payment` | `__amount`, `__accounts`, `__steps`, `__note`, `__confirm`, `--with-image` | Payment instructions |
| `commerce-account` | `__page`, `__card`, `__links` | |
| `commerce-address-card` | `__summary`, `__identity`, `__badges`, `__actions` | |
| `commerce-points`, `commerce-downloads` | `commerce-points__summary`, `__history`; `commerce-downloads__name`, `__action` | |
| `commerce-wishlist` | `__item`, `__header` | **JS**: list pages reload after a removal |
| `commerce-wishlist-share` | `__actions`, `__trigger`, `__status`, `__fallback`, `__panel`, `__note`, `__label`, `__link`, `__buttons`, `__copy`, `__native`, `__hint`, `__stop`, `__stop-ask`, `__confirm`, `__confirm-text`, `__dialog` | The Share action, Shared state and share dialog; `__copy[data-commerce-copied]` for two seconds after a copy |
| `commerce-compare` | `__scroll`, `__product` | |

### Bottom navigation

| Block | Stable elements and modifiers | Notes |
| --- | --- | --- |
| `commerce-bottom-nav` | `__list`, `__item`, `__item--{key}`, `__link`, `__icon`, `__label`, `__count` | `[aria-current]` marks the current destination |

## JavaScript hooks

`commerce.js` finds what to enhance through `data-commerce-*` attributes, so a theme can move and
restyle markup freely as long as each hook stays on an element that does the same job. Without
JavaScript every form still posts and every link still works. The variant picker, the countdown
and the address fields have their own scripts inside their partials.

"Keep" means a copied template must keep the hook for the feature to work. "Optional" hooks add a
detail, and the feature works without them.

### Add to cart, wishlist and compare

| Hook | On | Does | |
| --- | --- | --- | --- |
| `data-commerce-add` | the add-to-cart `<form>` | Adds by AJAX, updates counts and shows the toast. Without it the form posts | Keep |
| `data-commerce-cart-api` | the add form, the mini-cart link | The cart API URL | Keep |
| `data-commerce-product` | the buying block | Scopes the variant picker, buy bar and gallery to one product | Keep |
| `data-commerce-variant` | hidden `variant` input | The picked variant | Keep |
| `data-commerce-add-success-action` | `<template>` in the add form | The cart shortcut in the success toast (`partials.add-recovery`) | Optional |
| `data-commerce-add-recovery` | in the add form | The inline notice when the result is unknown | Optional |
| `data-commerce-collection` (`wishlist` or `compare`) | the wishlist or compare `<form>` | Saves without a reload; with `data-product-id`, `data-add-url`, `data-remove-url`, `data-add-label`, `data-remove-label`, `data-unconfirmed` | Keep |
| `data-commerce-collection-label` | the button label | Switched between add and remove text | Keep |
| `data-commerce-collection-success-action` | `<template>` in that form | The toast shortcut | Optional |
| `data-commerce-wishlist` | the wishlist form | Marks the wishlist one | Optional |
| `data-commerce-cart-count` | any element | Shows the live cart count, hidden at 0 | Keep for a live badge |

### Variant picker, price and stock

The picker's script (in `partials.variant-picker`) works inside the nearest `data-commerce-product`.

| Hook | On | Does | |
| --- | --- | --- | --- |
| `data-commerce-picker` | the picker | The variants as JSON | Keep |
| `data-commerce-option` | each option radio | The option id | Keep |
| `data-commerce-chosen` | per option | Shows the chosen value's name | Optional |
| `data-commerce-unavailable` | a live region | "This combination is not available." | Keep |
| `data-commerce-price`, `data-commerce-amount`, `data-commerce-compare` | the price, its amount, the compare-at price | Updated for the variant | Keep for live prices |
| `data-commerce-sku`, `data-commerce-stock` | SKU and stock line | Updated for the variant | Optional |
| `data-commerce-stock-alert`, `data-commerce-stock-alert-variant` | the back-in-stock form and its variant field | Shown for sold-out variants | Keep with stock alerts |
| `data-commerce-flash`, `data-commerce-tiers`, `data-commerce-cta` | flash strip, bulk prices, call to action | Markers for tests and theme scripts | Optional |

### Gallery

| Hook | On | Does | |
| --- | --- | --- | --- |
| `data-commerce-gallery` | the gallery root | Variant id → photo index (JSON). Moves to the variant's photo and sends `commerce:gallery` | Keep |
| `data-commerce-gallery-image` | each slide link | A photo; opens the lightbox | Keep |
| `data-commerce-thumb` | each thumbnail link | Photo index. Gets `aria-current` | Keep with thumbnails |
| `data-commerce-gallery-step` | previous and next buttons (`-1`, `1`) | Shown and wired by `commerce.js` | Optional |
| `data-commerce-gallery-counter`, `data-commerce-gallery-current`, `data-commerce-gallery-total` | the counter and its numbers | Kept current | Optional |
| `data-commerce-gallery-lightbox`, `data-commerce-gallery-zoom`, `data-commerce-gallery-close` | the lightbox `<dialog>`, its image, its close button | Full-size view | Keep with the lightbox |

The gallery also needs the `.commerce-gallery__main` wrapper around the slides.

### Buy bar and bottom navigation

| Hook | On | Does | |
| --- | --- | --- | --- |
| `data-commerce-buy-controls` | quantity and add button, inside `.commerce-product` | Copied into the buy bar when they leave the screen | Keep |
| `data-commerce-buy-bar-extra` | `<template>` in the add form | Extra content for the bar (the `product.buy_bar` slot) | Optional |
| `data-commerce-buy-bar-summary` (with `data-commerce-buy-bar-images`, `data-choose-label`) | `<template>` in the add form (`partials.buy-bar`) | The bar's product summary: photo, title, chosen variant and price | Optional; without it the bar has only the controls |
| `data-commerce-buy-bar-image`, `data-commerce-buy-bar-variant`, `data-commerce-buy-bar-price` | inside that template | Updated with each `commerce:variant`: the variant's photo, the chosen values ("Choose options" while one is open) and a copy of `[data-commerce-price]` | Keep inside the template |
| `data-commerce-stepper` | a quantity input's wrapper | Adds − and + buttons | Keep for steppers |
| `data-commerce-bottom-nav` | the navigation `<nav>` | Measured, hidden and made inert while the buy bar shows | Keep |
| `data-commerce-sticky` | `<html>`, set by `commerce.js` | `buy-bar` while the buy bar shows | Style hook |

### Listing, filters and search

| Hook | On | Does | |
| --- | --- | --- | --- |
| `data-commerce-listing` | the listing root | Filters, sorting, views and pages load in place and update the URL | Keep |
| `data-commerce-filter-panel` | the filter column | Becomes the drawer on small screens | Keep |
| `data-commerce-listing-results` | the results | Replaced after each change | Keep |
| `data-commerce-listing-status` | a live region | Announces the result count | Keep |
| `data-commerce-filters` | the filter `<form>` (`id="commerce-filters"`) | Applies in place; with `data-commerce-filters-instant`, at once on wide screens | Keep |
| `data-commerce-filters-open`, `data-commerce-filters-close`, `data-commerce-filters-apply` | drawer buttons | Open, close, apply ("Show 12 products" in the drawer; closes when nothing changed) | Keep |
| `data-commerce-filters-clear` | Clear all | Loads in place | Optional |
| `data-commerce-filter-section` | a `<details>` section | Its open state is remembered for the session | Keep for remembered sections |
| `data-commerce-filters-badge`, `data-commerce-filters-count` | the panel's count, the Filters button's count | The button's count follows the panel's after each update | Keep with a count |
| `data-commerce-sort` (`form="commerce-filters"`), `data-commerce-sort-apply` | the toolbar sort and its no-JavaScript Apply | Applies on change, in place | Keep |
| `data-commerce-filters-side` | the listing root | `right` or `left`: the drawer's side | Optional |
| `data-commerce-show-label`, `data-commerce-total` | `.commerce-products` | The drawer button's label and the total | Keep |
| `data-commerce-filter-parent` | a parent category checkbox | Selects its branch | Keep in category trees |
| `data-commerce-product-search` | the search `<form>` (count API URL) | Shows a live match count | Optional |
| `data-commerce-search-result`, `data-commerce-search-count`, `data-commerce-search-link` | in `partials.product-search-feedback` | The count and its link | Keep with the live count |

### Cart and mini-cart

| Hook | On | Does | |
| --- | --- | --- | --- |
| `data-commerce-cart` | the cart | Line updates and the remove dialog | Keep |
| `data-commerce-cart-line` | each line row | The line id | Optional |
| `data-commerce-autosubmit` | a line's quantity input | Saves the line after a change | Keep |
| `data-commerce-cart-remove` | a line's remove `<form>` (product name) | Confirmed in the dialog | Keep |
| `data-commerce-cart-remove-trigger` | the trash button | Opens the dialog | Keep |
| `data-commerce-cart-remove-dialog`, `data-commerce-cart-remove-item` | the dialog and its product name | Shared confirmation | Keep |
| `data-commerce-mini-cart` | the header cart link | Opens the drawer | Keep |
| `data-commerce-drawer` | the drawer `<dialog>` | `data-commerce-drawer-lines` (lines to list) and `data-commerce-drawer-more` (the "and 3 more" text) | Keep |
| `data-commerce-drawer-body`, `data-commerce-drawer-close`, `data-commerce-drawer-footer` | drawer parts | Filled, closed, hidden when empty | Keep |
| `data-commerce-drawer-empty` | `<template>` | The empty cart | Keep |

### Checkout

| Hook | On | Does | |
| --- | --- | --- | --- |
| `data-commerce-checkout` | the checkout `<form>` | Refreshes rates, payments and totals on change | Keep |
| `data-commerce-hash` | hidden input | The totals the shopper has seen | Keep |
| `data-commerce-rates`, `data-commerce-payments`, `data-commerce-summary`, `data-commerce-checkout-vouchers` | the shipping rates, payment methods, summary and voucher panel roots | Replaced after a refresh. One root each | Keep |
| `data-commerce-voucher-submit` | voucher apply and remove buttons | Refresh in place | Keep |
| `data-commerce-update` | the **Update total** button | Shown when a refresh fails | Keep |
| `data-commerce-checkout-status` | a live region | Announces progress | Keep |
| `data-commerce-place-label`, `data-commerce-quote-submit` | the submit label, the quote button | Submit states | Keep |
| `data-commerce-payment-section`, `data-commerce-payment-step` | the payment section and step | Hidden when nothing is left to pay | Keep |
| `data-commerce-toggle`, `data-commerce-toggled` | a checkbox and what it shows (`billing`, `dropship`) | Show and hide | Keep |
| `data-commerce-shipping-address`, `data-commerce-pickup-note`, `data-commerce-pickup-contact` | address block, pickup note, pickup contact | Switched for pickup | Keep |
| `data-commerce-saved-address-picker`, `data-commerce-saved-address`, `data-commerce-address-card`, `data-commerce-address-summary`, `data-commerce-address-editor`, `data-commerce-address-errors`, `data-commerce-address-fallback`, `data-commerce-open-address` | saved addresses and the address editor | Pick, edit and add addresses | Keep |
| `data-commerce-location`, `data-commerce-use-location`, `data-commerce-location-status` | the optional location control in the editable delivery address | Shows the location action when the browser and resolver are available and announces lookup results | Keep |
| `data-commerce-address-dialog`, `data-commerce-address-dialog-body`, `data-commerce-address-dialog-error`, `data-commerce-apply-address`, `data-commerce-cancel-address` | the address dialog (outside the form) | The editor's dialog | Keep |
| `data-commerce-open-terms`, `data-commerce-terms-dialog` | terms link, terms dialog | Opens the terms | Keep |
| `data-commerce-captcha` | the CAPTCHA wrapper (its field name) | Left out of refresh requests | Keep |
| `data-commerce-address`, `data-commerce-country`, `data-commerce-region`, `data-commerce-region-level`, `data-commerce-abroad`, `data-commerce-postal` | `partials.address-fields` | Country → province → city → district selects (its own script) | Keep |

### Other

| Hook | On | Does | |
| --- | --- | --- | --- |
| `data-commerce-dialog`, `data-commerce-dialog-body`, `data-commerce-dialog-close` | `<x-commerce::dialog>` | A native modal | Keep |
| `data-commerce-dialog-open` | a trigger (the dialog id) | Opens that dialog | Keep |
| `data-commerce-dialog-content`, `data-commerce-dialog-fallback` | product information | Content moved into the dialog; the no-JS disclosure | Keep |
| `data-commerce-copy-button`, `data-commerce-copy` | a copy button and its value | Copies amounts and account numbers; `data-copied` and `data-copy-manual` (the Ctrl+C hint) on the button | Keep |
| `data-commerce-wishlist-share` (the dialog id), `data-commerce-shared`, `data-commerce-share-open`, `data-commerce-share-trigger`, `-status`, `-link`, `-copy`, `-copy-label`, `-native`, `-hint`, `-live`, `-stop`, `-stop-ask`, `-stop-confirm`, `-stop-cancel` | `partials.wishlist-share` | Creates the share link as JSON, opens the share dialog, copies, shares and stops sharing | Keep |
| `data-commerce-countdown` | `partials.countdown` (ISO time) | Ticks every second (its own script) | Keep |
| `data-commerce-order-cancel`, `data-commerce-order-cancel-dialog`, `data-commerce-order-cancel-fallback`, `data-commerce-open-order-cancel`, `data-commerce-keep-order` | order cancellation | The confirmation dialog | Keep |
| `data-commerce-nav`, `data-commerce-nav-toggle`, `data-commerce-nav-close` | a theme's header menu | Drawer menu on small screens, mega panels (`.commerce-nav__item--parent`, `.commerce-nav__panel`, `.commerce-nav__link`) | For theme headers |
| `data-commerce-order`, `data-commerce-whatsapp`, `data-commerce-flash-sale`, `data-commerce-inquiry-variant` | order page, WhatsApp button, flash sale block, inquiry form | Markers; the WhatsApp button opens by itself with `data-open` | Optional |

## Events

| Event | Sent on | `detail` | When |
| --- | --- | --- | --- |
| `commerce:cart-updated` | `document` | The cart: `count`, `line_count`, `lines` (`title`, `url`, `quantity`, `total.formatted`…), `totals` | After an AJAX add to cart |
| `commerce:cart` | `document` | Same | Older name, still sent |
| `commerce:variant` | the picker, bubbles | The variant (`id`, `price_formatted`, `sku`, `stock`…, `initial` on page load), or `null` for no match | The shopper picks options |
| `commerce:gallery` | `[data-commerce-gallery]`, bubbles | `index` (from 0), `count` | The selected photo changes |
| `commerce:sticky-bar` | `document` | `bar`: `buy-bar` or `bottom-nav` | The bottom bars swap |

```js
document.addEventListener('commerce:cart-updated', (event) => {
    document.querySelector('.my-cart-badge').textContent = event.detail.count;
});
document.addEventListener('commerce:sticky-bar', (event) => {
    document.querySelector('.my-chat-button')?.toggleAttribute('hidden', event.detail.bar === 'buy-bar');
});
```

State the theme can style: `html[data-commerce-sticky="buy-bar"]`, `.commerce-buy-bar.is-visible`,
`[aria-current]` on gallery thumbnails and bottom navigation links, `[aria-pressed]` on wishlist and
compare buttons, and `[hidden]` on everything `commerce.js` shows and hides.

## What a copied template must keep

Copy the smallest partial that holds the change. Keep its form `action` and `method`, `@csrf`, the
field names, the `@include`s of other partials, the slots, and these hooks:

| Feature | Templates | Keep |
| --- | --- | --- |
| Cart (add to cart) | `partials.buy`, `product.buy-controls`, `partials.add-recovery`, `partials.price` | `data-commerce-add`, `data-commerce-cart-api`, `data-commerce-product`, `data-commerce-variant`, `data-commerce-price`, `data-commerce-amount`, `data-commerce-compare`, every `[data-commerce-cart-count]` |
| Filters and listing | `partials.listing`, `partials.filters`, `partials.filter-tree`, `partials.filter-option`, `partials.products`, `partials.pagination` | `data-commerce-listing`, `data-commerce-filter-panel`, `data-commerce-listing-results`, `data-commerce-listing-status`, `data-commerce-filters`, `data-commerce-filters-open`, `-close`, `-apply`, `data-commerce-filter-section`, `data-commerce-sort`, `data-commerce-show-label`, `data-commerce-filter-parent`, and the `commerce-pages`, `commerce-listing__views`, `commerce-filters__parent`, `commerce-filters__branch` classes |
| Gallery | `partials.product-gallery` | `data-commerce-gallery` with its JSON, `.commerce-gallery__main`, `data-commerce-gallery-image`, `data-commerce-thumb`, and the lightbox hooks if you keep the lightbox |
| Buy bar | `product.buy-controls`, `partials.buy`, `partials.buy-bar`, the product page | `data-commerce-buy-controls` inside `.commerce-product`, `data-commerce-stepper`, the `product.buy_bar` slot template, the `data-commerce-buy-bar-summary` template |
| Checkout | `checkout`, `checkout.*`, `partials.shipping-methods`, `partials.payment-methods`, `partials.checkout-summary`, `partials.checkout-vouchers`, `partials.checkout-contact-fields` | Every hook in [Checkout](#checkout), with each refresh root on one element and the address dialog outside the form |
| Mini-cart | `partials.mini-cart` | `data-commerce-mini-cart`, `data-commerce-cart-api`, `data-commerce-cart-count`, `data-commerce-drawer` with `-lines` and `-more`, `data-commerce-drawer-body`, `-close`, `-footer`, `-empty` |
| Wishlist sharing | `partials.wishlist-share` | `data-commerce-wishlist-share` and every `data-commerce-share-*` hook, the two share forms (`on=1`, `on=0`), and the `data-commerce-dialog-fallback` / `-content` wrapper |
| Bottom navigation | `partials.bottom-nav` | `data-commerce-bottom-nav`, `data-commerce-cart-count`, `aria-current` |

Then list the copy, and why, in the theme's docs, and run `php artisan commerce:overrides` after
every Commerce upgrade.

## Tracking copied templates

```bash
php artisan commerce:overrides            # a table
php artisan commerce:overrides --json     # for scripts and CI
php artisan commerce:overrides --strict   # exits 1 when a copy is outdated
php artisan commerce:overrides --mark resources/views/commerce/partials/product-card.blade.php
```

The command lists every file in the app at a place Commerce publishes to:
`resources/views/commerce/…`, the CMS templates for products, the shop and product terms
(`resources/views/cms/…`), `public/commerce-theme/…`, and `resources/views/vendor/commerce/…`
(emails and documents). Each gets a status:

| Status | Means | Do |
| --- | --- | --- |
| `identical` | The same as the package's file | Delete it: the app then follows the package |
| `customized` | Edited, and the package hasn't changed the file since it was copied | Nothing |
| `outdated` | The package changed the file since it was copied | Compare with the package file (the `package` column), merge, then `--mark` it |
| `untracked` | Different from the package, with no record of what it was copied from | Compare once, then `--mark` it |
| `custom` | No package file at that path: a view of the app's own, or a template the package removed or renamed | Check the changelog if you didn't create it |

**How it knows.** Publishing (`vendor:publish --tag=commerce-templates`, `commerce-views` or
`commerce-documents`, and `commerce:install --templates`) records the SHA-256 hash of each package
file it copied, with the Commerce version, in `resources/commerce-overrides.json`. Commit that file
with the templates. The command compares each copy with the installed package file and the recorded
hash, so an edited copy is still flagged when the package changes. Hashes ignore line-ending
differences. Publishing again without `--force` skips existing copies and keeps their records.

`--mark` records the package file as it is now, after you have merged its changes or for a copy made
by hand. With paths, it marks those overrides. Without, it marks every `outdated` and `untracked`
one. Copies published before this command existed are `untracked` until you mark them.
