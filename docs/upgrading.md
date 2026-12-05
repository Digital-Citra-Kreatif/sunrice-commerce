# Upgrading

## Every upgrade

```bash
composer update sunrice/commerce
php artisan migrate
php artisan commerce:publish-assets
php artisan sunrice:sync-permissions
php artisan commerce:seed-roles
php artisan view:clear
```

- `migrate` adds new tables and columns. Migrations never drop your data.
- `commerce:publish-assets` refreshes the admin bundle (`public/vendor/commerce/admin/`) and the
  fallback storefront theme (`public/vendor/commerce/theme/`). Sunrice's `sunrice:assets` does
  both too ([Deploying](installation.md#deploying)).
- `sunrice:sync-permissions` and `commerce:seed-roles` add new permissions and give them to the
  Shop Manager role.

`php artisan commerce:install` does all of this too, and is safe to run again.

## Upgrading from 0.5

0.6 is a storefront release: no data is changed or dropped, but the KAIN theme left Commerce,
filter addresses changed, and several storefront hooks were renamed. In order:

1. **Composer.** Commerce 0.6 allows `sunrice/account` 0.2 (0.2.2 or newer) and 0.3. If your app's
   `composer.json` lists `sunrice/account` itself, widen it to `^0.2.2 || ^0.3` (or `^0.3`). If it
   lists the old KAIN starter or `sunrice/commerce:^0.5`, change those too, then run:

   ```bash
   composer require sunrice/commerce:^0.6 -W
   ```

2. **The commands of [every upgrade](#every-upgrade)**, then `php artisan view:clear`. `migrate`
   adds `commerce_term_slugs` (old and renamed filter slugs keep working), the product information
   fields and the vouchers' `show_on_storefront` column.
3. **KAIN.** If you used `commerce:install --starter`, or the store runs on Commerce's old KAIN
   copies, read [the bundled starter theme moved out](#the-bundled-starter-theme-moved-out). Deploy
   scripts that ran `commerce:install --starter` must run `commerce:install` and then
   `commerce:starter kain`.
4. **Account 0.3.** If Composer installed Account 0.3, read
   [Account 0.3 sign-in errors](#account-03-sign-in-errors).
5. **Filter addresses.** Old listing addresses 301 to clean ones. Links or scripts you build from
   `brand[]` or `attr[…][]` should use `FilterUrls`; see [clean filter addresses](#clean-filter-addresses).
6. **Published templates.** Run `php artisan commerce:overrides`. Copies from before 0.6 show as
   `untracked`: compare each with the package file it names, merge, and record it with
   `commerce:overrides --mark <path>` (see [Published templates](#published-templates)). The
   sections below name every template that changed.
7. **Your theme's CSS and scripts**: check the renamed and removed hooks below.

### Removed and renamed in 0.6

| Was | Now |
| --- | --- |
| `commerce:install --starter`, `--starter --demo` | Stops with instructions; `commerce:starter kain` from [sunrice-commerce-starter](installation.md#starter-themes) |
| `resources/views/starter/**`, the `commerce-starter` publish tag, `Storefront\Templates::starter()` | In the starter package (`kain-views`) |
| `Database\Seeders\StarterStoreSeeder`, `Starter\Artwork`, `Starter\Catalog` | The starter's `commerce:starter kain --demo`; `commerce:install --demo` seeds Commerce's own demo |
| Site-shell rules in `commerce.css` (header bar, menu, footer, home, content and search pages) and the starter-only `storefront.theme.*` strings | In the starter package |
| Filter parameters `brand[]=14`, `attr[colors][]=18` | `brand=acme`, `color=oak` (old ones redirect); `ProductFilter::param()` returns the new names |
| `data-commerce-filter-section="attr[colors]"` | `data-commerce-filter-section="color"` |
| The sort select in the filter form, Reset | The sort in the listing toolbar (`form="commerce-filters"`), Clear all |
| Filter drawer styles under `.js` | Under `.js .commerce-listing--drawer` |
| Voucher answers in `commerce.success` / `commerce.error` | `voucherError`, `voucherCode`, `voucherMessage` |
| Cart line answers in `commerce.success` / `commerce.error` | `commerce.line` (`item`, `message`, `code`, `error`) |
| Mini-cart drawer `data-label-*`, `data-commerce-drawer-more`, `-totals`, `-free-shipping` | Server-rendered lines and `data-commerce-drawer-summary` |
| `<x-commerce::dialog>` close button with `commerce-button commerce-button--secondary` | `.commerce-dialog__close` |
| Field errors with `role="alert"` in `--commerce-accent` | `--commerce-error` tokens; focus moves to the first invalid field |
| Per-drawer backdrop colours, `.commerce-nav__backdrop` next to the menu | `--commerce-backdrop`; the menu backdrop is on `<body>` |
| Fixed star colour `#e0a800` | `--commerce-review-star` and `--commerce-review-star-empty` on `:root` |
| Indonesian "Mulai :price" | "Mulai dari :price" |
| A line's price after order discounts in the cart and drawer | The price before them (`line_price`); `total` is unchanged |

New in Commerce's minimal store layout: the bottom navigation on small screens
(`commerce.storefront.bottom_nav.enabled`). Every storefront UI pattern has a switch; see
[storefront UI switches](#storefront-ui-switches).

## Account 0.3 sign-in errors

`sunrice/account` 0.3 reports a refused sign-in (wrong password, too many attempts, an unverified
email, Google refusing, the captcha) under an `auth` error key
(`Sunrice\Account\View\FormErrors::FORM`) instead of `email`, shown as one banner above the form.
Commerce's own templates don't read that key, so nothing changes for a store that didn't customise
Account's pages. Otherwise:

- Code or tests that read `$errors->first('email')` or `assertSessionHasErrors('email')` after a
  refused sign-in read `auth`. Validation errors of the email field itself stay under `email`.
- If you published Account's `partials/messages`, `partials/field-error`, `partials/aria` or
  `partials/styles`, start again from the package's; if you published its translations, add
  `validation.php`. Run `php artisan view:clear`.
- Commerce's `commerce.css` sets Account's `--account-danger` to `--commerce-error`, so the account
  pages' errors match the store's on both versions.

See Account's [changelog](https://github.com/Digital-Citra-Kreatif/sunrice-account/blob/main/CHANGELOG.md).

## Published templates

If you published the storefront templates (`--templates`, or `--starter` before 0.6), they don't change with an upgrade.
Compare yours with the package's after reading the changelog: each template starts with a comment
listing the variables it gets, and the changelog names templates that changed. The storefront
prefers the published copies under `resources/views/commerce/` and `public/commerce-theme/`.
Merge changes into these copies if you have customized them. `php artisan commerce:overrides` lists
the copies Commerce changed since you made them (`outdated`), with the package file to compare
against. After merging, `commerce:overrides --mark <path>` records the copy as up to date
([tracking copied templates](theming.md#tracking-copied-templates)). Copies published before
Commerce 0.6 show as `untracked` until you mark them once. To replace the published templates
and theme with the package versions:

```bash
php artisan vendor:publish --tag=commerce-templates --force   # overwrites; commit your copies first
```

If you also published translations, merge any new keys into your language files. See
[Storefront templates and translations](templates.md#translations).

## The bundled starter theme moved out

0.6 removes the KAIN starter theme from Commerce. Starter themes now live in
[sunrice-commerce-starter](https://github.com/Digital-Citra-Kreatif/sunrice-commerce-starter) and
register an importer with `StarterRegistry`. These are gone from Commerce:

- `resources/views/starter/**` (the site layout, header, footer, home, content, search and 404
  pages) and the `commerce-starter` publish tag;
- `Storefront\Templates::starter()`;
- `commerce:install --starter`, and the KAIN store that `--starter --demo` seeded
  (`Database\Seeders\StarterStoreSeeder` and its `Starter\Artwork` and `Starter\Catalog`);
- the site-shell rules of `commerce.css` (header bar, menu, footer, home page, content and search
  pages) and the `storefront.theme.*` strings only those views used (`skip`, `menu`,
  `main_menu`, `search_placeholder`, `shop_now`, `promise_*`, `benefit_*`, `not_found_*` and so on).

`commerce.js` keeps the `data-commerce-nav` menu drawer, because other themes use it.
`commerce:install --demo` still seeds Commerce's own demo store.

**A store that published the starter theme** keeps working: its copies in `resources/views/cms`,
`resources/views/commerce`, `resources/views/errors` and `public/commerce-theme` don't change.
If it overrode the removed translation strings, its copies still work. If it relied on Commerce's
copies, publish its strings from the starter package or copy them into `lang/vendor/commerce`.
To move such a store to the maintained KAIN:

1. Install the starter package from its Git repository (it isn't on Packagist); package discovery
   loads its service providers, which register `kain` and `sela`:

   ```bash
   composer config repositories.sunrice-starter '{"type":"vcs","url":"https://github.com/Digital-Citra-Kreatif/sunrice-commerce-starter.git","no-api":true}'
   composer require digital-citra-kreatif/sunrice-commerce-starter:dev-main
   ```

2. Run `php artisan commerce:starter kain --dry-run`, review what it will publish, and compare it
   with your published copies.
3. Run `php artisan commerce:starter kain`, then set `KAIN_STOREFRONT=true` and run
   `php artisan config:clear` to serve the maintained KAIN. Your own copies in `resources/views`
   still win over its views, so delete the ones you didn't change. Its demo store (`--demo`) runs
   only in a local or testing app on a store without products. See
   [Starter themes](installation.md#starter-themes).

Scripts that ran `commerce:install --starter` must change: the option now stops before installing
anything and prints these steps. Run `commerce:install` (with `--templates` or `--demo` as
before) and then `commerce:starter kain`.

## Bottom navigation, buy bar and prices (0.6)

Commerce's minimal store layout now renders `<x-commerce::bottom-nav>` on small screens. Set
`commerce.storefront.bottom_nav.enabled` to `false` to keep the old page. The Indonesian "From"
price now reads "Mulai dari :price" (it was "Mulai :price").

If you published templates, merge into your copies:

- `layouts/store.blade.php` (the bottom navigation), `partials/price.blade.php`
  (`$priceDisplay`), `partials/product-card.blade.php` (`commerce.storefront.card_price`),
  `partials/product-gallery.blade.php` (the counter and `product.gallery_stage` slot),
  `partials/buy.blade.php` (the `product.buy_bar` template and the `partials.buy-bar` include for
  the buy bar's product summary) and `partials/icon.blade.php`
  (`home`, `grid`);
- `commerce.css` (tokens `--commerce-bottom-nav-height` and `--commerce-sticky-space`, the
  gallery counter, buy bar extras and summary, the `--commerce-buy-bar-*` tokens and section 15)
  and `commerce.js` (the gallery counter and event, the buy bar extras and summary, the position
  check after a jump scroll and the bottom navigation).

The buy bar's page padding now uses `--commerce-sticky-space` (the taller of the buy bar and the
bottom navigation) instead of `--commerce-buy-bar-space` alone. A theme that set its own bottom
padding for the buy bar keeps working. If it also adds the bottom navigation, pad with
`var(--commerce-sticky-space)` instead.

## Clean filter addresses

Listing filters are written `?brand=acme,nusa&color=oak&in_stock=1` (see
[Filter addresses](catalog.md#filter-addresses)). Old addresses (`brand[]=14`,
`attr[colors][]=18`) keep working and 301 to the clean one, so bookmarks, ads and search results
still land on the right page.

- Run `php artisan migrate` (the `commerce_term_slugs` table keeps renamed slugs working).
- Attribute filters are named after their taxonomy: `attr[colors][]` becomes `color`. Set
  `commerce.catalog.filter_urls.params` to choose other names (`['colors' => 'colour']`).
- Filter checkboxes now carry slugs, and attribute sections are
  `data-commerce-filter-section="color"` (was `attr[colors]`), so the remembered open sections start
  over once.
- Links you build yourself from `request()` parameters (`url()->query()`, `http_build_query()`,
  `request()->only(['brand', 'attr'])`) still work but redirect once. Build them with
  `app(\Sunrice\Commerce\Catalog\FilterUrls::class)->url(...)` instead, and read the filters with
  `->current()` (a `FilterState`) rather than `request('brand')` or `request()->boolean('in_stock')`.
- `ProductFilter::param()` returns the new names (`color`, not `attr[colors]`); use
  `$isAttribute($taxonomy)` instead of `str_starts_with($name, 'attr[')`, `$value($term)` instead of
  `$term['id']` for a checkbox's value, and `$leavesOut($taxonomy)` for the page's own facet.
- A theme script that writes filter addresses itself should read the form's
  `data-commerce-filter-params` and `data-commerce-filter-separator` (see `filterParams()` in
  `commerce.js`) and accept a redirected response (`response.url`) rather than reject it.
- If you published templates, merge `partials/filters.blade.php`, `partials/filter-option.blade.php`,
  `partials/active-filters.blade.php`, `partials/listing.blade.php` and `commerce.js` (the listing
  filters). Published copies keep working: their old addresses redirect.

## Filter panel defaults (0.6)

The listing's filters change for every store:

- Every section is an accordion, Availability included; the first three start open
  (`commerce.storefront.filters.open_sections`), and any with a filter in use.
- On wide screens changes apply at once and the Apply button hides
  (`commerce.storefront.filters.instant`), and the column has no "Filter" heading.
- The sort moved from the filter form to the listing toolbar (joined to the form with
  `form="commerce-filters"`), so it updates the listing in place. The toolbar button now reads
  "Filters" with a count.
- Size-like facets are one-line chips instead of tall boxes; the count has no brackets there.
- Apply reads "Apply"; only the drawer's reads "Show 12 products", and it is no longer disabled; Reset is now Clear all
  and keeps the sort.

If you published templates, merge `partials/filters.blade.php`, `partials/filter-option.blade.php`, `partials/listing.blade.php`,
`partials/products.blade.php`, `layouts/store.blade.php` (the early `js` class), `commerce.css`
(section 7 and the two `--commerce-filters-*` tokens) and `commerce.js` (the listing filters) into
your copies. A published `partials/filters.blade.php` keeps working: it still gets `$facets`,
`$titles`, `$prices`, `$without` and `$param()`, but its sort select now duplicates the toolbar's, so remove it.

## Storefront UI switches

Every storefront UI pattern Commerce ships now has a `commerce.storefront.*` switch, all on by
default, and `data-commerce-disable` turns one off on part of a page
([storefront UI patterns](theming.md#storefront-ui-patterns)). Nothing changes unless you set them,
with these exceptions:

- `storefront.bottom_nav.enabled` set to `false` now also stops `<x-commerce::bottom-nav>` rendering
  in a theme's own layout. It used to leave out only the one in Commerce's minimal layout.
- The small-screen filter drawer styles now apply under `.js .commerce-listing--drawer` instead of
  `.js` alone (`partials/listing.blade.php` adds the class while `storefront.filter_drawer` is on). A
  skin that restyled `.js .commerce-listing__filters` or `.js .commerce-filters__*` should add
  `.commerce-listing--drawer` to those selectors, and a published `partials/listing.blade.php` needs
  the class on its root to keep the drawer.
- The quantity stepper buttons and the toast are now Blade markup (`partials.stepper-button`,
  `partials.toast`) that `commerce.js` wires or clones. Published copies of
  `product/buy-controls.blade.php`, `cart/line.blade.php` and `partials/assets.blade.php` keep
  working: `commerce.js` still builds the buttons and the toast when the markup isn't there. Merge
  the new includes to restyle or rearrange them in Blade.

## One drawer and backdrop

The menu, filter and cart drawers and the dialogs share one backdrop colour,
`--commerce-backdrop` (`rgb(0 0 0 / .4)`), instead of their own (.4 to .45). Set the token to keep
a different shade. A theme menu (`data-commerce-nav`) now dims the page too: its backdrop has the
classes `commerce-drawer-backdrop commerce-nav__backdrop` and is added to `<body>` instead of next
to the menu. A theme that styled `.commerce-nav__backdrop` or `.commerce-filters-backdrop` keeps
working; it no longer needs its own `position` and `inset`. `--commerce-filters-drawer-width`
now defaults to `min(100% - 48px, var(--commerce-drawer-width))`.

## Cart summary, free shipping and the drawer (0.6)

Cart voucher forms now answer in the order summary. `POST /cart/vouchers` and
`DELETE /cart/vouchers/{code}` redirect to `/cart#cart-vouchers` with `voucherError`,
`voucherCode` or `voucherMessage` in the session instead of `commerce.success` /
`commerce.error`; asked for JSON they return `message`, `error`, `summary` and `cart`. A theme that
read those flash keys for vouchers should read the new ones, or use the native voucher block. The
cart summary shows the voucher field again; set `commerce.storefront.cart_vouchers` to `false` to
keep it at checkout only.

Cart and drawer line totals now show the price before order discounts. The discount stays a row of
the totals. The cart JSON's `total` per line is unchanged; display `line_price` instead.

If you published templates or the theme, merge `cart/summary.blade.php`, the new
`cart/vouchers.blade.php`, `cart/line.blade.php`, `partials/cart.blade.php`,
`partials/checkout-vouchers.blade.php`, `partials/checkout-summary.blade.php`,
`partials/mini-cart.blade.php` and the new `partials/free-shipping-progress.blade.php`,
`partials/mini-cart-lines.blade.php`, `partials/mini-cart-line.blade.php` and
`partials/mini-cart-summary.blade.php`, and the voucher, free-shipping and drawer rules in
`commerce.css` and `commerce.js`. The drawer no longer builds its lines in JavaScript: a published
`partials/mini-cart.blade.php` from 0.5 must be updated (or deleted) together with `commerce.js`,
since its `data-label-*`, `data-commerce-drawer-more`, `-totals` and `-free-shipping` hooks are
gone.

Messages about one cart line moved from the top of the page to that line. `PATCH /cart/items/{item}`
now redirects to `/cart#cart-line-{item}` with `commerce.line` in the session (`item`, `message`,
`code`, `error`) instead of `commerce.success` / `commerce.error` (a missing line still uses
`commerce.error`). Asking for more than the line can hold (stock, a sale's allowance, the per-order
maximum) no longer refuses the change: it sets the most the line can hold and says so ("Only 2 of
Kaos Kopi (M) left."). The cart API's item update answers the same way, with `line` in the JSON. The
calculation's notices about one line (fewer left, a new price) show under it, and lines that had to
leave the cart are listed above the lines, by name. Merge `cart/line.blade.php`,
`partials/cart.blade.php`, `partials/mini-cart.blade.php` (the `data-commerce-drawer-status` live
region), `partials/mini-cart-line.blade.php`, `partials/mini-cart-lines.blade.php` and the new
`partials/cart-line-messages.blade.php` and `partials/cart-removed-lines.blade.php`. Refusals for more
than the per-order maximum read "You can buy up to :count of :product per order."
(`commerce::storefront.availability.max_per_order`).

A theme that hardcoded a free-shipping bar can delete it: `<x-commerce::free-shipping-progress>`
reads the threshold and regions from Settings → Shipping and Shop → Vouchers. Set
`commerce.storefront.free_shipping_progress.cart` to `false` if your own copy should stay for now.

## Product information and size guide

`php artisan migrate` adds the information repeater and size guide presentation selector to
existing Commerce product blueprints. Previously saved descriptions, specifications, and size
guides keep their data and visibility. The default size guide presentation is Accordion.

If you published product templates or storefront assets, merge the updated
`partials/product-details.blade.php`, `product/size-guide.blade.php`, the new `product/information*.blade.php`
partials, and the dialog changes in `commerce.js` and `commerce.css` into your copies. See
[the trigger contract](templates.md#product-information-and-size-guide) for existing shortcuts.

## Store vouchers

`php artisan migrate` adds `show_on_storefront` to vouchers, off for every existing voucher, so
nothing is listed until you turn on **Show on product pages** on the vouchers shoppers may see.
If you published templates or the theme, merge the new `partials/vouchers.blade.php` and
`partials/product-vouchers.blade.php`, the `product.after_price` slot in `partials/buy.blade.php`,
the compact vouchers in `partials/product-card.blade.php`, and the voucher rules in `commerce.css`
and `commerce.js` into your copies. See [Store vouchers](pricing.md#store-vouchers-on-product-pages).

## Statistics

When a release changes how sales are counted, the changelog says so; recompute history with:

```bash
php artisan commerce:stats --rebuild
```

## Customer accounts on `sunrice/account`

From this release, customer accounts are the Accounts plugin's and there is no guest checkout.
Commerce 0.5 installs `sunrice/account` 0.2.2 or newer in the 0.2 series (0.6 also allows 0.3). Version 0.2.2
adds the [storefront signup policy](accounts.md#storefront-signup).
Prepare the app before updating:

1. Remove `HasOneTimePasswords` and its import from your user model if you added it for
   Commerce. Composer can remove the package during the update, and its package-discovery
   script loads the user model. If the panel provider uses
   `Sunrice\Commerce\Admin\StaffUserResource`, remove that registration before the update
   and add the new Users resource in step 3.
2. Set your app's Composer constraints for the Commerce release and for Account 0.2 if you list
   Account directly. Then run `composer update sunrice/commerce --with-all-dependencies`.
   If your app uses Content Restriction, set its constraint to a release that supports Account 0.2
   and include `sunrice/content-restriction` in the same command. Content Restriction 0.1.0
   requires Account 0.1.
3. In your panel provider, add the account plugin and its Users screen:

   ```php
   use Sunrice\Account\AccountPlugin;
   use Sunrice\Account\Admin\AccountUserResource;

   $panel->userResource(AccountUserResource::class)
       ->plugin(CmsPlugin::make())->plugin(AccountPlugin::make())->plugin(CommercePlugin::make());
   ```

4. Clear cached routes with `php artisan route:clear`. Run `php artisan account:install` and the
   Artisan commands under [Every upgrade](#every-upgrade).
   You can remove the app's direct requirements on `spatie/laravel-one-time-passwords` and
   `laravel/socialite` if it added them only for Commerce.
5. Set up sign-in in **Settings → Accounts** (registration, email verification, the emailed code,
   Google, default roles, the account emails). The old Settings → Store → Accounts values are
   not carried over.
6. If you published the storefront templates, follow the template notes in `CHANGELOG.md`:
   the account sign-in templates are gone, account pages fill `@section('commerce-account')`, and
   the checkout partials lost their guest variables.

The migration copies phone, language, marketing consent and deletion requests from existing linked
Commerce customers into Accounts where they have no profile yet. A recorded Commerce unsubscribe
also clears an older Accounts opt-in. Existing customer IDs, addresses, orders and user credentials
stay in their original records. See [accounts.md](accounts.md) and [checkout.md](checkout.md#accounts-at-checkout).

## Breaking changes

Commerce follows semantic versioning for the public API listed in [extending.md](extending.md), the
helpers, the Blade components, the config keys and the template variables. Before 1.0, a minor
version (0.2, 0.3…) may break them; from 1.0, breaking changes wait for the next major. Either
way, `CHANGELOG.md` lists them with the steps to take.
