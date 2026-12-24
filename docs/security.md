# Security

How Sunrice Commerce (with Sunrice Account for shopper sign-in) protects a store, what a store
owner must set, and what to keep in mind when extending it. Last full audit: 0.6.63 (Account 0.3.3).

## Contents

- [Before going live](#before-going-live)
- [Who can open what](#who-can-open-what)
- [Signing in](#signing-in)
- [Forms, links and redirects](#forms-links-and-redirects)
- [Typed text in pages and emails](#typed-text-in-pages-and-emails)
- [Full-page cache](#full-page-cache)
- [Payments and webhooks](#payments-and-webhooks)
- [Uploads and downloads](#uploads-and-downloads)
- [Rate limits](#rate-limits)
- [Logs](#logs)
- [Known limits](#known-limits)
- [Reporting a problem](#reporting-a-problem)

## Before going live

`php artisan commerce:doctor` (and the admin dashboard's health panel) checks these; the
**Security settings** check (0.6.63) fails or warns when one is wrong.

| Setting | Live value | Why |
|---|---|---|
| `APP_DEBUG` | `false` | With debug on, any error page shows code, `.env` values and customer data. |
| `APP_URL` | `https://…` | Links in emails and the sitemap; the page cache only keeps pages of this scheme. |
| `SESSION_SECURE_COOKIE` | unset or `true` | Unset follows the request (Secure on https). `false` sends the sign-in cookie over plain http too. |
| `SESSION_HTTP_ONLY` | unset or `true` | Scripts can't read the sign-in cookie. |
| `SESSION_SAME_SITE` | `lax` (default) or `strict` | Other sites can't send the sign-in cookie along (CSRF backstop). |
| `QUEUE_CONNECTION` | a real queue (`database`, `redis`) | Emails (sign-in codes too) are sent off the request; a `sync` queue makes "this address has an account" measurable by response time. |

Also: serve the site only over HTTPS (redirect http → https at the web server), keep
`storage/` and `.env` outside the web root, and give staff the narrowest role (Shop manager,
Support…) rather than Super admin.

Security headers (`X-Frame-Options: SAMEORIGIN`, `X-Content-Type-Options: nosniff`,
`Referrer-Policy`, `Strict-Transport-Security` on https) come from Sunrice CMS; cart, checkout,
order and account pages also send `Cache-Control: no-store, private` and `noindex`.

## Who can open what

**Shoppers.** Every shopper page reads the signed-in customer's own records only; another
customer's id gives a 404, never a 403 that would confirm it exists.

- `/order/{key}` (and its pay, invoice, cancel and payment-confirmation pages), `/quote/{key}`:
  the order's account, signed in (`Orders\OrderAccess`). The key names the order; it never opens
  it by itself.
- My Account orders, returns, cancel, buy again, addresses, downloads: queries are scoped to
  `user_id` / `customer_id` of the signed-in account.
- Cart lines (`/cart/items/{item}`, the cart API) are looked up inside the visitor's current cart.
- Wishlist: your own; a shared wishlist opens by its 40-character token only while sharing is on.
- Reviews: only signed-in verified buyers; writing again replaces the customer's own review.
- Download links: 64-character tokens, use counts decremented atomically, expired or used up
  answers 410; external links must be `http(s)`.
- Stock alerts ("email me when it's back"): only for published, sold-out variants (0.6.63).

**Staff.** Every admin page and action checks a permission (`commerce.orders.view`,
`commerce.orders.refund`, `commerce.payments.verify`, `commerce.settings.*`…), and order lists,
exports, bulk actions, the order editor's preview and the AI (MCP) tools go through
`AdminOrderScopes`, so a role limited to some orders sees only those. AI tools run as the token's
user, register only when the `ai_tools` feature is on, and re-check the tool's permission on
every call. Extensions adding admin pages must call `$this->authorize()` the same way.

## Signing in

Sunrice Account (`sunrice/account`) handles shopper sign-in:

- **Emailed codes:** 6 random digits, stored only as a keyed hash, tied to the browser session
  that asked, valid for Settings → Accounts → code minutes (10 by default, at most 60).
  Each code allows 5 tries and is single use (counted atomically, so parallel requests can't
  get extra guesses or use one code twice). Per address: 1 code a minute, 5 an hour from any IP;
  per IP 10 codes per 10 minutes and 30 checks. Wrong codes across codes lock the address for
  15 minutes.
- **No enumeration:** asking for a code answers the same for every address; every failure
  (wrong, expired, used, locked, no code sent) says "That code isn't right". Registering with a
  taken address emails that address instead of saying so. Password reset answers the same for
  every address.
- **Passwords:** 8+ characters, not the email or name, not in known leaks; 5 wrong tries per
  10 minutes per address + IP and 20 an hour per address from any IP.
- The session id changes on sign-in (no fixation); a new email address needs the current
  password and is verified again.

## Forms, links and redirects

- Every state-changing route is POST/PUT/PATCH/DELETE with Laravel's CSRF token. The one
  exception is the search log's beacon (`POST /commerce/api/search-log`): it only counts a search,
  is rate limited, and since 0.6.63 counts at most `analytics.search_log.per_visitor_hourly`
  (60) searches per address an hour, so a script can't fill the Searches report.
- Forms validate their fields explicitly (no `$request->all()` straight into a model); admin
  actions that take the whole request pass it through their own validator.
- Redirects after sign-in (`?return=`) accept only a path on this site or a URL of this host;
  backslashes, control characters and `user@host` forms are refused. Commerce's own redirects
  are built from route names.
- Throttled writes: `commerce-cart`, `commerce-checkout`, `commerce-voucher`, `commerce-confirm`
  rate limiters; checkout and payment are also guarded against double submits (one order per
  submit, see [Checkout](checkout.md)).

## Typed text in pages and emails

- Blade escapes with `{{ }}`; the few `{!! !!}` print translations whose values are escaped
  first. The admin (React) never sets raw HTML; search terms in the Searches report are plain text.
- CSV exports (orders, products, reports) prefix cells starting with
  `= + - @` and tab/CR with an apostrophe, so a spreadsheet won't run them as formulas.
- **Emails are Markdown.** Before 0.6.63 a shopper's name, note, cancellation reason, return
  reason, gift card message or payment sender was printed into staff and customer emails as
  Markdown, so a name like `[Approve payment](https://evil.example)` became a real link in a
  store email. Those values now go through `commerce_mail_text()` / `MailText::fill()`; use them
  for every value you didn't write in your own email templates ([Helpers](helpers.md#commerce_mail_text)).

## Full-page cache

Kept pages are only the anonymous visitor's version:

- Commerce's own routes (cart, checkout, order, account, API) are never kept.
- A visitor with a cart or wishlist cookie, a comparison or a signed-in account always gets a
  fresh page.
- Each kept page gets the visitor's own CSRF token on the way out.
- The cache key uses `APP_URL`'s host, the scheme and an allow-list of query parameters
  (filters, `page`, `variant`), so `X-Forwarded-Host` or random query strings can't poison or
  split it.

## Payments and webhooks

- One writer of payment state (`Payments\Actions\RecordPaymentResult`): a gateway notification is
  matched to its payment by the gateway's reference, amount and currency; a repeated or
  out-of-order notification changes nothing twice (idempotent), an amount that doesn't match is
  recorded as a mismatch for staff instead of marking the order paid.
- Webhook routes verify each gateway's signature or token (Midtrans `signature_key`, Xendit
  `x-callback-token`, Biteship); failed attempts are logged without the payload and throttled.
- Manual bank-transfer confirmations are rate limited per order and IP and need staff with
  `commerce.payments.verify` to approve.

## Uploads and downloads

- Payment proofs: JPG, PNG, WebP or PDF up to `commerce.payments.proof_max_kb` (5 MB). The type
  comes from the content. An image's size is checked before it is unpacked (up to 16 million pixels),
  Imagick draws it within a memory limit and without the disk, and it is
  re-encoded (metadata and anything hidden in the file dropped); all are stored under a random name
  on a private disk (`commerce.payments.proof_disk`) and shown only to staff who can verify payments.
- Product CSV import: preview first, applied only with the preview's token by the staff member
  who made it.
- Digital downloads: see [Who can open what](#who-can-open-what).

## Rate limits

| Limiter | Where |
|---|---|
| `commerce-cart` | cart, wishlist, compare, order and quote actions |
| `commerce-checkout` | placing orders, paying |
| `commerce-voucher` | trying voucher codes |
| `commerce-confirm` | payment confirmation form (per order and IP) |
| `commerce-search` / `commerce-tracking` | live search count, search log beacon |
| Account `code`, `code-check`, `login`, `profile` | sign-in codes, passwords, email change |

## Logs

Commerce never logs passwords, sign-in codes, payment keys, signatures or webhook payloads.
On a server where `MAIL_MAILER=log` (staging), emails — sign-in codes included — are written to
the mail log: use a real mailer on a live store.

## Known limits

- **Account lockout by a stranger:** 20 wrong passwords an hour lock password sign-in for that
  address (anyone can trigger it). Emailed codes still work, which is the safer trade-off.
- **Passwordless email change:** an account without a password can change its email from a
  signed-in session alone; the new address must be verified again when verification is on.
- **`sync` queue:** see [Before going live](#before-going-live).

## Reporting a problem

Email the maintainers (Digital Citra Kreatif) privately with steps to reproduce. Please don't
open a public issue for a security problem.
