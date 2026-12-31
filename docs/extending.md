# Extending Sunrice Commerce

Extension packages (gateways, couriers, loyalty, marketplaces…) plug into commerce from their own
Laravel service provider. Everything here is the public surface: it follows semantic
versioning, and before 1.0 a minor version (0.2, 0.3…) may change it, as `CHANGELOG.md` lists.
For a step-by-step walkthrough of a new package, see [extension-package.md](extension-package.md).

```php
use Sunrice\Commerce\Facades\Commerce;   // or app(\Sunrice\Commerce\Commerce::class)

class LoyaltyServiceProvider extends ServiceProvider
{
    public function boot(): void
    {
        Commerce::registerFeature(new Feature('loyalty', 'promotions', 'Loyalty points', 'Earn and spend points.', ['accounts']));
        Commerce::registerDiscountProvider(PointsDiscount::class);
        Commerce::registerAccountPage('points', 'Points', 'loyalty.points', 'loyalty');
        // …
    }
}
```

The workbench has three working references: `workbench/app/Commerce/FakeGateway.php`,
`FakeCourier.php` and `FakeLoyalty.php`, run end to end by `tests/Feature/Extensions`.

## Contents

- [Features](#features)
- [Settings sections](#settings-sections)
- [Pricing](#pricing): price candidates, discounts, shipping discounts, fees, stages
- [Payments](#payments)
- [Shipping](#shipping)
- [Cart lines](#cart-lines): meta on a line
- [Catalog filters](#catalog-filters): listings filtered your way
- [Line details](#line-details): what a line's meta means
- [Shipping origins](#shipping-origins): ship from a branch
- [Checkout](#checkout): fields, completions
- [Orders](#orders): numbering, panels
- [My Account pages](#my-account-pages)
- [Listing pagination](#listing-pagination): infinite scroll, Load more or pages, per listing
- [Storefront slots](#storefront-slots)
- [Dashboard widgets, reports and health checks](#dashboard-widgets-reports-and-health-checks)
- [Emails](#emails)
- [Marketing triggers](#marketing-triggers)
- [Scheduled work](#scheduled-work)
- [MCP tools](#mcp-tools)
- [Swappable services](#swappable-services)
- [Two people saving](#two-people-saving)
- [Admin JavaScript](#admin-javascript)
- [Admin languages](#admin-languages): the Shop admin in Indonesian
- [Events](#events)
- [Read helpers](#read-helpers)

## Features

Every module is a feature switch (Settings → Store → Features). Register yours so the store owner
can turn it off, and gate everything else you register on it (most `register*` methods take a
`$feature` argument).

```php
Commerce::registerFeature(new Feature(
    key: 'loyalty',
    group: 'promotions',          // catalog, selling, payments, shipping, promotions, customers, insights, integrations
    label: 'Loyalty points',
    description: 'Earn points on paid orders and spend them at checkout.',
    requires: ['accounts'],        // switched off with them; can't be on without them
));
Commerce::active('loyalty');       // also commerce_feature('loyalty'), @commerceFeature('loyalty')
```

Route middleware `commerce.feature:loyalty` returns 404 while the feature is off. `FeatureToggled`
is dispatched when it changes.

## Settings sections

A section on Settings → Store, stored under its key in the store settings and validated by its
fields (Sunrice field definitions, plus `commerce_money`, `commerce_region`, `commerce_targets`,
`commerce_datetime_range`, `commerce_choices`).

`commerce_choices` stores a list of strings picked from a searchable dropdown. `config.options`
lists them (`[{value, label}]` or strings), or `config.source` fills them when the form is drawn
(`countries`, `provinces`, `id_regions` (provinces, then cities and regencies), `shipping_types`,
`payment_methods`, `roles`). Values not in the list can be added as
typed unless `creatable` is `false`; `uppercase` stores them in capitals. A comma-separated string
is read as its parts.

Pickers show names, never stored codes. Sources name payment methods by the store's own titles
("Cash on delivery"), shipping kinds by the store's methods of that kind ("Store pickup"; the kind,
e.g. "Local pickup", as a muted hint), roles as people read them ("Shop manager" for
`shop-manager`) and places without their codes. An option may carry a `hint` (`[{value, label,
hint}]`), shown muted beside the name; `Admin\PickerOptions::distinct($options)` adds the value
as the hint only where two labels read the same. Build your own options the same way:

```php
use Sunrice\Commerce\Admin\PickerOptions;

['handle' => 'roles', 'type' => 'select', 'label' => 'Roles', 'config' => ['options' => PickerOptions::roles(), 'multiple' => true]],
['handle' => 'methods', 'type' => 'commerce_choices', 'label' => 'Payment methods', 'config' => ['source' => 'payment_methods', 'creatable' => false]],
```

`commerce_datetime_range` stores `{start, end}` as ISO 8601 moments in the storage zone (`app.timezone`).
The admin input shows and takes the store's wall-clock time (`commerce.timezone`), whatever the
device's zone, and says which zone it is ("Starts (WIB)", "Store time: WIB (Asia/Jakarta)"); a value
sent without an offset is read in that zone, one with an offset is that moment. Panel pages get the
zone as the shared `commerce.timezone` and `commerce.timezone_label` props. See [Time zones](time-zones.md).

Repeater fields in these forms (and in Commerce's own promotion forms) also read:

- `config.item_label`: what one row is called (`'tier'`): the button says "Add a tier", a new row "New
  tier", a filled row without a summary "Tier 2". Without it, the field's label is used.
- `config.default` on a row's field: the value a new row starts with (`'percent_off'`).
- `config.summary_prefix` / `config.summary_suffix` on a row's field: words around its value in the
  folded row ("From 10 units", "5%"). `commerce_money` values fold as money ("Rp 5.000.000").
- A row field's `condition` on a handle the row doesn't have reads the form around it, so a row can
  follow the form (a voucher's spend tiers show "Percent off" or "Amount off" by its discount).

```php
Commerce::registerSettingsSection(new SettingsSection(
    key: 'loyalty',
    label: 'Loyalty',
    fields: [['handle' => 'point_value', 'type' => 'commerce_money', 'label' => 'A point is worth', 'required' => true]],
    rules: ['point_value' => ['integer', 'min:1']],
    feature: 'loyalty',
    permission: 'commerce.settings.loyalty',  // default: commerce.settings.<key>
));
Commerce::settings()->get('loyalty.point_value', 100);
```

The form is drawn as the panel draws its forms. A field's `section` (a title) puts it in a card of
that name; fields without one come first. The CMS's `width` (25, 33, 50, 66, 75 or 100 percent) sets
fields side by side, and its `condition` shows a field only while another has a value. A hidden
field's own rules don't apply, so `required` holds only while the field shows:

```php
['handle' => 'mode', 'type' => 'select', 'label' => 'Points from', 'section' => 'Earning', 'width' => 50, …],
['handle' => 'percent', 'type' => 'number', 'label' => 'Percent', 'section' => 'Earning', 'width' => 50,
    'condition' => ['field' => 'mode', 'operator' => 'equals', 'value' => 'percent']],
```

For a section that needs its own UI, register a React component with the same key (see
[Admin JavaScript](#admin-javascript)); it receives `section` and `form` (the values and the save
action) instead of the generated form.

## Pricing

One calculator prices carts, checkout, manual orders, quotes and edits. It runs stages in priority
order: lines 10, unit prices 20, subtotals 30, discounts 40, shipping 50, shipping discounts 60,
fees 70, taxes 80, totals 90. Amounts are integers in the currency's smallest unit.

| Register | Contract | Use for |
| --- | --- | --- |
| `registerPriceCandidateProvider($class, $order)` | `Pricing\Contracts\PriceCandidateProvider` — `candidates(CalcLine, CalculationState): iterable<PriceCandidate>` | Member prices, price lists. The lowest candidate wins. |
| `registerDiscountProvider($class)` | `Pricing\Contracts\DiscountProvider` — `priority()`, `apply(CalculationState)` | Points, gift cards, cashback. Add `Adjustment::DISCOUNT` with per-line allocations. |
| `registerShippingDiscountProvider($class)` | `Pricing\Contracts\ShippingDiscountProvider` — `apply(CalculationState)` | Shipping subsidies. Add `Adjustment::SHIPPING_DISCOUNT`. |
| `registerFeeProvider($class)` | `Pricing\Contracts\FeeProvider` — `apply(CalculationState)` | Gift wrap, insurance. Add `Adjustment::FEE`. |
| `registerCalculationStage($class, $priority)` | `Pricing\Contracts\CalculationStage` — `run(CalculationState)` | Anything else: rounding, extra data in `$state->data`. |

```php
$state->addAdjustment(new Adjustment(
    key: 'loyalty',
    type: Adjustment::DISCOUNT,
    label: 'Points',
    amount: 30000,                              // always positive; the type gives the direction
    source: ['type' => 'loyalty'],
    allocations: ['i12' => 20000, 'i13' => 10000], // line key => amount (discounts)
    meta: ['points' => 300],
));
```

**Reserving what you gave.** A provider that holds something back (points, a gift card balance)
also implements `Pricing\Contracts\ReservesDiscounts`:

- `commit(Order $order, CalculationState $state)` runs inside the order-placing transaction, after
  stock, flash sales and vouchers. Throw `Checkout\CheckoutRefused` to refuse the order (the balance
  was spent elsewhere).
- `release(Order $order)` runs once when the order is cancelled or expires unpaid.

Earning (points on `OrderPaid`) and reversing (on `OrderRefunded`) are your own listeners.

The calculation context (`$state->ctx`, a `PricingContext`) carries the customer, roles, channel
(`storefront`, `admin`, `quote`), destination, shipping rate, payment method and the time.

## Payments

```php
Commerce::registerPaymentMethod(MidtransSnap::class);
```

A method implements `Payments\Contracts\PaymentMethod` (extending `Payments\PaymentMethodBase`
gives settings, title, availability rules, fees and deadlines from the admin form):

| Method | |
| --- | --- |
| `static key()` | `midtrans_snap` |
| `label()`, `settingsSchema()`, `settingsRules()` | The admin form (Settings → Store → Payments) |
| `isAvailable(PaymentContext)`, `fee(PaymentContext)`, `deadline(Order)` | When it's offered, its fee, how long the customer has |
| `start(Order, Payment): PaymentStart` | `PaymentStart::redirect($url)`, `::embedded($view, $data)`, `::instructions($snapshot)` or `::paid($result)` |
| `instructionsView()` | The pay page partial for instructions |

A settings schema is a list of field definitions, the CMS's types plus commerce's own
(`commerce_money`, `commerce_region`, …), with `width` and `condition` as in the CMS. The admin draws
them as the rest of the panel does. A `section` key puts a field on a card of its own, and a folded
card sums up what it holds. A `group` is a small heading with its fields under it, and a
`repeater`'s rows fold to one line each. For text in each site language, use
`SchemaForm::perLanguage('title', 'Title', 'text', 120)`: it gives `{id: "…", en: "…"}`, drawn as
language tabs. Pass `requireMain: true` to require the main language's.

Optional contracts:

- `HandlesReturn::handleReturn(Request, Payment): PaymentResult` — the customer comes back;
- `HandlesWebhooks::parseWebhook(Request): WebhookEvent` — `POST /webhooks/{method}`, stateless; throw
  `InvalidWebhook` on a bad signature. Duplicates are ignored by event id;
- `SupportsRefunds::refund(Payment, int $amount, string $reason): RefundResult`;
- `SupportsCancel::cancel(Payment)`;
- `StartsCheckoutSession` — opens a hosted session before an order is placed. Implement
  `checkoutStatus(Payment)` and `cancelCheckoutSession(Payment)` so Commerce can safely resume
  either checkout or payment. See [Hosted checkout sessions](payments.md#hosted-checkout-sessions).
- `SupportsStatusCheck::check(Payment): PaymentResult` — asked once before an unpaid order
  expires, so a payment the webhook missed isn't lost;
- `AddsUniqueCode::uniqueCodeRange(): ?array` — a unique amount for bank transfers.

A redirect gateway can extend `Payments\Methods\GatewayMethod` instead, as
`sunrice/commerce-midtrans` and `sunrice/commerce-xendit` do. It gives a sandbox switch that names
which `.env` keys are set (never their values) and the webhook URL, per-language instructions, a
gateway page created once per payment and reused, `handleReturn()` through the status check, the
instructions partial with a "Continue to payment" link (also in the order email), and
`paidResult()`, which refuses an amount other than the payment's and notes it on the order's
timeline (once per amount). The package implements:

| Method | |
| --- | --- |
| `currencies()` | The currencies the gateway takes; the method is hidden for others |
| `configured()` | The keys for the current mode are set (and the SDK is installed) |
| `createPayment(Order, Payment, string $reference)` | Create the gateway page: `['url' => …, 'meta' => […]]` |
| `check(Payment)` | Ask the gateway for the payment's state |
| `parseWebhook(Request)` | Verify and map the notification |

Results are `PaymentResult::paid($amount, $reference)`, `failed()`, `pending()`, `expired()`,
`cancelled()`, `awaitingConfirmation()` or `refunded($amount)`. Only
`Payments\Actions\RecordPaymentResult` changes payment state; never update orders or payments
yourself.

## Shipping

```php
Commerce::registerShippingMethodType(BiteshipRates::class);
Commerce::registerCourier('jne', 'JNE', 'https://www.jne.co.id/tracking?awb={tracking}');
```

A type implements `Shipping\Contracts\ShippingMethodType`: `static key()`, `label()`,
`settingsSchema()`, `settingsRules()` and `rates(ShippingRequest, ShippingMethod): ShippingRate[]`.
The request has the origin and destination (`Support\Address`, with `country()` and region codes),
the package (`weight()`, `volumetricWeight()`, `quantity()`), the subtotal and whether it's cash on
delivery. Return `ShippingRate::for($method, $cost, $service, $label, $etd)`. Rates of extension
types are cached for ten minutes per request.

- `BooksShipments::book(Order, Shipment): BookingResult` is the contract for a carrier's pickup
  booking. The result contains the tracking number, an optional tracking URL and provider metadata.
  An extension can call it from its own booking workflow.
- `TracksShipments::track(Shipment): TrackingInfo` — `commerce:tick` checks open shipments with a
  tracking number at most once an hour; `TrackingInfo(..., delivered: true)` marks the parcel
  delivered (`ShipmentDelivered`).
- Bind `Shipping\Contracts\RouteDistance` to supply a driving distance provider for the
  [road distance method](shipping.md#provider-contract-and-local-verification). Return nonnegative
  integer meters from `meters(Address $origin, Address $destination)` and throw
  `Shipping\RouteDistanceUnavailable` when a route cannot be quoted.

## Cart lines

A cart line is a variant **and its meta**. A package can add a line with meta (a rental's dates, an
engraving) through `AddToCart`:

```php
app(AddToCart::class)->handle($variantId, 1, ['rental' => ['start' => '2026-12-01', 'end' => '2026-12-03']]);
```

- The same variant with the same meta (keys in any order) adds to that line; with other meta it's a
  new line. Lines without meta merge by variant, as before. `CartItem::lineKey($meta)` is the hash
  that tells them apart (`line_key`, `''` without meta).
- Stock and quantity rules count every line of the variant together.
- Signing in merges a guest line into the line with the same variant and meta.
- The meta reaches the calculation as `CalcLine->meta` and is kept on the order item as
  `meta.line`.
## Line details

Say what a line's meta means, in a few short lines shown under it in the cart, at checkout, on the
order page, in emails, on invoices and in the admin's order page:

```php
Commerce::describeLinesUsing(function (array $meta): array {
    if (! isset($meta['rental'])) {
        return [];   // not ours
    }

    return [__('rental.line', ['from' => …, 'to' => …, 'branch' => …])];
});
```

The closure gets a cart line's meta, or an order item's `meta.line`, and returns strings in the
current language. A describer that throws is reported and skipped. `OrderItem::details()` and
`LineDetails::for($meta)` read them.

## Shipping origins

Rates are quoted from the store address (Settings → Store → General) unless an extension names
another origin for the cart, such as the branch or warehouse that has the goods:

```php
Commerce::shippingOriginUsing(function (CalculationState $state): ?array {
    $branch = …;   // from the lines' meta, say

    return $branch ? ['name' => $branch->name, 'phone' => $branch->phone, 'line1' => $branch->address,
        'postal_code' => $branch->postal_code, 'country' => 'ID', 'latitude' => $branch->lat, 'longitude' => $branch->lng] : null;
});
```

The closure returns an `Address` (or its array), or null to leave it to the next resolver and then
the store. `ShippingRequest::$origin` is that address. A delivered order placed with one keeps it
in `meta.shipping_origin`, and `Order::shippingOrigin()` returns it (or the store address), so a
carrier books the pickup from where the rate was quoted. `Address` has `latitude` and `longitude`
for couriers that price by distance.
## Catalog filters

A filter of your own for product listings, search and their facet counts, read from the query
string:

```php
Commerce::registerCatalogFilter('available',
    fn (Request $request) => $request->filled('rent_from') ? [$request->query('rent_from'), $request->query('rent_to')] : null,
    fn (Builder $products, mixed $value) => $products->whereHas('variants', …),
);

ProductQuery::make()->filter('available', ['2026-12-01', '2026-12-03']);   // in code
```

`$read` returns the filter's value, or null when the request doesn't set it. `$apply` narrows the
products query (`Builder<Product>`). The value is part of `ProductQuery::state()`, so cached facet
counts are kept per value.

## Checkout

```php
// Extra fields (Sunrice field definitions) with a `section`: contact, shipping, extra.
Commerce::checkoutFieldsUsing(fn (CheckoutData $data, CalculationState $state) => [
    ['handle' => 'npwp', 'type' => 'text', 'label' => 'NPWP', 'section' => 'extra'],
]);

// Replace how a selling mode ends (order, quote, whatsapp) — e.g. send WhatsApp orders to Telegram.
Commerce::registerCheckoutCompletion(TelegramCompletion::class);
```

A completion implements `Checkout\Completion\CheckoutCompletion`: `static key()`, `orderType()`,
`requiresPayment()`, `initialStates(CalculationState, CheckoutData): OrderStates`,
`reservesStock()` and `afterPlaced(Order): CompletionResponse`. Field values are saved on the order
(`fields`).

## Orders

```php
Commerce::orderNumberUsing(fn (?Order $order) => 'TK-'.now()->format('ymd').'-'.Str::upper(Str::random(4)));

// A panel on the admin order page: data here, component in the admin bundle.
Commerce::registerOrderPanel('loyalty', 'Points', fn (Order $order) => ['earned' => …], 'commerce.orders.view');
```

Return `null` for an order the panel has nothing for, and the page leaves the panel out:

```php
Commerce::registerOrderPanel('gift', 'Gift wrap', fn (Order $order) => GiftWrap::for($order)?->toPanel());
```

An array, also an empty one, always shows the panel, and so does a panel without a closure.

Limit which orders a staff member sees in the admin (a branch's staff, their branch's orders):

```php
Commerce::scopeAdminOrders(function (Builder $orders, Authenticatable $user): void {
    if ($branch = BranchStaff::branchOf($user)) {
        $orders->whereHas('items', …);   // narrow it as you need
    }
});
```

Every scope narrows the orders list and its export and bulk actions, the dashboard's recent orders,
a customer's orders and the payment confirmations. An order outside it answers 404 on its own pages
and actions (`Http\Middleware\ScopeAdminOrders`). Users no scope narrows see everything. Reports
and the MCP tools aren't scoped: keep those permissions for staff who may see all orders.

Change orders only through the actions (`Orders\Actions\*`) and `Orders\OrderStateMachine`, with an
`Orders\Actor` (`Actor::system()`, `Actor::admin($user)`, `Actor::ai($user)`…): they validate, keep
the timeline and dispatch the events.

## My Account pages

```php
Commerce::registerAccountPage('points', 'Points', 'loyalty.points', 'loyalty', position: 60);

Route::middleware(['web', 'sunrice.account.auth'])->get('account/points', PointsController::class)->name('loyalty.points');
```

`registerAccountPage()` forwards to the account package's `Account::page()`, which draws the menu;
the page shows while the feature you name is on. To put the route under the account prefix in
every language, register it with `Account::routes()` instead
(`Sunrice\Account\Facades\Account`). Views extend the store's account layout and fill
`commerce-account`:

```blade
@extends(\Sunrice\Commerce\Storefront\Layout::view('account.layout'))
@section('commerce-account') … @endsection
```

`Commerce::customer()` is the signed-in customer.

## Listing pagination

Product listings load more as the shopper scrolls by default; choose per listing in code
([listing-pagination.md](listing-pagination.md)):

```php
use Sunrice\Commerce\Storefront\Listing;

Commerce::listingPagination(fn (Listing $listing) => $listing->isSearch() ? 'pages' : null);
```

The closure gets a `Storefront\Listing` (`type`, `search`, `term`, `collection`, `query`) and returns
`infinite`, `load_more`, `pages` or `null` (no opinion: the next resolver, then
`storefront.listing_pagination`). The latest registered answers first; a template's
`pagination="…"` and the request attribute `commerce.listing_pagination` win over resolvers.

## Storefront slots

```php
Commerce::registerStorefrontSlot('checkout.after_payment', 'loyalty::checkout', 'loyalty');
```

The partial gets the slot's variables. Templates render slots with
`<x-commerce::slot name="…" />`; published templates keep them.

| Slot | Where | Variables |
| --- | --- | --- |
| `head` | `<head>` of the store layout | — |
| `product.after_summary` | Product page, after the title and excerpt | `$entry` |
| `product.before_add_to_cart` | Before the price and buy form | `$entry` |
| `product.after_price` | In the buying block, after the price and flash sale strip; Commerce lists [store vouchers](blade-components.md#commercevouchers) here (`commerce.storefront.vouchers_slot`) | `$entry`, `$product` (ProductView) |
| `product.after_add_to_cart` | After the buy form | `$entry` |
| `product.buy_bar` | Inside the sticky buy bar, after the copied controls (put in a `<template>` in the buy form) | `$entry`, `$product` (ProductView) |
| `product.gallery_stage` | Inside the product gallery's photo stage | `$entry`, `$gallery` |
| `cart.after_items` | Cart, after the lines | `$cart` (CartView) |
| `cart.summary_before_totals` | Cart, in the order summary after the voucher block and before the totals; Commerce shows the [free-shipping progress](blade-components.md#commercefree-shipping-progress) here (`commerce.storefront.free_shipping_progress.cart`) | `$cart` (CartView) |
| `cart.totals_after` | Cart, after the totals | `$cart` |
| `mini_cart.footer` | Mini-cart drawer footer | — |
| `checkout.before` | Top of the checkout form | — |
| `checkout.after_contact` | After the contact fields | `$state` |
| `checkout.after_shipping` | After the shipping methods | `$state` |
| `checkout.after_payment` | After the payment methods (inside the form) | `$state` |
| `checkout.before_submit` | Before the place-order button | — |
| `order.after_payment` | Order page, after the payment box | — |
| `order.after_summary` | Order page, after the items | `$order` |
| `order.after_shipments` | Order page, inside the Shipments section after the parcels (0.6.141) | `$order` |
| `order.aside_after` | Order page, end of the side column after the points (0.6.141) | `$order` |
| `account.order_side_after` | My Account → order, end of the side column (0.6.141) | `$order` |
| `order.after` | End of the order page | — |
| `account.overview` | Above the order filters on My Account → Orders | `$customer` |
| `filters.start` | Filter panel, before the facets (after content passed to the component) | `$facets`, `$without` |
| `filters.end` | Filter panel, after availability | `$facets`, `$without` |

## Dashboard widgets, reports and health checks

```php
// Props here (computed after the page shows), component in the admin bundle under the same name.
Commerce::registerDashboardWidget('loyalty-points', fn ($user, Period $period) => ['issued' => …], 'commerce.dashboard.view', 'loyalty');

// A report on Shop → Reports, with date range, comparison and CSV export.
Commerce::registerReport(PointsReport::class);     // extends Analytics\Reports\Report

// A line on the dashboard's health card and in `php artisan commerce:doctor`.
Commerce::registerHealthCheck(BiteshipKeysCheck::class); // implements Health\HealthCheck
```

A report returns `ReportResult(columns, rows, totals, chart, summary, actionLabel)`: columns have a
`kind` (`text`, `money`, `count`, `percent`, `date`, `datetime` as `Y-m-d H:i`), rows may carry an
`href` (drill-down) and a `url` (an absolute address the row's `actionLabel` link opens in a new tab),
and `Period` gives `from`, `to`, the comparison range and `buckets()` for the interval. A report with
several ways to look at it returns them from `views()` (key => label, shown as tabs, `?view=`) and
reads the current one with `$this->view()`.

## Emails

```php
Commerce::registerEmail(new EmailDefinition('points_expiring', 'Points expiring soon', feature: 'loyalty'));
app(Notifier::class)->send('points_expiring', $customer, ['points' => 120]); // subject: an Order, Customer or Variant
```

The owner can switch it off, change the subject and text (Settings → Store → Emails), preview it and
send a test. The body part is the view `commerce::emails.parts.points_expiring`, or one of your own:
`Commerce::emailTemplate('loyalty::emails.points-expiring', 'points_expiring')`.

Replace commerce's views from your package too: `Commerce::emailTemplate($view, $key)` (one email's
body, or the frame of every store email without a key), `Commerce::emailTheme($view)` and
`Commerce::documentTemplate('invoice' | 'packing_slip' | 'quotation' | 'layout', $view)`. See
[emails.md](emails.md#customizing-templates) and [documents.md](documents.md#customizing-the-templates).

## Marketing triggers

Automations (Shop → Marketing → Automations) start from a `Trigger` (`Sunrice\Commerce\Marketing\Automations\Trigger`):
its key, label, description, delay (unit, label, default), starting template, and the recipients
whose moment fell in a time window. `CustomerTrigger` covers dates on the customer record.

```php
Commerce::registerMarketingTrigger(new BirthdayTrigger);
```

Two optional interfaces: `ChecksStillDue` (`stillDue()` right before sending; false skips the email,
so the automation stops once the customer converts) and `HasSampleContext` (`sampleContext()`: a
recent real case for the editor's preview).

See [marketing.md](marketing.md#adding-a-trigger).

## Scheduled work

```php
Commerce::onTick('loyalty expiry', fn () => ExpirePoints::run());   // every minute (commerce:tick)
Commerce::onPrune('loyalty ledger', fn () => PruneLedger::run());   // daily (commerce:prune)
```

Steps run one after another; a failing step is reported and doesn't stop the others. Keep ticks
fast: throttle your own work (the shipment tracker checks each parcel at most hourly).

## MCP tools

Commerce's store tools live on Sunrice's MCP server. Add yours with Sunrice's API; extending
`Sunrice\Commerce\Mcp\CommerceTool` gives the store checks (the `ai_tools` feature, your module,
the permission), an `ai` actor and `confirm: true` handling:

```php
class GetPointsTool extends CommerceTool
{
    protected string $name = 'get_points';
    protected ?string $feature = 'loyalty';
    protected ?string $permission = 'commerce.customers.view';

    protected function run(Request $request): Response { … }
}

Sunrice::registerMcpTool(GetPointsTool::class);
```

## Swappable services

Bind your own implementation in your provider's `register()`:

| Contract | Default | For |
| --- | --- | --- |
| `Contracts\Inventory` | `Inventory\DatabaseInventory` | External stock (ERP) |
| `Contracts\TaxCalculator` | `Taxes\TableRateTaxCalculator` | External tax engines |
| `Contracts\ShippingQuoter` | `Shipping\ShippingManager` | Replacing rate shopping as a whole |
| `Contracts\ReverseGeocoder` | `Regions\Geocoding\GoogleReverseGeocoder`, `LocationIqReverseGeocoder` or `PeliasReverseGeocoder`, whichever is configured (`commerce.address_autofill.driver`) | [Suggesting delivery address fields from a device position](checkout.md#use-my-location) |
| `Contracts\AttributedReverseGeocoder` | the Google and LocationIQ adapters | A reverse geocoder whose terms require a credit: `attribution()` returns the line shown under "Use my location" |
| `Contracts\SaleLimits` | none | Per-customer purchase limits |
| `Contracts\Tracking` | `Analytics\StatsTracking` | Sending storefront events elsewhere too |
| `Documents\DocumentRenderer` | `Documents\DompdfRenderer` | Other PDF engines (`Documents\BatchRenderer` to render bulk documents in batches) |

## Two people saving

An edit page made from a `SchemaForm` with a `put` or `patch` action carries the version of the
values it shows, and sends it back with the save. Wrap the save in `Admin\FormVersion::guard()` to
refuse it when those values were changed in the meantime:

```php
FormVersion::guard($request, "thing:{$thing->id}",
    fn () => $this->values($thing->fresh()),   // what the form shows, read again
    fn () => $save->handle($thing, $input));
```

The page keeps what was typed and offers **Load theirs** and **Save mine anyway**; it must pass the
form as its prop `form`. Only a change to the form's own values counts. A request without `version`
is not checked, so the API, MCP tools and imports save as before.

## Admin JavaScript

The admin bundle exposes `window.SunriceCommerce` (React and Inertia come from `window.Sunrice`).
Scripts that may load first queue their calls:

```js
(window.SunriceCommerceQueue ||= []).push((api) => {
    api.registerOrderPanel('loyalty', LoyaltyPanel);           // props: { order, data }
    api.registerDashboardWidget('loyalty-points', PointsWidget); // props: the PHP props
    api.registerSettingsSection('loyalty', LoyaltySettings);   // props: { section, form }
    api.registerProductTab('loyalty', ProductPoints);          // a Product data tab; props: { value, update, path }; a static `label` names it
});
```

`api.formatMoney(amount)` and `api.parseMoney(text)` use the store's currency format;
`api.components` has `AdminCard`, `CardFolds`, `PageHeader`, `EmptyState`, `StatusBadge`, `MoneyInput`, `SchemaFormView`,
`SectionNav`, `SettingsLayout`, `KpiCard` and `Chart` (recharts, loaded on first use). Load your
script with `Sunrice::registerAdminScript()`.

`StatusBadge` is the panel's badge by `tone`: `ok` (or `success`), `warning`, `error` (or `danger`),
`outline` for a label that isn't a status, and `neutral` or `info`, both grey.

`Chart` accepts `formatAxis` for numeric tick labels while `format` also formats tooltip values.
Line charts accept `interpolation="linear"` for straight segments between points. `KpiCard` accepts
an optional `className` on the card container.

`MoneyInput` edits an amount in minor units: `value` (number or `null`), `onChange(value)`, and
optional `id`, `placeholder`, `allowNull` (default `true`; empty is `null`, else `0`), `invalid`
(sets `aria-invalid`), `symbol` (default `false`; shows the store currency, e.g. "Rp", inside the
field on the side the store writes it) and `describedBy` (the input's `aria-describedby`, for a hint
or error under it):

```tsx
<MoneyInput id="amount" symbol value={amount} onChange={setAmount} invalid={!!error} describedBy="amount-hint" />
<p id="amount-hint">{error ?? t('Up to :amount', { amount: api.formatMoney(max) })}</p>
```

`AdminCard` is the panel's card with a header that can fold it:

```tsx
<CardFolds page="customers" initial={props.collapsed}>   {/* remembered per staff user as commerce.cards.customers */}
    <AdminCard id="addresses" collapsible title={t('Addresses')} summary={t(':count addresses', { count })}
        actions={<Button size="sm" variant="ghost">{t('Edit')}</Button>}>
        …
    </AdminCard>
</CardFolds>
```

Props: `id` (unique on the page), `title`, `summary` (shown beside the title while folded), `actions`
(header buttons outside the toggle), `collapsible`, `className`, `contentClassName`. Inside `CardFolds`
the folded ids are saved to the user's preference `commerce.cards.{page}`; read it in the controller
(`app(Preferences::class)->get($user, 'commerce.cards.{page}')`) and pass it as `initial` so the first
paint is already right. Outside `CardFolds` a card folds for the visit only.

## Admin languages

The Shop admin speaks the panel's language, the same way Sunrice Admin does: English is the key and
`resources/lang/{code}.json` holds the lines (Indonesian ships as `id.json`). A staff user picks
**Panel language** at the foot of the sidebar; Sunrice Admin's `PanelLocale` sets it for each request.

- Pages rendered with the admin controller's `page()` have their labels, titles, help texts,
  placeholders and empty states translated on the way out (`Sunrice\Commerce\Admin\AdminWords`).
  Values, records and handles are left alone.
- Sentences built in PHP use `__('Order :number', ['number' => $n])` or `trans_choice()`; in the
  admin bundle `t('Order :number', { number })` from `lib/sunrice`.
- Dates and numbers use the panel's locale (`panelLocale()`).

`tests/Feature/Admin/AdminTranslationsTest.php` fails when a word in the admin's code (every
`t('…')` in the bundle, `__('…')` in PHP) or on any of its pages has no Indonesian line, and
`tests/Frontend/admin-words.test.mjs` fails when English is typed into the bundle without `t()`:
JSX text, `label`/`placeholder`/`aria-label`/`title` values, template literals, toasts and confirm
dialogs. Build sentences with placeholders (`t('Prices from :min to :max.', { min, max })`), never
by gluing words to values, so each language can order them. An app overrides lines, or adds a
language, in its own `lang/{code}.json`; an extension adds its lines with Laravel's
`loadJsonTranslationsFrom()`.

## Events

Order, payment and shipment events are dispatched after the database transaction commits. Payloads
are public properties.

| Event | Payload |
| --- | --- |
| `Cart\Events\CartItemAdded`, `CartItemUpdated`, `CartItemRemoved` | `CartItem $item` |
| `Cart\Events\CartMerged` | `Cart $guest, Cart $into` |
| `Cart\Events\VoucherApplied`, `VoucherRemoved` | `Cart $cart, string $code` |
| `Catalog\Events\ProductSynced` | `Product $product` |
| `Catalog\Events\ProductSyncFailed` | `Product $product, string $error` |
| `Checkout\Events\CheckoutStarted` | `Cart $cart` |
| `Digital\Events\DownloadsGranted` | `Order $order, array $grants, bool $resent` |
| `Events\FeatureToggled` | `string $feature, bool $on, array $deactivated, array $activated` |
| `Events\StoreSettingsSaved` | `string $section, array $changes` |
| `Inventory\Events\StockChanged`, `StockLow`, `StockOut`, `StockBackIn` | `Variant $variant, ?int $before, ?int $after` |
| `Orders\Events\OrderPlaced`, `OrderPaid`, `QuoteRequested`, `QuoteSent`, `QuoteAccepted`, `PaymentLinkRequested` | `Order $order` |
| `Orders\Events\OrderStatusChanged` | `Order $order, string $from, string $to, Actor $actor` |
| `Orders\Events\OrderCancelled`, `OrderCompleted`, `OrderOnHold`, `OrderFailed`, `QuoteDeclined`, `QuoteExpired` | `Order $order, Actor $actor, ?string $reason` |
| `Orders\Events\OrderEdited` | `Order $order, array $changes, bool $notify` |
| `Orders\Events\OrderNoteAdded` | `Order $order, OrderEvent $note` |
| `Orders\Events\OrderRefunded` | `Order $order, Refund $refund` |
| `Orders\Events\ShipmentCreated`, `ShipmentDelivered` | `Order $order, Shipment $shipment` |
| `Orders\Events\PickupReady` | `Order $order` (a pickup order staff marked ready to collect) |
| `Payments\Events\PaymentRecorded`, `PaymentSucceeded`, `PaymentFailed`, `PaymentExpired` | `Payment $payment, PaymentResult $result` |
| `Orders\Events\DepositPaid` | `Order $order, Payment $payment` (the deposit; `OrderPaid` follows with the balance) |
| `Orders\Events\BalanceOverdue` | `Order $order` (a deposit order's balance passed its due date unpaid; once) |
| `Payments\Events\PaymentAfterCancellation` | `Payment $payment, PaymentResult $result, Order $order` (paid after the order was cancelled: no `OrderPaid`) |
| `Payments\Events\PaymentOverpaid` | `Payment $payment, PaymentResult $result, Order $order` (paid after the order was already settled/refunded: no duplicate `OrderPaid`) |
| `Payments\Events\PaymentConfirmationSubmitted`, `PaymentConfirmationApproved`, `PaymentConfirmationRejected` | `PaymentConfirmation $confirmation` |
| `Reviews\Events\ReviewSubmitted` | `Review $review` (pending or approved, by the store's settings) |
| `Promotions\FlashSales\Events\FlashSaleStarted`, `FlashSaleEnded` | `FlashSale $sale` |

## Read helpers

```php
Commerce::version();
Commerce::features();          // Features: active(), mode(), states()
Commerce::active('vouchers');
Commerce::settings();          // StoreSettings: get('general.name'), section('checkout')
Commerce::cart();              // the visitor's Cart, or null
Commerce::customer();          // the signed-in Customer, or null
Commerce::money(150000);       // Money: format() → "Rp150.000"
```
