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
- [Form errors](#form-errors)
- [JavaScript hooks](#javascript-hooks)
- [Events](#events)
- [Storefront UI patterns](#storefront-ui-patterns): switches, the audit
- [Build your own](#build-your-own)
- [Mega menu](#mega-menu)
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
| A category menu in the header, restyled or with its own query | 1: `--commerce-mega-*`; 2: `<x-commerce::mega-menu>` props or `commerce.storefront.mega_menu`; see [Mega menu](#mega-menu) |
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
    --commerce-review-star: #b4532a;
    --commerce-review-star-empty: #d8c6b4;
}

/* 2. Stable classes: shape and type. */
.commerce-page-title, .commerce-product__title, .commerce-section__title, .commerce-listing__title {
    font-family: "Fraunces", Georgia, serif; text-transform: none; letter-spacing: 0;
}
.commerce-button, .commerce-add__button { border-radius: 999px; text-transform: none; letter-spacing: 0; }
@media (hover: hover) { .commerce-button--primary:hover, .commerce-add__button:hover { background: var(--commerce-accent); border-color: var(--commerce-accent); } }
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
| `--commerce-accent` | `#d7001d` | The accent button, sale colour (through `--commerce-sale`), the bottom navigation count | `#b4532a` |
| `--commerce-accent-fg` | `#ffffff` | Text on the accent colour | `#fffaf3` |
| `--commerce-sale` | `var(--commerce-accent)` | Sale prices and sale badges | `#c2410c` |
| `--commerce-ok` | `#1a7f37` | "In stock" and success colour on the account pages | `#4d7c3a` |
| `--commerce-warn` | `#9a5b00` | "Available on backorder" | `#a16207` |
| `--commerce-error` | `#b3261e` | Field messages, error banners, the border of an invalid field, Account's danger colour. 6.5:1 on white | `#a8392b` |
| `--commerce-error-bg` | `#fdf1f0` | The tint behind `.commerce-message--error` and `.commerce-notice--changed`. Keep `--commerce-error` at 4.5:1 on it | `#fbf1ee` |
| `--commerce-error-ring` | `rgb(179 38 30 / .16)` | The soft 3px ring round an invalid field | `rgb(168 57 43 / .14)` |
| `--commerce-error-icon` | an exclamation in a circle (SVG data URL) | The icon before each error message, used as a mask so it takes the text colour. Hide it with `.commerce-field__error::before { display: none; }` | `url("/icons/alert.svg")` |
| `--commerce-location-credit` | `#5e5e5e` | The provider credit under "Use my location" (Google Maps, LocationIQ). Keep 4.5:1 contrast; Google allows #5E5E5E, #1F1F1F or white | `#1f1f1f` |

`commerce.css` also maps these onto the Account package's `--account-*` properties, so the sign-in
and My Account pages follow the store's colours. Some states still use fixed colours: button hover
shades the white grounds of payment logos, and the success and notice message backgrounds. Restyle them with their classes
(`.commerce-button--primary:hover`, `.commerce-message--success`).

### Hover styles only where there is hover

A phone keeps `:hover` on the last tapped element ("sticky hover"): a darker or lighter hover colour
then stays after the tap and reads as a state, e.g. the dark Add to cart button turned grey and looked
disabled. Since 0.6.5 every rule in `commerce.css` whose selector applies only on `:hover` sits in
`@media (hover: hover) { … }`, in its old place in the file (same specificity and order). A rule that
shares its declarations with a real state is split: `a[aria-current]` stays outside, `a:hover` goes
inside; selectors such as `:is(:hover, :focus-within)` stay as they are. Do the same in a theme: hover
overrides of Commerce's hover colours belong in `@media (hover: hover)` too, or the theme's own rule
comes back on phones after a tap. A frontend test fails on a bare `:hover`-only rule in `commerce.css`.

```css
@media (hover: hover) {
    .commerce-button--primary:hover, .commerce-add__button:hover { background: var(--commerce-accent); }
}
```

### Type, shape and layout

| Token | Default | Controls | Example |
| --- | --- | --- | --- |
| `--commerce-font` | `"Plus Jakarta Sans", "Helvetica Neue", Helvetica, Arial, system-ui, sans-serif` | The body font in Commerce's own store layout (`.commerce-site`) and the mini-cart drawer. In a theme layout, the theme's own font applies elsewhere | `"Inter", system-ui, sans-serif` |
| `--commerce-radius` | `0` | Corners of buttons, inputs (in Commerce's layout), toast actions, voucher chips, mini-cart thumbnails and the payment box on order pages | `10px` |
| `--commerce-toast-radius` | `var(--commerce-radius)` | Corners of the toasts with `storefront.toast_position` `'bottom'` (`.commerce-toast--bottom`). Since 0.6.3 | `14px` |
| `--commerce-container` | `1440px` | Maximum width of `.commerce-main` (Commerce's store layout) | `1200px` |
| `--commerce-gutter` | `16px`, `32px` from 1024px | Side padding of the page and the buy bar. Full-width phone galleries pull out by this much | `20px` |
| `--commerce-dialog-close-size` | `44px` | Width and height of the icon-only close button in `<x-commerce::dialog>` | `40px` |
| `--commerce-sheet-radius` | `12px` | Top corners of a `.commerce-dialog--sheet` dialog shown as a bottom sheet on phones (the wishlist share dialog) | `0` |
| `--commerce-focus-ring` | `2px solid var(--commerce-fg)` | The keyboard focus outline (`:focus-visible`) of inputs, selects, filters, buttons and links | `2px solid #6b6b6b` |
| `--commerce-focus-offset` | `2px` | The gap between a focused control and its outline | `3px` |
| `--commerce-header` | `56px`, `68px` from 1024px | The height of the theme's sticky header. Sticky summaries (product, cart, checkout), the sticky filter column and scroll targets keep this much space at the top. Set it to the theme's header height | `72px` |
| `--commerce-filters-width` | `240px` | The listing's filter column on wide screens | `220px` |
| `--commerce-filter-chip-radius` | `var(--commerce-radius)` | Corners of the one-line option chips (sizes) in the filters | `999px` |
| `--commerce-filters-drawer-width` | `min(100% - 48px, var(--commerce-drawer-width))` | The filter drawer on small screens | `min(100% - 48px, 400px)` |

### Drawers and dialogs

| Token | Default | Controls | Example |
| --- | --- | --- | --- |
| `--commerce-backdrop` | `rgb(0 0 0 / .4)` | The backdrop behind the menu, filter and cart drawers and every dialog (the photo lightbox keeps its darker one) | `rgb(20 20 20 / .32)` |
| `--commerce-drawer-width` | `420px` | The width of the cart drawer, and of the filter drawer through `--commerce-filters-drawer-width` (never wider than the screen) | `380px` |
| `--commerce-drawer-duration` | `.25s` | The slide in and out. Reduced motion turns it off | `.2s` |
| `--commerce-drawer-shadow` | `0 0 24px rgb(0 0 0 / .15)` | The drawer's shadow | `none` |
| `--commerce-dialog-pad` | `16px`, `24px` from 600px | Side padding of every popup's header, body and footer (since 0.6.30; see [Dialogs](dialogs.md)) | `20px` |
| `--commerce-dialog-header-height` | `56px`, `64px` from 600px | The popup header's minimum height | `60px` |
| `--commerce-dialog-title-size`, `--commerce-dialog-title-weight` | `18px`, `700` | The popup title | `17px`, `600` |
| `--commerce-dialog-radius`, `--commerce-dialog-shadow` | `0px`, `none` | Corners and shadow of centred popups on wider screens (phones: full screen, square) | `20px`, `0 24px 60px rgb(0 0 0 / .2)` |
| `--commerce-dialog-prose-size`, `--commerce-dialog-prose-line`, `--commerce-dialog-prose-color` | `14.5px`, `1.6`, `var(--commerce-fg)` | CMS text (`.commerce-prose`) inside a popup: terms, product information | `15px`, `1.65`, `#4a4844` |
| `--commerce-dialog-heading-size`, `--commerce-dialog-heading-weight` | `15px`, `600` | Headings in that text: sentence case, never the page's spaced capitals | `16px`, `700` |

### Cart and mini-cart

| Token | Default | Controls | Example |
| --- | --- | --- | --- |
| `--commerce-progress-track` | `var(--commerce-line)` | The free-shipping progress bar's track | `#efe4d6` |
| `--commerce-progress-fill` | `var(--commerce-fg)` | The part already reached | `#b4532a` |
| `--commerce-progress-height` | `3px` | The bar's thickness (its ends are rounded by half of it) | `4px` |
| `--commerce-line-notice-color` | `#8a5a00` | A message under one cart line (fewer left, a limit, a new price) | `#7a4b00` |
| `--commerce-line-notice-error` | `var(--commerce-accent)` | A refused change under its line | `#b00020` |
| `--commerce-line-notice-bg` | `var(--commerce-surface)` | The message is a small band on its own full-width row of the cart line (phones; since 0.6.85 wider screens too, where browsers support `subgrid`); its background | `#fff4e0` |
| `--commerce-cart-line-border` | `1px solid var(--commerce-line)` | 0.6.85, wider screens: the rule under each cart line (on the row, not its cells, so a line's message band sits above it) | `none` |
| `--commerce-value-changed-duration` | `.5s` | 0.6.85: a cart line's total and the totals that a change altered fade in once (`.commerce-value-changed`; none with reduced motion) | `.4s` |
| `--commerce-line-notice-done-delay` | `4s` | Since 0.6.102 an in-place change no longer renders it (a "Cart updated" toast says it); after a no-JS reload: since 0.6.85 the "updated" confirmation (`__message--done`, and a box that says only that: `.commerce-line-notice--quiet`) is visually hidden, for screen readers only; this delay only times when it leaves the accessibility tree | `6s` |
| `--commerce-line-notice-done-fade` | `commerce-line-notice-out` | The fade's animation; `none` keeps the confirmation. With reduced motion it goes without fading | `none` |
| `--commerce-drawer-thumb` | `72px` | The size of the square line photos in the mini-cart drawer | `64px` |
| `--commerce-cart-busy-opacity` | `.6` (unset) | The cart page's line totals while a change is on its way (cart-in-place) | `.4` |
| `--commerce-voucher-success` | `var(--commerce-ok)` | "Code … applied." / "Code removed." under the voucher field (cart and checkout) | `#2f6b3a` |
| `--commerce-voucher-bg` | `var(--commerce-bg)` | 0.6.142: store voucher tickets (product page dialog, cart/checkout list) and badges: the fill | `#fffdf8` |
| `--commerce-voucher-border` | `var(--commerce-line)` | The tickets' hairline, the perforation before the stub and the notches; the badges' dashed border mixes the badge colour | `#e8e2d7` |
| `--commerce-voucher-radius` | `var(--commerce-radius)` | Corners of tickets and badges | `12px` |
| `--commerce-voucher-value` | `var(--commerce-fg)` | The headline ("10% off up to Rp1M"), one colour for every type | `#161412` |
| `--commerce-voucher-muted` | `var(--commerce-muted)` | Conditions line, a greyed headline, the disabled Use | `#6d6059` |
| `--commerce-voucher-blocked` | `var(--commerce-warn)` | Why a voucher can't be used ("Add Rp450.000 more to use") | `#8a5a00` |
| `--commerce-voucher-stub-width` | `96px` | The ticket's action stub | `88px` |
| `--commerce-voucher-notch` | `16px` | The notches' size (`0px` drops them) | `0px` |
| `--commerce-voucher-notch-bg` | `var(--commerce-bg)` | The notches' fill: set it to the background behind the tickets (the dialog's) | `#fff` |
| `--commerce-voucher-action-bg`, `--commerce-voucher-action-fg` | `var(--commerce-fg)`, `var(--commerce-bg)` | The Use button (Remove is an outline in the border colour) | `#161412`, `#fff` |
| `--commerce-voucher-action-radius` | `var(--commerce-radius)` | Use / Remove corners | `999px` |
| `--commerce-voucher-disabled-bg` | a 45% `--commerce-line` tint | The disabled Use | `#f4f1ea` |
| `--commerce-voucher-badge`, `--commerce-voucher-badge-shipping` | `var(--commerce-fg)`, the same | Product page and card badges' text and dashed border, by type (since 0.6.142 one quiet look; before, accent dashed and solid green) | `var(--commerce-accent)` |

**Your own phone layout for cart lines.** On phones (640px and under) each line is a grid
(`.commerce-cart__lines tr`, areas `product`, `qty`, `total`, `remove`). A line's message
(`.commerce-cart__qty > .commerce-line-notice`) takes `grid-column: 1 / -1` and an automatic row, so
it lands on a full-width row under whatever areas you set; Commerce no longer redefines
`grid-template-areas` on lines with a message (0.6.1 did, in a `tr:has(…)` rule that outranked a
theme's plain `tr` rule). Override the areas with the same plain selector:

```css
@media (max-width: 640px) {
    .commerce-cart__lines tr { grid-template-areas: "thumb info remove" "thumb qty total"; }
    /* Optional: place the message yourself. */
    .commerce-cart__lines tr { grid-template-areas: "thumb info remove" "thumb qty total" "notice notice notice"; }
    .commerce-cart__lines .commerce-cart__qty > .commerce-line-notice { grid-area: notice; }
}
```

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
| `--commerce-lightbox-backdrop` | `rgb(0 0 0 / .92)` | The lightbox backdrop; dark enough that the page doesn't show through | `#111` |
| `--commerce-lightbox-counter-bg` | `rgb(255 255 255 / .16)` | The "2 / 5" counter in the lightbox (`.commerce-gallery__counter--lightbox`, a pill at the bottom centre; its insets, size and transform are set with the lightbox in the selector, so stage-counter rules don't reach it) | `rgb(0 0 0 / .6)` |
| `--commerce-lightbox-counter-fg` | `#fff` | Its text | `#1b1b1b` |
| `--commerce-lightbox-counter-font-size` | `13px` | Its size | `14px` |
| `--commerce-lightbox-counter-inset` | `16px` | Distance from the lightbox's bottom edge (at least the safe area) | `24px` |
| `--commerce-stock-low` | `var(--commerce-ok)` | The stock line when it shows a low count (`.commerce-stock--low`, "Only 2 left") | `var(--commerce-warn)` |
| `--commerce-review-star` | `#956300` | Star colour in every rating: product cards, the product heading, the reviews, the review form and pending reviews. Set it once at `:root` | `#b4532a` |
| `--commerce-review-star-empty` | `var(--commerce-review-star)` | The empty stars (☆) of a rating (`.commerce-rating__empty`) | `#d8c6b4` |
| `--commerce-reviews-dialog-radius` | `var(--commerce-radius)` | The All reviews dialog's corners on wider screens (on phones it fills the screen, square) | `12px` |
| `--commerce-reviews-busy-opacity` | `.5` (unset) | The All reviews dialog's page while the next one loads (`[aria-busy="true"]`) | `.3` |

### Order pages

The order and thank-you page, and My Account → order (0.6.141). All optional; unset they give the values shown.

| Token | Default | Controls | Example |
| --- | --- | --- | --- |
| `--commerce-order-gap` | `clamp(20px, 3vw, 32px)` | Space between the page's sections and its two columns (order page and My Account → order) | `40px` |
| `--commerce-order-aside-gap` | `16px` | Space between the side column's cards (summary, payment, points) | `24px` |
| `--commerce-order-aside-width` | `clamp(360px, 34vw, 440px)` | The order page's side column on desktop | `400px` |
| `--commerce-account-order-side-width` | `minmax(260px, 34%)` | My Account → order's side column, once its content is 760px wide | `300px` |
| `--commerce-order-card-padding` | `clamp(16px, 3vw, 24px)` | Inside the summary, payment and points cards | `28px` |
| `--commerce-order-facts-space` | `20px` | Space between the order's facts and the totals in the summary | `24px` |
| `--commerce-shipment-space` | `20px` | Space between parcels in the Shipments section | `28px` |
| `--commerce-shipment-fact-width` | `180px` | Narrowest column of a parcel's facts (courier, tracking, status, dates) before they wrap | `220px` |

### Set by Commerce

| Token | Set on | Value |
| --- | --- | --- |
| `--commerce-sticky-space` | `:root` | The taller of the two bottom bars, safe area included. The body's bottom padding and the scroll padding use it. Offset your own floating elements (chat button, cookie bar) by it |
| `--commerce-bottom-nav-space` | `<html>` | The bottom navigation's height while it shows, else `0px`, measured by `commerce.js` |
| `--commerce-buy-bar-space` | `<html>` | The buy bar's height while it shows, else `0px`, measured by `commerce.js` |
| `--commerce-toast-top` | the toast | Where the add-to-cart and wishlist toasts sit: below `.commerce-header` when the page has one |
| `--commerce-toast-bottom-offset` | yours, e.g. `:root` | Not set by Commerce: the height of the theme's own bottom bar. With `storefront.toast_position` `'bottom'` the add-to-cart and wishlist toasts sit `16px` above the tallest of `--commerce-sticky-space` (the bottom navigation or buy bar), this offset and the safe area. Since 0.6.3 it is compared with them (`max()`), not added on top |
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
| `commerce-error` | `--{status}`, `__code`, `__title`, `__text`, `__wait`, `__search`, `__actions`, `__categories`, `__label` | The 403/404/419/429 pages in the layout; see [Error pages](error-pages.md) |
| `commerce-button` | `--primary`, `--secondary`, `--accent`, `--danger`, `--whatsapp`, `--block` | |
| `commerce-link` | `--action` | A text button |
| `commerce-price` | `__amount`, `__compare`, `__tax`, `__suffix` | |
| `commerce-badges`, `commerce-badge` | `--sale`, `--new`, `--featured`, `--out_of_stock`, `--backorder` | One modifier per badge type |
| `commerce-stock` | `--in_stock`, `--out_of_stock`, `--backorder`, `--low` | One modifier per stock status; `--low` too while it shows a low count ("Only 2 left") |
| `commerce-message` | `--success`, `--error` | Flash messages and form-level errors (`--error` has the icon). See [Form errors](#form-errors) |
| `commerce-notice` | `--changed` | |
| `commerce-toast` | `__message`, `__action`, `__cart`, `--error`, `--cart-success`, `--collection-success`, `--with-action`, `--bottom` | **JS**: built by `commerce.js`. `--bottom` with `storefront.toast_position` `'bottom'`. The action link stretches over a `--with-action` toast (`::after`), so a tap anywhere opens it |
| `commerce-empty` | `__icon`, `__code`, `__title`, `__actions`, `--page` | Empty states |
| `commerce-breadcrumbs` | — | |
| `commerce-chips`, `commerce-chip` | `__clear` | Active filters |
| `commerce-status` | `--{status}` (`--pending`, `--processing`, `--completed`, `--cancelled`…) | Order and return statuses |
| `commerce-dialog` | `__header`, `__close`, `__body`, `__footer`, `--sheet` | `<x-commerce::dialog>`, and since 0.6.30 the header and footer of the address and terms popups; full screen under 600px, `--sheet` makes it a bottom sheet instead. See [Dialogs](dialogs.md) |
| `commerce-field` | `__error` | A labelled form field; `__error` is its message, right under the input. See [Form errors](#form-errors) |
| `commerce-pages` | — | Pagination. **JS**: the listing loads these links in place |

### Product cards and grids

| Block | Stable elements and modifiers | Notes |
| --- | --- | --- |
| `commerce-grid` | `--wide` | The product grid |
| `commerce-card` | `__link`, `__media`, `__image`, `__image--alt`, `__wishlist`, `__title`, `__meta`, `__swatches`, `__sizes`, `__rating`, `__more` | `__image--alt` is the second photo shown on hover |
| `commerce-swatch` | — | A colour dot; its colour is `--swatch` |
| `commerce-products` | `__count` | **JS**: the listing announces `__count`; infinite scroll and Load more update it |
| `commerce-pager` | `--infinite`, `--load-more`, `--previous`, `__progress`, `__button`, `__more`, `__loading`, `__spinner`, `__error`, `__retry` | Infinite scroll and Load more under a listing grid ([listing-pagination.md](listing-pagination.md#theming)); tokens `--commerce-pager-*` |
| `commerce-card--appended` | — | **JS**: a card added by infinite scroll or Load more (fades in; `--commerce-pager-card-in`) |
| `commerce-wishlist-button`, `commerce-compare-button` | `__label`, `--compact` | The heart on a card is `--compact` |

### Listings and filters

| Block | Stable elements and modifiers | Notes |
| --- | --- | --- |
| `commerce-listing` | `__header`, `__title`, `__toolbar`, `__sort`, `__sort-apply`, `__views`, `__filters`, `__filter-button`, `__filter-count` | **JS**: `__views` links load in place |
| `commerce-filters` | `__head`, `__title`, `__badge`, `__close`, `__body`, `__group`, `__options`, `__options--swatches`, `__options--boxes`, `__option`, `__name`, `__count`, `__parent`, `__branch`, `__children`, `__range`, `__toggles`, `__availability`, `__links`, `__sort`, `__foot`, `__clear`, `__show`, `__apply-label` | **JS**: `__parent` and `__branch` drive the category tree |
| `commerce-listing--drawer` | — | The filters are a drawer on small screens (with `html.js`, while `storefront.filter_drawer` is on; `commerce.js` removes it under `data-commerce-disable="filter-drawer"`) |
| `commerce-drawer-backdrop` | `commerce-filters-backdrop`, `commerce-nav__backdrop`, `commerce-mega__backdrop` | **JS**: added to `<body>` behind an open filter or menu drawer (inside `.commerce-mega` for the mega menu's drawer), coloured by `--commerce-backdrop` |
| `commerce-search` | `__feedback`, `__result` | The shop search and its live count |
| `commerce-term` | `__banner`, `__description`, `__children` | Category, brand and tag headers |
| `commerce-brands`, `commerce-brand` | `__list`, `__name`, `__count`; `__logo` | The brands page |
| `commerce-product-table` | — | The list view of a listing (`<ul>`, 0.6.86); rows are `commerce-product-row` (`__media`, `__body` with `__aside` and `__actions` inside since 0.6.94…, see listing-list-view.md); tokens `--commerce-row-image`, `--commerce-row-gap`, `--commerce-row-aside` |

### Product page

| Block | Stable elements and modifiers | Notes |
| --- | --- | --- |
| `commerce-product` | `__gallery`, `__summary`, `__title`, `__excerpt`, `__actions`, `__details` | **JS**: the buy bar only runs inside `.commerce-product` |
| `commerce-gallery` | `__stage`, `__main`, `__slide`, `__arrow`, `__arrow--prev`, `__arrow--next`, `__counter`, `__counter--lightbox`, `__thumbs`, `__lightbox`, `__lightbox-track`, `__lightbox-slide`, `__close` | **JS**: `__main`, `__stage`, `__thumbs` and `__lightbox`. `__lightbox--dragging` was removed in 0.6.3 (the track scrolls natively) |
| `commerce-picker` | `__option`, `__value`, `__swatch`, `__chosen`, `__soldout`, `__unavailable` | The variant picker |
| `commerce-add` | `__controls`, `__qty`, `__button`, `__limit` | The add-to-cart form. `__limit` is the line under the quantity: "Only N available", and since 0.6.5 "You have 2 in your bag · 4 more available" / "You already have all 6 in your bag" |
| `commerce-stepper` | `__button` | **JS**: the − and + buttons are built by `commerce.js` |
| `commerce-buy-bar` | `__summary`, `__image`, `__text`, `__title`, `__variant`, `__price`, `__controls`, `__extra`, `--summary`, `.is-visible` | **JS**: built by `commerce.js`; the summary comes from `partials.buy-bar` and shows from 768px |
| `commerce-tiers` | — | Bulk prices |
| `commerce-flash`, `commerce-countdown` | `commerce-flash--upcoming`, `--sold-out`, `.is-ended`; `commerce-countdown__label`, `__clock`, `.is-done` | Flash sale block in the buying block (`__head`, `__name`, `__progress`, `__bar`, `__stock`, `__note`); tokens `--commerce-flash-bg`, `--commerce-flash-border`, `--commerce-flash-track` (0.6.43) |
| `commerce-flash-remind`, `commerce-card__flash`, `commerce-cart__flash`, `commerce-summary__flash` | `commerce-card__flash--running`, `--upcoming` | "Remind me", the card's countdown line, cart and checkout lines' sale (0.6.43) |
| `commerce-cta` | `__button`, `__link` | WhatsApp, shop links or inquiry |
| `commerce-sku`, `commerce-extras`, `commerce-bundle` | `commerce-extras__title`, `__list`; `commerce-bundle__items` | |
| `commerce-information` | `__trigger`, `__content` | Product information popups and accordions |
| `commerce-stock-alert` | `__title`, `__submit`, `__done`; `--embedded`, `.is-done` | "Tell me when it's back"; inside the sold-out block (0.6.21) without the title, its button primary, and confirmed in place |
| `commerce-sold-out` | `__title`, `__note`, `__alert` | The sold-out block (0.6.21, `partials.sold-out`): in place of the quantity and Add to cart while the chosen variant is sold out; `.commerce-buy--sold-out` on the buying block hides those, `.commerce-buy-bar--sold-out` turns the buy bar's button into "Notify me" |
| `commerce-reviews`, `commerce-review` | `commerce-reviews__summary`, `__score`, `__stars`, `__breakdown`, `__write`, `__form`, `__empty`; `commerce-review__meta`, `__body`, `__reply`, `__verified`; `commerce-rating`, `commerce-rating__empty`; since 0.6.6 `commerce-reviews__all`, `__all-link`, `commerce-reviews--all` (the reviews page), `__back`, `__average`; the dialog `commerce-reviews-dialog`, `__content`, `__list`, `__loading`, `__pages`, `__step` (`--previous`, `--next`), `__status` | |
| `commerce-inquiry`, `commerce-related` | — | |

### Cart, mini-cart and checkout

| Block | Stable elements and modifiers | Notes |
| --- | --- | --- |
| `commerce-cart` | `__lines`, `__thumb`, `__product`, `__variant`, `__price`, `__qty`, `__total`, `__remove`, `__summary`, `__summary-title`, `__checkout`, `__continue`, `__vouchers` | |
| `commerce-summary-vouchers` | `__title`, `__codes`, `__form`, `__note` | The voucher block of the cart's and the checkout's order summary |
| `commerce-voucher-status` | `__icon`, `__text` | "Code … applied." under the voucher field (`partials.voucher-status`); empty, it stays a live region out of sight |
| `commerce-free-shipping` | `--qualified`, `__message`, `__track`, `__fill` | `<x-commerce::free-shipping-progress>` |
| `commerce-line-notice` | `--removed`, `__message`, `__message--error`, `__message--done`, `__message--{code}` | `partials.cart-line-messages`, `partials.cart-removed-lines` |
| `commerce-mini-cart` | `__label`, `__count` | The header cart link |
| `commerce-drawer` | `__header`, `__count`, `__close`, `__body`, `__lines`, `__line`, `__thumb`, `__info`, `__title`, `__variant`, `__qty`, `__remove`, `__price`, `__more`, `__footer`, `__totals`, `__discount`, `__total`, `__free-shipping`, `__actions` | **JS**: the lines (`__line` and its parts), `__more` and the rows of `__totals` are drawn by `commerce.js`; `__footer` is a fallback for `data-commerce-drawer-footer` |
| `commerce-stepper` | `--small`, `__button` | Quantity steppers; `--small` in the drawer |
| `commerce-totals` | `__discount`, `__total` | |
| `commerce-summary` | `__lines`, `__thumb`, `__name`, `__qty`, `__price`, `__more` | The checkout order summary |
| `commerce-checkout` | `__section`, `__summary`, `__submit`, `__status`, `__vouchers`, `__notes` | |
| `commerce-radio` | `__label`, `__detail`, `__price`, `__logo`, `__logos`, `__meta` | Shipping rate and payment method choices |
| `commerce-voucher-chip` | `--pending`, `__code`, `__amount`, `__remove` | An applied code; `--pending` while it doesn't apply yet |

### Orders and My Account

| Block | Stable elements and modifiers | Notes |
| --- | --- | --- |
| `commerce-order` | `__title`, `__thanks`, `__items`, `__payment`, `__shipment`, `__address`, `__actions` | Order and quote pages |
| `commerce-order` layout (0.6.141) | `__hero` (short header: thank-you or "Order …", and the actions), `__layout`, `__main`, `__aside`, `__summary`, `__card`, `__shipments-box`, `__details`, `__box-head`, `__box-note` | Main column: tracker, how to pay, items, shipments, delivery. Side column: summary (facts + totals), payment, points. On phones the side column follows the items |
| `commerce-order-facts` | `__number`, `__placed`, `__status`, `__email` (one row each, `dt`/`dd`) | The order's facts at the top of the summary (`partials.order-facts`), on the order page and My Account → order |
| `commerce-account-order` | `__layout`, `__main`, `__side`, `__box`, `__summary`, `__shipments`, `__delivery`, `__actions` | My Account → order: two columns once its content is 760px wide (container query), one column when narrow with the side column after the items |
| `commerce-payment` | `__amount`, `__accounts`, `__steps`, `__note`, `__confirm`, `--with-image` | Payment instructions |
| `commerce-account` | `__page`, `__card`, `__links` | |
| `commerce-address-card` | `__summary`, `__identity`, `__badges`, `__actions` | |
| `commerce-points`, `commerce-downloads` | `commerce-points__summary`, `__card`, `__notes`, `__expiring`, `__expiry`, `__how`, `__rules`, `__history`, `__expires`; `commerce-downloads__name`, `__action` | My Account → Points |
| `commerce-points-earn`, `commerce-points-use` | `commerce-points-earn__icon`; `commerce-points-use__amount`, `__max`, `__rules`, `__blocked`; `commerce-totals__points-earn` | "Earn N points" on the product page, the checkout's points section, "You'll earn N points" under the totals; tokens `--commerce-points-color`, `--commerce-points-icon` |
| `commerce-shipments`, `commerce-shipment` | `commerce-shipment__head`, `__title`, `__facts`, `__items`, `__item`, `__qty`, `__track`; status pill `commerce-status--shipment-{shipped,in_transit,delivered,returned,cancelled,picked_up}` | Each parcel on the order page and My Account → order (`partials.order-shipments`): courier, tracking, carrier status, dates, recipient and address, its items |
| `commerce-order-points` | `__earn`, `__worth`, `__balance` | The order's Loyalty points card (`partials.order-points`, pattern `order-points`) |
| `commerce-wishlist` | `__item`, `__header` | **JS**: list pages reload after a removal |
| `commerce-wishlist-share` | `__actions`, `__trigger`, `__status`, `__fallback`, `__panel`, `__note`, `__label`, `__link`, `__buttons`, `__copy`, `__native`, `__hint`, `__stop`, `__stop-ask`, `__confirm`, `__confirm-text`, `__dialog` | The Share action, Shared state and share dialog; `__copy[data-commerce-copied]` for two seconds after a copy |
| `commerce-compare` | `__scroll`, `__product` | |

### Bottom navigation

| Block | Stable elements and modifiers | Notes |
| --- | --- | --- |
| `commerce-bottom-nav` | `__list`, `__item`, `__item--{key}`, `__link`, `__icon`, `__label`, `__count` | `[aria-current]` marks the current destination |

## Form errors

Every storefront form (checkout contact, address, shipping, payment and extension fields, the
address dialog, the voucher field, reviews, stock alerts, the inquiry form, payment confirmation,
returns, the address book, gift cards) shows its validation errors the same way, with no template
copy:

- **The message** comes from `partials.field-error`, right under its field:
  `<span class="commerce-field__error" id="commerce-error-{field}" data-commerce-field-error>`. The id
  is `commerce_field_error_id($name)` (dots and brackets become dashes).
- **The input** gets `aria-invalid="true"` and `aria-describedby` pointing at that id from
  `commerce_field_error_attributes($name)` ([helpers](helpers.md#commerce_field_error_id-and-commerce_field_error_attributes)),
  rendered by the server, so it works without JavaScript.
- **Problems that aren't one field's** (an empty cart, a review the shopper may not write) are a
  `.commerce-message--error` banner with `role="alert"`.
- **After a failed submit**, `commerce.js` moves focus to the first invalid field that is shown,
  inside the open dialog when there is one: the address dialog opens on its first invalid field,
  not its heading. A screen reader then reads the field and its message, so the messages have no
  `role="alert"` of their own. Typing in a field drops its `aria-invalid` (the red border); the
  message stays until the next submit.
- **The wording** is friendlier than Laravel's defaults ("Choose a province." rather than "The
  province field is required when shipping address.country is ID."). The lines are
  `commerce::validation.fields` (by field and rule, `*` for any prefix) and
  `commerce::validation.rules` (any field) in English and Indonesian. Change them by publishing the
  translations, or set `validation.custom.{field}.{rule}` in the app's own `lang/{locale}/validation.php`:
  a line there with the same field key wins.

| Restyle | How |
| --- | --- |
| Colours | `--commerce-error`, `--commerce-error-bg`, `--commerce-error-ring` |
| The icon | `--commerce-error-icon` (any SVG), or hide it: `.commerce-field__error::before, .commerce-message--error::before { display: none; }` |
| The message | `.commerce-field__error` (a flex row: icon, text; 13px, regular weight, 6px under the field) |
| An invalid field | `:is(input, select, textarea)[aria-invalid="true"]`: border colour and a 3px ring |
| The banner | `.commerce-message--error` (tint, icon at the left, no heavy border) |
| The focus ring | `--commerce-focus-ring`, `--commerce-focus-offset` |

```css
/* A theme: muted brick red, the icon off, the message in small caps. */
:root {
    --commerce-error: #a8392b;
    --commerce-error-bg: #fbf1ee;
    --commerce-error-ring: rgb(168 57 43 / .14);
    --commerce-focus-ring: 2px solid #6b6b6b;
}
.commerce-field__error::before { display: none; }
.commerce-field__error { font-variant: small-caps; }
```

To move a message (above the field, say), copy only `partials.field-error` and keep its `id` and
`data-commerce-field-error`; the inputs keep pointing at it. To turn off the focus step, remove
`data-commerce-field-error` in that copy. In a form of the theme's own, use the same partial and
helper so it gets all of this.

On phones (under 600px) the checkout address and terms popups fill the screen, like every popup
with a form or long text. See [Dialogs](dialogs.md) for the shared shell and how to restyle it.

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
| `data-commerce-sku`, `data-commerce-stock` | SKU and stock line | Updated for the variant: the stock line gets the variant row's `stock_message` ("Only 2 left", as **Show stock** allows) and `commerce-stock--low` while `low_stock` | Optional |
| `input[name=quantity]` | the quantity in the buy form | Its `max` follows the variant row's `max` (the per-order maximum, or the stock left when it is tracked without backorders) less what the cart already holds of that variant (since 0.6.5); the stepper clamps the value | Keep |
| `data-commerce-quantity-limit` | the line under the buy controls (`product.buy-controls`, `.commerce-add__limit`) | "Only N available" (`data-message`) while the quantity is at its max (0.6.4). Since 0.6.5 it also carries the cart: `data-in-cart` (JSON, variant id => quantity, every line of a variant summed), `data-variant`, `data-min` and `data-order-max` (the default variant before the cart), `data-message-in-cart` ("You have :in_cart in your bag · :count more available"), `data-message-all-in-cart` ("You already have all :count in your bag") and `data-cart-state` (the cart endpoint, asked again when the page comes back from the back-forward cache). `commerce.js` writes `data-in-cart-count` and `data-remaining` there, lowers the quantity's `max` (and its `min` to one step once some are in the cart, as the add endpoint allows), turns Add to cart off (`disabled`, marked `data-commerce-cart-full`) when nothing more fits, and refreshes all of it from every `commerce:cart` event that lists the whole cart, so after an add the limit follows without a reload | Optional; without it the page offers the stock and the server's "Only N of … left." is the fallback |
| `data-commerce-stock-alert`, `data-commerce-stock-alert-variant` | the back-in-stock form and its variant field | Shown for sold-out variants; with `[data-commerce-stock-alert-done]` inside (0.6.21) it is sent in place (JSON) and the message shows there | Keep with stock alerts |
| `data-commerce-sold-out`, `data-commerce-sold-out-note` | the sold-out block (`partials.sold-out`, 0.6.21) and its note (`data-template`, ":variant is sold out.") | On each `commerce:variant`, a variant whose `stock` is `out_of_stock` shows the block and puts `commerce-buy--sold-out` on `[data-commerce-product]`; any other hides it. The buy bar reads `data-notify-label` / `data-sold-out-label` | Optional; without it the old disabled Add to cart shows |
| `data-low-count` on `data-commerce-stock` | the stock line's low count (0.6.21; picker rows carry `low_count`) | When + stops at that count the limit line stays quiet and the stock line gets `commerce-stock--at-max`: one "Only 2 left", not a second "Only 2 available" | Optional |
| `data-commerce-gallery-start`, `data-commerce-gallery-initial` | the gallery and the slide a `?variant=` link opens on (0.6.21, `ProductGallery::start()`) | The page opens on that variant's photo: counters, thumbnail, eager image and track start there | Keep in a copied gallery partial |
| `data-commerce-flash`, `data-commerce-tiers`, `data-commerce-cta` | flash strip, bulk prices, call to action | Markers for tests and theme scripts | Optional |

### Gallery

| Hook | On | Does | |
| --- | --- | --- | --- |
| `data-commerce-gallery` | the gallery root | Variant id → photo index (JSON). Moves to the variant's photo and sends `commerce:gallery` | Keep |
| `data-commerce-gallery-image` | each slide link | A photo; opens the lightbox | Keep |
| `data-commerce-thumb` | each thumbnail link | Photo index. Gets `aria-current` | Keep with thumbnails |
| `data-commerce-gallery-step` | previous and next buttons (`-1`, `1`) | Shown and wired by `commerce.js` | Optional |
| `data-commerce-gallery-counter`, `data-commerce-gallery-current`, `data-commerce-gallery-total` | the counters (on the stage, and in the lightbox) and their numbers | Every `data-commerce-gallery-current` in the gallery is kept current | Optional |
| `data-commerce-gallery-lightbox`, `data-commerce-gallery-close` | the lightbox `<dialog>`, its close button | Full-size view | Keep with the lightbox |
| `data-commerce-gallery-track`, `data-commerce-gallery-lightbox-slide` | the lightbox's scroll-snap track and each of its slides (one per photo, same order as `data-commerce-gallery-image`) | The swipe is the track's native scroll; the counters and the page gallery follow its `scrollLeft` (and `scrollend`); the arrows and arrow keys scroll it. Since 0.6.3 | Keep with the lightbox |
| `data-commerce-gallery-zoom` | the current slide's `<img>` (`commerce.js` moves it as the photo changes; the first one in the markup) | Before 0.6.3 the lightbox's single image; a lightbox without a track still swaps its `src` (arrows and keys, no swipe) | Optional |

The gallery also needs the `.commerce-gallery__main` wrapper around the slides.

### Buy bar and bottom navigation

| Hook | On | Does | |
| --- | --- | --- | --- |
| `data-commerce-buy-controls` | quantity and add button, inside `.commerce-product` | Copied into the buy bar when they leave the screen | Keep |
| `data-commerce-buy-bar-extra` | `<template>` in the add form | Extra content for the bar (the `product.buy_bar` slot) | Optional |
| `data-commerce-buy-bar-summary` (with `data-commerce-buy-bar-images`, `data-choose-label`) | `<template>` in the add form (`partials.buy-bar`) | The bar's product summary: photo, title, chosen variant and price | Optional; without it the bar has only the controls |
| `data-commerce-buy-bar-image`, `data-commerce-buy-bar-variant`, `data-commerce-buy-bar-price` | inside that template | Updated with each `commerce:variant`: the variant's photo, the chosen values ("Choose options" while one is open) and a copy of `[data-commerce-price]` | Keep inside the template |
| `data-commerce-stepper` | a quantity input's wrapper | Wires its − and + buttons (`partials.stepper-button`, `data-commerce-step="-1"` / `"1"`), or adds them to older templates | Keep for steppers |
| `data-commerce-bottom-nav` | the navigation `<nav>` | Measured, hidden and made inert while the buy bar shows | Keep |
| `data-commerce-sticky` | `<html>`, set by `commerce.js` | `buy-bar` while the buy bar shows | Style hook |

### Listing, filters and search

| Hook | On | Does | |
| --- | --- | --- | --- |
| `data-commerce-listing` | the listing root | Filters, sorting, views and pages load in place and update the URL | Keep |
| `data-commerce-filter-panel` | the filter column | Becomes the drawer on small screens (the listing gets `.commerce-listing--drawer`) | Keep |
| `data-commerce-listing-results` | the results | Replaced after each change | Keep |
| `data-commerce-listing-status` | a live region | Announces the result count | Keep |
| `data-commerce-filters` | the filter `<form>` (`id="commerce-filters"`) | Applies in place; with `data-commerce-filters-instant`, at once on wide screens | Keep |
| `data-commerce-filter-params`, `data-commerce-filter-separator` | the filter `<form>` | The filter parameters in address order and the separator, so the clean address is written without a redirect (`Catalog\FilterUrls::formAttributes()`) | Keep |
| `data-commerce-filters-open`, `data-commerce-filters-close`, `data-commerce-filters-apply` | drawer buttons | Open, close, apply ("Show 12 products" in the drawer; closes when nothing changed) | Keep |
| `data-commerce-filters-clear` | Clear all | Loads in place | Optional |
| `data-commerce-filter-section` | a `<details>` section | Its open state is remembered for the session | Keep for remembered sections |
| `data-commerce-filters-badge`, `data-commerce-filters-count` | the panel's count, the Filters button's count | The button's count follows the panel's after each update | Keep with a count |
| `data-commerce-sort` (`form="commerce-filters"`), `data-commerce-sort-apply` | the toolbar sort and its no-JavaScript Apply | Applies on change, in place | Keep |
| `data-commerce-wishlist-sort` | `partials.wishlist-sort` (the wishlist's GET sort form) | Submits the form when its `data-commerce-sort` select changes | Keep |
| `data-commerce-filters-side` | the listing root | `right` or `left`: the drawer's side | Optional |
| `data-commerce-show-label`, `data-commerce-total` | `.commerce-products` | The drawer button's label and the total | Keep |
| `data-commerce-pager` (+ `data-page`, `data-last-page`, `data-next-url`, `data-label-*`…), `data-commerce-pager-more`, `-previous`, `-previous-link`, `-progress`, `-loading`, `-error`, `-retry`, `-status` | `partials.listing-pager` | Infinite scroll and Load more: fetch `?page=N&fragment=products` and append the cards ([listing-pagination.md](listing-pagination.md)) | Keep for infinite scroll and Load more |
| `data-commerce-products-grid`, `data-commerce-products-count` | the grid, the "Showing 1–24 of 48 products" count | Where pages are appended; the count follows | Keep |
| `data-commerce-pages` | the numbered page links | Hidden while the pager shows | Keep |
| `data-commerce-filter-parent` | a parent category checkbox | Selects its branch | Keep in category trees |
| `data-commerce-product-search` | the search `<form>` (count API URL) | Shows a live match count | Optional |
| `data-commerce-search-result`, `data-commerce-search-count`, `data-commerce-search-link` | in `partials.product-search-feedback` | The count and its link | Keep with the live count |

### Cart and mini-cart

| Hook | On | Does | |
| --- | --- | --- | --- |
| `data-commerce-cart` | the cart | Line updates and the remove dialog; swapped whole for the empty cart when the last line goes | Keep |
| `data-commerce-cart-lines` | the lines column (`.commerce-cart__items`) | Its inside (`cart.lines`) is swapped after a line's quantity or Remove is saved in place (cart-in-place) | Keep for cart-in-place |
| `data-commerce-cart-quantity` | a line's quantity `<form>` (`cart.line`) | Sent in the background (a form with a `quantity` input inside a line also is, for older templates) | Optional |
| `data-commerce-cart-items` | the "3 items" count by the cart page title | Updated after a change in place, hidden once the cart is empty | Optional |
| `data-commerce-cart-line` | each line row (`id="cart-line-{id}"`) | The line id. After a change saved in place, and back on the cart after a change without it (`#cart-line-{id}`), the script focuses that line's quantity so its message is read out, or on a touch screen (`pointer: coarse`) the message itself, so the keyboard doesn't open | Keep for cart-in-place |
| `data-commerce-line-message` | `partials.cart-line-messages`, under a line's quantity (cart and drawer) | The line's message box (`tabindex="-1"`), pointed at by the quantity's `aria-describedby` | Optional |
| `data-commerce-removed-lines` | `partials.cart-removed-lines`, above the lines | Lines that had to leave the cart, by name | Optional |
| `data-commerce-drawer-status` | a visually hidden live region in the drawer | Announces a line's message after the drawer is swapped | Keep |
| `data-commerce-autosubmit` | a line's quantity input | Saves the line after a change | Keep |
| `data-commerce-cart-remove` | a line's remove `<form>` (product name) | Confirmed in the dialog | Keep |
| `data-commerce-cart-remove-trigger` | the trash button | Opens the dialog | Keep |
| `data-commerce-cart-remove-dialog`, `data-commerce-cart-remove-item` | the dialog and its product name | Shared confirmation | Keep |
| `data-commerce-mini-cart` | the header cart link | Opens the drawer | Keep |
| `data-commerce-drawer` | the drawer `<dialog>` | `data-commerce-drawer-lines` (lines to list) and `data-commerce-drawer-item-api` (the cart API's item URL, with `0` for the id) | Keep |
| `data-commerce-drawer-body`, `data-commerce-drawer-close`, `data-commerce-drawer-footer` | drawer parts | Filled, closed, hidden when empty | Keep |
| `data-commerce-drawer-summary` | the footer's box | Gets `partials.mini-cart-summary` (totals and free-shipping progress) | Keep |
| `data-commerce-drawer-line` | each line in `partials.mini-cart-line` | The cart item id; focus returns to the same control after a change | Keep |
| `data-commerce-drawer-quantity`, `data-commerce-drawer-remove` | a line's quantity and Remove `<form>`s | Sent through the cart API, then the drawer is swapped | Keep |
| `data-commerce-summary` | the cart's order summary `<aside>` | Swapped after a voucher change | Keep |
| `data-commerce-cart-vouchers`, `data-commerce-voucher-form` | the cart's voucher block and its apply and remove `<form>`s | Post in the background | Keep |
| `data-commerce-voucher-status` | `partials.voucher-status`, under the voucher field (cart and checkout) | A visible live region: shows and announces "Code … applied." | Keep |
| `data-commerce-voucher-status-text`, `data-commerce-voucher-status-icon` | its text and check icon | The script fills the text and shows the icon; without them it sets the region's text (older templates) | Optional |
| `data-commerce-free-shipping`, `data-commerce-free-shipping-message`, `data-commerce-free-shipping-bar` | `<x-commerce::free-shipping-progress>` | Updated from `free_shipping` on `commerce:cart-updated` | Keep |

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
| `data-commerce-toggle`, `data-commerce-toggled` | a checkbox (or the `billing_same` radio with value `1`) and what it shows (`billing`, `dropship`) | Show and hide; `billing` also hides while pickup is chosen | Keep |
| `data-commerce-billing`, `data-commerce-billing-choice`, `data-commerce-billing-label` (`different`, `same`) | `checkout.billing-address`: the `<details>` "Use a different billing address", its `billing_same` radio pair (value `1` / `0`), the summary's two labels | Opening the disclosure sets `billing_same=0`, closing it `1`, and refreshes the totals; the radios hide (they are the no-JS fallback) and the summary reads "Same as shipping address" while open | Keep |
| `data-commerce-delivery-only`, `data-commerce-pickup-only` | any part of the checkout form | Hidden while a pickup rate is chosen / shown only then. Core puts `data-commerce-delivery-only` on the shipping section (when no extension field lives in it) and the billing block | Keep |
| `data-commerce-shipping-address`, `data-commerce-pickup-contact` | address block (saved addresses, editor, "save address"), the name and phone in the contact section | Hidden / shown for pickup; the contact starts from the recipient's name and phone | Keep |
| `data-commerce-pickup-detail` | a pickup rate's location instructions (the rate id) | Shown only for the chosen rate | Keep |
| `data-commerce-delivery-choice` | "Delivery to an address" (`shipping_rate` = empty) in `partials.shipping-methods`, listed while only pickup rates are | Brings the address form back | Keep |
| `data-commerce-shipping-step` | the shipping step link | Points at `#shipping-method` while pickup is chosen | Optional |
| `data-commerce-pickup-note` | an older template's "used if you select delivery" note | Kept hidden (core no longer renders it) | Remove |
| `data-commerce-saved-address-picker`, `data-commerce-saved-address`, `data-commerce-address-card`, `data-commerce-address-summary`, `data-commerce-address-editor`, `data-commerce-address-errors`, `data-commerce-address-fallback`, `data-commerce-open-address` | saved addresses and the address editor | Pick, edit and add addresses | Keep |
| `data-commerce-location`, `data-commerce-use-location`, `data-commerce-location-status`, `data-commerce-location-credit` | the optional location control in the editable delivery address and My Account's address form (`partials.address-location`) | Shows the location action when the browser and resolver are available and announces lookup results; the credit line is the provider's required attribution (Google Maps, LocationIQ) | Keep |
| `data-commerce-address-dialog`, `data-commerce-address-dialog-body`, `data-commerce-address-dialog-error`, `data-commerce-apply-address`, `data-commerce-cancel-address`, `data-commerce-close-address` (0.6.13), `data-commerce-address-dialog-title` (0.6.13) | the address dialog (outside the form; `partials.address-dialog`, shared by checkout and My Account) | The editor's dialog; the close button (×) does what Cancel does | Keep |
| `data-commerce-address-book`, `data-commerce-address-open` (with `data-action`, `data-title`, `data-address-id`, `data-address`: `commerce_address_dialog_attributes($address)`), `data-commerce-address-list`, `data-commerce-address-form`, `data-commerce-address-form-section`, `data-commerce-address-form-actions`, `data-commerce-address-method`, `data-commerce-account-address-dialog`, `data-commerce-field-error-template` | My Account → Addresses (0.6.13) | Add / Edit open the address popup, the form saves with fetch and the list is swapped | Keep for the popup |
| `data-commerce-open-terms`, `data-commerce-terms-dialog` | terms link, terms dialog | Opens the terms | Keep |
| `data-commerce-captcha` | the CAPTCHA wrapper (its field name) | Left out of refresh requests | Keep |
| `data-commerce-address`, `data-commerce-country`, `data-commerce-region`, `data-commerce-region-level`, `data-commerce-abroad`, `data-commerce-postal` | `partials.address-fields` | Country → province → city → district selects (its own script) | Keep |

### Other

| Hook | On | Does | |
| --- | --- | --- | --- |
| `data-commerce-disable` | `<html>`, `<body>` or any element; Commerce's `<script>` tag | Turns [UI patterns](#switches) off there (space-separated names) | Optional |
| `data-commerce-toast`, `data-commerce-toast-message` | `<template>` in `partials.toast`, its message | The toast `commerce.js` clones | Optional |
| `data-commerce-dialog`, `data-commerce-dialog-body`, `data-commerce-dialog-close` | `<x-commerce::dialog>` | A native modal | Keep |
| `data-commerce-dialog-open` | a trigger (the dialog id) | Opens that dialog | Keep |
| `data-commerce-dialog-content`, `data-commerce-dialog-fallback` | product information | Content moved into the dialog; the no-JS disclosure | Keep |
| `data-commerce-reviews-all` | "See all reviews (N)" in `partials.reviews` (the dialog's id, empty while `reviews-dialog` is off) | Opens the All reviews dialog instead of the reviews page | Keep for the dialog |
| `data-commerce-reviews-dialog`, `data-commerce-reviews-dialog-content` | `partials.reviews-dialog` (the fragment endpoint), the part the pages go in | Loads `partials.reviews-page` into it (`aria-busy` meanwhile) | Keep |
| `data-commerce-reviews-list`, `data-commerce-reviews-page` | `partials.reviews-page`: the reviews (`tabindex="-1"`, `data-page`, `data-pages`), Previous and Next (the page they load) | Swaps in that page, back at the top with focus on the list | Keep |
| `data-commerce-copy-button`, `data-commerce-copy` | a copy button and its value | Copies amounts and account numbers; `data-copied` and `data-copy-manual` (the Ctrl+C hint) on the button | Keep |
| `data-commerce-wishlist-share` (the dialog id), `data-commerce-shared`, `data-commerce-share-open`, `data-commerce-share-trigger`, `-status`, `-link`, `-copy`, `-copy-label`, `-native`, `-hint`, `-live`, `-stop`, `-stop-ask`, `-stop-confirm`, `-stop-cancel` | `partials.wishlist-share` | Creates the share link as JSON, opens the share dialog, copies, shares and stops sharing | Keep |
| `data-commerce-countdown` | `partials.countdown` (ISO time) | Ticks every second (its own script) | Keep |
| `data-commerce-order-cancel`, `data-commerce-order-cancel-dialog`, `data-commerce-order-cancel-fallback`, `data-commerce-open-order-cancel`, `data-commerce-keep-order` | order cancellation | The confirmation dialog | Keep |
| `data-commerce-mega` (`on` or `off`), `data-commerce-mega-item`, `-key`, `-trigger`, `-panel`, `-drawer`, `-toggle`, `-close` | `<x-commerce::mega-menu>` | Hover, click and keyboard panels, the phone drawer; `.is-ready` on the menu, `.is-open` on the open item and the drawer | Keep |
| `data-commerce-nav`, `data-commerce-nav-toggle`, `data-commerce-nav-close` | a theme's header menu | Drawer menu on small screens, mega panels (`.commerce-nav__item--parent`, `.commerce-nav__panel`, `.commerce-nav__link`) | For theme headers |
| `data-commerce-field-error` | a field's message (`partials.field-error`) | After a failed submit, focus goes to the first invalid field | Keep |
| `data-commerce-order`, `data-commerce-whatsapp`, `data-commerce-flash-sale`, `data-commerce-inquiry-variant` | order page, WhatsApp button, flash sale block, inquiry form | Markers; the WhatsApp button opens by itself with `data-open` | Optional |

## Events

| Event | Sent on | `detail` | When |
| --- | --- | --- | --- |
| `commerce:cart-updated` | `document` | The cart: `count`, `line_count`, `lines` (`title`, `product_title`, `variant_title`, `image`, `url`, `quantity`, `line_price.formatted`…), `totals`, `adjustments`, `free_shipping` | After an AJAX add to cart, a change in the mini-cart drawer, a line saved in place on the cart page or a voucher change in the cart summary |
| `commerce:cart-page` | `[data-commerce-cart]`, bubbles | The server's answer: `line`, `message`, `error`, `lines`, `summary`, `empty`, `items`, `cart` | After a cart page line change or removal is swapped in (cart-in-place) |
| `commerce:cart` | `document` | Same | Older name, still sent |
| `commerce:variant` | the picker, bubbles | The variant (`id`, `price_formatted`, `sku`, `stock`…, `initial` on page load), or `null` for no match | The shopper picks options |
| `commerce:gallery` | `[data-commerce-gallery]`, bubbles | `index` (from 0), `count` | The selected photo changes |
| `commerce:sticky-bar` | `document` | `bar`: `buy-bar` or `bottom-nav` | The bottom bars swap |
| `commerce:toast` | the form, else `document`, bubbles, cancelable | `message`, `error`, `form`, `status` (0.6.102: `true` for the cart's "Cart updated" / "Item removed") | Before a toast shows. `preventDefault()` replaces it with yours |
| `commerce:listing` | `[data-commerce-listing]`, bubbles | `url`, `source` (`filter`, `page`, `view`, `history`) | After a live listing update |
| `commerce:listing-page-loaded` | `.commerce-products`, bubbles | `page`, `count`, `url`, `mode`, `direction` (`next`, `previous`), `trigger` (`auto`, `button`, `restore`) | After infinite scroll or Load more adds a page ([listing-pagination.md](listing-pagination.md#events)) |
| `commerce:cards-added` | `.commerce-products`, bubbles | `cards`, `page`, `direction` | Product cards were added to a grid (set up card scripts that don't use delegated handlers) |
| `commerce:mega-menu` | `[data-commerce-mega]`, bubbles | `open` (true or false), `key` (the item's) | A mega menu panel opens or closes |
| `commerce:reviews` | `[data-commerce-reviews-dialog]`, bubbles | `page` | After a page of the All reviews dialog is swapped in (reviews-dialog) |
| `commerce:bundle` | `.commerce-bundle-offer`, bubbles | `key`, `combination` (see [Bundle picker](#bundle-picker)) | The shopper picks a bundle component's variant (bundle-picker) |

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

## Storefront UI patterns

Commerce is the engine. The UI patterns it ships (the buy bar, the cart drawer, the bottom navigation
and so on) are recommendations: a project can turn each one off, restyle it, rearrange it or replace
it with its own ([the principle](storefront-architecture.md#commerce-is-the-engine-its-ui-patterns-are-optional)).

### Switches

Each pattern has a name and a `commerce.storefront.*` key, all on by default
(`Sunrice\Commerce\Storefront\Patterns::SWITCHES`). Off in config means Commerce renders no markup
for it, `commerce.js` does no work for it and no space is kept for it. The plain link or form
underneath takes over.

| Pattern name | Config key | Off means |
| --- | --- | --- |
| `buy-bar` | `storefront.buy_bar` | No floating buy bar on product pages; the bottom navigation stays |
| `mini-cart-drawer` | `storefront.mini_cart_drawer` | No drawer `<dialog>`; the bag link goes to the cart page |
| `bottom-nav` | `storefront.bottom_nav.enabled` | `<x-commerce::bottom-nav>` renders nothing, wherever it is placed |
| `filter-drawer` | `storefront.filter_drawer` | On small screens the filters stay in the page above the products |
| `live-filters` | `storefront.live_filters` | Filters, sort, views and pages are normal page loads |
| `gallery-lightbox` | `storefront.gallery_lightbox` | No full-screen viewer; a photo links to its full-size file |
| `gallery-counter` | `storefront.gallery_counter` | No "2 / 5" counter |
| `add-toast` | `storefront.add_toast` | No toast after Add to cart, wishlist or compare. Screen readers still hear the message, and errors still show |
| `live-search` | `storefront.live_search` | No live "12 products" count under the shop search |
| `quantity-stepper` | `storefront.quantity_stepper` | No − and + buttons; the number input alone |
| `mega-menu` | `storefront.mega_menu.enabled` | `<x-commerce::mega-menu>` renders nothing, wherever it is placed; the theme's own links stay |
| `cart-in-place` | `storefront.cart_in_place` | A cart page line's quantity change and Remove are normal form posts that reload the cart at the line |
| `reviews-dialog` | `storefront.reviews_dialog` | No All reviews dialog; "See all reviews (N)" goes to the reviews page (`reviews/{product}`) |
| `deferred-sections` | `storefront.deferred_sections` | `<x-commerce::deferred>` parts (the product page's reviews and recommendations) are in the first HTML instead of loading as the shopper scrolls near ([performance.md](performance.md#deferred-sections)) |
| `address-dialog` | `storefront.account_address_dialog` | My Account → Addresses: Add address and Edit go to the page's address form instead of the address popup |
| `bulk-pricing` | `storefront.bulk_pricing` | The product page's bulk prices are a plain table (no row following the quantity, no live unit price, no "Add 2 more" note) and cart lines don't show their bulk saving or the next step |
| `bulk-hint` | `storefront.bulk_hint` | Product cards don't say "Buy more, save up to 10%" |
| `voucher-offers` | `storefront.voucher_offers` | No "See store vouchers" list (tickets with Use / Remove) under the cart's and checkout's voucher field ([pricing.md](pricing.md#store-vouchers-in-the-cart-and-checkout)) |
| `discount-progress` | `storefront.discount_progress.cart` (and `.checkout`) | No "Spend Rp… more to get 10% off" in the cart's and checkout's summary |
| `voucher-links` | `storefront.voucher_links` | `?voucher=CODE` is ignored, and no link notice toast |
| `points-earn` | `storefront.points_earn` | No "Earn N points" on product pages and no "You'll earn N points" under the cart and checkout totals (also off with Shop → Loyalty → Expiry & display → Show "Earn N points" on product pages) |
| `bundle-picker` | `storefront.bundle_picker` | A bundle's component choices (`bundle[position]` selects) stay, but picking one no longer updates the price, saving and worth in place; the bag prices the choice ([catalog.md](catalog.md#bundles)) |
| `map-pin` | `storefront.map_pins` | No map pin on delivery addresses: no pin row, no map, and Use my location only fills the address (hidden without a geocoder) ([addresses.md](addresses.md#map-pins)) |
| `order-points` | `storefront.order_points` | No Loyalty points card on the order page, the thank-you page and My Account → order ("You earned N points from this transaction", points used and given back) |
| `order-shipments` | `storefront.order_shipments` | No Shipments section on the order page and My Account → order: no heading, no parcels, no space kept (the step tracker and the Delivery card stay) |

**On some pages only.** Put the names in `data-commerce-disable` on `<html>`, `<body>` or any
element around the pattern. `commerce.js` skips it there, and `commerce.css` hides the bottom
navigation and the counter and gives back their space:

```blade
{{-- A campaign landing page without the bottom bar and the add toast. --}}
<body @bodyClass(commerce_body_classes()) data-commerce-disable="bottom-nav add-toast">

{{-- One listing that keeps its filters in the page. --}}
<div data-commerce-disable="filter-drawer live-filters">
    @include(\Sunrice\Commerce\Storefront\Layout::view('partials.listing'), ['query' => $query, 'without' => ''])
</div>

{{-- A header bag link that goes straight to the cart page. --}}
<x-commerce::mini-cart :drawer="false" />
```

In PHP, `Patterns::enabled('buy-bar')` tells whether a pattern is on, and `Patterns::disabled()`
gives the space-separated names that are off (Commerce prints them on its `<script>` tag as
`data-commerce-disable`, so `commerce.js` knows them).

### Audit

Every storefront UI pattern Commerce ships, how a project restyles, rearranges, turns off and
replaces it today, and what is still missing. "Feature" switches are the store's modules
(Settings → Store → Features, [features.md](features.md)).

| Pattern | Turn off | Restyle | Rearrange | Replace with your own | Gap | Status |
| --- | --- | --- | --- | --- | --- | --- |
| Floating buy bar | `buy_bar`; `data-commerce-disable="buy-bar"` | `.commerce-buy-bar*`, `html[data-commerce-sticky]`, `--commerce-buy-bar-space` | `product.buy-controls`, `partials.buy-bar` (the summary), the `product.buy_bar` slot | `data-commerce-buy-controls`, `commerce:variant`, `commerce:sticky-bar` | The bar's shell (the wrapper and the copied controls) is still built in JS | Switch and summary template done. Shell as a Blade `<template>`: to do |
| Cart drawer | `mini_cart_drawer`; `:drawer="false"`; `data-commerce-disable="mini-cart-drawer"` | `.commerce-drawer*` | `partials.mini-cart`, the `mini_cart.footer` slot, `cart.empty` | `GET commerce/api/cart?lines=N`, `commerce:cart-updated`, `data-commerce-mini-cart` | Lines built in JS | Switch done. Lines as a Blade partial (`partials.mini-cart-line`): in progress |
| Bag count | `cart` feature | `.commerce-mini-cart__count`, `.commerce-bottom-nav__count` | Any element with the hook | `data-commerce-cart-count`, `commerce:cart-updated` | — | OK |
| Bottom navigation | `bottom_nav.enabled`; `data-commerce-disable="bottom-nav"` | `--commerce-bottom-nav-*`, `.commerce-bottom-nav__*`, `__item--{key}` | `bottom_nav.items`, place the component | `commerce:sticky-bar`, `--commerce-sticky-space`, `data-commerce-cart-count` | `enabled` only covered Commerce's own layout | Done |
| Filter drawer | `filter_drawer`; `data-commerce-disable="filter-drawer"` | `.commerce-listing--drawer`, `.commerce-filters*` | `<x-commerce::product-filter>`, `partials.filters`, `filter-option`, `filter-tree` | A plain GET form; `data-commerce-filters-*` | Always on; drawer CSS keyed off `.js` | Done, and on the [shared drawer](#shared-drawer) |
| Listing pagination (infinite scroll, Load more; 0.6.26) | `listing_pagination` = `pages` (per listing: `Commerce::listingPagination()`, `pagination="pages"`); `data-commerce-disable="listing-pagination"` | `.commerce-pager*`, `--commerce-pager-*`, `.commerce-card--appended`, `[aria-busy]` on the grid | `partials.listing-pager`, `partials.products` | `GET <listing>?page=N&fragment=products` (HTML), `commerce:listing-page-loaded`, `commerce:cards-added`, `data-commerce-pager*` | — | Done: [listing-pagination.md](listing-pagination.md) |
| Live listing updates | `live_filters`; `data-commerce-disable="live-filters"` | `[aria-busy]` on the results | `partials.listing` | The page's own HTML, `commerce:listing` | Always on; no event after an update | Done |
| Gallery lightbox (scroll-snap track since 0.6.3) | `gallery_lightbox`; `data-commerce-disable="gallery-lightbox"` | `.commerce-gallery__lightbox`, `__lightbox-track`, `__lightbox-slide`, `--commerce-lightbox-*` | `<x-commerce::product-gallery>`, `partials.product-gallery` | Photo links (`href` = full size), `commerce:gallery` | Always on | Done |
| Gallery counter (stage and lightbox) | `gallery_counter`; `data-commerce-disable="gallery-counter"` | `--commerce-gallery-counter-*`, `--commerce-lightbox-counter-*`, `.commerce-gallery__counter--lightbox` | As above | `commerce:gallery` (`index`, `count`), `data-commerce-gallery-current` | No per-page switch | Done |
| Gallery slides, thumbnails, arrows | Core | `.commerce-gallery__*`, `--commerce-gallery-index` | As above, the `product.gallery_stage` slot | `commerce:gallery`, `commerce:variant` | — | OK |
| Add-to-cart, wishlist and compare toast | `add_toast`; `data-commerce-disable="add-toast"` | `.commerce-toast*`, `--commerce-toast-bottom-offset` | `partials.toast`, the success-action `<template>`s, `toast_position` (`top` or `bottom`) | Cancel `commerce:toast`; `commerce:cart-updated` | Always on; shell built in JS | Done |
| Quantity stepper | `quantity_stepper`; `data-commerce-disable="quantity-stepper"` | `.commerce-stepper*`, `__button--down`, `__button--up` | `partials.stepper-button` | `data-commerce-stepper`, `data-commerce-step` | Always on; buttons built in JS | Done |
| Live search count | `live_search`, `live_search_products`; `data-commerce-disable="live-search"` | `.commerce-search__*`, `--commerce-search-*` | `partials.product-search-feedback`, `partials.product-search-results` | `GET commerce/api/product-search/count?q=`, `commerce:search` | Always on | Done |
| Header menu drawer (a theme's `data-commerce-nav`) | Leave out the hooks | Theme CSS (`.commerce-nav*`), the [drawer tokens](#drawers-and-dialogs) | The theme's header; `data-commerce-drawer-side` | The theme's own script | Didn't dim the page; backdrop trapped in a header with `backdrop-filter`; Escape and focus failed while the slide ran | Done: the [shared drawer](#shared-drawer) |
| Mega menu (`<x-commerce::mega-menu>`) | `mega_menu.enabled`; `data-commerce-disable="mega-menu"`; `:interactive="false"` (CSS only) | `--commerce-mega-*`, `.commerce-mega__*`, `--full`, `--dropdown`, the [drawer tokens](#shared-drawer) | `partials.mega-menu.*` (menu, item, panel, column, featured), its slots, the `mega_menu.featured` slot | `Storefront\MegaMenu::tree()`, the `items` prop, `commerce:mega-menu` | — | Done: [Mega menu](#mega-menu) |
| Dialogs (`<x-commerce::dialog>`: vouchers, size guide, product information, terms) | Per block (`accordion` or `popup`), `catalog.size_guide_presentation` | `.commerce-dialog*` | `components/dialog`, `product.information-block` | `data-commerce-dialog-open`, the no-JS disclosure | Each had its own backdrop colour | Done: one `--commerce-backdrop` |
| Store voucher badges and dialog | `vouchers` feature, `vouchers_slot` = `null` | `.commerce-voucher*`, `--commerce-voucher*` | `<x-commerce::vouchers>`, `partials.vouchers` | `data-commerce-voucher-open` | — | OK |
| Wishlist and compare buttons | `wishlist`, `compare` features | `.commerce-wishlist-button*`, `[aria-pressed]` | `<x-commerce::wishlist-button>`, `<x-commerce::compare-button>`, `partials.collection-button` | `data-commerce-collection*`, the wishlist and compare routes | — | OK |
| Wishlist share action and dialog | `wishlist` feature | `.commerce-wishlist-share*` | `partials.wishlist-share` | `data-commerce-wishlist-share`, `data-commerce-share-*`, the share routes | No switch for sharing alone (its sheet is an `<x-commerce::dialog>` on the shared backdrop) | To do: a switch |
| Compare table | `compare` feature | `.commerce-compare__*` | `partials.compare-table` | The compare page | — | OK |
| Reviews and rating summary | `reviews` feature | `.commerce-reviews__*`, `.commerce-review__*`, `.commerce-card__rating` | `<x-commerce::reviews>`, `partials.reviews`, `partials.review`, `reviews` (the reviews page) | `ReviewsController` routes | Card rating has no switch of its own (hide `.commerce-card__rating`) | OK |
| Account address popup (0.6.13) | `account_address_dialog`; `data-commerce-disable="address-dialog"` | `.commerce-address-dialog*` (and checkout's `.commerce-checkout-address-dialog*`), `.commerce-dialog__close` | `partials.address-dialog`, `account.address-dialog`, `account.address-form`, `account.address-list`, `account.address-card` | `POST account/addresses`, `PUT account/addresses/{id}` with `Accept: application/json` (`message`, `id`, `count`, `html`; 422 errors), `commerce:address-saved`, `data-commerce-address-*`, `commerce_address_dialog_attributes()` | — | Done: [Account address popup](#account-address-popup) |
| All reviews dialog (0.6.6) | `reviews_dialog`; `data-commerce-disable="reviews-dialog"` | `.commerce-reviews-dialog*`, `--commerce-reviews-dialog-radius`, `--commerce-reviews-busy-opacity`, `[aria-busy]` | `partials.reviews-dialog`, `partials.reviews-page`, `partials.review` | `GET reviews/{product}/list?page=N` (HTML), `GET reviews/{product}` (the page), `commerce:reviews`, `data-commerce-reviews-*` | — | Done: [All reviews dialog](#all-reviews-dialog) |
| Size guide and product information | Leave the content empty; `accordion` or `popup` | `.commerce-size-guide`, `.commerce-information*` | `product.size-guide`, `product.information`, `product.information-block` | `data-commerce-dialog-*` | — | OK |
| Stock line and back-in-stock form | `inventory`, `stock_alerts` features; `catalog.show_stock` | `.commerce-stock*` (`--low`), `--commerce-stock-low`, `.commerce-stock-alert*` | `partials.stock`, `partials.stock-alert` | `commerce:variant` (`stock`, `stock_message`, `low_stock`, `max`), `data-commerce-stock-alert*` | — | OK |
| Cart page lines in place (0.6.2) | `cart_in_place`; `data-commerce-disable="cart-in-place"` | `[data-commerce-cart-lines][aria-busy]`, `--commerce-cart-busy-opacity` | `cart.lines`, `cart.line`, `cart.summary` | `PATCH`/`DELETE` `cart/items/{id}` with `Accept: application/json`, `commerce:cart-page`, `commerce:cart-updated`, `data-commerce-cart-lines` | — | Done: [Cart page lines](#cart-page-lines-in-place) |
| Cart line message | Core | `.commerce-line-notice*`, `--commerce-line-notice-*` | `partials.cart-line-messages`; on phones its own full-width row under the line (`grid-column: 1 / -1`), or a theme's `notice` area | `data-commerce-line-message`, `aria-describedby` | — | OK |
| Store vouchers list (0.6.39; tickets with Use / Remove 0.6.142) | `voucher_offers`; `data-commerce-disable="voucher-offers"` | `.commerce-voucher-offers*`, the `.commerce-voucher` tickets (`--ticket`, `--applied`, `--available`, `--unavailable`, `__body`, `__offer`, `__summary`, `__note`, `__stub`, `__action--use` / `--remove`), `--commerce-voucher*` | `partials.voucher-offers` (in `cart.vouchers` and `partials.checkout-vouchers`), rows `partials.voucher-row` | `CartView::voucherOffers()`, `data-commerce-voucher-offers`, `data-commerce-voucher-offer` | — | Done: [Store vouchers list](#store-vouchers-list) |
| Discount progress (0.6.39) | `discount_progress.cart`, `.checkout`; `data-commerce-disable="discount-progress"` | `.commerce-discount-progress*` (`--qualified`), `--commerce-progress-*` | `<x-commerce::discount-progress>`, `partials.discount-progress`, `partials.cart-discount-progress` in the `cart.summary_before_totals` slot | `CartView::discountProgress()` (`DiscountGoal::toArray()`), `data-commerce-discount-progress` | Not live in the mini cart | Done |
| Voucher link notice (0.6.39) | `voucher_links`; `data-commerce-disable="voucher-links"` | `.commerce-toast*` | — | The `commerce_notice` cookie (JSON `message`, `error`), `commerce:toast` | — | Done: [Voucher links](#voucher-links) |
| Loyalty points earned (0.6.42) | `points_earn`, `loyalty.show_on_product`; `data-commerce-disable="points-earn"` | `.commerce-points-earn*`, `.commerce-totals__points-earn`, `--commerce-points-*` | `partials.points-earn`, `partials.totals` | `data-commerce-points-earn` (`data-points`: points per unit by variant id, `data-max`), `data-commerce-points-earn-amount`, `commerce:variant`; `$state->data['loyalty']` (`earn`, `rates`, `max`, `used`, `blocked`, `limits`, `rules`) | — | Done: [Loyalty points](#loyalty-points) |
| Paying with points at checkout (0.6.42) | `loyalty` feature | `.commerce-points-use*` | `checkout.points` | `points_html` in the checkout refresh, `data-commerce-points`, `-toggle`, `-amount`, `-input`; inputs `use_points`, `points_amount` | — | OK |
| Voucher "applied" line | Core | `.commerce-voucher-status*`, `--commerce-voucher-success` | `partials.voucher-status` | `data-commerce-voucher-status`, `-text`, `-icon` | — | OK |
| Flash sale block, cards and countdown | `flash_sales` feature; per sale "show countdown", "show how much is sold", "announce it" | `.commerce-flash*`, `.commerce-countdown*`, `.commerce-card__flash` | `partials.flash-block`, `partials.flash-card`, `partials.flash-remind`, `partials.flash-sale`, `partials.countdown`, `<x-commerce::flash-sale>` | `data-commerce-countdown` (ISO time), `data-zero`, `data-commerce-flash-remind` | `commerce.js` (0.6.43; server clock, zero actions; was an inline script) | OK (the partials are the override points) |
| Bundle deal, contents and component picker (0.6.46) | `bundle_picker`; `data-commerce-disable="bundle-picker"` (the live update only; the deal line, contents and choices are product data) | `.commerce-bundle-deal*`, `.commerce-bundle-offer*`, `.commerce-badge--bundle`, `.commerce-bundle-contents*` (bag lines), `.commerce-bundle-sets*` (a component's page), `--commerce-bundle-save`, `--commerce-bundle-thumb` | `partials.bundle-savings`, `partials.bundle-items`, `partials.bundle-contents`, `product.bundles`, `partials.badges` | `data-commerce-bundle` (every combination's `price_formatted`, `savings`, `percent`, `worth_formatted`, `available`, `max`, `items`), `bundle[position]` on add to cart, `commerce:bundle`, `commerce:variant`, `ProductView::bundleSavings()`, `BundleOffers::for()`/`containing()`, `CartView::components()` | — | Done: [Bundle picker](#bundle-picker) |
| Map pin on delivery addresses (0.6.70) | `map_pins`; `data-commerce-disable="map-pin"` | `.commerce-pin*`, `.commerce-pin__marker`, `--commerce-pin-map-height`, `--commerce-pin-radius`, `--commerce-pin-color`, `--commerce-pin-icon` | `partials.address-pin` (in `checkout.shipping-address` and `account.address-form`) | `data-commerce-pin` (`data-map`: the picker's settings), `data-commerce-pin-field`, `-status`, `-open`, `-remove`, `-panel`, `-map`, `-use`, `-cancel`; `window.CommerceMap.create()`; `POST account/addresses/locate` | — | Done: [Map pin](#map-pin) |
| Loyalty points on an order (0.6.141) | `order_points`; `data-commerce-disable="order-points"` | `.commerce-order-points*`, `--commerce-points-color`, `--commerce-points-icon`, `--commerce-line` | `partials.order-points` (in `order.summary` and `account.order`) | `data-commerce-order-points`; `Loyalty\OrderPoints::for($order)` | — | Done: [Order points](#order-points) |
| Parcels on an order (0.6.141) | `order_shipments`; `data-commerce-disable="order-shipments"` | `.commerce-shipment*`, `.commerce-order__shipments-box`, `--commerce-shipment-space`, `--commerce-shipment-fact-width` | `order.shipments`, `partials.order-shipments` (also in `account.order`) | `data-commerce-order-shipments`, `data-commerce-shipments`, `data-commerce-shipment`; `Orders\ShipmentDetails::for($order)` | — | Done: [Order points](#order-points) (Parcels) |
| Recommendations (upsells, related) | Leave the product fields empty | `.commerce-related*` | `product.upsells`, `product.related`, `partials.recommendations` | The product's `upsells` and `related_products` values | No store-wide switch | To do |
| Bulk prices (quantity ladder, 0.6.37) | Only shown with bulk prices or pricing rules; `bulk_pricing`; `data-commerce-disable="bulk-pricing"` | `.commerce-tiers*` (`__row.is-active`, `__saving`, `__next`), `--commerce-tier-active`, `--commerce-tier-active-bg`, `--commerce-tier-note` | `partials.bulk-pricing` (rows cloned from its `<template data-commerce-tier-row>`) | `data-commerce-tiers` (the ladder JSON), the picker rows' `tiers`, `ProductView::tierLadder()`, `commerce:tier` | — | Done: [Bulk prices](#bulk-prices) |
| Cart line bulk saving and nudge (0.6.37) | `bulk_pricing` | `.commerce-line-tier*` | `partials.cart-line-tier` (in `cart.line` and `partials.mini-cart-line`) | `CartView::lineTier()`, the cart JSON's `lines[].tier` | — | Done |
| Card bulk hint (0.6.37) | `bulk_hint`; `data-commerce-disable="bulk-hint"` | `.commerce-card__bulk` | `partials.bulk-hint` | `ProductView::bulkSaving()` | — | Done |
| Variant picker and swatches | `variants` feature | `.commerce-picker*` | `partials.variant-picker` | `commerce:variant`, `data-commerce-picker` (variants JSON) | Script inline in its partial | OK (documented) |
| Product card | Core | `.commerce-card*`, `card_price` | `<x-commerce::product-card>`, `partials.product-card` | `commerce_product()` | — | OK |
| Checkout shipping and payment pickers | `shipping`, `payments` features | `.commerce-radio*`, `.commerce-shipping-methods*` | `partials.shipping-methods`, `partials.payment-methods` | `POST checkout/refresh` returns the fragments | — | OK |
| Checkout location autofill | — | — | — | — | Not on main yet | Checked in its own change |
| Free-shipping progress | — | — | — | — | Being built | Must pass the [checklist](storefront-architecture.md#checklist-for-new-storefront-ui) |
| Cookie consent, chat widgets, recently viewed | Not shipped by Commerce | | | | | — |

### Shared drawer

The header menu (a theme's `data-commerce-nav`), the filter drawer, the cart drawer and the dialogs
behave as one drawer pattern:

| | Menu and filter drawers (`panel()` in `commerce.js`) | Cart drawer and dialogs (native `<dialog>`) |
| --- | --- | --- |
| Backdrop | `.commerce-drawer-backdrop` on `<body>`, `--commerce-backdrop` | `::backdrop`, `--commerce-backdrop` |
| Close | Escape anywhere, a tap on the backdrop, the × button (`data-commerce-filters-close`, `data-commerce-nav-close`) | Escape, a tap on the backdrop, the × button |
| Focus | Moves to the first control on opening, stays inside, returns to the opener | The same, by the browser |
| Scroll | The page is locked while open | The same (`html:has(…[open])`) |
| Side | `data-commerce-drawer-side="left"` on a menu panel; the filters follow `storefront.filters.drawer_side` (`data-commerce-filters-side` on the listing) | `storefront.mini_cart_drawer_side` |
| Motion | `--commerce-drawer-duration`; none with reduced motion | The same |

The menu and filter drawers stay ordinary elements because they are part of the page on wide
screens (the filter column, the menu bar); the cart drawer and dialogs are native modal `<dialog>`s.
A drawer is visible as soon as it opens (only the slide takes time), so focus and Escape work during
the animation. The backdrop goes on `<body>`, so a header with `backdrop-filter`, `filter` or
`transform` can't trap it in its own box. The mega menu's drawer is the exception: its backdrop goes
inside `.commerce-mega`, next to the drawer, so it shares the drawer's stacking context (a sticky
header with a `z-index`) and stays under it.

Every Commerce `<dialog>` centres itself with `margin: auto` (`dialog:where([class*="commerce-"])`,
specificity 0,0,1), so a reset that zeroes margins, such as Tailwind's preflight, doesn't pin it
to the top left. Any class rule still wins: the phone bottom sheet, the full-screen address dialog
and the side drawers keep their own placement.

**Off and replace.** `filter_drawer` and `mini_cart_drawer` turn the Commerce drawers off; a theme
menu without the `data-commerce-nav` hooks gets no drawer behaviour. A theme drawer of its own can
reuse the look with `.commerce-drawer-backdrop` and the tokens above.

## Build your own

Turn the native pattern off, then build yours on the same data, events and hooks. Keep the hooks
listed for each so the parts of Commerce that stay on keep working.

### Cart drawer or flyout

- **Off:** `'mini_cart_drawer' => false`, or `<x-commerce::mini-cart :drawer="false" />` for one link.
- **Data:** `GET {{ commerce_url('commerce.api.cart') }}?lines=5` (JSON, `credentials: 'same-origin'`)
  returns `{ cart: { count, line_count, lines: [{ id, title, url, quantity, unit_price, total… }],
  totals: { total: { amount, formatted }… } } }`. `lines` limits the lines, `line_count` and the
  totals stay the whole cart's. Change a line with `PATCH commerce/api/cart/items/{id}`
  (`quantity`) or `DELETE commerce/api/cart/items/{id}`, with the `X-CSRF-TOKEN` header.
- **Events:** `commerce:cart-updated` on `document` after every AJAX add, with the same cart.
- **Keep:** `data-commerce-cart-count` on your badge (live count, hidden at 0) and
  `data-commerce-mini-cart` with an `href` to the cart page on the link (the add form's recovery path
  falls back to it).

#### Worked example: a custom flyout

```php
// config/commerce.php
'storefront' => [
    'mini_cart_drawer' => false,
],
```

```blade
{{-- The header: Commerce's bag link (count included) now goes to /cart; the theme's script opens its flyout. --}}
<x-commerce::mini-cart />
<aside class="my-flyout" id="my-flyout" hidden aria-labelledby="my-flyout-title" tabindex="-1">
    <h2 id="my-flyout-title">{{ __('commerce::storefront.cart.title') }}</h2>
    <ul class="my-flyout__lines"></ul>
    <template id="my-flyout-line"><li><a></a> <span></span></li></template>
    <p class="my-flyout__total"></p>
    <a class="commerce-button commerce-button--primary" href="{{ commerce_url('commerce.checkout') }}">{{ __('commerce::storefront.cart.checkout') }}</a>
    <button type="button" data-my-flyout-close>{{ __('commerce::storefront.cart.close') }}</button>
</aside>
```

```js
const link = document.querySelector('[data-commerce-mini-cart]');
const flyout = document.getElementById('my-flyout');

function render(cart) {
    const list = flyout.querySelector('.my-flyout__lines');
    list.replaceChildren(...cart.lines.map((line) => {
        const row = document.getElementById('my-flyout-line').content.firstElementChild.cloneNode(true);
        row.querySelector('a').href = line.url;
        row.querySelector('a').textContent = `${line.quantity} × ${line.title}`;
        row.querySelector('span').textContent = line.total.formatted;
        return row;
    }));
    flyout.querySelector('.my-flyout__total').textContent = cart.totals.total.formatted;
}

async function open() {
    const response = await fetch(`${link.dataset.commerceCartApi}?lines=5`, { headers: { Accept: 'application/json' }, credentials: 'same-origin' });
    render((await response.json()).cart);
    flyout.hidden = false;
    flyout.focus();
}

link.addEventListener('click', (event) => {
    if (event.metaKey || event.ctrlKey) return; // a new tab still gets the cart page
    event.preventDefault();
    open().catch(() => { window.location.href = link.href; });
});
flyout.querySelector('[data-my-flyout-close]').addEventListener('click', () => { flyout.hidden = true; link.focus(); });
// Open it after an add, with the cart the add returned.
document.addEventListener('commerce:cart-updated', (event) => { render(event.detail); flyout.hidden = false; });
```

Commerce keeps the bag count current (`data-commerce-cart-count` inside the link) and the toast
still confirms each add, unless you also set `'add_toast' => false`. Give the flyout your own focus
trap and Escape handling, or wait for the [shared drawer](#shared-drawer).

### Floating buy bar

- **Off:** `'buy_bar' => false`, or `data-commerce-disable="buy-bar"` around the product.
- **Data:** the buy form (`[data-commerce-add]`), its quantity and button inside
  `[data-commerce-buy-controls]`, and the price (`[data-commerce-price]`). Submit with
  `form.requestSubmit(button)` so the AJAX add, toast and recovery keep working.
- **Events:** `commerce:variant` on the product for the picked variant. Tell the bottom navigation
  to step aside by setting `document.documentElement.dataset.commerceSticky = 'buy-bar'` while
  your bar shows (and removing it after), and set `--commerce-buy-bar-space` to your bar's height
  so the page bottom stays clear. Listen to `commerce:sticky-bar` to react to Commerce's own bar.
- **Keep:** `data-commerce-buy-controls`, `data-commerce-add`, `data-commerce-product`.

### Bulk prices

- **Off:** `'bulk_pricing' => false` (a plain table, cart lines without the note), `'bulk_hint' => false`
  (no card hint), or `data-commerce-disable="bulk-pricing bulk-hint"` around a product or listing.
- **Data:** `ProductView::tierLadder($variant)` gives a variant's steps for this visitor
  (`min_qty`, `max_qty`, `amount`, `price`, `was`, `percent`, `label`, `basis`); every picker row
  (`data-commerce-picker`) carries its own as `tiers`; `data-commerce-tiers` on the table holds the
  shown variant's, with `basis` (`product`: every variant in the cart counts) and the product's
  `variants`. Cart lines: `CartView::lineTier($row)` and the cart JSON's `lines[].tier`
  (`saving`, `percent`, `next`: `count`, `price`, `percent`, `any`). See [pricing.md](pricing.md#bulk-prices-on-the-storefront).
- **Events:** `commerce:tier` on the product (`detail.step`, `detail.index`, `detail.counted`) after
  each change of the quantity, the variant or the cart; `commerce:variant` brings the new ladder.
- **Keep:** in a copy of `partials.bulk-pricing`, `data-commerce-tiers` with its `data-message-*` and
  `data-label-*`, `data-commerce-tier-rows`, the row `<template data-commerce-tier-row>` with
  `data-commerce-tier-qty`, `-price` and `-saving`, and `data-commerce-tier-next`.

### Bottom navigation

- **Off:** `'bottom_nav' => ['enabled' => false]`, or `data-commerce-disable="bottom-nav"` on a page.
- **Data:** your own links; `data-commerce-cart-count` on any element shows the live count.
- **Events:** `commerce:sticky-bar` (`detail.bar` is `buy-bar` or `bottom-nav`) tells you when the
  buy bar takes the bottom of the screen. Hide your bar then.
- **Keep:** if your bar is fixed to the bottom, set `--commerce-bottom-nav-space` to its height so
  `--commerce-sticky-space` keeps the page bottom and the toasts clear.

### Filter drawer and live filters

- **Off:** `'filter_drawer' => false` (filters stay in the page), `'live_filters' => false` (normal
  page loads), or `data-commerce-disable="filter-drawer live-filters"` around one listing.
- **Data:** the filter form is a GET form on the listing's own URL; its parameters are listed in
  [catalog.md](catalog.md). Load `url + '?' + params` with `Accept: text/html` and take
  `[data-commerce-listing-results]` and `[data-commerce-filter-panel]` from the response, as
  `commerce.js` does.
- **Events:** `commerce:listing` on the listing (`detail.url`, `detail.source`: `filter`, `page`,
  `view` or `history`) after Commerce replaced the results in place.
- **Keep:** `data-commerce-listing`, `data-commerce-listing-results`, `data-commerce-filter-panel`,
  `data-commerce-filters` for the native live updates. With your own drawer, keep the
  `data-commerce-filters-open` button hidden (Commerce shows it only for its drawer).

### Gallery lightbox and counter

- **Off:** `'gallery_lightbox' => false`, `'gallery_counter' => false`, or
  `data-commerce-disable="gallery-lightbox gallery-counter"`.
- **Data:** each slide is `<a data-commerce-gallery-image href="full-size URL">`. Your lightbox
  listens for clicks on those links (call `event.preventDefault()`), and `commerce:gallery`
  (`detail.index`, `detail.count`) tells you which photo is showing, for your own counter.
- **Keep:** `data-commerce-gallery`, `data-commerce-gallery-image`, `.commerce-gallery__main` and
  `data-commerce-thumb`, so the carousel, the thumbnails and variant photos keep working.
- **Swipe and counter:** since 0.6.3 Commerce's lightbox is a native scroll-snap track
  (`.commerce-gallery__lightbox-track`, `data-commerce-gallery-track`) with one slide per photo
  (`.commerce-gallery__lightbox-slide`, `data-commerce-gallery-lightbox-slide`, the full-size image
  with `loading="lazy"` and `decoding="async"`; `commerce.js` loads the current photo and its
  neighbours). A swipe is the browser's own scroll, with momentum and one photo per flick
  (`scroll-snap-stop: always`, `overscroll-behavior: contain`, `touch-action: pan-x pinch-zoom`). It
  opens already scrolled to the tapped photo, the arrows and arrow keys scroll it (smoothly unless
  the shopper prefers reduced motion), and closing it moves the page gallery to the last photo
  viewed. The old drag (`--commerce-lightbox-drag`, `.commerce-gallery__lightbox--dragging`) is
  removed. Its "2 / 5" counter is
  `.commerce-gallery__counter--lightbox` in `partials.product-gallery`, rendered with the gallery
  counter (`gallery_counter`), and every `data-commerce-gallery-current` in the gallery is kept
  current.

### Add-to-cart toast

- **Off:** `'add_toast' => false` or `data-commerce-disable="add-toast"`: no toast, the message is
  announced to screen readers, errors still show.
- **Replace:** cancel `commerce:toast`. It is sent on the form (or `document`), bubbles, and has
  `detail.message`, `detail.error` and `detail.form`:

```js
document.addEventListener('commerce:toast', (event) => {
    event.preventDefault();
    myNotify(event.detail.message, { error: event.detail.error });
});
```

- **Restyle or rearrange:** `.commerce-toast`, `.commerce-toast--cart-success`,
  `.commerce-toast--collection-success`, `.commerce-toast--error`, and the markup in
  `partials.toast` and the success-action `<template>`s (`partials.add-recovery`,
  `partials.collection-button`).
- **Position:** `'toast_position' => 'bottom'` puts the add-to-cart and wishlist toasts just above
  the bottom navigation or buy bar (`.commerce-toast--bottom`, from `--commerce-sticky-space`)
  instead of under the header. A theme with its own bottom bar sets that bar's height; the toast
  sits 16px above the tallest of the two (and the safe area), not their sum (since 0.6.3; before, the
  offset was added on top of the space Commerce reserves for a buy bar even while it was hidden).
  `--commerce-toast-radius` rounds the bottom toast.
  Since 0.6.5 every bottom-anchored toast takes the same offset, errors included (the refusal
  "Only 6 of … left." used to sit at the plain bottom, over the bottom navigation), with either
  `toast_position`; the offset lives in the `.commerce-toast` rule itself.
- **One spot, one at a time (0.6.105):** every toast is a fixed box appended to `<body>` (to an open
  modal `<dialog>` when the form is inside one), never next to the form, so a transformed or sticky
  parent (a card lifted on hover, a sticky buy bar) can't carry it along. A new toast replaces the
  one showing: add-to-cart, wishlist, errors and the cart's "Cart updated" status toast never overlap
  (`--commerce-toast-stack` is no longer set). With `toast_position` `'bottom'`, phones show them
  centred at the bottom, just above the bottom navigation, buy bar or checkout bar; wider screens
  bottom right. A toast no longer jumps to the top edge when Add to cart is low on the screen (the
  0.6.77 `commerce-toast--clear-top` class is gone): when the toast would cover the buy row, its
  quantity line, subtotal or inline error, `commerce.js` scrolls the page just enough to lift them
  above it (instantly with reduced motion). A refused add shows its reason under the buy row and
  removes any toast still showing:

```css
:root { --commerce-toast-bottom-offset: 64px; --commerce-toast-radius: 14px; } /* the theme's own tab bar */
```

- **Tap anywhere:** a toast with an action (View cart, View wishlist) opens it when tapped anywhere
  in the box: the link (`.commerce-toast__cart`, `.commerce-toast__action`) stretches over the toast
  with `::after`, and stays its only focusable element. Keep the link the toast's only interactive
  element if you change the action `<template>`s.

### Quantity stepper

- **Off:** `'quantity_stepper' => false` or `data-commerce-disable="quantity-stepper"`.
- **Rearrange:** the buttons are `partials.stepper-button` (`$step`, `$label`), hidden until
  `commerce.js` wires them. Keep `data-commerce-step="-1"` and `data-commerce-step="1"`.
- **Keep:** `data-commerce-stepper` around the number input, and `data-commerce-autosubmit` on cart
  lines that save themselves.
- **Focus:** − and + never move focus into the number input (on a phone that opens the keyboard);
  tapping the field still lets the shopper type. When the input's `min` or `max` changes (the variant
  picker sets `max` to what one add can take), the stepper clamps the value and updates − and +.
- **What is already in the cart (0.6.5):** on the product page, what one add can take is the variant's
  `max` less what the cart holds of it, as `AddToCart` checks the cart's total (every line of the
  variant) against the per-order maximum and the stock. The page renders the cart's quantities in
  `data-in-cart` on `[data-commerce-quantity-limit]` (`ProductView::inCart()`, `addMax()`, `addMin()`).
  That is cache-safe: the full-page cache never keeps a page for a visitor with a cart cookie, a
  wishlist, a comparison or an account (`Storefront\PageCache::personal()`), so a kept page is one
  rendered without a cart, and its `data-in-cart` is `{}`. After that the page follows the cart from
  the client: every `commerce:cart` event whose `detail.lines` lists the whole cart (`lines.length ===
  line_count`) — the add response's cart (also on a refused add), the drawer, the cart page — updates
  `data-in-cart`, the `max` and the message; a page restored from the back-forward cache asks
  `data-cart-state` (`GET` the cart API, `no-store`) again. A replacement buy form keeps the hook, or
  reads `cart.lines[].variant_id` and `quantity` from `commerce:cart` itself.

### Cart page lines in place

- **Off:** `'cart_in_place' => false` or `data-commerce-disable="cart-in-place"` around the cart. Each
  change is then a normal form post that reloads the cart at the line (`#cart-line-{id}`).
- **Data:** the cart page's own forms. `PATCH cart/items/{id}` (`quantity`, `page`) and
  `DELETE cart/items/{id}` sent with `Accept: application/json` answer `{ line, message, error, toast,
  lines, summary, items, empty, cart }` (`toast`, 0.6.102: "Cart updated" / "Item removed", `null` when a
  limit or refusal is said under the line instead): `lines` is `cart.lines` (the inside of
  `[data-commerce-cart-lines]`), `summary` is `cart.summary`, `line` the answer about the changed line
  (`item`, `code`: `updated`, `out_of_stock`, a limit…, `error`; also in its HTML), `items` the
  "3 items" text and `cart` the cart (`count`…). Once the last line is gone `lines` and `summary` are
  `null` and `empty` holds the whole `<x-commerce::cart>`. A refused change answers 422 with the lines,
  a line that is gone 404. Without JSON nothing changed: the forms redirect as before.
- **Keep:** `data-commerce-cart-lines` around `cart.lines`, `data-commerce-cart-line` on each row,
  `data-commerce-summary`, and the quantity form inside its row. A copied `partials.cart` without
  `data-commerce-cart-lines` keeps the page loads.
- **Focus and scroll:** the page doesn't scroll and its address doesn't change. When focus was on the
  lines, a touch screen focuses the line's message, or its − / + when it has none (no keyboard), a mouse or keyboard the line's
  quantity; after a removal, the next line's Remove. One request at a time: changes made meanwhile
  wait (the latest per line). A network error, 419 or 5xx posts the form as before.
- **Feedback (0.6.102):** the answer's `toast` shows as one small status toast with a check
  (`.commerce-toast.commerce-toast--status`, `role=status`, where the add-to-cart toast shows, centred on
  phones; in the open mini-cart drawer centred above its totals). A newer change replaces its text and restarts its
  2.5 s; it never stacks. The changed line's total and totals still fade in once. A plain "updated" is no
  longer written under the line (not even visually hidden: the toast reads it out once); limits and refusals
  stay under their line. The drawer's cart API (`PATCH`/`DELETE commerce/api/cart/items/{id}`) answers the
  same `toast`. Replace it by cancelling `commerce:toast` (its `detail.status` is `true`).

### Account address popup

- **Off:** `'account_address_dialog' => false` or `data-commerce-disable="address-dialog"` around the
  address book. Add address and Edit then go to the page's form (`?add=1#address-form`, `?edit={id}`),
  as they always do without JavaScript.
- **Data:** `POST account/addresses` and `PUT account/addresses/{id}` (the form's own routes) answer a
  request with `Accept: application/json` with `{"message", "id", "count", "html"}`: `html` is
  `account.address-list` for the account's addresses. Invalid input answers 422 with Laravel's
  `errors` (`address.name`, `address.district_code`…). Without that header they redirect as before.
- **Keep:** `data-commerce-address-book` around the page, `{{ commerce_address_dialog_attributes() }}` on
  Add and `{{ commerce_address_dialog_attributes($address) }}` on each Edit link (keep their `href`s, the
  no-JS pages), `data-commerce-address-list` around `account.address-list`, and
  `@include(Layout::view('account.address-dialog'))` (the popup, its form when the page shows none, and the
  field-error `<template>`). In `account.address-form`: `data-commerce-address-form`,
  `data-commerce-address-method` and `data-commerce-address-form-actions`. An Edit link without the
  attributes still goes to the page.
- **Behaviour:** the popup is `partials.address-dialog`, the same shell as checkout's address (title, close
  button ×, the form scrolling between the title and the footer's Cancel / Save address; full screen below
  560px). Edit fills the form from the link's `data-address` and reloads the province → city → district
  choices like checkout. Save sends the form with fetch; errors show under their fields (with
  `aria-invalid` / `aria-describedby`, focus on the first) and a line above the buttons; a network or
  server error keeps the popup open with "We couldn't save the address". A save swaps the list, closes
  the popup, shows the toast and gives focus back to the (new) link; `commerce:address-saved` (`id`,
  `count`) bubbles from the book. Escape, Cancel and × close it (not while saving). A page opened with
  `?add=1` / `?edit={id}` (or back with errors) opens its form in the popup.
- **Your own:** post the address form with `Accept: application/json` and render `html` where you like.

### Loyalty points

- **Off:** `'points_earn' => false`, Shop → Loyalty → Expiry & display → Show "Earn N points" on product pages, or
  `data-commerce-disable="points-earn"` around the buy block (the line stays as rendered).
- **Data:** `Loyalty\ProductPoints::for($productView)` gives `['points' => [variantId => perUnit], 'max' => n]`
  (null when nothing earns); a cart or checkout calculation carries `$state->data['loyalty']` (`earn`: what
  the order will earn, `signed_in`, `balance`, `max`/`used`/`blocked`/`limits`/`rules` for spending).
- **Keep:** in a copied `partials.buy`, `@include(Layout::view('partials.points-earn'))` inside
  `[data-commerce-product]`; in a copied checkout, `@include($L::view('checkout.points'))` with `$state` and
  `data-commerce-points` on its root so the refresh can swap it (`points_html`).
- **Behaviour:** the product line multiplies the chosen variant's points by the quantity, up to `data-max`,
  and hides at 0. At checkout, the Use points switch opens the amount with CSS (`:has(:checked)`); the
  script normalises a typed amount to `data-step`/`data-max`/`data-min` on change, keeps "You save"
  (`[data-commerce-points-saving]`) live, fills the maximum from **Use max** (`[data-commerce-points-max]`),
  and turns Enter in the amount into a refresh instead of placing the order.
- **Your own:** read `ProductPoints` / `$state->data['loyalty']` and render them as you like; the server
  clamps any `points_amount` to the rules.

### Listing pagination

- **Off:** `'listing_pagination' => 'pages'` (or per listing: a resolver or `pagination="pages"`), or
  `data-commerce-disable="listing-pagination"` around a listing (the numbered links show).
- **Data:** every page is a real `?page=N` address. Add `&fragment=products` for only that page's
  products, count, page links and pager (`Http\Middleware\ListingFragment`, `noindex`).
- **Keep:** `data-commerce-pager` and its data attributes, `data-commerce-products-grid`, the pager's
  hooks ([listing-pagination.md](listing-pagination.md#theming)).
- **Your own:** set `pages` and read `?page=N&fragment=products` yourself, or listen to
  `commerce:listing-page-loaded` / `commerce:cards-added` to extend the built-in one.

### All reviews dialog

- **Off:** `'reviews_dialog' => false` or `data-commerce-disable="reviews-dialog"` around the reviews.
  "See all reviews (N)" is then a plain link to the reviews page.
- **Data:** `GET reviews/{product}` is the reviews page (every approved review, newest first, 10 a
  page with `?page=2`, `noindex, follow`, template `reviews`). `GET reviews/{product}/list?page=N`
  answers one such page as HTML (`partials.reviews-page`, `X-Robots-Tag: noindex`); past the last
  page, or for a product that is removed or not published in this language, 404. Both are off with
  the `reviews` module.
- **Keep:** `data-commerce-reviews-all` on the link (the dialog's id) with its `href` (the fallback),
  `data-commerce-reviews-dialog` on the `<x-commerce::dialog>` (the fragment endpoint) and
  `data-commerce-reviews-dialog-content` inside it; in the fragment, `data-commerce-reviews-list` and
  `data-commerce-reviews-page` on Previous and Next.
- **Behaviour:** the link opens the dialog (full screen on phones, a centred panel from 600px) on
  the shared dialog code: focus on its close button, kept inside, Escape and a tap on the backdrop
  close it, focus goes back to the link. Page 1 loads on opening (`aria-busy` on the content
  meanwhile; it stays loaded for the next opening). Previous and Next load their page in place,
  back at the top of the list with focus on it ("All reviews, Page 2 of 5"). A network error or an
  error answer goes to that page of the reviews page instead. `commerce:reviews` follows each page.
- **Your own:** leave `$dialogUrl` out of a copied `partials.reviews` (or switch the pattern off) and
  open the reviews page, or fetch `reviews/{product}/list` into your own panel.

### Store vouchers list

- **Off:** `'voucher_offers' => false`, or `data-commerce-disable="voucher-offers"` around the voucher
  field (hidden by `commerce.css`).
- **Data:** `CartView::voucherOffers()`: `VoucherOffer` (`voucher` a `StoreVoucher`, `status` applied /
  available / unavailable, `saving`, `reason`, `missing` (the spend still missing, 0.6.99), `replaces`
  (the entered codes its Use takes off, 0.6.142), `best`), tried with the codes the shopper entered (not
  the automatic picks) and the checkout choices.
- **Tickets (0.6.142):** `partials.voucher-row` with `$offer` and `$context` (`cart` / `checkout`): the body
  (`__offer`, `__summary`, `__note`) and a stub (`__stub`) with `__action--use` or `__action--remove`. In the
  cart they are `<form data-commerce-voucher-form>`s posting `code` + `use=1` to the voucher route (Remove:
  its DELETE); at checkout, buttons of the checkout form with `data-commerce-voucher-submit`
  (`formaction="…/checkout/voucher?use=1" name="voucher_code" value="CODE"`, Remove `name="remove_voucher"`).
  An unusable voucher's Use is `disabled` and `aria-describedby` its note. The product page renders the same
  partial without `$offer`: no stub, notches on the sides.
- **Restyle:** the `--commerce-voucher-*` tokens ([tokens](#design-tokens)); hide the stub with
  `.commerce-voucher__stub { display: none }` and `.commerce-voucher--ticket { grid-template-columns: 1fr }`,
  or the notches with `--commerce-voucher-notch: 0px`; rearrange by copying `partials.voucher-row`.
  A theme copy of the 0.6.99 `partials.voucher-offers` still renders (its rows have no buttons; its
  `$state` shows as a line under the conditions).
- **Keep:** `data-commerce-voucher-offers` and `data-commerce-dialog-content` on the list, and the forms' or
  buttons' hooks above. `commerce.js` sets up the popup again after each summary swap.
- **Your own:** render `$cart->voucherOffers()` in your template, each with `partials.voucher-row`, or post
  `code` and `use=1` to `commerce.cart.voucher` from your own control (JSON: `summary`, `message`, `error`).

### Voucher links

- **Off:** `'voucher_links' => false` (the parameter is ignored), or `data-commerce-disable="voucher-links"`
  (no toast).
- **Data:** the redirect sets the `commerce_notice` cookie (not encrypted, 2 minutes): URL-encoded JSON
  `{"message": "…", "error": false}`; also set after an add that applied a kept code.
- **Your own:** read and delete the cookie yourself and show the message your way; cancel `commerce:toast`
  to replace only the toast.

### Deferred sections

- **Off:** `'deferred_sections' => false`, or `data-commerce-disable="deferred-sections"` on the
  `<x-commerce::deferred>` component: its slot is rendered in place.
- **Data:** the page's own address with `?deferred=1` answers every deferred part between
  `<!--commerce:deferred:NAME-->` and `<!--/commerce:deferred-->` marks (`X-Robots-Tag: noindex, nofollow`).
- **Keep:** `data-commerce-deferred` (the part's name) and `data-commerce-deferred-url` on the placeholder.
- **Behaviour:** one request when a placeholder comes within ~1000px of the screen or the `#hash` names
  it; each placeholder is swapped for its part, its scripts run, its dialogs are set up and
  `commerce:deferred` fires. Details in [performance.md](performance.md#deferred-sections).
- **Your own:** fetch `?deferred=1` yourself and cut the marks, or render the parts in place.

### Map pin

- **Off:** `'map_pins' => false` (`COMMERCE_MAP_PINS=false`), or `data-commerce-disable="map-pin"` around an address
  form (the pin row stays as text; no map, and Use my location no longer sets a pin).
- **Data:** the pin is three hidden inputs in the address form (`{prefix}[latitude]`, `[longitude]`, `[pin_source]`);
  saving the form saves it. `data-map` on `[data-commerce-pin]` holds the picker's settings (`provider`, `script`,
  `leaflet`, `tiles`, `attribution`, `google_key`, `centre`, `locate`).
- **Your own:** fill the three inputs from any picker; `window.CommerceMap.create(element, options)` (commerce-map.js)
  gives the bundled one. Rules and privacy: [addresses.md](addresses.md#map-pins).

### Order page layout

The order page, which is also the thank-you page after checkout, and My Account → order (0.6.141).

- **Header:** `order.confirmation` says "Thank you for your order" with one line (`order.thanks`) on the first view after
  checkout, else "Order ORD-…", with the actions (`order.actions`) beside it. The order's number, date, status and
  email are in the summary (`partials.order-facts`), not in the header.
- **Main column** (`order.blade.php`): `order.progress` (the step tracker only), `partials.order-payment` (how to pay),
  the items, `order.shipments` (its own section: heading, "3 of 10 items shipped", each parcel from
  `partials.order-shipments`), then `order.details` (Delivery).
- **Side column** (`order.summary`): the summary card (`partials.order-facts` over `partials.order-totals`), the payment
  card and `partials.order-points`, sticky on desktop. On phones the main column opens up (`display: contents`) so the
  side column comes right after the items and the shipments and delivery follow it.
- **Rearrange:** copy `order.blade.php` or one part (`order.summary`, `order.shipments`, …) into your theme and move
  the includes. To hide a fact, set `.commerce-order-facts__email { display: none; }`; to drop the points card, use the
  `order-points` switch. Space comes from `--commerce-order-gap` and the other tokens under
  [Order pages](#order-pages).
- **Slots:** `order.after_payment`, `order.after_summary` (after the items), `order.after_shipments`, `order.aside_after`
  (end of the side column), `order.after`; on My Account → order, `account.order_side_after`.

### Order points

- **Off:** `'order_points' => false` (`COMMERCE_ORDER_POINTS=false`), or `data-commerce-disable="order-points"` around
  the card. It is also absent with the Loyalty module off, on guest orders, and when the order neither earns nor used points.
- **Data:** `Loyalty\OrderPoints::for($order)` gives `state` (`earned`, `pending` until the order completes, `none`),
  `earn`/`earn_value`, `bonus`, `used`/`used_value`, `returned`, `revoked` and the customer's `balance`, or null.
  The admin order page reads the same array as `order.loyalty`.
- **Keep:** `@include(Layout::view('partials.order-points'), ['order' => $order])` in a copied order or account page;
  the balance and "See your points" show only to the signed-in owner of the order.
- **Parcels off:** `'order_shipments' => false` (`COMMERCE_ORDER_SHIPMENTS=false`), or
  `data-commerce-disable="order-shipments"` around the section: no heading or space is left.
- **Parcels:** `@include(Layout::view('partials.order-shipments'), ['order' => $order, 'withRecipient' => true])`
  renders every parcel from `Orders\ShipmentDetails::for($order)` (courier, service, tracking and its link,
  carrier status, shipped/delivered dates, recipient, address, cost and the items in it); pass `parcels` to
  render your own selection.

### Bundle picker

- **Off:** `'bundle_picker' => false`, or `data-commerce-disable="bundle-picker"` around the buying block.
  The selects stay in the add-to-cart form and post as `bundle[position]`; the bag prices the choice.
- **Data:** `data-commerce-bundle` on `.commerce-bundle-offer` holds `{"combinations": {"14-20": {…}}}`, keyed
  by the chosen variant ids of the selectable components in item order: `price_formatted`, `savings`,
  `savings_formatted`, `percent` (rounded down), `worth_formatted`, `available` (null: unlimited), `max`
  (the quantity's limit) and `items` (each component's formatted worth). Left out past
  `BundleOffers::MAX_COMBINATIONS` (64).
- **Keep:** `select[data-commerce-bundle-choice]` named `bundle[position]` inside the add form,
  `[data-commerce-bundle-item]` (in item order) with `[data-commerce-bundle-item-worth]`,
  `[data-commerce-bundle-item-unit]` and `[data-commerce-bundle-image]` (an option's `data-image` and
  `data-unit`), `[data-commerce-bundle-deal]` with `[data-commerce-bundle-savings]`,
  `[data-commerce-bundle-percent]` and `[data-commerce-bundle-worth]`, `[data-commerce-bundle-unavailable]`.
- **Behaviour:** a change updates the price (`[data-commerce-price] [data-commerce-amount]`), the deal
  line (hidden when the combination saves nothing), each component's worth and photo, turns Add to
  cart off for a sold-out combination, then sends `commerce:variant` on the buying block (the
  bundle's variant with the combination's `stock` and `max`, so the quantity limit and buy bar follow)
  and `commerce:bundle` (`{ key, combination }`, bubbles).
- **Your own:** read `BundleOffers::for($product)` in your template (items, options, combinations) and
  post `bundle[position]=variant id` with the add to cart.

### Live search count

- **Off:** `'live_search' => false` or `data-commerce-disable="live-search"`. `'live_search_products' => 0`
  keeps the count and drops the product list.
- **Minimum length:** nothing is fetched until the query has `live_search_min_chars` characters
  (default 3, trimmed, counted as characters; SKUs too); below it the list closes. commerce.js reads
  it from its script tag's `data-commerce-search-min` (printed by `partials.assets`), and a form's own
  `data-commerce-search-min="2"` wins. The endpoint enforces it as well: a shorter `q` gets
  `{ count: 0, message: '', html: '', suggestion: null, suggestion_message: null, min_chars }`
  without a lookup. Since 0.6.23.
- **Data:** `GET commerce/api/product-search/count?q=…` (plus the listing's filters) returns
  `{ count, message, html, suggestion, suggestion_message }`: `html` is
  `partials.product-search-results` with the first `live_search_products` matches (`''` when none),
  `suggestion` a corrected search that finds products when this one finds none ("sofaa" → "sofa"),
  else `null`.
- **Behaviour:** 350ms after typing stops, the count, the product list
  (`[data-commerce-search-products]`), the "Did you mean" link (`[data-commerce-search-suggestion]`,
  to the listing with the suggestion) and View results (`[data-commerce-search-link]`) show in
  `[data-commerce-search-result]`; screen readers hear the count and the suggestion through
  `[data-commerce-search-status]`, not the list. Escape hides it.
- **Events:** `commerce:search` on the form (`detail.query`, `detail.count`, `detail.suggestion`)
  after each answer.
- **Search log:** while it is on, the script tag carries `data-commerce-search-log` (the beacon's
  address) and the search the shopper stopped on is counted once, with whether they opened one of
  its products from `[data-commerce-search-products]` ([analytics.md](analytics.md#searches)). On a
  search results page, mark result lists of your own markup with `data-commerce-search-results`.
- **Restyle:** `.commerce-search__products`, `__product-link`, `__product-media`, `__product-title`,
  `__product-price`, `__suggestion`; tokens `--commerce-search-thumb` (48px),
  `--commerce-search-thumb-radius`, `--commerce-search-thumb-bg`, `--commerce-search-hover`.
- **Keep:** `data-commerce-product-search` on the form (the endpoint URL) and the hooks in
  `partials.product-search-feedback` for the native count.

### Shop search matching

`ProductQuery::search()` (the listing's `?q=`, the live search) matches word by word, in any order,
each word in the title or text, a SKU, a category, brand, tag or attribute term name (a parent
category's name finds its children's products) or an option label; English plurals match their
singular ("sofas", "benches", "shelves") and `catalog.search_synonyms` groups match each other.
Small words ("the", "for", "untuk") are skipped. In the default order, products whose title holds
what was typed come first. A listing search that finds nothing says so ("No products match …"),
offers "Did you mean …?" from `Catalog\ProductSearch::suggest()` (the closest product-title,
term or synonym word for each word that matches nothing) and Clear search.

### Mega menu

- **Off:** `'mega_menu' => ['enabled' => false]`, `data-commerce-disable="mega-menu"` around it, or
  leave `<x-commerce::mega-menu>` out of the header. `:interactive="false"` keeps the markup and
  drops only the script (panels open with `:hover` and `:focus-within`).
- **Data:** `app(Storefront\MegaMenu::class)->tree([...options])` returns the cached tree (key,
  label, url, count, image, current, children…), with the component's props as options. Render it in
  your own markup, or pass your own tree to `<x-commerce::mega-menu :items="…">`.
- **Events:** `commerce:mega-menu` on the menu (`detail.open`, `detail.key`) when a panel opens or
  closes.
- **Keep:** nothing outside the menu depends on it. Inside a copied partial keep the
  `data-commerce-mega*` hooks, `aria-controls` and the panel ids, or `commerce.js` can't open the
  panels.

## Mega menu

`<x-commerce::mega-menu>` ([component](blade-components.md#commercemega-menu),
[partials](templates.md#mega-menu)) is the optional category menu for a theme header. Each rung of
the ladder applies to it.

**Tokens** (set them on `.commerce-mega`, or on a class you add to it):

| Token | Default | Controls |
| --- | --- | --- |
| `--commerce-mega-columns` | `4` (the `columns` prop sets it inline) | Columns per panel |
| `--commerce-mega-gap` | `32px` | Space between columns, and between the columns and the featured block |
| `--commerce-mega-padding` | `32px` | Padding of a panel |
| `--commerce-mega-max-width` | `var(--commerce-container)` | Width of a full panel's content |
| `--commerce-mega-dropdown-width` | `560px` | Width of a `dropdown` panel |
| `--commerce-mega-featured-width` | `280px` | Width of the featured block |
| `--commerce-mega-bg`, `-fg`, `-muted`, `-line` | `var(--commerce-bg)`, `-fg`, `-muted`, `-line` | Panel and drawer colours, secondary links, borders |
| `--commerce-mega-shadow` | `0 18px 40px rgba(0, 0, 0, .08)` | Panel shadow |
| `--commerce-mega-radius` | `var(--commerce-radius)` | Corners of images and a dropdown panel |
| `--commerce-mega-image-ratio` | `4 / 3` | Shape of column and promo images |
| `--commerce-mega-item-gap` | `28px` | Space between the top items |
| `--commerce-mega-offset` | `0px` | Extra distance from the menu to a panel, to start it at the header's lower edge |
| `--commerce-mega-open-delay`, `--commerce-mega-close-delay` | `120ms`, `250ms` | Hover intent before opening, and the grace period after the mouse leaves (`commerce.js` reads them) |
| `--commerce-mega-drawer-width` | `min(380px, 88vw)` | The drawer on phones |
| `--commerce-mega-z` | `60` | Stacking of panels (the phone drawer sits 10 above, its backdrop 5 above); within the header's stacking context |

`commerce.js` sets `--commerce-mega-left` and `--commerce-mega-span` on a `full` menu, so its panels
span the window wherever the menu sits in the header.

**Classes** (stable): `commerce-mega`, `--full`, `--dropdown`, `.is-ready` (JS) and `__toggle`,
`__toggle-label`, `__drawer`, `__drawer-head`, `__drawer-title`, `__close`, `__backdrop`, `__list`,
`__item`, `__item--{key}`, `__item--parent`, `__link`, `__link--button`, `__trigger`, `__panel`,
`__panel-inner`, `__columns`, `__columns--flat` (children without links of their own), `__column`,
`__column--{key}`, `__media`, `__image`, `__heading`, `__count`, `__links`, `__links-item`,
`__sublink`, `__more`, `__all`, `__featured`, `__promo`, `__promo-image`, `__promo-title`,
`__promo-text`. State: `.is-open` on the open item and the open drawer, `.is-current` and
`[aria-current]` on the current page's item, column and link.

**Before `commerce.js` runs** (it's deferred, so a phone can paint the page first): on phones with
scripting on, a `data-commerce-mega="on"` menu already shows `__toggle` and keeps `__drawer` off the
screen (`@media (scripting: enabled)`), so the header doesn't paint the links and then collapse them
when `.is-ready` arrives (a layout shift). A theme that restyles the ready button should give the
not-yet-ready one the same size, e.g. `.my-menu:is(.is-ready, [data-commerce-mega="on"]:not(.is-ready))
.commerce-mega__toggle { … }`. Since 0.6.33 the button has no `hidden` attribute (a theme's
`[hidden] { display: none !important }` would keep it hidden until the script ran); CSS hides it
where it isn't used. Overrides of `partials.mega-menu.menu` should drop it too.

**Layouts**: `layout="full"` (a full-width panel) or `layout="dropdown"` (under its item; the last
two items open towards the left); `:columns="2"` to `"5"`; with or without `:images="true"`.

### Worked example: furniture rooms with photos and a custom query

A furniture store wants five rooms in its header, each panel with photos of the room's
categories, only categories that have products, ordered by how many they have, and a "Sale" link.
Featured categories (a `featured` toggle on the category blueprint) come first:

```php
// config/commerce.php
'storefront' => [
    'mega_menu' => [
        'roots' => ['living', 'dining', 'bedroom', 'storage', 'lighting'],
        'depth' => 2,              // the room, then its categories as photo tiles
        'images' => true,
        'hide_empty' => true,
        'columns' => 5,
    ],
],
```

```php
// AppServiceProvider::boot()
use Illuminate\Database\Eloquent\Builder;
use Sunrice\Commerce\Storefront\MegaMenu;

app(MegaMenu::class)
    // The query: archived categories never show (runs when the cache is built; bump `cache_key` after changing it).
    ->modifyQueryUsing(fn (Builder $terms) => $terms->whereDoesntHave('translations', fn ($t) => $t->where('data->archived', true)))
    // The tree: featured categories first in each room, and a promo on Living's panel (runs on every call).
    ->modifyTreeUsing(function (array $rooms): array {
        foreach ($rooms as &$room) {
            usort($room['children'], fn ($a, $b) => (int) in_array($b['key'], ['sofas', 'beds'], true) <=> (int) in_array($a['key'], ['sofas', 'beds'], true));
            if ($room['key'] === 'living') {
                $room['featured'] = ['url' => '/collections/oslo', 'title' => 'The Oslo sofa', 'text' => 'New in linen', 'image' => '/img/oslo.jpg'];
            }
        }

        return $rooms;
    });
```

```blade
{{-- resources/views/components/site-header.blade.php --}}
<header class="site-header">
    <a class="site-header__logo" href="/">Rumah</a>
    <x-commerce::mega-menu class="site-header__menu" :label="__('Rooms')">
        <x-slot:links><li class="commerce-mega__item"><a class="commerce-mega__link" href="/sale">Sale</a></li></x-slot:links>
    </x-commerce::mega-menu>
    @include(\Sunrice\Commerce\Storefront\Layout::view('partials.header-links'))
</header>
```

```css
/* public/themes/rumah.css */
.site-header__menu {
    --commerce-mega-bg: #faf7f2;
    --commerce-mega-shadow: none;
    --commerce-mega-image-ratio: 1;
    --commerce-mega-radius: 8px;
    --commerce-mega-offset: 14px;   /* the header's padding below the menu */
    --commerce-mega-open-delay: 80ms;
}
.site-header__menu .commerce-mega__heading { font-size: 13px; text-transform: uppercase; letter-spacing: .06em; }
```

To use a query of your own entirely, build the tree yourself and pass it: `<x-commerce::mega-menu
:items="$rooms" />` (see [a prebuilt tree](blade-components.md#commercemega-menu)). For a query only
one menu needs, pass `:query="fn ($terms) => $terms->where(…)"` (not cached). A class bound in the
container replaces the whole data service:
`$this->app->singleton(MegaMenu::class, MyMegaMenu::class)` with `build()`, `counts()` or
`images()` overridden. An invokable class in `commerce.storefront.mega_menu.modifier` gets each tree
like a `modifyTreeUsing()` hook, which keeps the hook in config.

**Caching.** Every category of the taxonomy is read in a few queries (the terms with their
translations, one count query, one media query, however many categories there are) and kept in the
CMS site cache per host, language and catalog version. A saved or reordered category, a menu or a
media file starts a new entry, and so does a product sync or a price rule (the catalog version).
Each call then cuts its tree from that map, so props and tree hooks add no queries. `cache` (`true`:
the CMS cache's TTL, seconds, or `false`) and `cache_key` are in `commerce.storefront.mega_menu`.

**Off.** `commerce.storefront.mega_menu.enabled` set to `false` renders nothing (the `mega-menu`
[switch](#switches)); `data-commerce-disable="mega-menu"` hides it on part of a page and
`commerce.js` leaves it alone. The phone drawer is the [shared drawer](#shared-drawer): it takes
`--commerce-backdrop`, `--commerce-drawer-duration` and `--commerce-drawer-shadow`.

**Building on the header hooks.** A theme header that already uses the `data-commerce-nav` hooks keeps
working. To move to the component, replace the hand-built list with `<x-commerce::mega-menu>` and
move the theme's panel rules to the `commerce-mega__*` classes; the drawer, Escape and panels then
come from the component.

## What a copied template must keep

Copy the smallest partial that holds the change. Keep its form `action` and `method`, `@csrf`, the
field names, the `@include`s of other partials, the slots, and these hooks:

| Feature | Templates | Keep |
| --- | --- | --- |
| Cart (add to cart) | `partials.buy`, `product.buy-controls`, `partials.add-recovery`, `partials.price` | `data-commerce-add`, `data-commerce-cart-api`, `data-commerce-product`, `data-commerce-variant`, `data-commerce-price`, `data-commerce-amount`, `data-commerce-compare`, every `[data-commerce-cart-count]` |
| Filters and listing | `partials.listing`, `partials.filters`, `partials.filter-tree`, `partials.filter-option`, `partials.products`, `partials.pagination` | `data-commerce-listing`, `data-commerce-filter-panel`, `data-commerce-listing-results`, `data-commerce-listing-status`, `data-commerce-filters`, `data-commerce-filters-open`, `-close`, `-apply`, `data-commerce-filter-section`, `data-commerce-sort`, `data-commerce-show-label`, `data-commerce-filter-parent`, and the `commerce-pages`, `commerce-listing__views`, `commerce-filters__parent`, `commerce-filters__branch` classes |
| Gallery | `partials.product-gallery` | `data-commerce-gallery` with its JSON, `.commerce-gallery__main`, `data-commerce-gallery-image`, `data-commerce-thumb`, and the lightbox hooks if you keep the lightbox: `data-commerce-gallery-lightbox`, `data-commerce-gallery-close`, and (0.6.3) `data-commerce-gallery-track` with one `data-commerce-gallery-lightbox-slide` per photo. A copy from before 0.6.3 with a single `<img data-commerce-gallery-zoom>` still opens and changes photo with the arrows and keys, but doesn't swipe: replace that image with the track |
| Buy bar | `product.buy-controls`, `partials.buy`, `partials.buy-bar`, the product page | `data-commerce-buy-controls` inside `.commerce-product`, `data-commerce-stepper`, the `product.buy_bar` slot template, the `data-commerce-buy-bar-summary` template |
| Checkout | `checkout`, `checkout.*`, `partials.shipping-methods`, `partials.payment-methods`, `partials.checkout-summary`, `partials.checkout-vouchers`, `partials.checkout-contact-fields` | Every hook in [Checkout](#checkout), with each refresh root on one element and the address dialog outside the form |
| Cart lines | `partials.cart`, `cart.lines`, `cart.items`, `cart.line` | `data-commerce-cart`, `data-commerce-cart-lines` around `cart.lines`, `data-commerce-cart-line` on each row, `data-commerce-cart-quantity` and `data-commerce-autosubmit` on the quantity, `data-commerce-cart-remove` and its trigger, and the `partials.cart-line-messages` include with the quantity's `aria-describedby` |
| Cart summary | `cart.summary`, `cart.vouchers`, `partials.voucher-status`, `partials.free-shipping-progress` | `data-commerce-summary` on the summary root, `data-commerce-cart-vouchers`, `data-commerce-voucher-form` on both forms, `data-commerce-voucher-status` (with its `-text` and `-icon`), the `#cart-voucher-code` / `#cart-voucher-error` pair, the `cart.summary_before_totals` slot, and the free-shipping hooks |
| Mini-cart | `partials.mini-cart` | `data-commerce-mini-cart`, `data-commerce-cart-api`, `data-commerce-cart-count`, `data-commerce-drawer` with `-lines`, `-item-api`, `data-commerce-drawer-body`, `-close`, `-footer`, `-empty`, `-summary` |
| Mini-cart line | `partials.mini-cart-line` | `data-commerce-drawer-line`, `data-commerce-drawer-quantity` (with `quantity` and the `step` buttons), `data-commerce-drawer-remove`, and the `partials.cart-line-messages` include with the quantity's `aria-describedby` |
| Wishlist sharing | `partials.wishlist-share` | `data-commerce-wishlist-share` and every `data-commerce-share-*` hook, the two share forms (`on=1`, `on=0`), and the `data-commerce-dialog-fallback` / `-content` wrapper |
| Bottom navigation | `partials.bottom-nav` | `data-commerce-bottom-nav`, `data-commerce-cart-count`, `aria-current` |
| Product page subtotal (0.6.44) | `partials.buy-subtotal` (included by `product.buy-controls`) | `data-commerce-subtotal` (JSON: price, base, steps, basis, variants, money), `data-message-many`, `data-message-saving`, `data-commerce-subtotal-value`, `-saving`, `-live`; the picker rows' `base`; style `.commerce-subtotal*` (`--saving` keeps the saving line's room) |
| Bulk prices (0.6.37) | `partials.bulk-pricing`, `partials.cart-line-tier`, `partials.bulk-hint` | `data-commerce-bulk`, `data-commerce-tiers` and its `data-message-*` / `data-label-*`, `data-commerce-tier-rows`, the `data-commerce-tier-row` template and its `-qty`, `-price`, `-saving` cells, `data-commerce-tier-next`; a copied `partials.buy` must include `partials.bulk-pricing` when `$product->hasBulkPrices()` |
| Reviews | `partials.reviews`, `partials.review`, `partials.reviews-dialog`, `partials.reviews-page` | `id="reviews"`, the `product.review-form` include, and (0.6.6) the "See all reviews" link with `data-commerce-reviews-all` and the `partials.reviews-dialog` include, `data-commerce-reviews-list` and `data-commerce-reviews-page` in the fragment |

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
