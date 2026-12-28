# Installation

Sunrice Commerce turns a Sunrice CMS site into a store. It needs PHP 8.4+, Laravel 13 and
SQLite, MySQL or PostgreSQL. Composer installs Sunrice Admin and CMS 0.8.1+ and
`sunrice/account` (0.3.11 or newer in 0.3) with Commerce. The admin bundle is prebuilt.

## Contents

- [Install](#install)
- [Starter themes](#starter-themes)
- [What the installer does](#what-the-installer-does)
- [Storefront features to know](#storefront-features-to-know)
- [Run the scheduler and a queue worker](#run-the-scheduler-and-a-queue-worker)
- [Mail](#mail)
- [Customer accounts](#customer-accounts)
- [Set up the store](#set-up-the-store)
- [Deploying](#deploying)
  - [Restricted hosting](#restricted-hosting)
- [Check the setup](#check-the-setup)

## Install

For the unreleased notification integration, first follow the [temporary Composer setup](#mail).
The stable release installs in a Laravel 13 app with these commands.

```bash
composer require sunrice/commerce:^0.6
php artisan sunrice:install --plugins   # the Sunrice panel, with the Accounts and Commerce plugins, and every migration
php artisan account:install             # customer accounts: the default role, the account checks
php artisan commerce:install            # the store: config, structure, roles, regions
php artisan sunrice:make-admin          # your admin user (asks for a name, email and password)
```

**Time zone.** Set the store's zone before the first order, e.g. `COMMERCE_TIMEZONE=Asia/Jakarta`
in `.env` (WIB; `Asia/Makassar` = WITA, `Asia/Jayapura` = WIT). Storefront labels, emails, invoices,
the admin and report days follow it, while dates stay stored in `app.timezone` (UTC by default).
Changing it later converts no data: run `php artisan commerce:stats --rebuild` and `cache:clear`.
See [Time zones](time-zones.md).

On a fresh Laravel app with a database-backed cache (`CACHE_STORE=database`, Laravel's default) on
a database you haven't migrated yet, set `CACHE_STORE=file` in `.env` before running these
commands, or run `php artisan migrate` before requiring Commerce. Account and extension routes read
Sunrice settings during package discovery, which needs the cache table. You can switch back after
migrating. (`laravel new` and `composer create-project` with SQLite already migrate.)

Commerce is a plugin of the Sunrice panel, and it requires the Accounts plugin: customers sign in
with `sunrice/account`, and every order belongs to an account. `sunrice:install` creates the
app's panel provider (`app/Providers/AdminPanelProvider.php`) when there is none, adds the
plugins to it (`--plugins` without asking), adds `HasRoles` to the user model, runs the migrations
of every package (Commerce's included) and links storage. On a site that already has the panel, it
only adds the plugins; you can also add them by hand. Then add the Users screen that lists staff
only. The installers don't add this line, and without it Users lists every customer account too:

```php
use Sunrice\Account\AccountPlugin;
use Sunrice\Account\Admin\AccountUserResource;
use Sunrice\Cms\CmsPlugin;
use Sunrice\Commerce\CommercePlugin;

return $panel
    ->path('admin')
    ->userResource(AccountUserResource::class)
    ->plugin(AccountPlugin::make())
    ->plugin(CmsPlugin::make())
    ->plugin(CommercePlugin::make());
```

`account:install` runs the migrations, creates the default role of new accounts and checks what
accounts need. `commerce:install` stops with instructions when `CommercePlugin` isn't on the
panel.

Laravel's new app has a welcome route in `routes/web.php`. Remove it, or it hides the homepage
you choose in Sunrice's Settings → Site (`sunrice:install` warns about it). Store pages work
either way: the Shop is at `/products`, the cart at `/cart`, My Account at `/account` and the
admin at `/admin`.

If you install Biteship 0.3, add
`->plugin(\Sunrice\CommerceBiteship\BiteshipPlugin::make())` after Commerce in the panel provider
to enable its order admin tools.

Try it with sample data first:

```bash
php artisan commerce:install --demo
```

The demo adds store details, five products (simple, variable, digital, a bundle), bank transfer
and cash on delivery, shipping across Indonesia, a voucher (`KOPI10`), a flash sale and one order.
It is Commerce's own small demo in its minimal store layout. For a complete themed demo, use a
[starter](#starter-themes) instead, on a store without products.

To change the storefront's markup, publish the templates as well:

```bash
php artisan commerce:install --templates
```

Published copies are tracked: `php artisan commerce:overrides` lists them and says which ones a
later Commerce changed ([tracking copied templates](theming.md#tracking-copied-templates)). Most
changes need no copy at all: see [the override ladder](theming.md#the-override-ladder).

See [commands.md](commands.md#commerceinstall) for every option. The installer is safe to run again
(after an upgrade, for example): it only adds what is missing.

### Starter themes

Commerce ships plain storefront views and a minimal layout, and no site theme. Complete site
themes, KAIN (an apparel store, Commerce's bundled theme until 0.5) and Sela Rajut (knitwear),
are in one starter package,
[sunrice-commerce-starter](https://github.com/Digital-Citra-Kreatif/sunrice-commerce-starter)
(`digital-citra-kreatif/sunrice-commerce-starter`). It isn't on Packagist: add its Git repository
and require it after installing Commerce as above. Package discovery loads its service providers,
which register `kain` and `sela` with `commerce:starter`.

```bash
composer config repositories.sunrice-starter '{"type":"vcs","url":"https://github.com/Digital-Citra-Kreatif/sunrice-commerce-starter.git","no-api":true}'
composer require digital-citra-kreatif/sunrice-commerce-starter:dev-main

php artisan commerce:starter --list           # kain, sela
php artisan commerce:starter kain --dry-run   # check the prerequisites and preview the import
php artisan commerce:starter kain             # publish config/kain.php and its assets
```

The import changes nothing on the site until you switch the theme on. Set `KAIN_STOREFRONT=true`
in `.env` (or `SELA_STOREFRONT=true` for Sela, never both) and run `php artisan config:clear`.
Set it back to `false` to return to Commerce's layout.

Each starter owns its sample data and its demo gate. KAIN's demo store needs a local or testing
app (`APP_ENV=local`), `KAIN_STOREFRONT=true`, Indonesian regions down to districts
(`commerce:install` imports them) and a store with no products, promotions or customers yet, so
don't run `commerce:install --demo` first:

```bash
php artisan commerce:starter kain --demo --dry-run
php artisan commerce:starter kain --demo      # catalog, pages, menus, shipping, payments, promotions, a demo customer
```

The demo customer signs in as `customer@example.com` with the password `password`, so use it only
in a disposable app. Sela's demo has its own switches (`SELA_DEMO=true`, Indonesian as the primary
language); see the starter's README. The starter's README also lists what each store overrides and
how to restyle it. See [commerce:starter](commands.md#commercestarter) for the command and for
registering your own starter package.

`commerce:install --starter` was removed in 0.6. It now stops and points here. See
[Upgrading](upgrading.md#the-bundled-starter-theme-moved-out).

In the package's workbench, `vendor/bin/testbench workbench:build` seeds the demo store and
`vendor/bin/testbench serve` shows it in Commerce's minimal store layout.

## What the installer does

1. Publishes `config/commerce.php`, the admin bundle (`public/vendor/commerce/admin`) and the
   storefront theme (`public/vendor/commerce/theme`).
2. Runs the migrations (already run by `sunrice:install` on a new app).
3. Publishes the [storefront signup policy](accounts.md#storefront-signup) on a fresh store.
4. Creates the store structure in Sunrice: the Products collection with its blueprint, product
   categories, tags and brands, the product inquiry form, legal pages (when a `pages` collection
   exists) and the `shop` menu (`commerce:scaffold`).
5. Syncs permissions and creates the **Shop Manager** and **Customer** roles.
6. Imports Indonesian regions for addresses and shipping zones (it asks; `--no-regions` skips it).
7. With `--templates`, publishes the storefront templates.
8. With `--demo`, adds the demo store.
9. Prints the next steps.

## Storefront features to know

The storefront is the engine; every UI pattern on it is optional and themeable
([storefront architecture](storefront-architecture.md)):

- **Switches.** Each pattern (buy bar, cart drawer, filter drawer, live filters, gallery
  lightbox, toast, live search, quantity stepper, bottom navigation, mega menu) has a
  `commerce.storefront.*` switch in `config/commerce.php`, and `data-commerce-disable="…"` turns
  one off on part of a page. See [storefront UI patterns](theming.md#storefront-ui-patterns).
- **Theming.** Restyle with `--commerce-*` tokens and a skin (`commerce.storefront.skin`) before
  copying templates. See [Theming](theming.md).
- **Mega menu.** `<x-commerce::mega-menu />` in your header renders the product categories (or a
  CMS menu) as panels on wide screens and a drawer on phones. It renders nothing until there are
  categories. Configure it in `commerce.storefront.mega_menu`
  ([Blade components](blade-components.md#commercemega-menu), [theming](theming.md#mega-menu)).
- **Filter addresses.** Listing filters are clean addresses such as
  `/products?brand=acme&color=oak`; old `brand[]=14` addresses redirect. The `commerce_term_slugs`
  migration (run by the installers, or `php artisan migrate`) keeps renamed terms' old slugs
  working. See [Filter addresses](catalog.md#filter-addresses).

## Run the scheduler and a queue worker

Commerce does time-based work every minute (`commerce:tick`: unpaid orders expire, flash sales
start and end, couriers are asked for tracking) and daily (`commerce:prune`, `commerce:stats`).
Add Laravel's scheduler to cron:

```cron
* * * * * cd /path/to/site && php artisan schedule:run >> /dev/null 2>&1
```

Order emails and statistics are queued. Run a worker (Supervisor, systemd or your host's
equivalent):

```bash
php artisan queue:work
```

The dashboard warns when the scheduler or the queue hasn't run recently. Dated reports also show a
notice when the worker heartbeat is missing, because totals may lag behind completed orders.

For a high-traffic store, use MySQL or PostgreSQL. SQLite is suitable for development and
low-write deployments. Running the application, sessions, cache, and queue on the same SQLite
database adds write contention to ordinary storefront traffic. Move those services to Redis if
available. Set `APP_DEBUG=false` on public deployments.

## Mail

The notification integration needs `sunrice/notifications` 0.1 with the provider-only
routing and custom delivery hooks, plus PHP's DOM extension. Until the first stable
release, use the [public GitHub repository](https://github.com/Digital-Citra-Kreatif/sunrice-notifications).
Its `main` branch has the Composer alias `0.1.x-dev`.
Composer ignores repositories declared by dependencies, so add the repository and
development stability flag to the host project before updating Commerce.

```bash
composer config repositories.sunrice-notifications vcs https://github.com/Digital-Citra-Kreatif/sunrice-notifications.git
composer require 'sunrice/notifications:^0.1@dev' --no-update
composer update sunrice/commerce sunrice/notifications --with-all-dependencies
```

For a fresh host, configure the repository first and require Commerce and
`sunrice/notifications:^0.1@dev` together. Check the resolved Git reference with
`composer show sunrice/notifications` and commit the host application's lock file.
Follow the [migration and tenant setup](emails.md#upgrade-and-deployment).

For a checkout of Commerce itself, use a temporary manifest to keep the package
manifest free of application repositories. Run these commands in a clean checkout.

```bash
cp composer.json integration.json
COMPOSER=integration.json composer config repositories.sunrice-notifications vcs https://github.com/Digital-Citra-Kreatif/sunrice-notifications.git
COMPOSER=integration.json composer install --prefer-dist
COMPOSER=integration.json composer show sunrice/notifications
COMPOSER_PROCESS_TIMEOUT=0 composer test -- --parallel --processes=4
```

Keep `integration.json` and `integration.lock` out of version control. When a compatible
0.1 release is on Packagist, change both requirements to `^0.1`, remove the temporary VCS
configuration from hosts, CI and the browser test installer, and verify a clean install.

Customers get order emails and sign-in codes by email, and nobody can check out without signing
in, so configure a real mailer in `.env` (`MAIL_MAILER`, `MAIL_HOST`…). With the `log` mailer the
dashboard shows a warning. See [emails.md](emails.md).

## Customer accounts

Sign-in, registration, the emailed code, Google and the account emails are set up in **Settings →
Accounts**, which belongs to the Accounts plugin. A fresh store sends visitors to the store
portal for sign-in and its explicit signup form. `php artisan account:check` checks the setup.
See [the signup policy and its release prerequisite](accounts.md#storefront-signup) and the
[account package's documentation](https://github.com/Digital-Citra-Kreatif/sunrice-account/blob/main/docs/index.md).

## Set up the store

Everything the store needs sits in the admin sidebar's **Shop** group, related pages sharing a
submenu:

- Dashboard
- Orders ▸ All orders, Payments to verify
- Products ▸ All products, Product categories, Brands, Product tags, Inventory
- Customers
- Promotions ▸ Vouchers, Flash sales, Pricing rules
- Marketing ▸ Campaigns, Automations
- Reports and Store settings

The product collection and taxonomies leave Content and Taxonomies for it. A submenu with one page
you may open shows that page alone (Sunrice versions without sidebar submenus list them all).

Open the admin → **Shop → Dashboard**. Until everything is done, a checklist leads you through:

- the store details (name, email, address: Settings → Store → General);
- products (Shop → Products);
- payment methods (Settings → Store → Payments);
- shipping zones (Settings → Store → Shipping);
- the terms page for checkout (Settings → Store → Checkout);
- a test order.

Choose the **selling mode** in Settings → Store → General: an online store with checkout, quotation
requests, WhatsApp orders or a catalog without ordering. Switch modules on and off in Settings →
Store → Features ([features.md](features.md)).

Give staff the **Shop Manager** role (Users → Roles), or build your own roles from the `Store: …`
permissions.

## Deploying

A deploy script runs the usual Laravel steps plus one of the asset commands, after `composer
install`:

```bash
php artisan migrate --force
php artisan sunrice:assets          # the panel's and every plugin's assets, Commerce's theme included
php artisan optimize:clear
php artisan commerce:doctor         # fails the deploy when something is broken (e.g. a missing theme)
```

Where Commerce's files go, under `public/vendor/commerce/`:

| Folder | What | Published by |
| --- | --- | --- |
| `admin/` | The admin bundle (`admin.js`, `admin.css`, chunks) | `sunrice:assets` (emptied and refilled), `commerce:publish-assets`, `vendor:publish --tag=commerce-assets` or `laravel-assets` |
| `theme/` | The storefront theme as shipped (`commerce.css`, `commerce.js`) | the same commands; `sunrice:assets` overwrites changed files and removes nothing |

Any order of those commands leaves both in place. Gzip (and Brotli, when PHP has it) copies are
written next to the theme files for `gzip_static`-style servers. A theme you published and edited
lives in `public/commerce-theme/` and is never touched by them.

Store pages link the theme only when its files exist. When they don't, Commerce logs a warning
(once an hour), `commerce:doctor` and the dashboard's health card report an error (**Storefront
theme**), and with `APP_DEBUG=true` every store page shows a red notice. Before 0.6.16 the admin
bundle was published to `public/vendor/commerce` itself, so `sunrice:assets` deleted the theme
folder inside it. Files left there by older versions (`admin.js`, `manifest.json`, chunks) are no
longer used and can be deleted; keep `admin/` and `theme/`.

### Restricted hosting

Commerce runs on hosting that disables PHP functions such as `fpassthru()` (RunCloud's default PHP, many shared
hosts), with no server changes. Since 0.6.141 the files it sends from a storage disk (payment proofs in the admin,
digital product downloads) stream through `Sunrice\Commerce\Support\FileStream`: the disk's `readStream()` copied to
`php://output` with `stream_copy_to_stream()`, never `Storage::response()` or `download()`, which call `fpassthru()`.
Memory use stays flat for large files, and the files stay on the private disk behind the same checks. An architecture
test keeps `fpassthru()` and those helpers out of Commerce's code. Use `FileStream::response()` / `download()` in your
own extensions for the same reason.

## Check the setup

```bash
php artisan commerce:doctor
```

It runs the same health checks as the dashboard (payments, shipping, mail, queue, scheduler,
regions, full-page cache, the storefront theme's files) and fails when something is broken.
