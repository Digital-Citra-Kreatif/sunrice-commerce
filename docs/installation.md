# Installation

Sunrice Commerce turns a Sunrice CMS site into a store. It needs PHP 8.4+, Laravel 13 and
SQLite, MySQL or PostgreSQL. Composer installs Sunrice Admin and CMS 0.8.1+ and
`sunrice/account` 0.2.2+ with Commerce. The admin bundle is prebuilt.

## Contents

- [Install](#install)
- [Optional starter packages](#optional-starter-packages)
- [What the installer does](#what-the-installer-does)
- [Run the scheduler and a queue worker](#run-the-scheduler-and-a-queue-worker)
- [Mail](#mail)
- [Customer accounts](#customer-accounts)
- [Set up the store](#set-up-the-store)
- [Check the setup](#check-the-setup)

## Install

```bash
composer require sunrice/commerce
php artisan sunrice:install --plugins
php artisan account:install
php artisan commerce:install
```

On a fresh Laravel app with a database-backed cache, set `CACHE_STORE=file` in `.env` before
running these commands, or run the app's migrations before requiring Commerce. Account and
extension routes read Sunrice settings during package discovery, which needs the cache table
when using the database cache. You can switch back after migrating.

Commerce is a plugin of the Sunrice panel, and it requires the Accounts plugin: customers sign in
with `sunrice/account`, and every order belongs to an account. `sunrice:install` creates the
app's panel provider when there is none and adds the plugins to it (`--plugins` without asking).
On a site that already has the panel, it only adds the plugins; you can also add them by hand:

```php
use Sunrice\Account\AccountPlugin;
use Sunrice\Account\Admin\AccountUserResource;

$panel->userResource(AccountUserResource::class)
    ->plugin(CmsPlugin::make())->plugin(AccountPlugin::make())->plugin(CommercePlugin::make());
```

`userResource(AccountUserResource::class)` keeps the panel's Users screen to staff; add that line
yourself. `account:install` runs the migrations, creates the default role of new accounts and
checks what accounts need. `commerce:install` stops with instructions when `CommercePlugin` isn't
on the panel.

If you install Biteship 0.3, add
`->plugin(\Sunrice\CommerceBiteship\BiteshipPlugin::make())` after Commerce in the panel provider
to enable its order admin tools.

Try it with sample data first:

```bash
php artisan commerce:install --demo
```

The demo adds store details, five products (simple, variable, digital, a bundle), bank transfer
and cash on delivery, shipping across Indonesia, a voucher (`KOPI10`), a flash sale and one order.

To change the storefront's markup, publish the templates as well:

```bash
php artisan commerce:install --templates
```

### Optional starter packages

Use `php artisan commerce:starter --list` to discover registered starter packages.
Install the package with Composer in your app before running its importer.
See [commerce:starter](commands.md#commercestarter) for import commands and package registration.

### The starter store

For a complete, ready-to-use shop, install the **starter theme** with its demo data:

```bash
php artisan commerce:install --starter --demo
php artisan storage:link        # product images are Sunrice assets on the public disk
```

The starter demo uses Indonesian districts for its saved addresses and orders. Keep the default
region import, or import through district level before running it with `--no-regions`.

Keep uploaded digital products on the private downloads disk. See
[Digital products](catalog.md#digital-products) for how customers receive those files.

`--starter` publishes everything `--templates` does plus the site around the store: Sunrice's
layout, a header with the department menu, search and cart, a footer, the home page, content
pages, search results and the 404 page ([templates.md](templates.md#the-starter-theme)). With
`--demo` it seeds `StarterStoreSeeder`, a clothing store called KAIN:

- about 50 products in women, men and kids categories (two levels), with colour and size
  variants, placeholder artwork (SVG garments in each colour), sale and bulk prices, low and
  sold-out stock, three bundles, a downloadable lookbook and a digital gift card (redeemed for
  loyalty points: the starter store switches Loyalty on, with earning at 0%);
- brands, tags, and `colors` and `sizes` attribute taxonomies (colours have a `swatch` hex field);
- a running flash sale, the vouchers `HALOKAIN` (10% on a first order), `HEMAT50` (Rp50.000 off
  from Rp400.000) and `ONGKIRGRATIS` (free shipping), and a pricing rule (10% off three kids'
  T-shirts);
- shipping zones for Java & Bali and the rest of Indonesia (by weight, express, free over a
  threshold, store pickup), bank transfer, QRIS and cash on delivery;
- the pages Home, About and Help, the published legal pages, and the `main` and `footer` menus;
- a demo customer with two addresses, six orders (completed, shipped, processing, digital,
  cancelled and awaiting payment) and a wishlist.

| Login | Email | Password |
| --- | --- | --- |
| Demo customer (storefront, `/account`) | `customer@example.com` | `password` |
| Admin (workbench only, `/admin`) | `admin@example.com` | `Sunrice-Demo-2026!` |

On your own site the admin is your existing Sunrice user. Run the seeder on its own with
`php artisan db:seed --class="Sunrice\Commerce\Database\Seeders\StarterStoreSeeder"`. It is safe
to run again: it only adds what is missing. Product names are English; other text follows the
site's main language (Indonesian or English).

In the package's workbench, `vendor/bin/testbench workbench:build` seeds the starter
store and `vendor/bin/testbench serve` shows it with the starter theme.

See [commands.md](commands.md#commerceinstall) for every option. The installer is safe to run again
(after an upgrade, for example): it only adds what is missing.

## What the installer does

1. Publishes `config/commerce.php` and the admin assets (`public/vendor/commerce`).
2. Runs the migrations.
3. Publishes the [storefront signup policy](accounts.md#storefront-signup) on a fresh store.
4. Creates the store structure in Sunrice: the Products collection with its blueprint, product
   categories, tags and brands, the product inquiry form, legal pages (when a `pages` collection
   exists) and the `shop` menu (`commerce:scaffold`).
5. Syncs permissions and creates the **Shop Manager** and **Customer** roles.
6. Imports Indonesian regions for addresses and shipping zones (it asks; `--no-regions` skips it).
7. With `--templates`, publishes the storefront templates. With `--starter`, publishes the starter theme.
8. With `--demo`, adds the demo store (the starter store with `--starter`).
9. Prints the next steps.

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

## Check the setup

```bash
php artisan commerce:doctor
```

It runs the same health checks as the dashboard (payments, shipping, mail, queue, scheduler,
regions, full-page cache) and fails when something is broken.
