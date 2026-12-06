# Marketing emails

The `marketing` module (off by default; Settings → Store → Features → Marketing emails) sends
emails to customers who accept marketing:

- **Campaigns** (Shop → Marketing → Campaigns): one email to an audience you choose, now or at a
  time you set.
- **Automations** (Shop → Marketing → Automations): an email sent by itself to each customer a trigger finds,
  such as a cart left behind, a delivered order to review, a wishlist product on sale or a customer who
  hasn't ordered for 60 days. Automations keep quiet hours, respect a frequency cap and stop by
  themselves once the customer converts.

Both count opens and clicks, carry an unsubscribe link, and are sent by the queue, so the store
never waits for them. Staff need the permission `commerce.marketing.manage`.

## Contents

- [Who gets marketing email](#who-gets-marketing-email)
- [Audiences](#audiences)
- [Writing the email](#writing-the-email)
- [Campaigns](#campaigns)
- [Late and missed campaigns (after an outage)](#late-and-missed-campaigns)
- [Automations](#automations)
- [Recipes: abandoned cart, welcome series, reviews, win-back, price drops](#recipes)
- [Quiet hours, frequency cap and stopping when they convert](#quiet-hours-frequency-cap-and-stopping-when-they-convert)
- [Tracking and results](#tracking-and-results)
- [Unsubscribing](#unsubscribing)
- [Sending: queue, batches and limits](#sending-queue-batches-and-limits)
- [Privacy](#privacy)
- [Adding a trigger](#adding-a-trigger)

## Who gets marketing email

Only customers with marketing consent: the checkbox on the account's registration form and profile
page (the Accounts plugin's), copied to `accepts_marketing` on the customer record; staff can also
set it on the customer page in Shop → Customers. Never anonymized customers,
customers who asked to be deleted, or placeholder addresses. Consent is checked again when each
email is sent, so someone who unsubscribes after a campaign was queued doesn't get it.

The same consent governs promotional store emails outside campaigns: **Points expiring soon**
(`points_expiring`, see [pricing.md](pricing.md#refunds-cancellations-and-expiry)) goes only to customers
who accept marketing, with an unsubscribe link and one-click unsubscribe headers that withdraw the
consent (`Marketing\CustomerUnsubscribe`, a link signed per customer: `/mail/uc/{customer}/{token}`).
Order emails and **Points earned** are account notices and go to every customer.

## Audiences

Rules narrow the customers who accept marketing; all of them must match, or any one of them
(`Match: any rule`). The editor counts the matching customers as you change the rules.

| Rule | Matches customers who… |
| --- | --- |
| Hasn't ordered for (days) | ordered before, but not in the last N days |
| Ordered in the last (days) | ordered in the last N days |
| Has never ordered | have no orders |
| Orders: at least / at most | have that many orders |
| Total spent: at least / at most | spent that much (in whole currency units) |
| Bought one of the products | ordered one of the chosen products (cancelled and failed orders don't count) |
| Bought from the categories or brands | ordered a product in one of the chosen categories or brands |
| Became a customer in the last (days) | joined (registered or first ordered) in the last N days |
| Customer for more than (days) | joined more than N days ago |
| Account | registered, or guests (customers staff made for a manual order, without an account) |
| Has the role | have one of the default roles of new accounts (Settings → Accounts) |
| Email address contains | have that text in their address (`@yourcompany.com` for a staff-only test) |
| Language | use that language (the main language includes customers without one) |
| Province / City (address) | have a saved address in it (part of the name is enough) |
| Has products in their cart | have an active cart with products (signed-in customers) |
| Has products in their wishlist | have a wishlist with products (signed-in customers) |
| Opened a marketing email in the last (days) | opened any marketing email recently |
| Hasn't opened a marketing email in the last (days) | didn't open one recently |
| Received / Didn't receive the campaign | got (or didn't get) an earlier campaign |

`Sunrice\Commerce\Marketing\Audience` builds the query: `app(Audience::class)->query($audience)`.

## Writing the email

Each language has a subject, a preview text (shown after the subject in most inboxes), the text
(the rich text editor) and an optional button. A customer gets their language; empty parts use the
main language's. The email uses the store's frame, logo and brand color, like the store emails.

**Smart tags** are replaced for each customer. Add a fallback for empty values after a bar:
`{first_name|there}`. Unknown tags are sent as typed (the editor warns about them).

| Tag | Value |
| --- | --- |
| `{first_name}`, `{name}`, `{email}` | the customer |
| `{store_name}`, `{store_url}`, `{account_url}` | the store, its home page, My Account |
| `{orders_count}`, `{total_spent}` | their orders and spending |
| `{last_order_number}`, `{last_order_date}`, `{days_since_last_order}` | their last order |
| `{cart_url}`, `{cart_items}`, `{cart_total}` | their cart (abandoned-cart emails); `{cart_url}` opens their cart, after signing in, with the email's voucher applied |
| `{order_number}`, `{review_items}` | the order the email is about, and its products each with a **Write a review** link (review requests) |
| `{wishlist_items}`, `{wishlist_url}` | the wishlist products that got cheaper, old price struck through (price drops), and the wishlist page |
| `{voucher_code}` | the email's voucher code (Details → Voucher code; create the voucher in Shop → Vouchers) |
| `{unsubscribe_url}` | the unsubscribe page (every email already has an unsubscribe link at the bottom) |

The editor's **Smart tags** panel lists them in groups (Customer, Orders, Cart and wishlist, Store and
links, Voucher). Click one (or Tab to it and press Enter) to insert it at the cursor of the subject,
preview text or button you were editing; for the email text it is copied to paste. The row shows
**Inserted** or **Copied** for a moment. A new tag added to `SmartTags::all()` needs a group in
`TAG_GROUPS` (`resources/js/admin/lib/marketing.ts`); a frontend test checks this, and an ungrouped tag
would show under Other.

A voucher sent by email usually stays private: leave **Show on product pages** off on it. Turn it
on for a voucher every shopper may know, and product pages list it as a store voucher too (see
[Store vouchers on product pages](pricing.md#store-vouchers-on-product-pages)).

`{cart_items}`, `{review_items}` and `{wishlist_items}` are product lists: a photo, the name linked to
the product page (on the variant), details and the price, as an email-safe table with inline styles.
Put them on a line of their own in the text. The plain-text part lists them as lines with their links.

**Preview** renders the email with the first matching customer, and for an automation with a recent
real case of its trigger (the latest cart with products, the latest paid order, the latest wishlist
item), so product lists aren't empty; **Send me a test** sends it to you, with the subject marked
`[Test]`. Neither needs saving first.

## Campaigns

New campaigns start from a template (announcement, we miss you, first order nudge, thank our best
customers, recent buyers) that fills in the audience and the texts.

- **Send…** sends it now or at a time you choose (`commerce:tick` starts it when due). The audience is
  counted again when sending starts; each customer gets a campaign once, even if it is started twice.
- A scheduled campaign can be changed or taken back to draft until it starts.
- **Stop sending** cancels the emails not yet sent.
- A sent campaign can't be changed; **Duplicate** it to send a similar one.

Statuses: draft, scheduled, sending, sent, cancelled, missed (Indonesian admin: *Terlewat*).

## Late and missed campaigns

A scheduled campaign is started by `commerce:tick` (cron, each minute) and its audience is found by the
queue worker. If either was down when it was due (a server restart, a stopped worker…), the campaign is
reached late. A campaign planned for 09:00 for a morning promotion shouldn't land at 17:00, so:

| Reached… | What happens |
| --- | --- |
| up to `marketing.late_grace_minutes` (60) late | Sent as soon as the scheduler/worker is back, as usual. |
| later than that | **Not sent.** The status becomes **Missed** and staff are told (below). |

- **Where staff see it.** The campaign list shows *Missed* and "Due 6 Dec 2026, 09:00 WIB · not sent"
  (filter *Status → Missed*); opening it shows when it was due and why it wasn't sent, with **Send now**
  (asks for confirmation; the audience is counted again today) and **Reschedule** (the Send… dialog: pick
  a new time) or **Back to draft**. The texts and audience can still be changed. The dashboard to-do
  *Campaigns not sent (missed)* counts them until they are sent, rescheduled or deleted.
- **Who is told.** The staff email *Campaign not sent* (`staff_campaign_missed`, Settings → Emails, on by
  default) goes to that email's staff addresses (else the store email) and its roles, once per missed
  campaign; the activity log notes it too.
- **Never twice.** Marking is a conditional update (only one run of the scheduler or worker wins), a
  campaign never queues an email to the same customer twice, and a missed one sends nothing until staff
  act. The check is made twice: when the scheduler reaches it, and when the queue worker starts finding
  its audience (a worker that was down). Once emails are queued, the campaign finishes sending even if
  the worker stops for a while in between.
- **Send now from the editor** counts as a new send moment: if the worker is then down for longer than
  the grace period, that send is marked missed as well (nobody gets an announcement hours late).

```php
// config/commerce.php → 'marketing'
'late_grace_minutes' => 60,   // .env COMMERCE_CAMPAIGN_LATE_GRACE_MINUTES=60
```

| Value | Meaning |
| --- | --- |
| `60` (default) | Send up to an hour late; later: missed. |
| `0` | Never send late: only within the scheduler's own minute or two (`LateSend::ON_TIME_SECONDS`, 120 s). |
| `null` (`COMMERCE_CAMPAIGN_LATE_GRACE_MINUTES=null`) | Always send, however late (the behaviour before 0.6.69). |

In code: `Sunrice\Commerce\Marketing\LateSend::tooLate($campaign->scheduled_at)`; marking and the staff
email are `Marketing\MissedCampaigns::miss()`.

**Automations** don't have a send moment: they email each customer some time after something happened
(a cart left, an order delivered), and each step already checks it is still due when sent (the cart
not yet ordered, the customer not ordered again…), so they simply catch up after an outage, within
their quiet hours. Store emails tied to a moment are dropped by the queue when that moment has passed
(`StoreEmail::shouldSend()`): a flash sale's "it has started" reminder once the sale has ended or was
switched off (sent if the sale is still running), "your points expire on…" after they expired, and
"your balance is due" once it was paid or is overdue. Any store email can carry a `send_before` (ISO
date) in its context for the same.

## Automations

An automation has a trigger, a delay, optional audience rules on top, an optional voucher code,
its sending rules ([quiet hours and frequency cap](#quiet-hours-frequency-cap-and-stopping-when-they-convert))
and its email. It starts from the trigger's template.

| Trigger | Sends… | One email per | Stops (skipped at sending) when… |
| --- | --- | --- | --- |
| Abandoned cart | N hours (default 3) after a cart with products was last changed, if no order came of it | cart | the cart was ordered or emptied, or they ordered since |
| Welcome | N hours (default 1) after someone becomes a customer who accepts marketing: registering with the box ticked, or later subscribing (newsletter, profile) | customer | — |
| No first order yet | N days (default 7) after registering, to customers who haven't ordered | customer | they ordered |
| After an order | N days (default 7) after an order | order | — |
| Review request | N days (default 5) after the order reached them: a shipment marked delivered, a pickup collected, or else the order completed. Paid orders only | order | the order was cancelled or refunded, or every product has their review |
| Win back | N days (default 60) after the last order, if they haven't ordered since | last order | they ordered again |
| Wishlist price drop | when products in their wishlist cost at least N% (default 5) less than when they saved them, and are in stock | product and price | nothing is that cheap any more, or they bought it |

The price drop compares today's price for everyone (a flash sale included) with the price saved with
the wishlist item (`price_seen`; items saved before 0.6.38 start at that day's price). It doesn't
look back to a moment, so turning it on emails drops already running. A deeper cut is news again.

There is no birthday trigger (customers have no birthday field) and no browse-abandonment trigger
(product views aren't kept per customer). A package can add either: see
[Adding a trigger](#adding-a-trigger).

Every minute `commerce:tick` queues a job (`RunAutomations`) that asks each active automation's
trigger who became due since it last asked (at most a week back, after downtime). Turning an
automation on starts from that moment: customers who were already due don't get it. A paused
automation keeps its place and catches up when it is turned on again.

## Recipes

Each is an automation (Shop → Marketing → Automations → New automation); several automations with the
same trigger make a series.

- **Abandoned cart, 1 hour + 24 hours.** One automation *Abandoned cart* with 1 hour, a second with
  24 hours and a voucher code (e.g. `COMEBACK5`, made in Shop → Vouchers, *Show on product pages*
  off). The button links to `{cart_url}`: it signs them in if needed, opens their cart with the
  products still in it and applies the voucher ("Code COMEBACK5 applied."). Each sends once per cart;
  neither goes out once the cart was ordered.
- **Welcome series.** *Welcome* (1 hour) with a welcome voucher in the text (`{voucher_code}`), then
  *No first order yet* (3 or 7 days) for those who haven't ordered. Newsletter sign-ups and customers
  who tick the box in their profile later are welcomed too, once.
- **Review request.** *Review request*, 5 days: `{review_items}` lists what they bought with a review
  link each (product page `#reviews`; they sign in and write it there). Reviews must be on
  (`reviews` feature).
- **Win-back.** *Win back*, 60–120 days, with a voucher.
- **Price drop.** *Wishlist price drop*, 5–10%, with `{wishlist_items}` and the button on
  `{wishlist_url}`.

## Quiet hours, frequency cap and stopping when they convert

Each automation has a **Sending** card:

- **Don't send at night** (on by default, 21:00–08:00): emails due in those hours wait for the
  morning. The hours are read on the timezone you pick (default `commerce.marketing.timezone`, else
  the store's, `commerce.timezone`), so a store whose server runs on UTC can still keep Jakarta's nights quiet. Queued
  batches are delayed to the end of the quiet hours; a batch that reaches a worker during them puts
  itself back, and `RunAutomations` sends rows left queued (a sync queue, a lost job) once the hours
  end. Campaigns sent by hand go when staff send them.
- **Frequency cap** (default 3 emails in 7 days): someone who already got that many marketing emails
  (any campaign or automation) in the period is skipped (`Frequency cap` in the results). 0 turns it off.
- **Stopping when they convert:** right before sending, the trigger checks the reason still holds
  (table above); if not, the email is skipped (`No longer due`). Consent is checked again too.

Defaults for new automations: `commerce.marketing.quiet_hours` (`enabled`, `start`, `end`) and
`commerce.marketing.frequency_cap` (`emails`, `days`). Stored per automation in `trigger_config`
(`quiet_hours`, `frequency_cap`); `Marketing\SendingRules` reads them.

## Tracking and results

- **Opens**: each email carries a 1×1 image; loading it counts an open. Opens are approximate: some
  inboxes load images for everyone (Apple Mail Privacy Protection), some never.
- **Clicks**: every `http(s)` link (the unsubscribe link aside) goes through a short redirect that
  counts the click, then to the link. A click also counts as an open. Redirects only ever go to the
  email's own links, so the redirect can't be used to send people elsewhere.
- **Orders**: an order placed within `commerce.marketing.attribution_days` (7) of clicking a marketing
  email is that email's (the latest click wins; once per email). The results show how many orders and
  their total (`converted_count`, `revenue`), and the recipients list when each one ordered.
- **Results** (open a sent campaign, or Results on an automation): sent, failed, open and click
  rates, unsubscribes, orders, clicks per link and the latest recipients with why any were skipped.

Set `commerce.marketing.track` to `false` to stop counting opens (clicks still redirect).

## Unsubscribing

Every email has an unsubscribe link at the bottom and `List-Unsubscribe` headers with one-click
unsubscribe (RFC 8058), which Gmail and others show next to the sender. The link opens a page that
asks to confirm, so link checkers in mail systems don't unsubscribe anyone. Unsubscribing removes
the marketing consent; order emails keep coming. Staff can switch it back on from the customer page.

The tracking and unsubscribe links live under `/mail/` (`commerce.marketing.path`), work without a
session or cookies, and keep working while the module is off.

## Sending: queue, batches and limits

Run a queue worker (`php artisan queue:work`); the store health check warns when none is running.

1. Starting a campaign queues `StartCampaign`, which finds the audience in chunks and adds one row
   per recipient (`commerce_campaign_sends`; a unique key stops duplicates).
2. The rows are sent by `SendMarketingEmails` jobs in batches of `batch_size` (50). Each row is
   claimed before it is sent, so a retried job never sends an email twice.
3. With `per_minute` set, batches are spread out to stay under your mail provider's limit.

| Config | Default | |
| --- | --- | --- |
| `marketing.queue` | `null` (`COMMERCE_MARKETING_QUEUE`) | Queue for the marketing jobs (e.g. `marketing`, so order emails never wait behind a campaign) |
| `marketing.mailer` | `null` (`COMMERCE_MARKETING_MAILER`) | Mailer for marketing emails (e.g. a separate provider or IP); null is the default mailer |
| `marketing.batch_size` | `50` | Emails per job |
| `marketing.per_minute` | `0` (`COMMERCE_MARKETING_PER_MINUTE`) | Spread batches to about this many emails a minute; 0 sends as fast as the workers can |
| `marketing.track` | `true` | Count opens |
| `marketing.path` | `mail` | Path of the tracking and unsubscribe links |
| `marketing.keep_days` | `365` | Recipient rows older than this are pruned (`commerce:prune`); campaigns keep their totals |
| `marketing.timezone` | `null` (`COMMERCE_MARKETING_TIMEZONE`) | Default clock of new automations' quiet hours; null is the store's (`commerce.timezone`) |
| `marketing.quiet_hours` | `['enabled' => true, 'start' => '21:00', 'end' => '08:00']` | Quiet hours new automations start with |
| `marketing.frequency_cap` | `['emails' => 3, 'days' => 7]` | Frequency cap new automations start with |
| `marketing.attribution_days` | `7` | Days after a click in which an order counts as the email's; 0 turns it off |
| `marketing.late_grace_minutes` | `60` (`COMMERCE_CAMPAIGN_LATE_GRACE_MINUTES`) | How late a scheduled campaign may still be sent after an outage; later it is missed. 0: only on time; null: always ([details](#late-and-missed-campaigns)) |

## Privacy

Recipient rows keep the email address, status and open/click times. Anonymizing a customer deletes
their rows (the campaigns' totals stay). No IP addresses or user agents are stored for opens or
clicks.

## Adding a trigger

Implement `Sunrice\Commerce\Marketing\Automations\Trigger` (or extend `CustomerTrigger` for a date
on the customer record) and register it:

```php
Commerce::registerMarketingTrigger(new BirthdayTrigger);
```

`recipients($delay, $from, $to)` yields a `Recipient` for everyone whose moment fell in
`($from, $to]`, with a dedupe key (one email per key) and context. Add its starting texts as
`commerce::marketing.templates.{template()}` translations, or your package's own. `delay()['unit']`
is `hours`, `days` or `percent` (the number the editor asks for).

Two optional interfaces:

- `Automations\ChecksStillDue::stillDue(?Customer $customer, string $dedupeKey, array $context): bool`
  is asked right before sending; false skips the email ("No longer due"), so the automation stops
  when the customer converts.
- `Automations\HasSampleContext::sampleContext(): array` gives the editor's preview a recent real
  context (`['cart_id' => …]`, `['order_id' => …]`).

A birthday trigger, for a store that keeps birthdays in the customer's `meta`:

```php
use Carbon\CarbonInterface;
use Sunrice\Commerce\Marketing\Audience;
use Sunrice\Commerce\Marketing\Automations\Trigger;
use Sunrice\Commerce\Marketing\Recipient;

final class BirthdayTrigger implements Trigger
{
    public function key(): string { return 'birthday'; }
    public function label(): string { return 'Birthday'; }
    public function description(): string { return 'On the morning of their birthday.'; }
    public function delay(): array { return ['unit' => 'hours', 'label' => 'Hours after midnight', 'default' => 9]; }
    public function template(): string { return 'birthday'; } // lang: commerce::marketing.templates.birthday or your own

    public function recipients(int $delay, CarbonInterface $from, CarbonInterface $to): iterable
    {
        // Everyone whose birthday it is (the delay's hours after midnight); the dedupe key sends once a year.
        $day = $to->copy()->subHours($delay)->format('m-d');
        foreach (Audience::reachable()->where('meta->birthday', 'like', "%-{$day}")->lazyById() as $customer) {
            yield new Recipient($customer, $customer->email, $customer->locale ?? 'id', 'birthday:'.$to->year);
        }
    }
}
```
