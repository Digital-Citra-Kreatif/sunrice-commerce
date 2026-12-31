# Orders

An order (or a quote) is a row in `commerce_orders` with its lines, adjustments, payments,
shipments, refunds and a timeline. Addresses, the shipping method and the lines are snapshots
taken when it was placed, so later changes to products or regions don't rewrite history.

## Contents

- [Three states](#three-states)
- [Status transitions](#status-transitions)
- [Payment and fulfilment statuses](#payment-and-fulfilment-statuses)
- [Expiry of unpaid orders](#expiry-of-unpaid-orders)
- [Numbers](#numbers)
- [Admin: the order list](#admin-the-order-list)
- [Admin: the order page](#admin-the-order-page)
- [Manual orders](#manual-orders)
- [Editing unpaid orders](#editing-unpaid-orders)
- [Quotes](#quotes)
- [Shipments](#shipments)
- [Pickup orders](#pickup-orders)
- [Refunds](#refunds)
- [Returns](#returns)
- [Documents](#documents)
- [Trash](#trash)
- [The customer's side](#the-customers-side)
- [Actors and the timeline](#actors-and-the-timeline)
- [Events](#events)

## Three states

Each order has three states, kept and shown apart (`Orders\OrderStatus`):

| State | Column | Values |
| --- | --- | --- |
| Status | `status` | `pending` (Pending payment), `on_hold`, `processing`, `completed`, `cancelled`, `refunded`, `failed` |
| Payment | `payment_status` | `unpaid`, `awaiting_confirmation`, `partially_paid`, `paid`, `partially_refunded`, `refunded`, `failed` |
| Fulfilment | `fulfillment_status` | `unfulfilled`, `partially_shipped`, `shipped`, `not_required` |

Quotes (`type` `quote`) use their own statuses: `requested`, `quoted`, `accepted`, `declined`,
`expired`, `cancelled`.

Labels come from `commerce::orders.status.*`, `commerce::orders.payment.*` and
`commerce::orders.fulfillment.*`; `OrderStatus::label($status, $kind)` gives one.

Handy checks on `Order`: `isQuote()`, `isPaid()` (paid or refunded in part or full),
`isUnpaid()` (unpaid, awaiting confirmation or failed), `isOpen()`, `needsShipping()`, `isPickup()`,
`readyForPickup()`,
`displayNumber()` and `url()` (the customer's page).

## Status transitions

`Orders\OrderStateMachine` is the only writer of `status`. It locks the order, checks the move,
writes it with a version bump and a timeline line in one transaction, records it in Sunrice's
activity log, and dispatches the events after commit.

```php
use Sunrice\Commerce\Orders\Actor;
use Sunrice\Commerce\Orders\OrderStateMachine;

$states = app(OrderStateMachine::class);
$states->can($order, 'completed');        // bool
$states->refusal($order, 'cancelled');    // why not, or null
$states->transition($order, 'on_hold', Actor::admin($user), 'Waiting for stock');
```

A refused move throws `Orders\InvalidTransition` with the reason.

`OrderStateMachine::TRANSITIONS`:

| Type | From | To |
| --- | --- | --- |
| order | Pending payment | Processing, Cancelled, Failed, On hold |
| order | Failed | Pending payment, Processing, Cancelled |
| order | Processing | Completed, Cancelled, Refunded, On hold |
| order | On hold | Pending payment, Processing (only the status it came from) |
| order | Completed | Refunded |
| quote | Requested | Quoted, Declined, Cancelled |
| quote | Quoted | Accepted, Declined, Expired, Cancelled |

Guards on orders:

- **Cancelled** needs nothing left paid: a paid order must be refunded first.
- **Completed** needs the order paid, or cash on delivery, or a zero total.
- **Refunded** needs refunds that reach the amount paid.
- **On hold** remembers the status before (`meta.hold_from`); leaving it goes back to that status.

What moves orders on its own:

| Move | By |
| --- | --- |
| Pending payment or Failed → Processing | A payment recorded paid |
| Pending payment → Failed | A gateway reports a failure |
| Failed → Pending payment | The payment is pending again (the customer pays again) |
| Pending payment or Failed → Cancelled | The payment deadline passes |
| Processing → Completed | `checkout.auto_complete_digital` (paid, nothing to ship) or `checkout.auto_complete_shipped` (fully shipped and paid) |
| Processing or Completed → Refunded | Refunds reach the amount paid |
| Quoted → Expired | The quote's validity passes |

Cancelling releases what the order reserved: stock (less what refunds already restocked), flash
sale quantities, voucher uses and extension reservations. Open payments are cancelled. Each part
runs once, so repeats are harmless (`Orders\Listeners\ReleaseReservations`).

## Payment and fulfilment statuses

The payment status follows the payments; only `Payments\Actions\RecordPaymentResult` changes it,
together with `paid_total` and `refunded_total`. See [payments.md](payments.md#payment-states).

The fulfilment status follows the shipments: Shipped when every line that ships is fully sent
(less refunded quantities), Partially shipped when some is, Not required when nothing ships.

## Expiry of unpaid orders

`Orders\Expiry` runs every minute in `commerce:tick` (up to 200 at a time):

- **Payments** that are `pending` or `failed` with an `expires_at` in the past are recorded
  expired, which cancels the order (reason "expired") and releases its reservations.
  - A payment awaiting confirmation is never expired: the review pauses the deadline.
  - A gateway that implements `SupportsStatusCheck` is asked once first, so a payment its webhook
    missed isn't lost.
- **Quotes** that are Quoted with `quote_valid_until` in the past become Expired.

Deadlines come from the payment method (24 hours by default; see
[payments.md](payments.md#deadlines)). Orders without a payment deadline (cash on delivery,
WhatsApp orders) never expire on their own.

**Releases that didn't finish.** Cancelling gives back stock, flash sale quantities, voucher uses
and what extensions reserved (`Orders\Listeners\ReleaseReservations`); each part runs once, and
`meta.released.done` is set when all are back. If the release fails (a deadlock, an extension's
error), `commerce:tick` runs it again for orders cancelled in the last 30 days without that flag
(`Orders\ReleaseRetries`), so nothing stays held.

## Numbers

`Orders\Numbering` gives order, quote and invoice numbers from a format and a reset rule. Each
number is one locked row update in `commerce_sequences`, so concurrent checkouts never share one.

| Kind | Format setting | Default | Reset setting | Default |
| --- | --- | --- | --- | --- |
| Order | `checkout.order_number_format` | `ORD-{Y}{m}{d}-{seq:4}` | `checkout.order_number_reset` | `daily` |
| Quote | `checkout.quote_number_format` | `Q-{Y}{m}-{seq:4}` | `checkout.quote_number_reset` | `monthly` |
| Invoice | `documents.invoice_number_format` | `INV/{Y}/{m}/{seq:4}` | `documents.invoice_number_reset` | `monthly` |

Tokens: `{Y}` (2026), `{y}` (26), `{m}` (10), `{d}` (17), `{seq}` and `{seq:N}` (padded to N
digits), plus any fixed text. A format must contain `{seq}` or `{seq:N}` and be at most 60
characters; an invalid stored format falls back to the default. Resets: `never`, `yearly`,
`monthly`, `daily`. For example `ORD-{Y}{m}{d}-{seq:4}` gives `ORD-20261017-0001`, and the
counter starts again the next day.

Replace order numbering entirely with `Commerce::orderNumberUsing()`; see
[extending.md](extending.md#orders).

## Admin: the order list

Shop → Orders (`commerce.orders.view`) lists orders and quote requests.

- **Search**: number, quote number, name, email, phone, or a line's SKU.
- **Filters**: type, status, payment, shipping (fulfilment), payment method, shipping method type,
  date (today, last 7 or 30 days, this or last month), channel (`storefront`, `admin`,
  `whatsapp`, `mcp`, `api`) and voucher code.
- **Columns**: number, date, customer, status, payment and total by default; also shipping, items,
  payment method, shipping method, city, channel, email and phone. Column choices are saved per
  user; the number always shows and opens the order.
- **Colours**: green for good or done, amber while the store has something to do or waits for the
  money, red for what failed, grey for the rest, such as Cancelled, Refunded and a sent quote
  (`OrderStatus::TONES`).
- **Trash**: the button beside Columns opens the [trash](#trash).
- **Export** (`commerce.orders.export`): a CSV of the filtered list (`orders-{date}.csv`). Text that
  starts like a spreadsheet formula (`=`, `+`, `-`, `@`) gets a leading `'`, so what customers
  typed never runs in Excel or Sheets; the customers and report exports do the same.
- **Bulk actions**:

  | Action | Permission | |
  | --- | --- | --- |
  | Mark as processing, Mark as completed | `commerce.orders.edit` | Orders that can't make the move are skipped and counted. |
  | Print packing slips | `commerce.documents.view` | One PDF for up to 200 orders. |
  | Move to trash | `commerce.orders.delete` | |

## Admin: the order page

The order page shows, by panel:

- **Items**: name, options, SKU, quantities (shipped, refunded), the unit price and where it came
  from (regular price, flash sale, pricing rule, bulk price, set by staff, quoted), discounts, and
  bundle components.
- **Totals**: subtotal, discount, shipping, fees, tax (included or added), total, paid, refunded,
  and every adjustment with its label and code.
- **Customer**: name, email, phone, account or not (a manual order for an email without one), link to the customer.
- **Addresses**, shipping method, pickup location, customer note, dropshipper and extra fields.
- **Payments** and **payment confirmations** (with the proof for `commerce.payments.verify`: a photo shows as a
  thumbnail that opens full size; a PDF has **Open PDF proof**, read in the browser, and **Download**).
- **Shipments**: how many units are shipped and left, the method the customer chose, then each parcel in full
  (`Orders\ShipmentDetails::for($order)`): courier and service, tracking number (copy) and link, carrier status,
  shipped and delivered dates, recipient, address, cost and the items in it with SKU and "x of y ordered", the
  tracking history, and **Mark as delivered**.
- **Loyalty points** (Loyalty module on, the order has a customer): points earned, or to earn on completion,
  the first order bonus, points the order was paid with, points given back and taken back after refunds, and the
  customer's balance (`Loyalty\OrderPoints::for($order)`, prop `order.loyalty`).
- **Refunds**, **downloads** (digital access, which staff can manage).
- **Documents**: invoice, packing slip or quotation.
- **Timeline**: newest first.
- Extension panels registered with `Commerce::registerOrderPanel()`. One whose data is `null` for the order is left out.

Each line reads like the cart (`Cart\LineSummary`): a small photo when the product has one, the
name, then on their own small grey lines the variant, the line's details (a gift card's recipient and
message, a personalisation) and a set's pieces, then `SKU · price` as the smallest line. The line total
leads the right column with `qty × unit price` under it. Two lines of the same product and variant (a
flash sale's limit split the units) carry the same label as in Add shipment ("Flash sale price",
"Regular price"). The totals sit in a right-aligned two-column grid with a rule above **Total**.

**Folding cards.** Every card has a chevron in its header (the title is the button: `aria-expanded`,
`aria-controls`, Enter/Space, no animation with reduced motion). A folded card keeps a short summary
next to its title ("Items · 2 items · Rp1.000.815", "Payments · Paid", "Timeline · 14 events").
What each staff member folds is kept for them on the server (Sunrice Admin's per-user preferences,
key `commerce.cards.orders`, via `PUT admin/preferences/{key}`), so it follows them to other devices;
the controller passes it to the page as `collapsed`, so the page opens already folded with no jump.
All cards start open; unfolding the last card forgets the preference. Extension panels fold too
(id `panel-{key}`).

Actions, each with its permission:

| Action | Permission | When |
| --- | --- | --- |
| Change status | `commerce.orders.edit`, or `commerce.orders.cancel` to cancel | The visible order header button lists the permitted transitions. Use **Mark as paid** to record payment for an unpaid Pending order. |
| Mark as paid | `commerce.payments.verify` | Unpaid orders with a total, not cancelled. Takes a reference, date and account. |
| Add a note | `commerce.orders.edit` | Internal, or to the customer (emailed). |
| Edit addresses | `commerce.orders.edit` | Until something has shipped. |
| Edit items | `commerce.orders.edit` | See [Editing unpaid orders](#editing-unpaid-orders). |
| Send payment link | `commerce.orders.edit` | Open unpaid orders with a total. Emails "payment link". |
| Add a shipment | `commerce.shipments.manage` | Shipping on, the order Processing, Completed or On hold (not a quote, not in the trash) and something to ship (`can.add_shipment`). |
| Record a refund | `commerce.orders.refund` | Something paid and not refunded. |
| Trash, restore, permanently delete | `commerce.orders.delete` | See [Trash](#trash). |
| Price a quote | `commerce.quotes.respond` | Requested or Quoted quotes. |
| Preview as customer (⋮ menu) | `commerce.orders.view` | Always. Opens the customer's own order page, read-only: see [Staff preview](#staff-preview). |

Send payment link, Mark as ready for pickup, Mark as completed and a download's Resend and Revoke ask
first, naming the customer. An unsent note, and unsaved changes in the order and quote editors, are
asked about before leaving. Ctrl/Cmd+S adds an internal note and saves an edit; it never places an
order, sends a quote or note, or tells the customer about a change.

When two people edit the same order's items, quote or addresses, the later save is refused and
nothing typed is lost: see [Two people saving](extending.md#two-people-saving). A change of status,
a note or a payment in the meantime doesn't refuse it.

## Manual orders

Staff create an order for a customer, for example from a chat (`commerce.orders.create`,
`Orders\Actions\CreateManualOrder`):

- the customer: an existing one, or an email (and name, phone). An email without an account gets a
  customer record without one; the order joins the account once someone signs in with that
  address verified, and its pages can't be opened by the customer before then;
- lines: variants and quantities; a unit price per line needs `commerce.orders.override-prices`;
- addresses, a hand-set shipping label and cost, and a discount;
- the payment status: `unpaid` (optionally with a payment method and "send the payment link") or
  `paid` (a manual payment is recorded with a reference). Creating an order as paid also needs
  `commerce.payments.verify`, like "Mark as paid" on an order; without it the option isn't offered
  and the request is refused.

The order gets channel `admin`, an order number, reserved stock (all or nothing, as at checkout),
a timeline line and an optional internal note. It dispatches `OrderPlaced`. A zero total starts
as Processing / Paid. The editor previews totals as you type (`orders/preview`).

## Editing unpaid orders

`Orders\Actions\EditOrder` changes the lines of an order that:

- is not a quote, has nothing paid, and is unpaid;
- is Pending payment, On hold, Processing or Failed;
- hasn't shipped, even partly.

Existing lines keep their unit price; new lines get today's price; overrides need
`commerce.orders.override-prices`. The stock difference is reserved or released, the totals and the
open payment's amount follow, and the timeline gets the differences ("Total: Rp100.000 →
Rp120.000"). Ticking "notify" emails the customer "order changed" (`OrderEdited`).

## Quotes

A quote request comes from checkout: every checkout in Quotation mode, or **Request a quote instead** in Online store mode when the store offers it (see [checkout.md](checkout.md#quote-requests)).

| Step | Who | Action | Result |
| --- | --- | --- | --- |
| Respond | Staff with `commerce.quotes.respond` | `Orders\Actions\RespondToQuote` | Lines, unit prices, shipping, discount and the validity date are set. "Send" makes it Quoted and emails "quote ready" (with the quotation PDF). Saving without sending stores the prices and leaves the status. |
| Accept | The customer, on `/quote/{key}` | `Orders\Actions\AcceptQuote` | Must be Quoted and still valid, and every product still available. Stock is reserved at the quoted prices; it gets an order number and becomes an order: Pending payment (or Processing / Paid when it costs nothing). Dispatches `QuoteAccepted` and `OrderPlaced`. |
| Decline | The customer, or staff | `Orders\Actions\DeclineQuote` | Requested or Quoted → Declined, with an optional reason. |
| Expire | `commerce:tick` | `Orders\Expiry::quotes()` | Quoted → Expired after `quote_valid_until`. |
| Cancel | Staff | The state machine | Requested or Quoted → Cancelled. |

The validity defaults to `checkout.quote_valid_days` (14) days, to the end of that day. An
accepted quote is paid on the pay page; see [payments.md](payments.md#the-pay-page).

## Shipments

`Orders\Actions\CreateShipment` records a parcel for orders that are Processing, Completed or On
hold and have something to ship:

- a courier preset (or a free-text courier name), service, tracking number and cost;
- the items and quantities in it, at most what's left to ship (partial shipments are fine).
  Pass `null` as the items to ship everything left: the action counts each line's
  `unfulfilled()` (bought − refunded − already shipped) itself, under the order lock.

**Admin "Add shipment" dialog.** A normal parcel needs only courier, service and tracking: the
parcel defaults to **Ship all remaining items (N)** (id: *Kirim semua barang tersisa (N)*; N = units
left), and the form posts `all: true` with no quantities, so the server works out what's left
(`OrdersController::storeShipment` → `CreateShipment::handle(..., null, ...)`); quantities sent
alongside `all` are ignored. **Ship only some items** (*Kirim sebagian barang*, a disclosure
button with `aria-expanded`/`aria-controls`, underlined like a link with a chevron that turns when
open) opens one row per order line with a quantity defaulting to what's left (0 to that; errors
show under the row); pressing it again goes back to all. The choice appears only when two or more
lines are left: with a single line left, however many units, the parcel shows just that item
("Aruna Dining Chair · Natural Teak × 11") and saving ships all of it. The Add shipment
button is hidden once nothing is left to ship (and on pickup orders, which use Picked up). An optional
**Shipping cost** records what the courier charged for the parcel. The dialog keeps the lines it opened
with while it saves, so the reload after a parcel that finishes a line can't leave it reading lines
that are gone (before 0.6.141 that blanked the page).

Fulfilment is tracked per order line (`fulfilled_quantity`), so two lines of the same product
and variant stay two rows. They come from checkout, for example a flash sale's per-customer
allowance: the first units at the sale price, the rest at the regular price, each its own line.
The order page sends a `twin_label` for such lines ("Flash sale price" / "Regular price", or the
line's own details when those differ), and set lines list their pieces under the name
(`components[].piece`, "Senja Sofa · Oatmeal Linen / 3-Seater, Lembah Coffee Table · Travertine";
a count when a set holds several of one piece), so packers know what goes in the box.

The tracking URL comes from the courier preset. The fulfilment status follows, the timeline gets a
customer-visible line, and `ShipmentCreated` emails "order shipped" with the tracking link.

`Orders\Actions\UpdateShipment` corrects the courier or tracking, sets the status (`shipped`,
`in_transit`, `returned`, `cancelled`), or marks it delivered (`ShipmentDelivered`). See
[shipping.md](shipping.md#shipments-and-tracking).

## Pickup orders

An order placed with a pickup rate keeps its location in order meta `pickup` (`name`, `address`,
`instructions`) and asks no address (`Order::isPickup()`). Its fulfilment status works like any
other (it "ships" when the customer collects it), but shoppers never see shipping words:

| Order | Shopper sees (en) | Indonesian |
| --- | --- | --- |
| Pending payment, unfulfilled | Pickup: Prepared after payment · Toko Dago | Ambil sendiri: Disiapkan setelah pembayaran · Toko Dago |
| Paid, unfulfilled | Pickup: Preparing · Toko Dago | Ambil sendiri: Sedang disiapkan · Toko Dago |
| Marked ready | Pickup: Ready for pickup · Toko Dago | Ambil sendiri: Siap diambil · Toko Dago |
| Partly collected | Pickup: Partly picked up | Ambil sendiri: Sebagian sudah diambil |
| Collected (`shipped`) | Pickup: Picked up | Ambil sendiri: Sudah diambil |

On the order page, staff get two buttons for a paid pickup order (permission
`commerce.shipments.manage`):

- **Mark as ready for pickup** (`Orders\Actions\MarkReadyForPickup`): sets meta `pickup.ready_at`,
  adds a customer-visible timeline line and dispatches `PickupReady`, which sends the **Ready for
  pickup** email (`order_ready_for_pickup`: the location, address and instructions; switch it off
  in Settings → Emails). Allowed once, for Processing or On hold orders not collected yet.
- **Mark as picked up** (`Orders\Actions\MarkPickedUp`): one shipment named after the location for
  everything left, so the fulfilment status becomes `shipped` ("Picked up"). No "order shipped"
  email goes out for pickup orders, and the shopper's order page lists no shipment for them.

`OrderStatus::shopperFulfillment($order)` gives the row for any order as
`['label' => …, 'state' => …, 'text' => …]` (`null` when nothing ships, or when the order was
cancelled, failed or refunded before anything left). Delivery orders read Not shipped yet (while
unpaid), Preparing, Partly shipped and Shipped. The labels are
`commerce::orders.shopper_fulfillment.*`. Use it in a theme's copy of `order.sidebar` or
`account.order`:

```blade
@if ($delivery = \Sunrice\Commerce\Orders\OrderStatus::shopperFulfillment($order))
    <div class="commerce-order__delivery commerce-order__delivery--{{ $delivery['state'] }}">
        <dt>{{ $delivery['label'] }}</dt><dd>{{ $delivery['text'] }}</dd>
    </div>
@endif
```

## Refunds

`Orders\Actions\RecordRefund` records money returned:

- an amount, more than zero and at most what was paid and not refunded;
- optionally items and quantities (at most what was bought) and whether to restock them;
- a reason.

It is a manual refund by default. With "via gateway", a payment method that implements
`SupportsRefunds` is asked first, outside database locks; a refusal stops the refund. The amount is
spread over the paid payments (newest first, each at most what it took) through
`RecordPaymentResult`. Once refunds reach the amount paid, the order becomes Refunded.
`OrderRefunded` emails "order refunded" and takes the units back from the products' sales counts.

While the provider is asked, the refund is kept as `pending`, and another refund of the order waits
for it. If the request dies before the answer is recorded, the order page shows the refund as
**Not confirmed** after `RecordRefund::STALE_AFTER_MINUTES` (15) minutes: check it in the provider's
dashboard, then choose **It went through** (it's recorded as any refund) or **It didn't** (marked
`failed`, nothing else changes). That's `RecordRefund::settle()`, needing `commerce.orders.refund`.
The order page and `commerce_get_order` show each refund's `status`: `completed`, `pending` or
`failed`.

## Returns

**Returns** (`returns` module, off by default): a customer asks to send items back from My Account →
the order, for a completed order within **Returns accepted for (days)** of its completion
(`checkout.returns_days`, default 14; 0: none). They choose how many of each line (at most what they
bought and haven't asked to return already, rejected returns aside), a reason (`damaged`,
`wrong_item`, `not_as_described`, `does_not_fit`, `changed_mind`, `other`) and details.

- Staff with `commerce.returns.manage` see them in Shop → Orders → Returns, filtered by status and
  reason, and move each on with a note to the customer (where to send the items, why it was
  declined): `requested` → `approved` or `rejected`; `approved` → `received`, `rejected` or `closed`;
  `received` → `closed`. `rejected` and `closed` are final (a rejected return's items can be asked
  for again in a new return, so reopening it could return them twice). A change of status is emailed to the
  customer ("Return updated", with the note) and both requests and changes go on the order's
  timeline, visible to the customer (without the note, which stays on the return).
- The request emails the staff ("Return requested", with a link to the return).
- Money goes back with a refund on the order page ([Refunds](#refunds)), with the returned items and
  whether to restock them.

## Documents

With the Documents module on and `commerce.documents.view`, the order page links the invoice, the
packing slip (orders that ship) and the quotation (quotes), shown as PDFs. The invoice number is
given when the order is placed or paid (`documents.invoice_assigned_on`). Customers can download
the invoice from the order page when `documents.customer_invoice_download` is on: of a paid order,
and by default also of an open order still to be paid (`documents.customer_invoice_before_payment`;
it shows "Unpaid" and the bank accounts to transfer to). Orders cancelled, failed or expired before
payment have none. A cancelled order says who cancelled it under its status ("Cancelled by you",
"Cancelled by the store", "Cancelled automatically: the payment wasn't received in time"), from the
order timeline (`OrderStatus::shopperCancellation()`); only the customer's own reason is shown.
See [documents.md](documents.md).

## Trash

Trashing is a soft delete (`commerce.orders.delete`). The list's **Trash** button
(`?filters[trashed]=only`) shows the trashed orders, with **Restore** and **Permanently delete** on
each row and for the ticked ones. Permanently deleting removes the order and everything attached to
it. Orders that received a payment, in money or points, can't be permanently deleted, so the books
stay complete: their row says so, and a bulk delete skips and counts them.

## The customer's side

- **Order page** `/order/{key}` (`commerce.order`) and the pay, invoice, payment confirmation,
  cancellation and quote routes are for the order's account, signed in (`Orders\OrderAccess`).
  The key in the URL names the order; it never opens it by itself. A visitor is sent to sign in
  and comes back; anyone else gets 404. The response uses private, no-store caching.
- **Staff preview**: see below.
- **Layout (0.6.111)**: the order page uses the store's standard container (as wide as the header,
  cart and checkout). A compact header: a small status icon with "Order ORD-…", the date and where
  the details went, a thank-you only on the first view after checkout (the checkout flashes
  `CheckoutController::JUST_PLACED` with the order key; the page passes `$justPlaced`), and quiet
  actions on the right (Buy again for finished orders, Download invoice, Cancel). From 1024px two
  columns: the main one with the step tracker, how to pay, the items (grouped as in the cart, with
  photos) and the Delivery card; a sticky aside as wide as checkout's summary (`--commerce-order-aside-width`,
  default `clamp(360px, 34vw, 440px)`) with the totals and the Payment card. Phones get one column,
  the totals right after the items. The billing address shows only when it differs from the
  shipping address ("Billing address: same as delivery" otherwise).
- **Step tracker** (`Orders\OrderProgress::steps($order)`): a list of
  `['key', 'label', 'state' => done|current|todo, 'date']`. Delivery: Placed → Paid → Preparing →
  Shipped → Delivered (delivered once every shipment is marked delivered, or the order completed);
  pickup: Placed → Paid → Preparing → Ready for pickup → Picked up; nothing to ship: Placed → Paid →
  Completed; pay on delivery skips Paid. The current Paid step reads the shopper status ("Pending
  payment", "Awaiting confirmation"), a partial shipment "Partly shipped". Cancelled, failed,
  expired, refunded orders and quotes get `null`: the page shows their status and who cancelled.
  Labels: `commerce::checkout.order.progress.*`.
- **Emails** about an order link to its page in My Account (`/account/orders/{id}`).
- **My Account** → Orders and Quotes: the signed-in customer's own orders, the same order page,
  "buy again" (adds the lines to the cart) and cancel. An order staff made for an email without
  an account joins the account once someone signs in with that address verified.
  Orders can be searched by order number or product name and filtered by order status and date.
  Filters stay on when paging through the results. See [My Account](accounts.md#my-account).
- **Cancelling**: with `checkout.customer_cancel` on (default), a customer can cancel an order
  that is Pending payment or Failed with nothing paid. `Orders\Actions\CancelOrderByCustomer`
  checks this (`allowed()`) and cancels with an optional reason.

### Staff preview

**Preview as customer** in the admin order page's ⋮ menu opens `/order/{key}` (or `/quote/{key}`)
as the customer sees it: status, payment instructions, shipments and tracking, items and totals.
Staff stay signed in to the admin only; they need no shop account and are never signed in as the
customer (`Orders\StaffPreview`, middleware `Http\Middleware\OrderViewer`).

- **Who**: someone signed in to the admin (same site, same session) with `sunrice.access` and
  `commerce.orders.view`, the order inside their [admin order scope](extending.md#orders), and the account
  not locked or signed out everywhere. Staff without the permission get 404. Visitors and other
  accounts are unchanged: a visitor is sent to sign in, any other account gets 404. An owner who is
  also signed in to the admin sees their own page, not the preview.
- **Read-only**: a bar on top says "Staff preview — this is what the customer sees" (id: "Pratinjau
  staf — ini yang dilihat pelanggan") with a link back to the admin order. No pay, cancel, WhatsApp,
  quote accept/decline, "I have paid" or gateway buttons, and no download links (a download counts
  against the customer's). The bar's style also hides any form a theme's own order views add.
  Every action route (pay, cancel, quote accept/decline, payment confirmation, the pay page) stays
  the account's (`OrderAccess::find()`), so a staff request there is sent to sign in or gets 404.
  Only GET/HEAD requests are previews.
- **Invoice**: the customer's invoice link shows, and works, for staff with `commerce.documents.view`
  (as in the admin's Documents panel); otherwise it's hidden.
- **Caching**: the page is `noindex` and `private, no-store`, and the full-page cache never keeps or
  serves it (`commerce.*` routes, and signed-in staff, are never kept).
- **Themes**: the bar comes from `partials/messages`; a theme that overrides that partial should
  keep its `$staffPreview` block. Theme order views receive `$staffPreview` (null for the customer)
  and the same `$payUrl`/`$canCancel`/`$whatsappUrl` (null/false in a preview).

## Actors and the timeline

Every change says who made it with an `Orders\Actor`:

| Constructor | `source` | For |
| --- | --- | --- |
| `Actor::admin($user)` | `admin` | Staff (defaults to the signed-in admin) |
| `Actor::customer($user)` | `storefront` | The customer (defaults to the signed-in customer, or a guest) |
| `Actor::system()` | `system` | The scheduler and listeners |
| `Actor::gateway('midtrans')` | `gateway` | A payment gateway |
| `Actor::ai($user, $via)` | `ai` | AI agents through MCP tools |

`Orders\Timeline` writes `commerce_order_events`: a `type` (`status`, `payment`, `note`, `email`,
`shipment`, `refund`, `edit`…), a message, data, the actor and a `visibility` (`internal` or
`customer`). Staff notes go through `Orders\Actions\AddOrderNote`; a note to the customer is
emailed.

Pass what your package says as `Timeline::text($key, $replace)`, an `Orders\TimelineText`: the entry
keeps the translation key and its values, so staff read it in their own language whatever language
the store was in when it was recorded. A value may be another `TimelineText` (`TimelineText::status($to)`
for a status's label), and `->then($more)` adds text as it is. Text someone wrote (a note) is passed
as a plain string. `OrderEvent::text($locale = null)` gives an entry's words.

```php
app(Timeline::class)->record($order, 'loyalty', Timeline::text('loyalty::timeline.earned', ['points' => 120]), ['points' => 120], Actor::system());
```

## Events

Order events are dispatched after the transaction commits:

| Event | When |
| --- | --- |
| `OrderPlaced` | An order is placed, created by staff, or a quote is accepted |
| `QuoteRequested`, `QuoteSent`, `QuoteAccepted` | Quote steps |
| `OrderPaid` | A payment is recorded paid (or a zero-total order is placed) |
| `OrderStatusChanged` | Every status change (`from`, `to`, `actor`) |
| `OrderCancelled`, `OrderCompleted`, `OrderOnHold`, `OrderFailed`, `QuoteDeclined`, `QuoteExpired` | The matching status change (`actor`, `reason`) |
| `OrderEdited` | Lines edited (`changes`, `notify`) |
| `OrderNoteAdded` | A staff note |
| `OrderRefunded` | A refund recorded |
| `ShipmentCreated`, `ShipmentDelivered` | Shipment steps |
| `PickupReady` | Staff marked a pickup order ready to collect |
| `PaymentLinkRequested` | Staff send the payment link |

Payloads are in [extending.md](extending.md#events); the emails they send are in
[emails.md](emails.md).
