# Sunrice Commerce

An e-commerce package for [Sunrice CMS](https://github.com/Digital-Citra-Kreatif/sunrice-cms): catalog (simple, variable, bundle, physical, digital products), cart and checkout, orders, payments (bank transfer with confirmation, QRIS, COD, gateway packages), shipping (zones, Indonesian regions), promotions (pricing rules, flash sales, vouchers), customer accounts (built on [`sunrice/account`](https://github.com/Digital-Citra-Kreatif/sunrice-account): password, emailed codes, Google), invoices and packing slips, store analytics and MCP tools — with every feature switchable from Settings → Store.

## Quick start

In a Laravel 13 app:

```bash
composer require sunrice/commerce:^0.6
php artisan sunrice:install --plugins   # the Sunrice panel with the Accounts and Commerce plugins, and the migrations
php artisan account:install             # customer accounts (sunrice/account, installed with commerce)
php artisan commerce:install --demo     # the store, with Commerce's small demo
php artisan sunrice:make-admin          # your admin user
```

The panel provider (`app/Providers/AdminPanelProvider.php`) ends up with the three plugins; add the
Users screen that lists staff only:

```php
$panel->userResource(\Sunrice\Account\Admin\AccountUserResource::class)
    ->plugin(AccountPlugin::make())->plugin(CmsPlugin::make())->plugin(CommercePlugin::make());
```

Remove Laravel's welcome route from `routes/web.php` so the CMS homepage shows at `/`; the Shop is
at `/products` and the admin at `/admin`.

Every order belongs to a customer account. Visitors can browse and fill a cart freely, then sign
in or use the explicit signup form when they check out on a fresh store. See the
[storefront signup policy and its release prerequisite](docs/accounts.md#storefront-signup).

Then run the scheduler and a queue worker, set up mail, and open the admin → **Shop → Dashboard**:
a checklist leads you through the rest. Details in [docs/installation.md](docs/installation.md).

Commerce bundles no site theme. For a complete store (KAIN, Sela) install a starter from
[sunrice-commerce-starter](https://github.com/Digital-Citra-Kreatif/sunrice-commerce-starter) and run
`php artisan commerce:starter kain`: see [Starter themes](docs/installation.md#starter-themes).
Upgrading from 0.5? See [Upgrading from 0.5](docs/upgrading.md#upgrading-from-05).

Requirements are PHP 8.4+, Laravel 13, Sunrice Admin and CMS 0.8.1+,
`sunrice/account` 0.3.11+ (0.3) and SQLite, MySQL or PostgreSQL. The admin bundle is prebuilt.

## Documentation

| | |
| --- | --- |
| Setup | [Installation](docs/installation.md) · [Configuration](docs/configuration.md) · [Time zones](docs/time-zones.md) · [Upgrading](docs/upgrading.md) · [Commands](docs/commands.md) · [Security](docs/security.md) |
| Modules | [Features](docs/features.md) · [Catalog](docs/catalog.md) · [Pricing](docs/pricing.md) |
| Selling | [Checkout](docs/checkout.md) · [Orders](docs/orders.md) · [Payments](docs/payments.md) · [Shipping](docs/shipping.md) · [Addresses and map pins](docs/addresses.md) · [Regions](docs/regions.md) |
| Customers and output | [Accounts](docs/accounts.md) · [Emails](docs/emails.md) · [Marketing emails](docs/marketing.md) · [Documents](docs/documents.md) |
| Storefront | [Architecture](docs/storefront-architecture.md) · [Templates](docs/templates.md) · [Theming](docs/theming.md) · [SEO](docs/seo.md) · [Listing pagination](docs/listing-pagination.md) · [List view](docs/listing-list-view.md) · [Error pages](docs/error-pages.md) · [Dialogs](docs/dialogs.md) · [Performance](docs/performance.md) · [Blade components](docs/blade-components.md) · [Helpers](docs/helpers.md) · [Interface audit](docs/interface-audit.md) |
| Insights and integrations | [Analytics](docs/analytics.md) · [Tracking (GA4, GTM, Meta)](docs/tracking.md) · [AI agents](docs/ai-agents.md) · [Webhooks](docs/webhooks.md) |
| Extending | [Extending](docs/extending.md) · [Building an extension package](docs/extension-package.md) · [Testing concurrency](docs/testing-concurrency.md) · [Browser tests](docs/testing-e2e.md) |

## Design documents

| Document | Purpose |
| --- | --- |
| [SPEC.md](SPEC.md) | Behaviour: what the store does |
| [ARCHITECTURE.md](ARCHITECTURE.md) | Design: modules, data model, pipelines, contracts, upstream CMS changes |
| [EXECUTION_PLAN.md](EXECUTION_PLAN.md) | Ordered tasks with dependencies and done criteria |
| [AGENTS.md](AGENTS.md) | Rules for contributors and AI agents |
| [CHANGELOG.md](CHANGELOG.md) | Changes per release |

## License

MIT.

### Monitor and recover database queues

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
