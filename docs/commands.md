# Commands

| Command | What it does | Scheduled |
| --- | --- | --- |
| [`commerce:install`](#commerceinstall) | Sets up the store | — |
| [`commerce:starter`](#commercestarter) | Lists installed starter packages or runs their importers | — |
| [`commerce:doctor`](#commercedoctor) | Checks the setup | — |
| [`commerce:tick`](#commercetick) | Every-minute work | every minute |
| [`commerce:prune`](#commerceprune) | Clean-up | daily |
| [`commerce:stats`](#commercestats) | Recomputes daily statistics | daily at 00:20 |
| [`commerce:scaffold`](#commercescaffold) | Creates the store structure in Sunrice | — |
| [`commerce:sync-products`](#commercesync-products) | Projects product entries into the commerce tables | — |
| [`commerce:regions:import`](#commerceregionsimport) | Imports Indonesian regions | — |
| [`commerce:seed-roles`](#commerceseed-roles) | Creates or updates the store roles | — |
| [`commerce:publish-assets`](#commercepublish-assets) | Publishes the admin bundle | — |
| [`commerce:overrides`](#commerceoverrides) | Lists the app's copies of Commerce templates and flags outdated ones | — |
| [`commerce:voucher-codes`](#commercevoucher-codes) | Generates a voucher's single-use codes and exports them as CSV | — |

The scheduled commands are registered for you; run Laravel's scheduler every minute
([installation.md](installation.md#run-the-scheduler-and-a-queue-worker)).

## commerce:install

```bash
php artisan commerce:install [--templates] [--demo] [--no-regions] [--regions=district] [--force]
```

Publishes the config and assets, migrates, scaffolds the store, syncs permissions and roles,
imports regions and prints the next steps. Safe to run again. It needs `CommercePlugin` on the
app's Sunrice panel (`php artisan sunrice:install --plugins`) and stops with instructions without it.
On a fresh store it also publishes the [storefront signup policy](accounts.md#storefront-signup).

| Option | |
| --- | --- |
| `--templates` | Also publish the storefront templates (to `resources/views/cms` and `resources/views/commerce`) and the theme (to `public/commerce-theme`) |
| `--starter` | Removed in 0.6. Stops before installing anything and explains that starter themes live in sunrice-commerce-starter: run `commerce:starter kain` once that package is installed ([upgrading](upgrading.md#the-bundled-starter-theme-moved-out)) |
| `--demo` | Add the demo store (once) ([installation.md](installation.md#install)) |
| `--no-regions` | Don't import regions (it asks otherwise; non-interactive runs import) |
| `--regions=` | How deep: `province`, `city`, `district` (default) or `village` |
| `--force` | Overwrite the published config and templates |

## commerce:starter

See the [storefront architecture](storefront-architecture.md#starter-packages-and-imports) for the package ownership and import contract.

```bash
php artisan commerce:starter --list
php artisan commerce:starter kain --dry-run
php artisan commerce:starter kain
```

`commerce:starter` with no arguments also lists the slugs registered by installed packages.
`sunrice-commerce:starter` is an alias. Install a starter package with Composer in the host app
first: KAIN and Sela are in `digital-citra-kreatif/sunrice-commerce-starter`, installed from its Git
repository ([Starter themes](installation.md#starter-themes)). While KAIN or Sela isn't registered,
the listing and an unknown `kain` or `sela` slug print where to get them.

The command runs the registered importer and returns its exit code. An unknown slug or unavailable
importer exits with an error. Pass `--dry-run` to preview and `--demo` to opt in to demo data
when the package's prerequisites are met. The importer owns its activation steps
(`KAIN_STOREFRONT=true` or `SELA_STOREFRONT=true`) and demo checks; use a disposable local or
testing app for demo data, and preview it first with
`php artisan commerce:starter kain --demo --dry-run`.

### Register a starter package

In the package's Laravel service provider, register the importer command and map its exact Artisan
name to a slug. Laravel package discovery can load the service provider.

```php
use Sunrice\Commerce\Starters\StarterRegistry;

public function boot(): void
{
    if ($this->app->runningInConsole()) {
        $this->commands([ImportStarterCommand::class]);

        $this->app->make(StarterRegistry::class)->register('sample-shop', 'sample-shop:import');
    }
}
```

Slugs start with a lowercase ASCII letter and use lowercase ASCII letters, digits and single
hyphens between segments. Register each slug once. Invalid or duplicate slugs throw
`InvalidArgumentException`. The importer must run with no required arguments and accept boolean
`--dry-run` and `--demo` options. Commerce forwards those flags when supplied. The importer
owns the preview, demo checks, and any activation steps.

## commerce:doctor

Runs the store's health checks (the dashboard's "Needs attention" card) and prints each result.
Exits with an error when a check fails, so you can use it in deploy scripts.

## commerce:tick

The every-minute work: unpaid orders and quotes expire, unpaid gateway payments are asked about
again in case their webhook was missed ([payments.md](payments.md#missed-notifications)), flash
sales start and end, open shipments are tracked (courier extensions), and the scheduler and queue
heartbeats are recorded. Extensions add steps with `Commerce::onTick()`. A failing step is reported
and the others still run.

**After an outage** (the cron or the queue worker stopped for a while), the next run catches up,
once:

- expiries, payment re-checks, reminders and stock alerts look for everything due up to now, not
  only for what became due in the last minute;
- each flash sale keeps when its start and end were handled (`start_handled_at`, `end_handled_at`),
  so a start or end missed during the outage (even with a `cache:clear` in between) still refreshes
  listing prices and fires `FlashSaleStarted` / `FlashSaleEnded` exactly once; a sale whose start
  and end both passed gets both;
- the queue heartbeat is unique (one waiting at a time), so a stopped worker doesn't come back to a
  heartbeat a minute; automations are unique too;
- a scheduled marketing campaign reached at most `marketing.late_grace_minutes` (60) late is sent; later
  than that it is **not** sent but marked *Missed*, staff get the *Campaign not sent* email and a
  dashboard to-do, and can Send now or reschedule it ([marketing.md](marketing.md#late-and-missed-campaigns));
  the same check runs when a stopped queue worker reaches the campaign late;
- emails about a moment that passed during the outage are dropped by the worker: a flash sale's
  "it has started" reminder after the sale ended, a points-expiry reminder after the points expired,
  a balance reminder once the balance was paid or is overdue.

`commerce:doctor` (and the dashboard) say when the scheduler or the queue worker has stopped.

## commerce:prune

Daily clean-up: abandoned carts (`cart.prune_days`), unattached uploads, old payment proofs
(`payments.proof_retention_days`), IP addresses (`privacy.ip_retention_days`) and days of the search
log older than `analytics.search_log.keep_days` ([analytics.md](analytics.md#searches)). Extensions add
steps with `Commerce::onPrune()`.

## commerce:voucher-codes

```bash
php artisan commerce:voucher-codes FURNI-VIP 100 [--prefix=WA] [--csv=storage/app/furni-vip.csv]
```

Adds single-use codes to the voucher with that code (or id) and switches it to "Single-use codes" (How shoppers get it);
with a count of 0 it only reports the batch. `--csv` writes the whole batch: code, a link that
applies it, status, order and when it was used. See [pricing.md](pricing.md#limits).

## commerce:stats

```bash
php artisan commerce:stats [--rebuild] [--from=2026-01-01]
```

Recomputes the daily sales statistics. Without options it redoes yesterday and today (the nightly
run). `--rebuild` recomputes from the first order; `--from` from a date. Views and clicks are
counters and are kept. See [analytics.md](analytics.md).

## commerce:scaffold

```bash
php artisan commerce:scaffold [--dry-run] [--force]
```

Creates or updates the store structure in Sunrice: the products collection and blueprint, product
categories, tags and brands, the inquiry form, legal pages (when a `pages` collection exists) and
the `shop` menu. Items changed in the admin are reported and left alone unless you pass `--force`;
`--dry-run` reports without saving.

## commerce:sync-products

```bash
php artisan commerce:sync-products [--entry=12 --entry=13] [--force]
```

Projects product entries into the commerce tables (products, variants, options, prices, stock). It
runs automatically when a product is published; use it after importing entries directly or to
repair. `--force` re-projects unchanged entries.

## commerce:regions:import

```bash
php artisan commerce:regions:import [--level=district]
```

Imports the bundled Indonesian regions (Kemendagri codes) down to `province`, `city`, `district` or
`village`. Running it again updates names; regions no longer in the data become inactive (saved
addresses keep them). See [regions.md](regions.md).

## commerce:seed-roles

Creates the **Shop Manager** and **Customer** roles and gives Shop Manager (and Sunrice's
Administrator) every store permission, including ones added by an upgrade or by new attribute
taxonomies. It only adds: permissions you gave these roles in the admin stay, but ones you took
away are given back, so build custom roles for narrower access.

## commerce:publish-assets

Copies the prebuilt admin bundle to `public/vendor/commerce/admin` and the fallback storefront
theme to `public/vendor/commerce/theme` (with `.gz` copies for servers that serve precompressed
files). Run it after every upgrade ([upgrading.md](upgrading.md)).

Sunrice's `php artisan sunrice:assets`, which Sunrice CMS deploy scripts run, publishes the admin
bundle to the same folder and refreshes the storefront theme too, so either command is enough.
`sunrice:assets` empties `public/vendor/commerce/admin` before copying; it never touches
`public/vendor/commerce/theme`. The two commands and `vendor:publish --tag=laravel-assets` can run
in any order. See [Deploying](installation.md#deploying).

## commerce:overrides

```bash
php artisan commerce:overrides [--json] [--strict]
php artisan commerce:overrides --mark [<path>...]
```

Lists every copy of a Commerce template in the app (`resources/views/commerce/…`, the product,
shop and term CMS templates, `public/commerce-theme/…` and `resources/views/vendor/commerce/…`) with
a status: `identical`, `customized`, `outdated` (the package changed the file since it was copied),
`untracked` (no record of what it was copied from) or `custom` (no package file at that path).
Publishing records each copied file's hash and the Commerce version in
`resources/commerce-overrides.json`; commit it with the templates. See
[tracking copied templates](theming.md#tracking-copied-templates).

| Option | |
| --- | --- |
| `--json` | Print `commerce_version`, `manifest`, `overrides` (`path`, `package`, `status`, `recorded_version`) and `counts` as JSON |
| `--strict` | Exit with status 1 when a copy is `outdated`, for CI |
| `--mark` | Record the package files as they are now for the given paths, or for every `outdated` and `untracked` copy without paths. Run it after merging the package's changes into a copy |

Run it after every upgrade ([upgrading.md](upgrading.md#published-templates)).

## Load testing the package

For developing commerce itself (not for stores): the workbench has a large-store seeder,
`Workbench\Database\Seeders\LoadTestSeeder`. On top of the demo store it adds 2,000 products
(simple, variable with up to three attribute options and 100 variants, digital and bundles, every
tenth with a very long name), categories four levels deep, 150 brands, tags, 300 vouchers, flash
sales (one running), 30 pricing rules, 5,000 customers with addresses, 20,000 orders over the past
year in every status (with payments, shipments, events and voucher discounts; a few with 50–200
lines) and a year of product view counters, plus the customer account `customer@example.com` /
`password`. Catalog and promotions go through the same actions as the admin; customers and orders
are bulk inserted. Scale it with `LOADTEST_PRODUCTS`, `LOADTEST_ORDERS`, `LOADTEST_CUSTOMERS` and
`LOADTEST_SEED`:

```bash
vendor/bin/testbench workbench:build
LOADTEST_ORDERS=20000 vendor/bin/testbench db:seed --class='Workbench\Database\Seeders\LoadTestSeeder'
vendor/bin/testbench commerce:stats --rebuild
```

Seeding time and database size vary with the database and machine. Start with smaller
`LOADTEST_*` counts for a quick run. Point the workbench at PostgreSQL or MySQL with the usual
`DB_*` variables in the environment.

## `commerce:queue-status`


Run `php artisan commerce:doctor` for the worker and scheduler heartbeats.
For each database queue, also poll
`php artisan commerce:queue-status --connection=database --queue=default --max-wait=600`.
This reads the configured jobs and failed jobs tables for the whole queue, including other plugins.
It reports ready count, oldest wait since availability in seconds, expired reservations
and retained failures. Exit 1 indicates a wait at or above the limit, an expired
reservation or a recorded failure. Treat any nonzero exit as requiring inspection.
Delayed jobs do not count until due. A healthy sample cannot prove workers are running.
Database failure logging is required. Use the queue backend's monitor for Redis.

On alert, inspect worker logs and `php artisan queue:failed` privately. Check the
worker's queue name and timeout against retry_after. Before retrying, reconcile
payments, bookings and notifications with provider records. A timeout can follow
a successful delivery. Fix the cause, retry only a confirmed safe job with
`php artisan queue:retry <id>`, and verify its outcome and the next sample.
Do not bulk replay or flush the failure history to silence an alert.
