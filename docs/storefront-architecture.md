# Storefront architecture

Sunrice Commerce supplies working storefront pages, accessible Blade components and supported
extension points. A theme can rearrange and restyle those pieces while shoppers keep the same
catalog, cart, checkout and order behavior. The same native components, forms and actions enforce
feature switches, stock and pricing rules, and order access on every theme that uses them.

## Ownership

| Owner | Owns | Storefront examples |
| --- | --- | --- |
| Sunrice Commerce | Product catalog and commerce data, variants, stock, prices, cart, wishlist, compare where supported, checkout, payment, shipping, order status and access, and post-purchase behavior | Catalog queries, product search and filters, default listing/category/product views, cart and mini-cart, checkout, the order page used as the thank-you page, order details and shipment tracking, and shop-specific account sections such as Orders, Addresses and Downloads. Commerce owns the commerce routes and actions and registers its account sections with Account. |
| Sunrice Account | Identity, customer session and guard, sign-in, signup, verification, recovery, generic profile, account preferences and portal policy | Native Account destinations and the My Account menu. Commerce can supply a default policy for the store portal and contribute shop sections. |
| Sunrice CMS | Editable entries, media and publishing, plus site routing and site-wide search | CMS routes product entries, catalog listings and taxonomy terms and supplies their page context. Commerce supplies the catalog behavior and fallback storefront views on those CMS routes. |
| Starter | Its slug and importer, layout, branding, navigation, page composition, styling, sample assets and data | Homepage, lookbook, journal, campaign and brand pages where appropriate. Their editorial content can be edited and published in the CMS. |

Feature availability follows the host store's configuration. For example, Commerce gates compare and
its button behind `compare`, and the native mini-cart renders when `cart` is enabled. Commerce
calculates checkout from the cart and uses the Account session to enforce order access. See the
[feature gates](features.md) and
[storefront routes and templates](templates.md#which-pages-commerce-renders).

## The rule for new work

> If a second store would want the behaviour, build it in Commerce behind a setting or component.
> If it's only the look or placement, it belongs in the starter. Themes restyle with CSS,
> components and slots; override a template only when the layout genuinely differs, and list each
> override.

Apply it before writing code:

- **Behaviour another store would reuse** goes in Commerce with a setting, a config option or a
  component, and accessible default markup. Examples are a mobile bottom navigation with the live
  cart count, the swap between that navigation and the sticky buy bar, a gallery photo counter and
  "From" prices. Commerce exposes markup hooks (`data-commerce-*`, `commerce-*__*` classes), CSS
  custom properties, events and slots so a theme can restyle it without copying templates.
- **Look and placement** stay in the starter: colours, type, spacing, icons, which component goes
  where in the layout, and copy. A starter composes `<x-commerce::…>` components, registers slot
  partials and sets the `--commerce-*` properties in its stylesheet.
- **Template overrides** are a last resort, for a layout that really differs. Each starter lists
  every Commerce template it overrides, with the reason, in its own docs, so an upgrade knows what
  to compare, and `php artisan commerce:overrides` flags the copies Commerce has changed since. An
  override that only restyles or moves markup should become CSS, a slot or a Commerce option. The
  tokens, stable classes, hooks and events a theme can rely on are listed in [theming.md](theming.md).

## Commerce is the engine; its UI patterns are optional

Sunrice Commerce's main purpose is the engine: catalog, prices, cart, checkout, payments, orders and
the data and actions behind them. Commerce may also ship recommended storefront UI patterns, such as
the floating buy bar, the cart drawer, the filter drawer, the bottom navigation, galleries, dialogs
and toasts, so a store looks finished out of the box. A project must never be stuck with one. Every
pattern Commerce ships comes with an easy, documented way to:

- **turn it off**: a config switch, plus a per-page way, with nothing left behind;
- **restyle it**: `--commerce-*` tokens and stable `commerce-*` BEM classes;
- **rearrange it**: a Blade template, component or slot, not markup built in JavaScript;
- **replace it** with the project's own: documented data endpoints, `commerce:*` events and
  `data-commerce-*` hooks, so a custom version keeps the counts, focus handling and bar swaps.

### Checklist for new storefront UI

A pull request that adds or changes a storefront UI pattern passes all of these before review:

1. **Off switch.** A `commerce.storefront.*` config key (named in
   [`Storefront\Patterns`](theming.md#switches)) turns it off. Off means no markup, no
   `commerce.js` work, no listeners and no space reserved for it. The page still works, and the
   plain link or form underneath takes over (the bag link goes to the cart page, filters post as a
   normal form).
2. **Per page.** `data-commerce-disable="<pattern>"` on `<body>` or any element around it turns it
   off on that part of a page. Patterns with a component also take a prop where that reads better
   (`<x-commerce::mini-cart :drawer="false">`).
3. **Restyle.** Its colours, sizes and spacing read `--commerce-*` tokens with sensible fallbacks.
   Its parts carry `commerce-<block>__<element>` classes, and state is an attribute
   (`[hidden]`, `[aria-current]`, `.is-open`). Both are listed in [theming.md](theming.md).
4. **Rearrange.** Its markup lives in a Blade partial, component or `<template>` that the script only
   fills, clones or shows. Extra content goes through a storefront slot. JavaScript never builds
   markup a theme cannot reach.
5. **Replace.** Its data comes from a documented endpoint or server-rendered attributes. It sends or
   listens to documented `commerce:*` events, and it lists the `data-commerce-*` hooks a replacement
   must keep. [Build your own](theming.md#build-your-own) gets a section for it.
6. **Tests.** A feature test for the config switch and a frontend test that the script skips the
   pattern when it is off, in config and per page.
7. **Docs.** The pattern is in the [audit table](theming.md#storefront-ui-patterns), in
   [configuration.md](configuration.md#storefront) and in `CHANGELOG.md`.

## Where to make a change

| Change | Where it belongs |
| --- | --- |
| Make the product page gallery full bleed on mobile or move a size guide | Change the starter's layout, CSS or page composition. Keep the native variant picker and buy form. Add content using a storefront slot such as `product.after_summary`. |
| Reposition Sela's cart badge or make the header bag open a mini-cart drawer | Change Sela's presentation. Compose the native `<x-commerce::mini-cart>` when a drawer is wanted and keep Commerce's storefront assets and supported markup hooks, including `data-commerce-cart-count` for a custom badge. Commerce owns the count, drawer behavior and add-to-cart toast. Sela already loads Commerce's storefront assets and uses its count hook in the shopping dock. |
| Fix cart badge updates, mini-cart behavior or cart feedback that affects multiple themes | Fix it in Commerce so themes using the native components and hooks inherit it. Keep theme-specific spacing, styling and placement in the starter. |
| Move the account link into a menu or drawer | Change the starter's labels, placement and styling. Use the Account session and native Account links for sign-in and profile. Link to Commerce's registered shop sections for destinations such as Orders. |
| Change how sign-in, verification or recovery works | Upstream shared identity and authentication behavior to Sunrice Account. Configure store-specific policy through Account's portal settings. |
| Add a mobile bottom navigation, a photo counter or "From" prices | Use Commerce's `<x-commerce::bottom-nav>`, `commerce.storefront.gallery_counter` and `commerce.storefront.card_price`, and restyle them in the starter. If something is missing, add an option, hook or slot in Commerce instead of overriding the template. |
| Make the listing filters apply at once, remember open sections, count in the drawer or add category links | Use `<x-commerce::product-filter>` and `commerce.storefront.filters`. Add links as content between the component's tags or on the `filters.start` slot, and restyle with section 7's hooks and `--commerce-filters-*` tokens. Don't override `partials.filters`. |
| Link to a filtered listing, keep filters when moving between categories, or change how filter addresses read | Build links with `Catalog\FilterUrls` (`url()`, `current()`, `param()`) instead of `url()->query()` with `request()` parameters, and set names, slugs and SEO under `commerce.catalog.filter_urls`. The term page paths (`/products/product-categories/…`) are the CMS's: change them in the collection's taxonomy settings. See [Filter addresses](catalog.md#filter-addresses). |
| Change a campaign image or journal copy | Edit and publish the CMS entry. Change the starter when the page composition or bundled sample content needs to change. |

Start with the [Blade components](blade-components.md), follow the
[override ladder](theming.md#the-override-ladder) (tokens and a [CSS skin](templates.md#css-skins)
first, a [template override](templates.md#choosing-an-override) last) for presentation, and use the documented [extension points](extending.md) for new behavior. Keep the
native form actions, localized URLs, accessibility affordances and relevant `data-commerce-*` hooks
when composing or overriding views. Commerce performs mutations and calculates prices and totals on
the server. See the [theme assets](templates.md#theme-assets),
[storefront slots](extending.md#storefront-slots) and [Account integration](accounts.md).

## Starter packages and imports

[Sunrice Commerce Starter](https://github.com/Digital-Citra-Kreatif/sunrice-commerce-starter) is the
home for independent starter sites. Keep each starter's views, styles, samples and importer isolated
under its own identity and slug. Put shared visual patterns in that repo once two starters reuse
them, and move shared behaviour into Commerce ([the rule for new work](#the-rule-for-new-work)).
Sela (`sela`) and KAIN (`kain`) are the starters there. Commerce no longer bundles a starter: KAIN
moved out in 0.6, and `commerce:install --starter` now stops and points to
`commerce:starter kain` ([upgrading](upgrading.md#the-bundled-starter-theme-moved-out)).

Install the compatible starter package in the host app with Composer and load its Laravel service
provider before using `php artisan commerce:starter`. The provider registers the Artisan importer
and maps the slug to its command in `Sunrice\Commerce\Starters\StarterRegistry`. The importer
accepts `--dry-run` and `--demo` and takes no required arguments.
`php artisan commerce:starter --list` lists registered slugs, as does the command without arguments.
`php artisan commerce:starter <slug>` runs the mapped importer, forwards the requested flags and
returns the importer's exit code. `sunrice-commerce:starter` is an alias. The
importer owns its preflight checks, preview, demo seeding and any activation steps. See
[the command reference](commands.md#commercestarter).

Sela maps `sela` to `sela:import` when the installed Commerce version provides `StarterRegistry`.
The starter README documents the direct `sela:import` command for its current Commerce pin, which
predates the registry. Sela's dry run checks prerequisites and prints its plan without publishing or
seeding. A standard import stages missing config and assets. Activation is a separate opt-in via
`SELA_STOREFRONT=true`. Demo content and simulated checkout require `--demo` and Sela's
local/testing prerequisites, including explicit demo opt-in. See the
[Sela installation and activation instructions](https://github.com/Digital-Citra-Kreatif/sunrice-commerce-starter).
