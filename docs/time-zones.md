# Time zones

- [Two zones](#two-zones)
- [Setting the store's zone](#setting-the-stores-zone)
- [Changing the zone of a running store](#changing-the-zone-of-a-running-store)
- [What follows the store's zone](#what-follows-the-stores-zone)
- [In your code](#in-your-code)
- [Why not just change app.timezone?](#why-not-just-change-apptimezone)

## Two zones

Since 0.6.57 Commerce keeps two time zones apart:

| Zone | Setting | Used for |
|---|---|---|
| **Storage** | `app.timezone` (`APP_TIMEZONE`, UTC by default) | How Laravel writes and reads every date column: a plain wall-clock time without an offset |
| **Store** | `commerce.timezone` (`COMMERCE_TIMEZONE`), falling back to `app.timezone` | Everything shoppers and staff read and type |

A store in Jakarta can keep storage on UTC and set `COMMERCE_TIMEZONE=Asia/Jakarta`: a flash sale
stored as ending at `2026-12-13 15:00:00` (UTC) reads "Ends 13 Dec, 22:00 WIB" on the storefront and
"13 Dec 2026, 22:00" in the admin, and ends at that same moment.

The admin doesn't repeat the zone after every time. A page with times says it once, "Times are in
Jakarta time (WIB).", and only to a person whose own device reads another clock.

When `commerce.timezone` is empty the store's zone is `app.timezone`, so stores that already set
`APP_TIMEZONE=Asia/Jakarta` behave as before.

## Setting the store's zone

```dotenv
# .env
COMMERCE_TIMEZONE=Asia/Jakarta   # WIB; Asia/Makassar = WITA, Asia/Jayapura = WIT
```

```bash
php artisan config:cache          # if you cache config
php artisan commerce:stats --rebuild
php artisan cache:clear           # kept storefront pages carry the old labels
```

Use an IANA name (`Asia/Jakarta`), not an offset. An unknown name is ignored (the store falls back
to `app.timezone`). Labels use the names Indonesian shoppers know: **WIB** for Asia/Jakarta and
Asia/Pontianak, **WITA** for Asia/Makassar, **WIT** for Asia/Jayapura; elsewhere the zone's own
abbreviation when it has a real one (UTC, IST…), else an offset such as "UTC+8".

Indonesia has no daylight saving time. Nothing in Commerce relies on that: day starts and ends go
through the zone's own rules.

## Changing the zone of a running store

Nothing stored changes, so there is no data to convert: every order, promotion and voucher keeps its
real moment and only reads in the new zone. A sale that ended at 15:00 UTC still ends then; its label
changes from "15:00 UTC" to "22:00 WIB".

Two things to do afterwards:

1. `php artisan commerce:stats --rebuild`. Report days are store dates, so past days are recounted
   from midnight in the new zone (an order at 00:30 WIB moves from the previous UTC day to its WIB
   day).
2. `php artisan cache:clear`, for kept pages.

Times you entered as wall-clock times before the change keep their moment, not their wall-clock
reading: a Bedroom sale saved as starting "8 Dec 00:00" while the store read UTC now shows
"8 Dec, 07:00 WIB". Edit it if you meant midnight in Jakarta.

## What follows the store's zone

- **Storefront**: flash sale and voucher labels ("Ends 13 Dec, 22:00 WIB", "Starts 8 Dec, 07:00 WIB"),
  countdowns (they count to the instant, so they are right in any zone), order pages and the order
  list, payment deadlines, points expiry, reviews' dates, downloads' expiry, today's date in the
  bank-transfer confirmation form (and its "not in the future" check).
- **Emails and documents**: dates in order, payment, quote, gift card and points emails; the date
  and time on invoices, quotations and packing slips ("7 December 2026, 00:30 WIB"); document
  numbers' `{Y}{m}{d}` tokens and daily/monthly/yearly counters.
- **Admin**: lists (orders, flash sales, vouchers, pricing and loyalty rules, gift cards, reviews,
  returns, campaigns, webhooks), order and customer pages, the date-time inputs of flash sales,
  vouchers, pricing and loyalty rules (labelled "Starts (WIB)"), the campaign "Send at" field and
  "Paid on"; the order and customer filters (Today, Last 7 days…), CSV exports' dates.
- **Reports and dashboard**: day boundaries (midnight WIB), presets (Today, This week, This month…),
  the store card's "today", and the nightly `commerce:stats` run at 00:20 store time.
- **Promotions**: what the owner types is read in the store's zone and saved as that moment;
  gift cards' and quotes' "Redeem by"/"Valid until" end at 23:59:59 on that store day; points lots
  expire at the end of their store day.
- **Marketing**: automations' quiet hours default to the store's zone
  (`commerce.marketing.timezone` still overrides it).

The page-cache flip at a flash sale's start and end, voucher and promotion windows and the queue
compare instants, so they were never affected by the zone.

Sunrice CMS dates outside Commerce (blog post dates, comments, scheduled publishing) follow
`app.timezone`, as the CMS documents.

## In your code

`Sunrice\Commerce\Support\StoreTime` is the store's clock:

```php
use Sunrice\Commerce\Support\StoreTime;

StoreTime::zone();                       // "Asia/Jakarta"
StoreTime::abbreviation();               // "WIB"
StoreTime::local($order->placed_at);     // a Carbon in the store's zone, to show
StoreTime::format($sale->ends_at, 'j M, H:i'); // "13 Dec, 22:00 WIB"
StoreTime::date($order->placed_at);      // "7 December 2026"
StoreTime::panel($order->placed_at);     // "7 Dec 2026, 00:30", for a list or page of the admin; false as second argument: the date alone
StoreTime::today();                      // "2026-12-07" (the store's date)

// Typed by a person or sent by a tool → a moment in the storage zone, ready to save or query:
StoreTime::parse('2026-12-13 22:00');    // 15:00 UTC (no offset = store time)
StoreTime::parse('2026-12-13T22:00+07:00');
StoreTime::startOfDay('2026-12-11');     // 2026-12-10 17:00:00 UTC
StoreTime::endOfDay(StoreTime::now()->addDays(14));
```

In Blade, the helpers do the same:

```blade
{{ commerce_time($order->placed_at, 'j F Y, H:i') }}  {{-- 7 December 2026, 00:30 WIB --}}
{{ commerce_date($order->placed_at, 'j M Y') }}       {{-- 7 Dec 2026 --}}
```

Rules for theme and extension code:

- Never `->format()` / `->translatedFormat()` a model date directly for people: models return it in
  the storage zone. Use `commerce_time()` / `commerce_date()`.
- Pass storage-zone moments to queries (`StoreTime::startOfDay()`, `now()`), never a Carbon in the
  store's zone: the query builder writes a date's wall clock without converting it.
- Read what people type with `StoreTime::parse()`; `Carbon::parse()` would read it as storage time.
- Use `StoreTime::today()` instead of `today()` / `now()->toDateString()` in date validation rules.

Admin pages get `commerce.timezone` and `commerce.timezone_label` as shared props;
`lib/dates.ts` has `formatDateTime()` / `formatDate()` (store zone, not the device's, in the panel's language) and
`toLocal()` / `fromLocal()` for `datetime-local` inputs. A list column with times has the type
`datetime` (`new Column('used_at', 'Used', type: 'datetime')`), which adds the line about the zone; other
pages show it with `components/StoreTimeNote.tsx`.

## Why not just change app.timezone?

Laravel stores dates without an offset in `app.timezone`. Switching it on a store with data means
rewriting every date column of every package (Commerce, CMS, Account, Laravel's own tables) and any
naive dates inside JSON, in one go, with the site down, or every stored moment moves by the offset.
That can't be proven complete for every installation. Keeping storage fixed and choosing the zone
people see makes the change free and reversible: set `COMMERCE_TIMEZONE`, rebuild stats, done.

New stores may still set `APP_TIMEZONE=Asia/Jakarta` from day one (and leave `COMMERCE_TIMEZONE`
empty); both setups read the same.
