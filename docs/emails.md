# Emails

The store emails customers and staff when something happens: an order is placed, paid, shipped,
a payment confirmation arrives, stock runs low. Every email can be switched off, and its subject
and text changed per language, without touching code.

## Contents

- [The emails](#the-emails)
- [What each email says](#what-each-email-says)
- [Settings → Store → Emails](#settings--store--emails)
- [Staff recipients](#staff-recipients)
- [Copies of customer emails](#copies-of-customer-emails)
- [Attachments](#attachments)
- [Languages](#languages)
- [Notification rules](#notification-rules)
- [Delivery](#delivery)
- [Customizing templates](#customizing-templates)
- [Design](#design)
- [Adding an email](#adding-an-email)

## The emails

The registry is `Notifications\Emails`. An email only goes out while its module (the feature in the
table) is on and the email is switched on.

**To customers**

| Key | Email | Feature | Sent when |
| --- | --- | --- | --- |
| `order_received` | Order received | `orders` | An order is placed: the summary and how to pay |
| `payment_link` | Payment link | `payments` | Staff send a payment link (manual orders, edits) |
| `payment_confirmation_received` | Payment confirmation received | `manual_payments` | The customer submits "I have paid" |
| `payment_rejected` | Payment confirmation rejected | `manual_payments` | Staff reject a confirmation: the reason and a link to confirm again |
| `payment_failed` | Payment failed | `payments` | A pending order's payment fails (the order becomes Failed): a link to pay again or another way |
| `payment_received` | Payment received | `orders` | The order is paid (not for orders with a zero total, which `order_received` covers), or its deposit is |
| `balance_reminder` | Balance reminder | `payments` | The balance of an order paid with a deposit is due in `checkout.balance_reminder_days` days |
| `order_shipped` | Order shipped | `shipping` | A shipment is added: courier and tracking link (not for pickup orders) |
| `order_ready_for_pickup` | Ready for pickup | `shipping` | Staff mark a pickup order ready: the location, address and instructions. See [Pickup orders](orders.md#pickup-orders) |
| `order_completed` | Order completed | `orders` | The order is completed |
| `order_cancelled` | Order cancelled | `orders` | The order is cancelled (by the customer, staff or the payment deadline), with the reason |
| `order_refunded` | Order refunded | `orders` | A refund is recorded |
| `order_updated` | Order changed | `orders` | Staff edit an unpaid order and choose to tell the customer |
| `customer_note` | Note to the customer | `orders` | Staff add a note "to the customer" on the order page |
| `return_updated` | Return updated | `returns` | Staff change a return's status, with their note |
| `back_in_stock` | Back in stock | `stock_alerts` | A sold-out variant someone asked about can be ordered again |
| `flash_sale_reminder` | Flash sale starting | `flash_sales` | A flash sale someone asked to be reminded of starts ("Remind me"): once, with when it ends and a link to it. `:sale` and `:ends` in the texts |
| `downloads_ready` | Downloads ready | `digital` | Digital access is granted: links or files |
| `gift_card_issued` | Gift card codes | `loyalty` | A gift card product is paid: its codes, to redeem for points |
| `gift_card_received` | Gift card for a recipient | `loyalty` | To the person a gift card was bought for: the code, from whom, the message |
| `points_earned` | Points earned | `loyalty` | A completed order earns points: how many, the balance and when they expire. Placeholders `:points`, `:balance_points` |
| `points_expiring` | Points expiring soon | `loyalty` | `loyalty.expiry_reminder_days` before points expire, once per batch; **only to customers who accept marketing**, with an unsubscribe link and `List-Unsubscribe` headers ([pricing.md](pricing.md#refunds-cancellations-and-expiry)). Placeholders `:points`, `:date`, `:balance_points` |
| `quote_received` | Quote request received | `orders` | A quote request is placed (Quotation mode, or **Request a quote instead** at an Online store checkout) |
| `quote_ready` | Quote ready | `orders` | Staff send the priced quote, with the accept link |

**To staff**

| Key | Email | Feature | Sent when |
| --- | --- | --- | --- |
| `staff_new_order` | New order | `orders` | An order is placed |
| `staff_payment_confirmation` | Payment confirmation to verify | `manual_payments` | A customer submits a payment confirmation (links to the confirmations page) |
| `staff_order_cancelled` | Order cancelled | `orders` | An order is cancelled, with the reason and who cancelled it |
| `staff_balance_overdue` | Balance overdue | `payments` | The balance of an order paid with a deposit passed its due date unpaid |
| `staff_paid_after_cancel` | Payment for a cancelled order | `payments` | A gateway confirms a payment after the order was cancelled (its deadline passed): refund it or reinstate the order |
| `staff_new_quote` | New quote request | `orders` | A quote request is placed |
| `staff_low_stock` | Low stock | `inventory` | A variant reaches its low-stock level |
| `staff_out_of_stock` | Out of stock | `inventory` | A variant runs out |
| `staff_return_requested` | Return requested | `returns` | A customer asks to return items |
| `staff_campaign_missed` | Campaign not sent | `marketing` | A scheduled campaign was reached too late after a scheduler/queue outage and was not sent ([marketing.md](marketing.md#late-and-missed-campaigns)) |

All of these are on by default.

The account emails (welcome, verification link, sign-in code, password reset, and the staff emails
about new accounts and deletion requests) are the account package's: they are set up in Settings →
Accounts → Emails, not here. See the
[account package's documentation](https://github.com/Digital-Citra-Kreatif/sunrice-account/blob/main/docs/index.md#emails).

Emails about an order link to its page in My Account (`/account/orders/{id}`), where the customer
signs in first.

Emails about an order have a button: the order page for customers (the pay page for
`payment_link` and `payment_failed`, the confirmation page for `payment_rejected`) and the admin order page for staff.

## What each email says

Every email follows one shape (0.6.130):

1. **Subject**: the key fact ("Your order ORD-… : please pay Rp5.805.335", "Sold out: Aruna Dining
   Chair · Natural Teak").
2. **Preview text** (`preheader`): the next fact, shown after the subject in the inbox list
   ("Please pay Rp5.805.335 by 10 December 2026, 08:26 WIB to confirm your order.").
3. **Greeting**, customer emails only: "Hi Budi," with the first word of the customer's name
   (a company like "PT Maju Jaya" keeps its whole name), or "Hi there," without one. Never the
   email's first part (`Customer::realName()`). A gift card recipient is greeted by their own name.
4. **Opening** (`intro`): one sentence, what happened and why it matters.
5. **Context**: the email's part (`emails/parts/{key}`): label / value rows or a panel, built only
   from the order, product or settings. A row without data is left out.
6. **What happens next**: one plain sentence, then the button and, where useful, a quieter second
   link under it.
7. **Order summary** for order emails, then **Delivering to** (address, delivery option, estimate)
   on order received, payment received, order changed and payment link.
8. **Help line**, customer emails only: "Questions? Just reply to this email or WhatsApp us at
   +62 …", from Settings → Store → General (the email is the reply-to; the WhatsApp number links to
   wa.me). Without either, no line.

Staff emails have no greeting and no help line: they are short and say what to do next.

**Defaults per state.** Some emails have closer default texts for the order's state
(`StoreEmail::states()`, keys under `commerce::emails.{key}.{state}`): `order_received` → `to_pay`
(a transfer or gateway payment still open) or `paid` / `paid_pickup`; `staff_new_order` → `to_pay`
/ `paid`; `payment_received` → `deposit` / `pickup`; `order_shipped` → `tracked` (the button tracks
the parcel, the order page becomes the second link); `gift_card_received` → `from`;
`order_cancelled` → `paid`; `staff_out_of_stock` → `backorder`. A text saved in Settings → Emails
wins in every state.

| Email | Subject (English default) | After the opening |
| --- | --- | --- |
| Order received, to pay | Your order :number: please pay :amount | How to pay: amount, deadline, bank accounts, the unique code, "Already transferred? Press I have paid"; button **View payment details** (a gateway: **Pay now** to the gateway, the order as second link) |
| Order received, paid | Your order :number is confirmed | "We'll email you as soon as it ships" (pickup: "…ready to collect at :location") |
| Payment link | Pay for your order :number | Button **Pay now**, summary, delivery |
| Payment confirmation received | We got your payment confirmation for :number | "We'll check it and email you once it's confirmed" |
| Payment rejected | We couldn't confirm your payment for :number | Staff's reason; check amount and account, or reply with the receipt |
| Payment failed | Your payment for :number didn't go through | Button **Try again** |
| Payment received | Payment received for your order :number | Preparing now, "We'll email you as soon as it ships"; a deposit: the balance and due date |
| Balance reminder | Reminder: :balance due by :due_date for order :number | Button **Pay the balance** |
| Order shipped | Your :store order :number is on its way | Courier, tracking number, estimated delivery, address; "Please make sure someone is there to receive it"; **Track your order** when the courier has a link |
| Ready for pickup | Your order :number is ready to collect | Location, address and its instructions (hours…); "Please bring your order number" |
| Order completed | Your order :number is complete | "If anything isn't right, just reply" |
| Order cancelled | Your order :number was cancelled | Who cancelled it and when, the customer's reason; "If you already sent money, reply…" (paid: "we'll be in touch about your refund") |
| Order refunded | We've refunded :refund for order :number | Amount, reason; timing depends on how they paid |
| Order changed | We've updated your order :number | The changes; "Please check the new total" |
| Note to the customer | A message about your order :number | The note, quoted |
| Return updated | An update on your return for :number | Return, status, staff's note; next step for approved / received / rejected |
| Back in stock | It's back: :product | Button **Order now** (opens the variant) |
| Flash sale starting | Starting now: :sale | Until when; button **Shop the sale** |
| Downloads ready | Your downloads for :number are ready | The files |
| Gift card codes | Your :store gift card is ready | Each code, value, redeem-by date, who it was sent to; how to redeem |
| Gift card for a recipient | :from sent you a :store gift card | The sender's message, the code, how to redeem |
| Points earned | You earned :points points with order :number | Balance and its value, expiry; "press Use points at checkout" |
| Points expiring | :points points expire on :date | Balance; unsubscribe link |
| Quote received / ready | We've received your quote request :number / Your quote :number from :store is ready | Valid until; "accept it to turn it into an order" |
| Staff: new order | New order :number from :name · :total | Order details; "Next: wait for the payment (due …)" or "it's paid, so prepare and ship it" |
| Staff: payment to check | Check payment for :number from :name | Sender, amount; "check the transfer, then approve or reject it" |
| Staff: order cancelled | Order :number from :name was cancelled | By the customer / staff / automatically, reason; "Its items went back into stock" |
| Staff: low stock | Low stock: :product (:quantity left) | Product, SKU, stock, alert level, what used the stock, when, sold in the last 7 days, other options; "Shoppers now see Only N left"; **Update stock** (product editor), **View product on the store** |
| Staff: out of stock | Sold out: :product | The order that took the last stock (linked) or "Stock changed by … in the admin", when, other options ("Smoked Teak: 8 left · Walnut: sold out"); what shoppers see now (sold out, back-in-stock requests and how many wait, or still orderable on backorder); same buttons |
| Staff: return requested | Return request for :number from :name | Return, customer, order; "approve or reject it" |
| Staff: balance overdue, paid after cancel, new quote, campaign missed | (see the lang file) | Order details and the next step |

The stock facts are one small set of queries per email (`Notifications\StockFacts`): the movement
that crossed the line (its id is passed by the listener), its order or staff user, the other
variants in one query, the waiting back-in-stock requests in one count, the last 7 days' sales in
one sum. Nothing per variant.

The texts live in `resources/lang/{en,id}/emails.php`; the Indonesian is written as Indonesian, not
translated word for word. Override them in the app's `lang/vendor/commerce/{locale}/emails.php`,
or per store in Settings → Emails.

## Settings → Store → Emails

For users with `commerce.settings.emails`. The page lists the emails of the modules that are on,
with a switch for each one that isn't locked.

Open an email to change:

| Field | |
| --- | --- |
| Send this email | The switch (not on locked emails) |
| Send to, And to users with the roles | Staff emails only; see [Staff recipients](#staff-recipients) |
| Also send a copy to | Customer emails (not codes and reset links); see [Copies](#copies-of-customer-emails) |
| Subject | Per site language |
| Heading, Text | Per site language; the heading and the opening sentence |
| Preview text | Per site language; the line shown after the subject in the inbox (empty: the opening sentence) |
| Attachments | Emails that can carry files; see [Attachments](#attachments) |

Leave a text empty to use the default. Texts can use placeholders:

| Placeholder | Becomes |
| --- | --- |
| `:number` | The order (or quote) number |
| `:store` | The store name |
| `:name` | The customer's name |
| `:first_name` | The customer's first name |
| `:total` | The order total |
| `:product`, `:quantity` | Stock emails: the product and option, what is left |
| `:courier`, `:tracking` | Order shipped |
| `:refund` | Order refunded: the amount |
| `:location` | Ready for pickup: the pickup location |
| `:balance`, `:due_date` | For an order paid with a deposit: what is left to pay and when it is due |

**Preview** opens the email rendered with the latest order (or a sample order when there is none),
in the main language; add `?lang=en` to the preview URL for another language.

**Test** sends the email to your own address, right away, with the same order.

The subject, heading and text show their default wording until you change it. Placeholders
(`:number`, `:name`, `:store`, and `:product`, `:balance` and `:due_date` where the email has them) are
chips under each text: a click puts one where the cursor is. A text saved as its default isn't
stored, so it keeps following the default (and its translations); clear a text to go back to it.

Saving is recorded in the activity log. The values are stored under `emails.<key>` in the store
settings: `enabled`, `subject`, `heading`, `intro` and `preheader` (each `{locale: text}`), `attachments`, and for
staff emails `addresses` and `roles`.

## Staff recipients

Each staff email goes to:

- the addresses in **Send to** (type one and press Enter); and
- every user with one of the roles in **And to users with the roles** (default: Shop Manager).

When **Send to** is empty and no roles have been saved for the email, it goes to the store email
(Settings → Store → General) and to the Shop Managers. When you choose roles but no addresses, it
goes to those users only. Each address gets the email once.

## Copies of customer emails

Customer emails have **Also send a copy to**: addresses (type one and press Enter) that get a hidden copy
(BCC) of every one sent, for example the owner's inbox for order confirmations.

## Attachments

| Email | Can attach | By default |
| --- | --- | --- |
| `order_received` | Invoice PDF, always or only while a manual payment is awaited | Invoice while awaiting a manual payment |
| `payment_link` | Invoice PDF | Invoice |
| `payment_received` | Invoice PDF | Invoice |
| `order_completed` | Invoice PDF | — |
| `quote_ready` | Quotation PDF | Quotation |
| `staff_new_order` | Packing slip PDF | — |
| `downloads_ready` | Download files | Download files |

"While a manual payment is awaited" (`invoice_to_pay`) attaches the invoice only when the order is
unpaid and paid by bank transfer, payment instructions (QRIS) or another manual method, not cash on
delivery or a gateway. The invoice then lists the accounts to transfer to, so it works as the bill.
After payment, **Payment received** sends it again as the receipt.

- PDFs are attached only while the `documents` feature is on. Attaching an invoice gives the order
  its invoice number if it has none yet. See [documents.md](documents.md).
- Download files are attached only for products delivered by attachment, and only files up to
  `downloads.attachment_max_mb` (10 MB). Larger files and external links are sent as links.
- Recipients can open a valid download link without signing in. See
  [Digital products](catalog.md#digital-products) for expiry, download limits and how forwarded
  links work.
- A file that fails to attach is reported to your error log; the email still goes out.

## Languages

- Customer emails are sent in the order's language, else the customer's language, else the main
  language.
- Staff emails are in the main language.
- Default texts ship in Indonesian and English (`resources/lang/{id,en}/emails.php`). Publish them to change the defaults for every store:

  ```bash
  php artisan vendor:publish --tag=commerce-translations
  ```

  Texts set in Settings → Store → Emails win over the translations.

## Notification rules

Commerce registers each store email with [Sunrice Notifications](https://github.com/Digital-Citra-Kreatif/sunrice-notifications).
The key is `commerce.<email>`, for example `commerce.order_received`. The existing subscriber
translates order, stock and payment events into the same typed `EmailEvent` used by direct
`Notifier::send()` and `sendTo()` calls. Register an extension email on every web and worker
process. No second listener or manual dispatch is needed.

**Settings → Store → Emails** remains the source of the store's switches, translations,
recipients, copies and attachment preferences. The module and store switches gate every rule.
**Settings → Email notifications** adds conditions and copy overrides. Grant
`notifications.manage` only to trusted editors. A rule can use the existing customer or
staff provider for its event. It cannot redirect a message to another address or role.
Staff addresses and roles stay in Commerce. Account authentication and bulk campaigns keep
their own delivery paths.

- Edit the system rule to change one message. The editor shows the built-in base copy.
  Each unchanged field inherits the merchant translation or the matching Commerce state at
  delivery. The rich body replaces the opening paragraph. The Blade part, actions, order
  details, footer and theme still come from Commerce. Leaving the system file selection at
  its default inherits the store's choice. Changing it selects the listed kinds.
- A custom rule sends an additional message for each match. Switch off the system rule in
  **Email notifications** to replace it with conditional rules. Leave the store switch on.
  The editor preview uses fictional data and the shared preview frame. Use Commerce's
  preview to inspect the store layout and a staging order to verify the complete result.
- Conditions use typed values. For example, choose `total_minor >= 100000` and `paid = false`
  with “all” to match unpaid orders worth at least Rp100.000 in IDR. The numeric total is
  zero while prices are pending. Insert `{total}` for the formatted amount. Private links,
  codes, notes, proofs, addresses and download tokens stay out of the variable list.

**Panduan singkat**

Buka **Pengaturan → Notifikasi email**, pilih notifikasi pesanan,
lalu sesuaikan syarat dan isi pesan. Gunakan **Pratinjau** untuk memeriksa teks.
Jika Anda hanya ingin mengubah pesan yang sudah ada, sunting notifikasi sistem agar
pelanggan tidak menerima dua email.

### Upgrade and deployment

1. Install the compatible Notifications package in the host application as described in
   [installation](installation.md#mail). Keep the existing app key. Drain old workers before
   switching producers. Run `php artisan migrate --force` for the package's `sn_rules` and
   `sn_deliveries` tables. Commerce settings stay in place. No backfill or replay is needed.
2. On a multi-tenant host, bind a scoped `Sunrice\Notifications\Context` before use.
   Return the trusted tenant ID from `tenant()`. In `run()`, enter the matching database,
   mailer, user and settings scopes and restore the previous scopes in a finally block.
   The default context is for one store only. Apply migrations on each applicable database.
3. Enable `Sunrice\Notifications\NotificationsPlugin` in the admin panel for the editor
   if plugin discovery is disabled. Run `php artisan sunrice:assets` and restart queue
   workers. Verify a staging order and an opted-in reminder with a capture mailer.
4. Keep history for the desired deduplication period. Retry only pending or failed
   deliveries after fixing the cause. Investigate sending or uncertain deliveries with
   the mail provider before considering any manual resend. For rollback, drain the new
   jobs before reverting code and keep the tables and key intact.

## Delivery

Sunrice Notifications handles the queue and delivery history. Commerce renders a Laravel
notification in the recipient's language.

- `Notifications\Notifier` resolves the audience. For each matching rule the package
  encrypts the delivery data and queues a job after commit. It deduplicates by tenant,
  event, occurrence, rule and normalized address. Use a stable `occurrence_id` in the
  context when retrying a direct call. Omit it for an intentional new send. The notifier
  returns the number of distinct destinations newly queued.
- The worker reloads records under the original tenant and checks eligibility, including
  staff roles, customer addresses, reminder deadlines and promotional consent. It skips
  stale deliveries and sends `StoreEmail` synchronously after the package claims the row.
  [Run a queue worker](installation.md#run-the-scheduler-and-a-queue-worker).
- Each email about an order is noted on the order's timeline ("Order received email sent"),
  visible to the customer for customer emails and internal for staff emails.
- Customer emails have the store email as Reply-To.
- Placeholder addresses of anonymized customers (`…@invalid.local`) are never emailed.

Configure a real mailer in `.env` (`MAIL_MAILER`, `MAIL_HOST`…). With the `log` mailer, or without a
running queue worker, the dashboard's health card warns.

The message is a markdown mail, `commerce::emails.store`, in the shared frame (see [Design](#design)):

```blade
<x-sunrice-mail::layout :frame="$mailFrame" :lang="$lang" :preheader="$preheader">
# {{ $heading }}
{{ $intro }}
@includeIf('commerce::emails.parts.'.$key)     {{-- the email's own part --}}
<x-sunrice-mail::button :url="$action['url']">…</x-sunrice-mail::button>
@include('commerce::emails.parts.summary')       {{-- the order summary, for order emails --}}
</x-sunrice-mail::layout>
```

The parts live in `resources/views/emails/parts/{key}.blade.php`; emails without a part show the
heading, text, summary and button only. `summary` is the items and totals, included in
`order_received`, `payment_received`, `order_completed`, `order_cancelled`, `quote_received`,
`quote_ready`, `payment_link`, `order_updated`, `staff_new_order`, `staff_new_quote` and
`staff_order_cancelled`.

The items table names each line the way the cart does (`Sunrice\Commerce\Cart\LineSummary`, the one
rule shared by the cart, the drawer, checkout, the order page, emails and documents): the product's name,
then on lines of their own in small muted text (13px, `#6b6b6b`) the variant as its options read
("Smoked Teak / 200 cm", never in brackets), the line's details, the flash sale that priced it and,
for a line the sale's allowance split, the cart's "1 × Rp4.200.000 sale + 1 × Rp5.250.000" (the two
order items it became are one line again, `Orders\OrderLines`). A set lists its pieces per set
("1× Senja Sofa · Oatmeal Linen / 2-Seater"). The HTML is `emails.parts.summary-table` (a table with
inline styles, no flex or grid; ITEM takes the width, QTY is narrow, amounts never wrap); the
plain-text part is `emails.parts.summary-text`:

```text
Bumi Reading Armchair
  Sage Linen
  Bedroom Flash Sale
  1 × Rp4.200.000 sale + 1 × Rp5.250.000
  Qty 2 · Rp9.450.000
```

To change how a line is named everywhere at once, change it in `LineSummary`; to restyle only the
email, override `emails/parts/summary-table.blade.php` in `resources/views/vendor/commerce/`. A part of
your own that lays out HTML can tell the two renders apart with
`Sunrice\Commerce\Notifications\MailPart::isText()`.

Every view receives:

| Variable | |
| --- | --- |
| `$key`, `$lang` | The email key and its language |
| `$order`, `$customer`, `$variant` | What the email is about (each may be null) |
| `$context` | Extra data: `shipment` (shipped), `reason` (cancelled, rejected), `by` (staff cancelled), `refund` (refunded), `note` (customer note), `changes` (order changed), `grants` (downloads), `quantity` (low stock), `confirmation` (payment confirmation to verify) |
| `$heading`, `$intro` | The texts from settings or the defaults |
| `$action` | `['label' => …, 'url' => …]` or null |
| `$replace` | The placeholder values |
| `$store` | `['name' => …, 'url' => …, 'logo' => …]` |
| `$mailFrame`, `$preheader` | The frame (`Sunrice\Account\Mail\MailFrame`: logo, color, footer) and the inbox preview line (the text) |

## Customizing templates

Override any view by copying it into `resources/views/vendor/commerce/`, keeping its path. For one
email's body:

```bash
mkdir -p resources/views/vendor/commerce/emails/parts
cp vendor/sunrice/commerce/resources/views/emails/parts/order_shipped.blade.php \
   resources/views/vendor/commerce/emails/parts/
```

Copy `emails/store.blade.php` the same way to change the frame of every store email. A part for an
email that has none (for example `order_completed.blade.php`) is picked up too.

From a service provider (a site or a package) you can point commerce at views of your own instead
of copying files:

```php
use Sunrice\Commerce\Facades\Commerce;

Commerce::emailTemplate('emails.order-shipped', 'order_shipped'); // one email's body
Commerce::emailTemplate('emails.store-frame');                     // the frame of every store email
Commerce::emailTheme('emails.theme');                              // the CSS emails are inlined with
```

A store email's body view gets the frame's variables (`$order`, `$customer`, `$context`, `$lang`,
`$store`, `$heading`, `$intro`, `$action`). Subjects come from Settings → Store → Emails. For invoices, packing slips and quotations see
[documents.md](documents.md#customizing-the-templates).

`php artisan vendor:publish --tag=commerce-views` copies all of commerce's views at once. Prefer
copying only the files you change, so the others keep getting updates.

## Design

Every email the store sends (store, staff and marketing emails, and the account package's sign-in
code, password reset, verification and new-account emails) uses one frame, Sunrice Account's
`<x-sunrice-mail::layout>` ([account docs](https://github.com/Digital-Citra-Kreatif/sunrice-account/blob/main/docs/index.md#the-email-frame)):

- A light background with a centred white card, 600px wide on a computer and the full width on a
  phone (Outlook gets a fixed 600px table). A thin bar in the brand color runs along its top.
- The header is the store logo (Settings → Store → General → **Logo**; a PNG or JPEG, shown at
  most 48px tall and 240px wide, so upload it at twice that size), or the store name without
  one. An SVG can't show in email: the name shows instead.
- **Brand color** (same section) colors the top bar, the buttons and links. Without it they are
  near-black ink. On a light color the button text turns dark.
- The heading, the text, then the email's blocks: label / value rows for staff (`details`), a
  code in a large monospace panel (gift cards), a tinted panel (how to pay, a shipment, points),
  the button (44px, full width on phones), then the order summary.
- The footer: "© 2026 Store · address" (the store address on one line), the contacts (WhatsApp,
  the phone when it's another number, the email), and **Shop** and **My account** links. Marketing
  emails and promotional store emails (points expiring) add why the person gets it and an
  **Unsubscribe** link; other emails have none.
- A hidden preview line (the email's text) shows after the subject in the inbox. Dark mode
  (`prefers-color-scheme`, Apple Mail and others) darkens the page and keeps the logo on a white
  pad. Every email has a plain-text part with the same content ("View order: https://…").

`Notifications\StoreMailFrame` gives the frame the store's details (`Account::mail()->extend()`)
and sends staff emails about a new account to the customer's page. The components
(`x-sunrice-mail::button`, `::code`, `::details`, `::panel`, `::divider`, `::muted`) work in a
part of your own; put each on a line of its own followed by a blank line. Staff emails about an
order include `emails/parts/order-details` (pass `extra` for more rows).

A frame of your own (`Commerce::emailTemplate('emails.store-frame')`, or a copy of
`emails/store.blade.php` made for Laravel's `<x-mail::layout>`) keeps Laravel's mail theme with the
brand color (`Templates::legacyFrame()`), as before 0.6.113. To restyle a component for every
email, copy it from the account package to `resources/views/vendor/account/mail/components/`.

Keep subjects and opening texts in Settings → Store → Emails where you can: the owner can then edit
them per language without a deploy.

## Adding an email

Extensions register their own email and send it with the notifier:

```php
use Sunrice\Commerce\Notifications\EmailDefinition;
use Sunrice\Commerce\Notifications\Notifier;

Commerce::registerEmail(new EmailDefinition(
    key: 'birthday_bonus',
    label: 'Birthday bonus',
    audience: 'customer',            // or 'staff'
    feature: 'loyalty',
    description: 'On the customer\'s birthday, with their bonus points.',
    lang: 'birthdays::emails.birthday_bonus', // default texts: .subject, .heading, .intro, .action
));

app(Notifier::class)->send('birthday_bonus', $customer, ['points' => 120]); // an Order, Customer or Variant
```

It appears in Settings → Store → Emails with its switch, texts, preview and test. Its body part is the
view `commerce::emails.parts.birthday_bonus`. See [extending.md](extending.md#emails).
