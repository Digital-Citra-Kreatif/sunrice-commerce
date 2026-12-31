# Dashboard and analytics

Shop → Dashboard shows how the store is doing and what needs doing. Shop → Reports goes into the
detail. Figures come from daily statistics tables, so they stay fast with years of orders. Analytics
is the `analytics` feature (on by default); see [features.md](features.md).

## Contents

- [The dashboard](#the-dashboard)
- [Definitions](#definitions)
- [The statistics tables](#the-statistics-tables)
- [Views and clicks](#views-and-clicks)
- [Searches](#searches)
- [Rebuilding statistics](#rebuilding-statistics)
- [Timezone](#timezone)
- [Reports](#reports)
- [Permissions](#permissions)
- [The Store widgets on Sunrice's dashboard](#the-store-widgets-on-sunrices-dashboard)

## The dashboard

**Shop → Dashboard** (`/cms/commerce`) needs `commerce.dashboard.view`. From top to bottom:

**Setup checklist.** Steps with a link to where each is done, ticked off as you go, shown until all
are done: the store details (name and email), the store address, products, a payment method, shipping,
the terms page for checkout and a test order. Steps of switched-off modules are left out.

**Health.** Warnings about things that stop the store working, each with how to fix it. The same
checks run in `php artisan commerce:doctor` ([commands.md](commands.md)):

| Check | Warns when |
| --- | --- |
| Email | The mailer is `log` or `array`, so emails reach nobody |
| Queue worker | The queue is `sync`, or no queued job ran in the last 10 minutes |
| Scheduler | `commerce:tick` hasn't run in the last 5 minutes |
| Full-page cache | Sunrice's full-page cache is on |
| Ordering | The online store has no active payment method, WhatsApp mode has no number, or there are products to ship but no active shipping method (errors) |
| Products and regions | Product data couldn't be synced, regions aren't imported, or checkout asks for the village without village data |

Extensions add checks with `Commerce::registerHealthCheck()` ([extending.md](extending.md#dashboard-widgets-reports-and-health-checks)).

**Figures** for today, this week (Monday to today), the last 7 days (default) or the last 30 days,
each against the period just before it (the change in percent; this week against the same days of
last week):

| Figure | |
| --- | --- |
| Total sales | What customers paid, less refunds |
| Orders | Orders counted as sales |
| Average order value | Net sales ÷ orders |
| Items sold | Units in those orders |
| New customers | Customers whose first counted order falls in the period |

**Sales chart.** Total sales per day, with the previous period as a second line. "Today" shows the
last 7 days, since one day is one point.

**Top products.** The 5 products with the most revenue in the period, refunded items left out.

**Top searches with no results.** The 5 searches of the period that found no product, most searched
first, each with Open search (the storefront search in a new tab) and View all (Reports → Searches →
Searched but not found). Shown while the [search log](#searches) is on.

**To do**, each linking to a filtered list and shown only when there is something to do and you have
the permission:

| To do | Module | Permission |
| --- | --- | --- |
| Payment confirmations to verify | `manual_payments` | `commerce.payments.verify` |
| Orders to ship (Processing, not fully shipped) | `orders` | `commerce.orders.view` |
| Quote requests to answer | `orders` | `commerce.quotes.respond` |
| Variants low on stock | `inventory` | `commerce.inventory.view` |

**Recent orders.** The 5 latest orders (with `commerce.orders.view`).

Figures, the chart and top products need `analytics`; while it is off the dashboard keeps the
checklist, health, to-dos and recent orders. Figures and lists load after the page shows.
Extensions add figures, to-dos and widgets (see [extending.md](extending.md#dashboard-widgets-reports-and-health-checks)).

## Definitions

An order **counts as a sale** when it is an order (not a quote), was placed, isn't trashed, isn't
Cancelled or Failed, and is either paid (fully or partly refunded included) or Processing or
Completed (for example cash on delivery). It counts on the day it was **placed**.

| Figure | Is |
| --- | --- |
| Gross sales | The orders' subtotals: item totals before order-level discounts |
| Discounts | The orders' discount totals |
| Refunds | Completed refunds of counted orders for goods, on the day each refund was made (an order's refunds count for goods first, up to its subtotal less discounts; shipping, fees and the unique code given back come off Total sales only) |
| Net sales | Gross − discounts − refunds (a whole order refunded brings it to zero, not below) |
| Shipping, Taxes, Fees | The orders' shipping, tax and fee totals |
| Total sales | The orders' totals − refunds: what customers paid. Taxes included in prices aren't added again |
| Average order value | Net sales ÷ orders (in the period's totals) |
| Items sold | Units of the orders' lines (a bundle counts once per set) |
| New / returning customers | A customer is new on the day of their first counted order, returning on later ones |
| Product units and revenue | Each product's units and line totals (after the line's share of discounts), less refunded items: a line of 4 with 1 refunded counts 3 units and ¾ of its total, on the day the order was placed |
| In bundles | Units of a product sold as a piece of a bundle (a dining set of 1 table and 6 chairs sells 6 chairs), less refunded sets. Not in the product's own units or revenue: the money is the bundle's |

Cancelled and failed orders, quotes and trashed orders never count, nor do their refunds. A refund on
an order placed last month lowers today's net sales, not last month's.

All amounts are integers in the currency's smallest unit.

## The statistics tables

| Table | One row per | Columns |
| --- | --- | --- |
| `commerce_stats_daily` | Day | `orders`, `items_sold`, `gross_sales`, `discounts`, `refunds`, `net_sales`, `shipping`, `taxes`, `fees`, `total_sales`, `new_customers`, `returning_customers`, `quotes_requested`, `carts_created`, `checkouts_started` |
| `commerce_product_stats_daily` | Day and product | `units_sold`, `revenue`, `bundle_units`, `views`, `add_to_carts`, `cta_whatsapp`, `cta_external`, `cta_inquiry` |

Columns come in two kinds:

- **Recomputed from orders and refunds** (`Analytics\StatsRecorder`): everything about sales —
  orders, items, gross, discounts, refunds, net, shipping, taxes, fees, total, new and returning
  customers, quotes requested, and each product's units sold, revenue and units in bundles. Recomputing a day is
  idempotent: running it twice, or late, gives the same row.
- **Counted as they happen** (`Analytics\StatsTracking`): carts created, checkouts started, and each
  product's views, add-to-carts and call-to-action clicks. These can't be recomputed, so rebuilding
  keeps them.

When an order is placed, paid, changes status, is edited or refunded, and when a quote is requested,
a queued job (`Analytics\Jobs\RecomputeStatsDay`, once per day however many orders change) recomputes
the day it was placed and the days of its refunds. The nightly run catches anything missed.

```php
use Sunrice\Commerce\Analytics\Period;
use Sunrice\Commerce\Analytics\Stats;

$totals = app(Stats::class)->totals('2026-10-01', '2026-10-31');   // ['net_sales' => …, 'aov' => …]
$series = app(Stats::class)->series(Period::preset('30d'), ['net_sales', 'orders']);
```

## Views and clicks

Counted per product per day, with no personal data (no IP address, no cookie, no visitor id):

| Event | Counted when |
| --- | --- |
| View | A product page is served: `GET`, status 200, not a preview. Counted after the response is sent |
| Add to cart | An item is added to a cart |
| WhatsApp, external link, inquiry click | The customer follows a call-to-action. Buttons go through `/go/{type}/{entry}`, which counts the click and redirects to the product's own target |
| Cart created, checkout started | Per day, not per product |

Not counted:

- requests whose user agent is empty or contains one of `analytics.bot_user_agents` (`bot`, `crawl`,
  `spider`, `slurp`, `facebookexternalhit`, `preview`, `curl`, `wget`, `python`, `headless`);
- staff: visitors signed in to the admin with `sunrice.access`;
- Sunrice previews.

Switch off product page views with `analytics.track_views`:

```php
// config/commerce.php
'analytics' => [
    'track_views' => false,
    'bot_user_agents' => ['bot', 'crawl', 'spider', /* … */],
],
```

A stored store setting `analytics.track_views` wins over the config key. Clicks, add-to-carts and
carts are counted while `analytics` is on.

## External analytics

Set up GA4, Google Tag Manager or Meta Pixel in the host app or an extension. The storefront
theme (`commerce.js`) dispatches `commerce:cart` and `commerce:cart-updated` on `document` when the add-to-cart
AJAX response includes a cart count. The cart snapshot is in `event.detail`. A rejected add can
also return a cart snapshot. Use `Cart\Events\CartItemAdded` on the server to measure successful
adds, including standard form submissions.

| Measure | Backend event |
| --- | --- |
| Cart item successfully added | `Cart\Events\CartItemAdded` |
| Checkout started | `Checkout\Events\CheckoutStarted` |
| Order placed | `Orders\Events\OrderPlaced` |
| Payment fully confirmed | `Orders\Events\OrderPaid` |

The thank-you page renders the order details. Register purchases from the event that matches
the metric and use the order ID to deduplicate delivery. For example, a bank transfer order can
be placed before the store confirms payment. See [Events](extending.md#events) for the event
payloads, or [Swappable services](extending.md#swappable-services) to forward storefront counters
via `Contracts\Tracking`.

## Searches

What shoppers search for in the shop, so the store can see what they look for and what it doesn't
have. **Reports → Searches** lists the top searches and, under **Searched but not found**, the
searches that found no product, most searched first; the dashboard shows the 5 searches with no
results of its period (**Top searches with no results**).

**What counts as a search**

| Search | Counted when |
| --- | --- |
| Search page | A search results page is served: the site's search page (`/search?q=`) or a product listing with `?q=`, `GET`, status 200. Only a plain search: `?q=` and nothing else (campaign tags like `utm_source` aside). Filtering, sorting, paging or loading more of a search doesn't count it again. Written after the response is sent |
| Live search | The list under a search box (the [live search](theming.md#live-search-count)), once per search, with the term the shopper stopped on: when they open one of its products, move on to a different search, or leave the page or tab. Refining the term (`rat` → `ratt` → `rattan`) counts only the last one; submitting the box leaves it to the search page, which counts it. Shorter than `storefront.live_search_min_chars`: not counted |

`commerce.js` sends live searches and clicks with a small beacon (`navigator.sendBeacon`, `POST
commerce/api/search-log`) after the shopper is done, so typing and page loads don't wait for it and
cached pages stay cached. The server works out the result count itself; the request answers `204` and
the row is written after the response.

**What is stored** (`commerce_search_terms_daily`), one row per day, language and term:

| Column | |
| --- | --- |
| `date` | The store's local date ([Timezone](#timezone)) |
| `locale` | The storefront language the search was made in |
| `term` | The search, normalised: lower case, trimmed, runs of spaces as one, control characters removed, cut to `analytics.search_log.max_term_length` characters (80) |
| `searches` | Searches of the term that day |
| `empty_searches` | Those that found no product |
| `clicks` | Searches after which the shopper opened a result (at most one per search): a product of the live list, or the first result link opened on a search page (links in product cards, `[data-commerce-products-grid]`, `[data-commerce-search-results]` and Sunrice's search results) |
| `results` | Products the day's latest search of the term found |
| `last_searched_at` | When it was last searched |

No IP address, account, cookie, session or visitor id is kept, and the table grows with the different
terms per day, not with the number of searches. Bots, staff and previews aren't counted (the same
rules as [views and clicks](#views-and-clicks)). `commerce:prune` (daily) deletes days older than
`analytics.search_log.keep_days` (365).

```php
// config/commerce.php
'analytics' => [
    'search_log' => [
        'enabled' => true,          // COMMERCE_SEARCH_LOG
        'keep_days' => 365,         // COMMERCE_SEARCH_LOG_KEEP_DAYS
        'max_term_length' => 80,    // characters kept of a search (100 at most)
    ],
],
```

Record a search from your own code (an app search page, an import) with the same rules:

```php
use Sunrice\Commerce\Analytics\SearchLog;

app(SearchLog::class)->record('Kursi Rotan', 'id', results: 0);   // stored as "kursi rotan"
SearchLog::normalize('  Meja   LIPAT ');                         // "meja lipat"
```

Themes that list search results in their own markup mark the list with `data-commerce-search-results`
so a click on a result counts.

## Rebuilding statistics

```bash
php artisan commerce:stats                     # yesterday and today, plus older days whose orders changed since (the nightly run)
php artisan commerce:stats --from=2026-01-01   # from a date to today
php artisan commerce:stats --rebuild           # from the first order (created or placed) to today
```

The nightly run is scheduled at 00:20 for you; run Laravel's scheduler every minute
([installation.md](installation.md#run-the-scheduler-and-a-queue-worker)). Rebuild after importing
orders, after changing the timezone, or if the queue was down for a while. Views and clicks are
kept.

## Timezone

Days are the store's local dates: `commerce.timezone` (`COMMERCE_TIMEZONE`, else `app.timezone`;
0.6.57). Stored times stay in `app.timezone`, so a store on Asia/Jakarta with UTC storage still
splits days at midnight WIB: an order at 23:30 WIB counts on that day, one at 00:30 WIB on the next,
"today" on the dashboard is today in Jakarta, and a report from `2026-10-01` to `2026-10-31` covers
those WIB days. The nightly `commerce:stats` run is at 00:20 store time. After changing the zone, run
`php artisan commerce:stats --rebuild`. See [Time zones](time-zones.md).

## Reports

**Shop → Reports** (`/cms/commerce/reports`) needs `analytics` and `commerce.reports.view`.

| Report | Key | Shows | Needs |
| --- | --- | --- | --- |
| Sales over time | `sales` | Orders, items, gross, discounts, refunds, net, shipping, taxes, fees and total per day, week or month; a chart of net and total | — |
| Products | `products` | Units sold, units in bundles (when the period has bundle sales), revenue, views, add-to-carts and conversion per product; refunded items left out | — |
| Categories | `categories` | Products, units, revenue, views and conversion per category | — |
| Brands | `brands` | The same per brand | `brands` |
| Promotions | `promotions` | Every deal side by side, most sales first: voucher codes, automatic discounts, flash sales, bulk prices (product tiers and pricing rules), bundles and loyalty points, with orders, units, discount given and sales; orders with a promotion and their share of all orders | — |
| Vouchers | `vouchers` | Orders, discount given and revenue per voucher, automatic discounts included | `vouchers` |
| Customers | `customers` | Customers who ordered (each once), new, returning and the share who ordered more than once; new and returning per day; the top 100 customers by amount spent after refunds | — |
| Stock | `stock` | Tracked variants low or out of stock now, the least left first, with units sold in the last 30 days (bundle pieces included), shoppers waiting for a back-in-stock email and, when costs are entered, the stock value at cost | `inventory` |
| Calls to action | `ctas` | WhatsApp, shop link and inquiry clicks per product, with the click rate | — |
| Searches | `searches` | Two views (`view`): **Top searches** (`top`) — each term's searches, searches that found nothing, the products its latest search found, searches with a click, click rate and when it was last searched; **Searched but not found** (`not_found`) — terms that found nothing, most searched without results first. Each row opens the same search on the storefront (Open search). Summary: searches, different terms, searches that found nothing (count and share) and searches with a click; a chart of searches per day | — |

Conversion is units sold per 100 product page views; the click rate is clicks per 100 views.

In Promotions, **sales** are what the promotion's orders paid for order-level deals (vouchers,
automatic discounts, points) and what its items brought in for item-level deals (flash sales, bulk
prices, bundles); **discount given** is the order discount, or the difference with the regular price
for item-level deals. One order can use several deals, so the rows don't add up to total sales.

Every report except Stock (which is about now) takes:

| Option | Query | Values |
| --- | --- | --- |
| Date range | `period` or `from` and `to` (`Y-m-d`) | Today, this week, last week, last 7, 30 (default) or 90 days, this month, last month, this year, or any range |
| Comparison | `compare` | `previous` (default), `year` (the same dates a year earlier), `none` |

`previous` compares with the period just before: the same number of days before for rolling ranges
and custom dates; for calendar presets the calendar period before — this week so far with the same
days of last week, this month so far with the same days of last month (1–6 December with 1–6
November), last month with the month before, this year so far with the same dates last year. Weeks
start on Monday.
| Interval | `interval` | `day`, `week`, `month`; by default day up to 31 days, week up to 92, month above |

Summary figures show the change against the comparison period. The URL keeps the options, so a
report can be bookmarked or shared with a colleague.

**Drill-down**: rows link to the detail where there is one: a sales row to the orders of that day,
week or month; a product to its entry editor; a voucher to its edit page; a customer to their page; a
stock row to Inventory.

A report with views (Searches) shows them as tabs and keeps the view in the address (`view=not_found`).

**CSV export** (with `commerce.reports.export`): the rows and the totals row, with column labels as
headers. The **View count** column (**Jumlah tayangan** in Indonesian) keeps the CSV header `Views`.
Money is in currency units, not the smallest unit: 150000 stays `150000` in rupiah, and
becomes `1500` in a currency with two decimals. The file is named after the report and range, for example
`sales-2026-10-01-2026-10-31.csv`; a view other than the first adds its name
(`searches-not-found-2026-10-01-2026-10-31.csv`).

AI agents run the same reports with `commerce_sales_report` ([ai-agents.md](ai-agents.md)). Extensions add
their own with `Commerce::registerReport()` ([extending.md](extending.md#dashboard-widgets-reports-and-health-checks)).

## Permissions

| Permission | |
| --- | --- |
| `commerce.dashboard.view` | Shop → Dashboard |
| `commerce.reports.view` | Shop → Reports |
| `commerce.reports.export` | CSV export |

The to-dos and recent orders follow their own permissions (above). Shop Manager has all of them.

## The Store widgets on Sunrice's dashboard

Users with `commerce.dashboard.view` get two widgets on Sunrice's main admin dashboard (loaded together in one deferred request):

- **Today's sales** (`commerce.store`, shown while `analytics` is on): today's total sales in the store's timezone (`commerce.timezone`), compared honestly with yesterday (showing a neutral `Yesterday: …` while today is still below yesterday, and an upward percentage only once today passes a positive yesterday — never dividing by zero, while preserving negative refund-heavy totals), with today's order count and the last 7 days' sales underneath.
- **Store to-do** (`commerce.store-todo`): each non-zero action item from `DashboardCards::todo()` as its own linked row to the filtered admin list, ordered most urgent first (payment confirmations, orders to ship, quote requests, missed campaigns, extension items, then low-stock variants toned down as neutral). Zero-count items are hidden, permissions are checked per item, and an empty list shows a calm caught-up state.

Extensions adding entries with `DashboardCards::addTodo()` continue to appear in **Store to-do** and may optionally return `detail`, `tone` (`neutral`, `success`, `warning`, `danger`), and `priority` (lower comes first; default `50`, above low stock's `90`).
