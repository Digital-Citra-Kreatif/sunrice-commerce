# Changelog

## 0.6.159 (2026-12-31)

- Shop labels distinguish order numbers, WhatsApp numbers, price quotes, voucher terms, email recipients and view counts in the shared Indonesian panel. CSV headers and MCP report labels stay the same.

## 0.6.158 (2026-12-31)

- Store settings keep their section menu on detail pages and fold it on phones. Payment fields can put technical notes under **For developers**.
- Shop editors keep Save in the header. Reports and Loyalty use panel tabs, and product imports show Apply only when rows change.
- Shop forms now use panel selectors, checkboxes and calendars. Scheduled times still use the store clock.

## 0.6.157 (2026-12-31)

- The admin writes dates one way, "19 Oct 2026, 14:30" ("19 Okt 2026, 14.30" in Indonesian), in lists,
  pages and dialogs. The store's time zone is no longer repeated after every time: a page says
  "Times are in Jakarta time (WIB)." once, and only on a device whose clock reads another zone.
  The shop, emails and documents keep theirs.
- Counts, points and percentages are grouped in the panel's language everywhere: 12,500 in
  English, 12.500 in Indonesian.
- A new store writes money as "Rp 150.000", with a space that never breaks the line. A store that
  has saved its General settings keeps its format; switch the space on there. Amounts themselves,
  CSV files, feeds, webhooks and the integers of the API don't change.
- Payment, confirmation, download, product and stock change states, webhook events and who made a
  timeline entry read as words in the panel's language, and messages after an action that were
  only in English have their Indonesian line.
- One set of words for one action: **Mark as paid**, **Permanently delete**, "tempat sampah". Tax
  rates, regions and couriers are added with "Add a rate", "Add a region" and "Add a courier".
- Remove and Move up in repeated rows are icons, named after their row for screen readers, and long
  rows fit a phone. An email's description in Store settings has its own full line on a phone.
- Charts use the panel's accent and greys, so they follow its branding and dark mode.
- An order panel of an extension is left out when its data closure returns `null` for that order
  ([Orders](docs/extending.md#orders)). Panels that return an array, or have no closure, show as before.
- The stock reasons of the admin's product endpoint are `{value, label}` pairs instead of words.
- Lists and report tables stack on a phone and a small tablet: every row shows each value beside its
  heading, with nothing to scroll sideways. On a wider screen long text gives up its room first, with
  the whole of it in a tooltip, so amounts, statuses and buttons stay in view in Indonesian too, from
  1280px. Amounts and quantities are at the right, and "Quote" is under a quote's number.
- The orders trash is a list of its own, opened with **Trash** beside Columns: a red mark in the
  title, a note with the way back, and **Restore** and **Permanently delete** on each row and for the
  ticked orders. Orders that received a payment stay, and say so. An order in the trash has a red
  "In the trash" beside its number.
- An empty list says what is missing ("No orders yet."), and a search without results has **Clear
  filters**. A slow list shows placeholders while it loads.
- Status colours mean one thing everywhere: red only for what failed or is in the trash, amber for
  what the store should act on or still waits for, green for good or done, grey for the rest
  (Cancelled, Refunded, Expired, Scheduled).
- In lists, the name opens the record; a click elsewhere in the row no longer does. In Inventory the
  stock number itself opens **Adjust stock**. The orders list starts without the Shipping column:
  switch it on under Columns. Columns someone already chose stay.
- Inventory: on a slow computer, "-6" typed right after opening **Adjust stock** from a row's menu could
  lose its minus and add 6. What is typed now stays.
- Restoring and permanently deleting an order respect `Commerce::scopeAdminOrders()`, as its pages do.
- Requires `sunrice/admin` 0.8.31 or later.

## 0.6.156 (2026-12-30)

- Inventory: each row has a "…" menu with **Adjust stock** and **Edit product**, so stock can be
  adjusted with the keyboard, and the product's name opens the product.
- Tick boxes, Remove, Move up/down, and the quantity, price and SKU boxes in tables have the name
  of what they act on for screen readers.
- Two people editing the same order, quote, voucher, settings page or any other Commerce form no
  longer overwrite each other: the later save is refused, what was typed stays, and the page offers
  **Load theirs** or **Save mine anyway**. Changes the form doesn't show, and saves by the API,
  MCP tools and imports, are not affected.
- Saving an order, quote or campaign right after typing always shows why it was refused ("Not
  enough stock…"); the live totals no longer swallow the message.
- Updated es-toolkit, which the admin's charts use, from 1.52.0 to 1.54.0 for its security fixes.

## 0.6.155 (2026-12-30)

- Commerce now requires Account 0.3.16 or newer in 0.3 for the
  [email verification fix](https://github.com/Digital-Citra-Kreatif/sunrice-account/security/advisories/GHSA-m732-9qwm-8cq8).
- Transactional store emails now use Sunrice Notifications for typed rules, encrypted
  after-commit delivery and tenant-scoped history. Existing store settings, templates
  and extensions remain in use. Direct sends can provide `occurrence_id` for retries.
- Composer installs [Notifications](docs/installation.md#mail). Run migrations, publish
  panel assets and restart workers. See [the upgrade guide](docs/emails.md#upgrade-and-deployment).
- Inventory → Adjust stock keeps what is typed: "-5" takes 5 off. Text that isn't a whole
  number is refused under the box, and a stock history that couldn't be loaded says so, with
  a button to try again.
- Status labels, change figures and notices follow the panel's light or dark mode, not the
  computer's. A webhook that was switched off after failures has a red label.
- Long amounts fit their card in reports, "QRIS" keeps its capitals on the Payments page,
  and product import says "1 row can't be used".
- A webhook's signing secret is shown once, after creating or renewing it, with a Copy button;
  later its page shows the last four characters. **Renew** replaces the "New signing secret"
  switch in the form. Existing webhooks keep their secret. Recent deliveries stand in a table.
- Leaving an order, quote, campaign or automation, or an order's note, with unsaved changes asks
  first, and Ctrl/Cmd+S saves. The shortcut never places an order or sends anything to a customer.
- Actions that email a customer (payment link, downloads again, ready for pickup, completed,
  password reset, verified email) and taking a download away ask first, with the customer's name.
- Editing an order or quote with items bought in a flash sale saves; the items keep their sale.
- An order made by staff is saved without an error while a webhook listens to "Order placed".

Update with `composer update "sunrice/*" -W`, then run `php artisan migrate --force` and
`php artisan sunrice:assets`, and restart queue workers.

## 0.6.154 (2026-12-24)

### Security

- Payment proof images are checked before they are unpacked, so a small file can't take more memory or disk than the server has. An image may have up to 16 million pixels. Animated WebP, and JPEG or PNG files that aren't built as they should be, are refused with a message on the form, and the order stays unpaid. While Imagick draws a proof it has a memory limit and uses no disk; servers with only GD apply the same checks.

### Changed

- Payment proof images are turned upright and those over 6 million pixels are made smaller, by area, so long screenshots stay readable. JPG, PNG and WebP keep their type, and stored proofs are not touched.
- `Payments\ProofFiles::store()` takes the type from the file's content only. A project that calls it directly with a type the form doesn't accept, such as GIF, now gets the validation error.
- Add the message `commerce::payments.confirm.proof_image_too_large` in English and Indonesian.

Update with `composer update sunrice/commerce` and restart long-running queue workers. No migrations or asset publication required.

## 0.6.153 (2026-12-24)

- `composer update` and `php artisan sunrice:assets` no longer stop with `Undefined constant "GLOB_BRACE"` while publishing the theme, on PHP builds without that constant (musl, Alpine and some others).

Update with `composer update sunrice/commerce`. No migration is required.

## 0.6.152 (2026-12-19)

- Monitor a database queue with `php artisan commerce:queue-status`. It reports ready jobs, the oldest wait, expired reservations and recorded failures without replaying jobs. See the [command reference](docs/commands.md) for alert thresholds and recovery.
- Add a 20-buyer stock contention case and report median and p95 timings in the [catalog and checkout benchmark](docs/testing-concurrency.md).

No migration or asset publication is required for this update.

## 0.6.151 (2026-12-19)

Update with `composer update sunrice/commerce` and restart long-running queue workers. No migrations or asset publication required.

### Changed

- Cart and checkout prepare pricing rule targets once per calculation and skip unnecessary category and brand lookups.
- Signed-in shoppers with no wishlist now need one wishlist lookup per request across product cards. Adding or removing a product refreshes the saved state.
- Hosted checkout using the standard redirect gateway releases Commerce database locks while the provider creates the payment page. Concurrent submissions cannot open the same draft twice. Late responses cannot replace a newer attempt. If a worker stops before saving the redirect, the scheduled expiry check can reclaim the reservation. See [Payments](docs/payments.md).

### Testing

- Added query and rendering limits for large carts and checkout, a signed-in checkout benchmark, and a concurrent payment start test.

## 0.6.150 (2026-12-19)

Update with `composer update sunrice/commerce` and restart long-running queue workers. No migrations or asset publication required.

### Changed

- Catalog pages reuse tax and tier pricing services within each request and avoid redundant work when rendering variant choices.
- Inventory reservations and releases load products and active variants in batches while retaining stock checks.
- Marketing jobs fetch campaign messages in batches and still check consent for each recipient immediately before sending.

### Fixed

- Changing the product page cache lifetime now invalidates cached storefront pages, including CMS pages with product cards.

### Added

- Stores can move expired hosted checkout checks to a queue. Inline processing remains the default. Before setting `COMMERCE_SESSION_EXPIRY_QUEUE`, configure a worker and shared locks as described in [Payments](docs/payments.md).

### Maintenance

- Added Composer audits, scheduled dependency checks and Laravel integration checks before tagging. Updated Vite to 7.3.8 and parallelized test runs.

## 0.6.149 (2026-12-16)

Update with `composer update sunrice/commerce`. Nothing to migrate, no assets to publish.

### Changed

- **The Sunrice admin dashboard now shows two focused Store widgets instead of a single crowded tile.**
  - **Today's sales** (`commerce.store`, shown while `analytics` is on) labels today's sales figure in the store's timezone, compares it honestly with yesterday (showing a neutral `Yesterday: …` while today is still below yesterday, an upward percentage only once today passes a positive yesterday, and preserving negative net totals when refunds exceed sales), and shows today's order count alongside the last 7 days' sales in a single query.
  - **Store to-do** (`commerce.store-todo`) lists each non-zero action item as its own linked row to the already filtered admin list, ordered most urgent first (payment confirmations, orders to ship, quote requests, missed campaigns, extension to-dos, and low-stock variants with lower visual weight), hides zero-count items, respects per-item permissions, and shows a calm caught-up state when nothing needs doing. The **Orders to ship** link now filters `fulfillment=unfulfilled,partially_shipped` so partially shipped orders counted in the badge also appear in the opened list (while single-value fulfillment filters continue to work as before).
  - Extension entries registered via `DashboardCards::addTodo()` keep working and may optionally provide `detail`, `tone`, and `priority`.

### Fixed

- **The Store dashboard widget no longer mixes Indonesian and English.** `StoreCard` previously bypassed `AdminWords::say()` for to-do labels (leaving English strings from `BuiltinTodos` next to translated order counts). Every widget title, link label, empty state, sales comparison, and to-do row now translates cleanly into the user's panel language (English and Indonesian).

## 0.6.148 (2026-12-15)

Update with `composer update sunrice/commerce`. Nothing to migrate, no assets to publish.

### Fixed

- **Guests tapping Checkout while a cart or voucher update was still in flight could land on My Account (`/account/orders`) instead of `/checkout` after signing in.** Changing a quantity or removing a line in the cart flyout (`PATCH`/`DELETE /commerce/api/cart/items/{item}`), adding to cart (`POST /commerce/api/cart/items`), opening the flyout (`GET /commerce/api/cart`), or updating quantities/vouchers in place on `/cart` ran Laravel's `StartSession`, which unconditionally wrote its pre-checkout session snapshot back at the end of the request—even after the browser aborted the fetch on navigation—erasing `account.intended`. `GET /commerce/api/cart` now uses `Http\Middleware\ReadOnlySession`, and the mutating cart and voucher routes use `Http\Middleware\MergeSessionChanges`, which skips saving when nothing persistent changed and reloads and merges only the request's diff when a session write is needed (new guest sessions, pending voucher link cleanup, non-JS redirect flash data).
- **Other storefront background requests no longer overwrite concurrent session writes either.** Opening the All reviews dialog (`GET /reviews/{product}/list`) now uses `Http\Middleware\ReadOnlySession`, and the remaining background storefront actions—wishlist (`POST`/`DELETE /wishlist/items`, `POST /wishlist/share`), compare (`POST`/`DELETE /compare/items`), flash-sale reminders (`POST /flash-sale/{sale}/remind`), back-in-stock alerts (`POST /stock-alerts`), and checkout background updates (`POST /checkout/refresh`, `POST /checkout/voucher`, `POST /checkout/location`)—now use `Http\Middleware\MergeSessionChanges`. Account, sign-in, order placement, and payment routes keep normal `StartSession` behaviour.

## 0.6.147 (2026-12-15)

Update with `composer update sunrice/commerce`. Nothing to migrate, no assets to publish.

### Fixed

- **Guests tapping Checkout from the bag could land on My Account (`/account/orders`) instead of `/checkout` after signing in.** Opening `/cart` queued a deferred `view_cart` tracking event in the session, which `commerce.js` fetched asynchronously from `GET /commerce/api/track/events`. When a shopper tapped Checkout while that request was still in flight, `GET /checkout` saved `account.intended` and redirected to `/account/login`, and `GET /commerce/api/track/events` then finished and saved its pre-checkout session snapshot over it, erasing `account.intended`. Pending tracking events now live in the cache (keyed by a per-session token), and background read-only storefront endpoints (`track/events`, `track/items`, `sets`, `product-search/count`, `regions`, `search-log`, `flash-sale/_clock`) no longer write back to the session (`Http\Middleware\ReadOnlySession`).

## 0.6.146 (2026-12-15)

Update with `composer update sunrice/commerce`, then `php artisan commerce:publish-assets` (admin files changed). Nothing to migrate.

### Changed

- **The order page's Items card reads line by line.** Each line shows "qty × unit price" and then its amount last, in bold: quantity × unit price, so the lines add up to the Subtotal. A line no longer shows its share of the order's discount as an unlabelled "−Rp87.605", nor takes it off its amount (so the lines didn't add up); the totals under the lines list the discounts, as before. A line bought on sale shows the regular price struck through and **Save Rp1.200.000** ("Hemat …"); "Regular price" ("Harga normal") is no longer printed on every line. A price from elsewhere (flash sale, bulk price, set by staff, quoted) is a small label.
- **Shipping and refunds are per-line badges,** not words in the SKU line: **Shipped 1/1** (green), **Shipped 3/6** (partly, blue), **Not shipped** (grey), **Refunded 1** ("Dikirim 1/1", "Belum dikirim", "Dikembalikan 1"). The SKU has its own line under a set's pieces.
- The card no longer runs past the screen on phones (390px): a sale line's prices wrap and the amount stays on the right.
- Order page props: each item has `saving` (regular − sale price × quantity, formatted; null when not on sale). `subtotal`, `discount` and `total` are unchanged.

## 0.6.145 (2026-12-15)

Update with `composer update sunrice/commerce`. Nothing to migrate, no assets to publish.

### Fixed

- **First-time customers checking out at the same moment could deadlock on MySQL and MariaDB.** Saving a customer's first address cleared the default flags of their other addresses with an update that matched nothing, which locks the end of the address table; two first-time customers then blocked each other's insert. Orders were retried, which cost time, and under load some failed with a server error. `SaveAddress` now updates only the addresses that hold the default, by id, and nothing for a first address.
- **Two addresses saved at once by the same customer could both become the default** (or, when the default moved meanwhile, leave none). `SaveAddress` now always locks the customer first and reads the address again under that lock.

### Changed

- **Placing an order calculates the cart once less.** Checkout calculated the whole cart to see whether it had to be a quote request before checking whether the store takes quote requests at all. Stores that don't offer them skip that calculation; quote requests work as before.

## 0.6.143 (2026-12-15)

Update with `composer update sunrice/commerce`, then `php artisan commerce:publish-assets` (admin files changed). Nothing to migrate.

### Fixed

- **The admin Refund dialog was hard to use on a phone.** Under "Items returned" each quantity field sized to its label, so the fields didn't line up; long names wrapped with the variant glued on with a dot ("Senja Sofa · Terracotta Linen / 3-Seater"); nothing said how many could come back; and a long order stretched the dialog. Each line is now one row: the photo (as on the order page), the name, the variant as a muted line underneath, "N can be returned" (and "N already refunded"), and a fixed-width − / + stepper that can't go below 0 or above what can be returned. Lines already fully refunded are left out, a long list scrolls inside the dialog, and the heading counts what's selected. A typed quantity over the limit says so before anything is sent.
- **Amount** shows the store currency ("Rp") in the field, says how much can still be refunded, and has **Refund the full amount** once you change it; an amount over the limit is caught in the dialog. **Reason (optional)** is a text area (255 characters). **Put the returned items back in stock** waits until an item comes back (it was sent with nothing to restock), and the reason is trimmed.

### Added

- `MoneyInput` (`api.components`) takes `symbol` (shows the store currency inside the field, on the side the store writes it) and `describedBy` ([extending.md](docs/extending.md)); `moneyFormat()` in `lib/money.ts` returns the store's currency format. The Refund dialog's arithmetic lives in `lib/refunds.ts` (`returnableLines`, `stepQuantity`, `amountProblem`, `refundPayload`).

## 0.6.142 (2026-12-14)

Update with `composer update sunrice/commerce`, then `php artisan sunrice:assets` and clear the full-page cache. Nothing to migrate. Theme copies of `partials.voucher-offers` and `partials.voucher-row` keep rendering (rows without buttons); copy the new ones for the Use buttons and the ticket look.

### Fixed

- **A removed store voucher could not be used again from "See store vouchers".** Listed codes apply by themselves, and one the shopper removes is remembered so it isn't applied again (`vouchers_declined`); but since 0.6.99 the list had no buttons, so after "Code removed." the sheet only showed the vouchers, with no way to use them short of knowing the code. Every voucher the cart can use now has **Use** ("Pakai"); the applied ones say **Applied** and have **Remove** ("Hapus"). Use applies the code like the field (and clears its "removed" mark).
- **The list called a voucher unusable when it only clashed with an automatic pick.** `VoucherOffers` tried each voucher next to every applied code, picks included, so a code that can't be combined with the one picked automatically showed greyed with no reason. It is now tried next to the codes the shopper entered; the picks are made again after Use.
- **Vouchers the cart can't use said nothing about why** unless the minimum spend was missing. Each now shows the reason ("No product in your cart qualifies for this code.", "Buy 2 and add 1 more of the eligible products…") next to a disabled Use, and the minimum spend as **Add Rp450.000 more to use** ("Belanja Rp450.000 lagi untuk memakai").

### Added

- **Switching vouchers.** Use on a voucher that can't be combined with a code the shopper entered takes its place (the ticket says "Replaces HEMAT10"). `ApplyVoucher::handle($code, $context, replace: true)`, sent by the list as `use=1` (cart: a form field; checkout: `formaction="…/checkout/voucher?use=1"`). The voucher field without it still refuses the code with "This code can't be combined with …". `VoucherOffer::$replaces`.

### Changed

- **Store vouchers are calm tickets** (cart and checkout sheet, product page dialog; `partials.voucher-row`): the headline is what it gives in one ink colour for every type (no coloured left edge, no green title for free shipping; the minimum spend moved to the conditions line), a muted conditions line, a status line, and in the cart's list a stub after a perforated line holding Use / Remove, with small notches where the perforation meets the edges (product page tickets: notches on the sides, no stub). Product page and card badges are one quiet dashed style for every type (free shipping was solid green). No gradients or shadows. Everything is restyled with new tokens: `--commerce-voucher-bg`, `-border`, `-radius`, `-value`, `-muted`, `-blocked`, `-stub-width`, `-notch`, `-notch-bg`, `-action-bg`, `-action-fg`, `-action-radius`, `-disabled-bg`, `-badge`, `-badge-shipping` ([theming.md](docs/theming.md#design-tokens), [Store vouchers list](docs/theming.md#store-vouchers-list)). New classes `.commerce-voucher--ticket`, `__body`, `__note`, `__stub`, `__form`, `__action` (`--use`, `--remove`).
- With automatic vouchers switched off the tickets no longer show "Code WELCOME10": Use applies it. Strings `storefront.voucher_offers.use`, `use_label`, `remove`, `remove_label`, `add_more`, `replaces`, `unavailable`; `spend_more` and `code` stay for theme copies.

### Removed

- The `.commerce-voucher__state` layout on the right of the headline (a theme copy's `$state` now shows as a line under the conditions) and the per-type `.commerce-voucher--free_shipping` colours.

## 0.6.141 (2026-12-14)

Update with `composer update sunrice/commerce`, then `php artisan commerce:publish-assets` (admin and theme files changed). Nothing to migrate.

### Fixed

- **Payment proofs and digital downloads failed on restricted hosting.** Hosts that disable `fpassthru()` (RunCloud's default PHP, for one) broke Laravel's `Storage::response()` and `download()`, so staff couldn't open payment proofs and customers couldn't download their files. Both now stream through `Support\FileStream` (the disk's `readStream()` copied to `php://output`): same bytes, same headers (`Content-Type`, `Content-Length`, `Content-Disposition`, and the proofs' `sandbox` CSP and `nosniff`), flat memory, no server changes. An architecture test keeps `fpassthru()` and those Storage helpers out of Commerce. Extensions can use `FileStream::response()` / `download()` too.
- **Add shipment → Ship only some items could blank the order page.** Saving a parcel that finished a line reloaded the order while the dialog was still open; the dialog then read a line that was gone (`Cannot read properties of undefined (reading 'unfulfilled')`) and React unmounted the page. The dialog now keeps the lines it opened with.
- **A PDF payment proof could only be downloaded.** The order page and the review dialog now offer **Open PDF proof** (`…/proof?view=1`: inline, still `sandbox` and `nosniff`) and **Download**. Photo proofs show as a thumbnail on the order's Payments card instead of a small "proof" link.

### Changed

- **Calmer order, thank-you and My Account → order pages.** The header is short: "Thank you for your order" on the first view after checkout, else "Order …". The order's number, date, status and email moved into the summary card (`partials.order-facts`), above the totals. Parcels now have their own **Shipments** section after the items instead of sitting under the step tracker, are separated by a rule rather than boxed inside a box, and show their facts in wrapping columns. The side column (summary, payment, points) follows the items on phones. My Account → order has the same two-column layout once its content is wide enough. Spacing comes from new tokens (`--commerce-order-gap`, `--commerce-order-aside-gap`, `--commerce-order-card-padding`, `--commerce-shipment-space`, …). New parts `order.shipments` and `partials.order-facts`, and new slots `order.after_shipments`, `order.aside_after` and `account.order_side_after`. Themes that copied `order.blade.php`, `order.confirmation`, `order.progress`, `order.summary` or `account.order` keep their own layout; see [theming.md](docs/theming.md#order-page-layout) to adopt it.
- **Carrier statuses read as words** ("In transit", not `in_transit`), and the admin tracking history shows times in the store's zone.

### Added

- **Every parcel in full.** `Orders\ShipmentDetails::for($order)` gives each parcel's courier, service, tracking number and link, carrier status and history, status, shipped and delivered dates, recipient, address, cost and items. The admin order page's Shipments card shows it all (with progress and the method the customer chose), and the storefront order page and My Account → order render it with the new `partials.order-shipments` (`.commerce-shipment*`), switched off with the `order-shipments` pattern (`commerce.storefront.order_shipments` / `COMMERCE_ORDER_SHIPMENTS`, or `data-commerce-disable="order-shipments"`). Add shipment takes an optional shipping cost. The admin Loyalty points card shows the customer's balance only to staff with `commerce.loyalty.manage`.
- **Points on the order.** `Loyalty\OrderPoints::for($order)`: what the order earned (or will, once completed), the first order bonus, the points it was paid with, and what refunds gave or took back. Customers see "You earned 858 points from this transaction." on the order and thank-you page and in My Account (`partials.order-points`, pattern `order-points`, switch `commerce.storefront.order_points` / `COMMERCE_ORDER_POINTS`); the admin order page has a Loyalty points card (`order.loyalty`).
- **`can.add_shipment`** on the admin order page: Add shipment shows only when the order can take one (Processing, Completed or On hold, not a quote or trashed, shipping on).

## 0.6.140 (2026-12-10)

Update with `composer update sunrice/commerce`. Nothing to migrate or publish.

### Added

- **Product import: up to 3 options, description and photos.** Creating products by CSV now reads `option1`/`value1` … `option3`/`value3`, so Warna Hitam/Putih × Ukuran S/M is 4 rows that make one product with 4 variants. Older files keep working (`option`/`variant` are `option1`/`value1`). `description` (plain text, blank lines make paragraphs) and `images` (file names or ids from Media, `|` between them, the first is the main photo) fill a new product's description and gallery. The preview refuses a combination twice, a missing value, option names that differ between a product's rows, a fourth option, two different descriptions for one product, and photos it can't find, that two files share (use the media id), that aren't images or that are web addresses; a product with such a row isn't created at all.
- **The export has the option columns too.** Export, template and import share one column set (`ProductCsv::COLUMNS`); the export's `variant` column is replaced by each variant's option names and values. Updates by SKU ignore the columns they don't change.

### Changed

- **The template's example is a T-shirt in two colors × two sizes with a description**, and its prices look like real ones in the store's currency (Rp150.000 with 0 decimals, 15.00 with 2; it said Rp100 before). `images` is left blank, so the unchanged template still previews cleanly.
- **Shorter import page.** One line ("Download the template or start from the export. Rows are matched by SKU; blank cells keep the value. Up to 5,000 rows.") and a closed **Columns** list instead of the long notes.

## 0.6.139 (2026-12-10)

Update with `composer update sunrice/commerce`. Nothing to migrate or publish.

### Added

- **Download a template on the product import page.** A CSV with every column, including `option` and `category`, and two example products (a simple one and one with sizes S/M/L, in the store's first category), ready to preview with **Create products** ticked. The page says that `option` and `category` are used when creating products. Same access as the import page.

### Fixed

- **A product export with no products was an empty file.** It now has the header row.

## 0.6.138 (2026-12-10)

Update with `composer update sunrice/commerce`. Nothing to migrate or publish.

### Added

- **`commerce_update_product` MCP tool: change one price without resending the product.** Agents change an existing product's store data with only what changes: product-level keys (`set`: purchase mode, links, shipping, downloads, featured, tax class, tiers, bundle) and existing variants by SKU or variant id (`variants`: SKU, barcode, prices, cost, sizes, stock rules, quantity limits, `active`). Everything left out keeps its value, so leaving variants out no longer takes them off sale. It starts from the current draft, saves like the editor (validation, activity log, a revision on publish) and publishes with `publish: true`, asking for `confirm: true` when the product already had unpublished editor changes. All or nothing: an unknown variant, `type`/`options`, or `initial_stock`/`stock` (use `commerce_adjust_stock`) is refused and nothing is saved. Same permissions as `cms_save_entry`. See [AI agents](docs/ai-agents.md#editing-products).
- **Undoing an agent's change is documented** ([AI agents → Undoing a change](docs/ai-agents.md#undoing-a-change)): products via `cms_entry_revisions` restore and publish, stock by adjusting back, everything else by saving the previous values. The store's MCP instructions tell agents both.

### Fixed

- **`commerce_get_product`'s editing notes named the wrong key.** They said to send the field as `fields.product`; `cms_save_entry` takes `data.product` (and ignored `fields`, so nothing was saved).

## 0.6.137 (2026-12-10)

Update with `composer update sunrice/commerce`. Nothing to migrate or publish.

### Added

- **Two MCP tools for changing how the store looks.** `commerce_get_storefront_guide` explains how storefront pages are built (Commerce is the engine, the starter the look; which view renders the home, catalogue, product and cart pages; layouts, partials, components, `--commerce-*` theme variables, CMS collections and entries; where each kind of change belongs) with what this store uses now: layout, skin, product collections, starters and the app's template copies. `commerce_page_templates` lists the Blade views that render a URL, in order, with each one's file, origin (app, starter, Commerce, CMS), role and where a copy would go. The store's MCP instructions point agents to both. Starters and apps add their own notes with `app(Mcp\StorefrontGuide::class)->addNotes()`; `Storefront\PageTemplates::for()` gives the template list in code. See [AI agents](docs/ai-agents.md#changing-how-the-store-looks).

## 0.6.136 (2026-12-10)

Update with `composer update sunrice/commerce`. Nothing to migrate or publish.

### Added

- **Order notes can start open at checkout.** `checkout.notes` takes an optional `$notesOpen`: a theme that includes it with `['notesOpen' => true]` shows the "Order notes" disclosure open on page load, and shoppers can still collapse it. Without it nothing changes: the notes stay closed unless they hold a note or an error.

## 0.6.135 (2026-12-09)

Update with `composer update sunrice/commerce`. Nothing to migrate or publish.

### Fixed

- **The order summary table in emails follows the email's language.** An Indonesian order email used to keep the table in English (Item, Qty, Amount, Subtotal, Discount, Shipping, Free, Unique code, Total, "Paid so far", "Balance due"). The HTML and plain-text summary now use the mail's own language, not the app's: Produk, Jml, Jumlah, Subtotal, Diskon, Ongkos kirim, Gratis, Kode unik, Total. The unique-code line is translated when the email is built, so older orders get it too. Shipping method names are the store's own text and stay as saved.

## 0.6.134 (2026-12-09)

Update with `composer update sunrice/commerce`. Nothing to migrate. Themes that copy `commerce.css` get the new `.commerce-line-notice__action` rules on republish.

### Added

- **"Notify me when it's back" on the sold-out cart notice** (drawer, cart page and checkout). Signed in: one click subscribes (a POST that works without JavaScript; with it the notice says "We'll email you when it's back." in place), and a shopper who already asked sees that sentence instead of the link. Guest: the link opens the product page's back-in-stock form with the variant chosen (`#commerce-stock-alert`). Shown only with the stock alerts module on and a variant that can take alerts; otherwise the notice is as before. Strings `stock_alert.notify`, `notify_named`, `subscribed` (en, id).

## 0.6.133 (2026-12-09)

Update with `composer update sunrice/commerce` (needs Sunrice Account ≥ 0.3.11). Nothing to migrate or publish.

- **The sign-up bonus arrives when the email is verified, not at registration.** Points credited to
  an account that hadn't confirmed its email couldn't be spent yet. Now `bonus_signup` is credited on
  Account's `Verified` (the link, a sign-in code, Google, a password reset link, staff marking it
  verified); accounts verified as they are made (sign-in code, Google) get it once. Still once per
  customer ever (ledger reference `signup`): customers who already got it at registration keep it
  and aren't credited again. On a store that doesn't ask new accounts to verify their email, it is
  still credited at registration. Copy: My Account → Points "+10.000 points when you confirm your
  email" (id: "saat Anda mengonfirmasi email"); Shop → Loyalty → Bonuses help text.
## 0.6.132 (2026-12-09)

Update with `composer update sunrice/commerce`, then `php artisan sunrice:assets` (the admin bundle changed). Nothing to migrate.

### Changed

- **Loyalty → Earning help reads "1 point = Rp1"** (the store's own currency format) instead of "1 point is worth 1 of your currency", here and on the Settings → Loyalty fields.
- **Admin order page: the separators in a folded card's summary are evenly spaced** ("Items · 4 items · Rp26.665.374").
- **Admin order list on phones hides the bare "Not required" shipping badge**, as the order page already does.
- **Commerce forms' field help (vouchers, flash sales, loyalty, settings) matches the CMS:** 13px, line-height 1.4, 4px under the input.
- **Admin customer page: "excl. cancelled" under Orders and Total spent**, shown only when the customer has a cancelled order.

## 0.6.131 (2026-12-09)

Update with `composer update sunrice/commerce`. Nothing to migrate or publish.

### Fixed

- **Low-stock email: "Sold in the last 7 days" no longer counts cancelled orders.** It summed every order that took stock; it now subtracts what cancelled orders gave back in the same days (on staging it read 41 for a chair mostly bought by cancelled test orders).
- **Order emails' "Delivering to" rows don't repeat the delivery option** the summary above already shows: the address and the estimate only.

## 0.6.130 (2026-12-09)

Update with `composer update sunrice/commerce sunrice/account` (Sunrice Account 0.3.10 greets account emails by first name too). Nothing to migrate or publish. Texts a store saved in Settings → Emails keep winning.

### Changed

- **Every store email now reads like a helpful shop assistant: a specific subject, a preview line, "Hi Budi,", the context, and what happens next.** Customer emails open with the customer's first name ("Hi there," without one, never the email's first part), say in one sentence what happened, show the facts from the order (how to pay: amount, deadline, accounts, the unique code and "I have paid"; the courier, tracking number, estimate and address; the pickup location and its instructions; who cancelled and why…), then the next step with the button, and end with "Questions? Just reply to this email or WhatsApp us at …" from the store's contacts. Subjects carry the key fact: "Your order ORD-… : please pay Rp5.805.335", "Your order ORD-… is confirmed", "Your Furnishop order ORD-… is on its way", "Sold out: Aruna Dining Chair · Natural Teak". Indonesian rewritten as natural Indonesian ("Hai Budi,", "Terima kasih sudah berbelanja di Furnishop!"). The full list is in `docs/emails.md` → What each email says.
- **Staff stock emails say what happened and what to do.** "Sold out: Aruna Dining Chair · Natural Teak — just sold out" with the order that took the last stock (linked) or "Stock changed by … in the admin", when, the other options' stock ("Smoked Teak: 8 left · Walnut: sold out"), what shoppers see now (sold out with back-in-stock requests and how many people wait, or still orderable on backorder), and **Update stock** (the product editor) + **View product on the store**. Low stock adds the alert level and the last 7 days' sales. A handful of queries per email, none per variant (`Notifications\StockFacts`); the listeners pass the stock movement.
- **Staff order emails end with the next step** ("Next: wait for the payment (due …) before preparing it", "it's paid, so prepare and ship it"); the new-order subject carries the customer and total.
- **Defaults per state** (`StoreEmail::states()`, `commerce::emails.{key}.{state}.*`): order received to pay / paid / paid at pickup, shipment with a tracking link (the button tracks it, the order page becomes a second link), gift card with its sender, deposit, backorder. `EmailSettings::text()` takes the states; a saved text wins in all of them.
- **Settings → Emails: a Preview text per language** (the inbox line after the subject; empty: the opening sentence), and new placeholders `:first_name`, `:total`, `:quantity`, `:courier`, `:tracking`, `:refund`, `:location`.
- Order received, payment received, order changed and payment link end with **Delivering to** (address, delivery option, estimate; not for pickup). Points emails say how to use them ("press Use points at checkout").
- Lang: `commerce::emails.gift_card_received.from` is now a group (`from.subject`, `from.intro`); a theme override of `emails/parts/gift_card_received` that printed it should use the intro instead. The back-in-stock subject is "It's back: :product".

## 0.6.129 (2026-12-09)

Update with `composer update sunrice/commerce`, then `php artisan sunrice:assets` (admin bundle). Nothing to migrate.

### Changed

- **Loyalty is one admin section with tabs: Shop → Loyalty.** It was spread over Settings → Loyalty, Customers → Loyalty rules, Customers → Loyalty points and Promotions → Gift cards. The tabs: **Earning** (the default rate card, the earning rules below it as exceptions, each in plain words such as "5% on Sofas, always", and **Check a product**: type a product, optionally pick a customer role, and see what it earns today at its regular price and which setting or rule decides it), **Spending**, **Bonuses**, **Expiry & display** (with links to the Points earned / Points expiring emails), **Customers** (balances, history, add or take points) and **Gift cards** (the codes, with the gift card settings under them). Each settings tab saves only its own settings, with the usual unsaved-changes warning.
- Same settings keys (`loyalty.*`), rule model and actions, and permissions: the settings tabs need `commerce.settings.loyalty`, rules and customers `commerce.loyalty.manage`, the codes `commerce.gift-cards.manage`; a tab without its permission is hidden. With the module off the entry is hidden and every page answers 404, as before.
- **Old addresses lead to their tab:** `settings/loyalty` and `loyalty/rules` → Earning, `loyalty` → the first tab the user may open, `gift-cards` → Gift cards. Loyalty left the Store settings menu and Gift cards left the Promotions menu; the sidebar has one **Loyalty** entry after Customers.
- `SaveStoreSettings::handle()` takes an optional list of field handles (`$only`) to validate and save part of a section, leaving its other stored values as they are. `ProductPoints::net()` is public. New routes `sunrice.admin.commerce.loyalty.tab`, `.loyalty.settings`, `.loyalty.check`, `.settings.loyalty`; page `Commerce/Loyalty/Section`. Docs: [pricing.md → Where staff set it up](docs/pricing.md#where-staff-set-it-up).

## 0.6.128 (2026-12-09)

Update with `composer update sunrice/commerce`, then `php artisan sunrice:assets`.

### Changed

- **Checkout: points in use show as a removable tag in the order summary, like an applied voucher.** The tag reads "Points · 12.000 pts -Rp12.000 ×" and uses the voucher chip's markup and styles. The × does what switching "Use points" off does (the switch turns off and the totals refresh); without JavaScript it posts `action=remove_points`. The "Paid with points" line in the totals stays, as vouchers keep theirs. New lang keys `checkout.points.chip_list`, `chip_label`, `chip_points`, `chip_remove` (en + id).

## 0.6.127 (2026-12-09)

Update with `composer update sunrice/commerce`, then `php artisan sunrice:assets`.

### Fixed

- **Admin lists: the "Clear" button no longer drops to a second line next to a filter tag.** On the Reviews list at 1440 px, with "Product: Senja Sofa ×" showing, "Clear" wrapped under the filters. The search box now shrinks a little to make room (it still grows to its usual width when there's space) and wraps gracefully only when the row is really full.

## 0.6.126 (2026-12-09)

Update with `composer update sunrice/commerce`, then `php artisan sunrice:assets`. Re-publish the theme assets (`commerce.js`) if you publish them. Nothing to migrate.

### Changed

- **The storefront no longer uses the browser's own "are you sure?" popup.** Declining a quote ("Decline this quote?" / "We'll let the store know. You can ask for a new quote anytime." / **Decline quote**) and deleting a saved address in My Account ("Delete this address?" / "It's removed from your saved addresses." / **Delete address**) open the store's dialog (native `<dialog>`, the cart's remove look): Cancel and Esc close it and focus returns to the button, only the confirm button submits. Without JavaScript the button submits directly, like the cart's remove. The core address card had no question at all before; now it asks.
- New partial `storefront.partials.confirm-dialog` (`$id`, `$title`, `$text`, `$confirm`) for a form marked `data-commerce-confirm` with a `data-commerce-confirm-open` trigger; `commerce.js` handles it (delegated, so a list swapped in place keeps working). Lang (en + id): `checkout.quote.decline_text|decline_button`, `account.addresses.delete_confirm|delete_text|delete_button`.
- Tests: view test plus `tests/Frontend/storefront-confirm.test.mjs` (no `confirm(`/`alert(` in storefront views or theme scripts).

## 0.6.125 (2026-12-09)

Update with `composer update sunrice/commerce`, then `php artisan sunrice:assets` (admin bundle).

### Fixed

- **No false "Leave site?" warning right after creating an item.** After saving a new voucher, flash sale, loyalty rule or any other form-based item, the page moved on to the edit screen but kept the create form's starting values, so the browser thought there were unsaved changes. The form now starts fresh for each page (`SchemaForm` keyed by method and address); real edits still trigger the warning.
- **Loyalty rule form:** the Active switch sits in its own row, like on the voucher form, instead of beside the Name.

## 0.6.124 (2026-12-09)

Update with `composer update sunrice/commerce`. Nothing to migrate.

### Changed

- **Links in the checkout terms popup open in a new tab** (`target="_blank" rel="noopener"` plus a visually hidden "(opens in a new tab)" / "(terbuka di tab baru)"), added at render time by `Support\DialogLinks::newTab()`: following one no longer leaves the checkout. `mailto:`, `tel:` and `#anchor` links stay as they are; the stored page is untouched. New lang key `storefront.dialog.new_tab`.
- **A sold-out line now says it was removed**: "Teduh Bed (Natural Teak / Queen) is out of stock and was removed from your cart." / "… habis dan sudah dihapus dari keranjang Anda." (cart page, drawer and checkout, from the one calculation notice). A line that is only lowered keeps "Only N of X left." New lang key `storefront.availability.out_of_stock_removed`.

## 0.6.123 (2026-12-09)

Update with `composer update sunrice/commerce`, then `php artisan sunrice:assets` (admin bundle).

### Fixed

- **Admin order page: folded card summaries show the thousands dots again.** The amounts were always formatted ("Rp26.665.374"), but the summary inherited the card title's tight tracking, and at 13px the dots vanished between the digits ("Rp26665374"). The summary now uses normal tracking and tabular figures (`AdminCard`, so every page using folded cards gets it). Counts in the summaries ("1.200 items", shipments, events) are grouped in the panel's language.
- **Admin order page header: no more "Refunded · Refunded · Shipped".** A badge that only repeats the one before it is left out (`lib/orderBadges.ts`): a fully refunded order shows "Refunded · Shipped"; paid + processing, unpaid + pending, awaiting confirmation, partially refunded and cancelled orders keep a badge per state. Each badge says its kind as a tooltip and to screen readers ("Payment: Paid").
- **Order list on phones:** the badges under the order number drop a repeat the same way ("Refunded · Shipped"); the desktop columns (Status / Payment / Shipping) are unchanged.
## 0.6.122 (2026-12-09)

Update with `composer update sunrice/commerce`, then `php artisan sunrice:assets`. Nothing to migrate; redemption rules and amounts are unchanged.

### Changed

- **Checkout → Loyalty points redesigned as one card**, in the voucher card's style. Header: the balance in bold ("100.000 points", "worth Rp100.000" muted) and a **Use points** switch (still the `use_points` checkbox, `role="switch"`; new `.commerce-switch` style). Switched on: **Points to use** with a "points" suffix, a **Use max (20.000)** text button, and "You save Rp20.000 on this order" in green. The amount opens with CSS (`:has(:checked)`, no jump; no animation with reduced motion), so it also works before the refresh answers and without JS.
- **Rules: one line instead of a list.** Only the limit that holds now ("Max 20.000 points per order", "Max 2.979.000 points on this order (30% of the total)", "… (sale items excluded)"), and a folded **How points work** (`<details>`) with each spending rule that is on, in the My Account → Points wording ("Use from 10.000 points", "In steps of 1.000 points", "Up to 30% of an order", "Max 20.000 points per order", "Not for sale items"). No rule is said twice.
- **The balance can't be used:** the reason as one muted line ("Points can be used from 10.000 points. You have 4.000.") with the switch disabled and no amount field.
- commerce.js: a typed amount is normalised on change to `data-step`/`data-max`/`data-min` (as `Redemption::choose()`), "You save" follows typing, **Use max** fills the maximum. The switch no longer toggles `[data-commerce-points-amount][hidden]`.
- Lang (en + id): `commerce::checkout.points.*` rewritten. Added `balance`, `worth`, `use`, `unit`, `use_max`, `saving`, `limit`, `limit_per_order`, `limit_because`, `reason_percent`, `reason_sale`; removed `max`, `using`, `limit_max_percent`, `limit_max_points`, `limit_sale`, `step`, `min_points`, and `commerce::storefront.cart.points_balance` / `points_use`. `account.points.spend_note` now says "Turn on “Use points” at checkout.". Themes that override `checkout/points` or these keys should re-check them; old `.commerce-points-use__max/__blocked/__rules` CSS is gone (`__card`, `__head`, `__switch`, `__field`, `__saving`, `__note`, `__how` instead).

## 0.6.121 (2026-12-08)

Update with `composer update sunrice/commerce`, then `php artisan sunrice:assets`.

### Changed

- **My Account → Points redesigned: calm and scannable.** A summary card first (balance, "= Rp… to spend at checkout", what expires soon inside the same card, Shop now, a "How points work" link), then **Recent activity** as a list (what + order link, date and expiry, + in green; newest 10 with **Show more**, `?history=N`, no JS), then **How points work** as two `<details>` cards, Earn and Spend (folded on phones, open from 768px), then a small **Have a gift card?** card with the field and Redeem on one row whose answer shows inside the card (`#gift-card`, session `commerce.gift_card`). One heading style (sentence case) on the page. `docs/pricing.md` → What shoppers see.
- **Shorter rule lines, each from its setting and hidden when off**, numbers in bold: "2% back on products (5% on Sofas)", "+10.000 when you create an account", "Max 500.000 points per order" under Earn; "1 point = Rp1", "Use from 10.000 points", "Up to 30% of an order, max 20.000 points per order", "Not for sale items" under Spend. Earning and spending caps no longer sit side by side.
- Wording: checkout's "Sale items are paid otherwise." is now "Points can’t pay for sale items."; the gift card intro is "Its value is added to your points.".
- Lang keys `commerce::account.points.*` rewritten (en + id). Removed: `how`, `history`, `date`, `what`, `spend`, `expiring_title`; added `unit`, `shop`, `activity`, `none_earn`, `show_more`, `how_title`, `earn_note`, `spend_*`. Themes that override `account/points` or these keys should re-check them. Old `.commerce-points__card/__amount/__notes/__history` CSS is gone (`.commerce-points__summary`, `__activity`, `__rules`, `__gift` instead).

## 0.6.120 (2026-12-08)

Update with `composer update sunrice/commerce`, then `php artisan sunrice:assets`. Nothing to migrate.

### Fixed

- **Voucher codes list fits the card at 1440px** with a used and switched-off code: Created shows the batch's date (the time stays in the CSV and the sort), so the ⋮ column stays in view.
- One code reads "1 code" (summary and messages), not "1 codes".

## 0.6.119 (2026-12-08)

Update with `composer update sunrice/commerce`, then `php artisan sunrice:assets`. Nothing to migrate; saved vouchers are unchanged.

### Changed

- **Voucher editor reorganised** (Shop → Vouchers → a voucher). Cards in order: **Basics** (name, terms), **How shoppers get it**, **Visibility** (Active, Show on product pages), **Discount**, **Products**, **Requirements**, **Customers and limits** (who can use it, uses, combining, priority), **Schedule**. No more switches floating beside unrelated inputs; text inputs keep a readable width; shorter help texts (en + id).
- **How shoppers get it** is one choice instead of two switches that could contradict each other: *Shoppers enter a code*, *Applied automatically* (no Code field) or *Single-use codes* (the code becomes the batch prefix; the Generate/Download card shows once saved as single-use). It is stored as before (`automatic`, `unique_codes`); the form's value is `mode` (`SaveVoucher::MODE_*`). MCP agents and API callers may still send `automatic` / `unique_codes`, which win over `mode`.
- "Show on product pages" now says what it does since 0.6.83: listed vouchers apply automatically in the cart when the order qualifies.
- Voucher header: the voucher's name as title, then its status badge, its code as a badge that copies it, and "Used N times". The Discount select is labelled "Discount type".
- Every schema form (vouchers, flash sales, loyalty rules, pricing rules, settings, …): a switch's help sits under its label, not under the switch; two switches with help side by side line up at the top; Delete in the header is an outline trash icon before Save, as in the CMS entry editor (still with the styled confirm). Selects can be drawn as radio cards (`config.display: 'radio'`, each option's `hint` as its second line).

## 0.6.118 (2026-12-08)

Update with `composer update sunrice/commerce`, then `php artisan sunrice:assets`. Nothing to migrate.

### Fixed

- **Voucher codes list: row actions no longer slide out of view.** Once a code had an order and customer, Switch off and Delete were pushed past the card's right edge at 1440px. They now sit in one ⋮ menu per row (Delete greyed out with the reason for used codes), and Copy is an icon button.

## 0.6.117 (2026-12-08)

Update with `composer update sunrice/commerce`, then `php artisan migrate` and `php artisan sunrice:assets`.

### Added

- **Manage a voucher's single-use codes in the admin.** The voucher's Single-use codes card now lists the codes (shared DataTable, server-side pages, newest first): code with Copy, status (Available, Reserved by an unpaid order, Used, Switched off), the order it was used on (linked), the customer, used at and created; search by code or order number, a Status filter and totals ("200 codes · 3 used · 1 switched off"). Codes can be switched off and on, unused ones deleted one by one, in bulk or all at once (styled confirm), and a just-generated batch is highlighted on the first page. Download CSV exports the current search and filter. `docs/pricing.md` → Managing single-use codes.
- **Switched-off codes** (`commerce_voucher_codes.disabled_at`, migration): checkout refuses them with "This code is no longer valid.", the order never claims one, and `?voucher=` links ignore them. `Promotions\Actions\ManageVoucherCodes`, `Promotions\Vouchers\VoucherCodeList`.
- `DataTable` takes `only` (reload just those props, for a table inside a bigger page) and `rowClassName`.

### Changed

- **Used codes can't be deleted**, in the list or on the server (they belong to their orders and reports); switch them off instead. Every code action is limited to that voucher's codes (`commerce.vouchers.manage`).
- **Deleting a voucher whose codes were used** says in the confirmation that those orders keep their discount and stay in reports.
- The CSV's status column (and `commerce:voucher-codes --csv`) also says `reserved` and `disabled`.

## 0.6.116 (2026-12-08)

Update with `composer update sunrice/commerce`, then `php artisan sunrice:assets`. Nothing to migrate.

### Fixed

- **The × in an admin list's search box clears the search.** On every Shop list (Orders, Customers, Products, Reviews, Vouchers, Gift cards, Loyalty, Marketing…) the × inside the search box, Esc, or deleting the text shows the full list again at once: the search leaves the address, the list goes back to page 1 and keeps its other filters. Typing searches by itself after a short pause (Enter still searches at once). The box has one × of its own instead of the browser's.

### Added

- **Reviews: find reviews by product.** Shop → Reviews' search also matches the product's title, a variant's SKU or name ("Search reviews or products"). `?product=<id>` opens the list for one product, shown as a removable chip "Product: Senja Sofa ×"; Clear removes it. The product editor links to it as **Reviews (n)** when the product has reviews.
- Admin lists can show a filter set by a link as a removable chip (`type: 'chip'` filters); `TableQuery::like()` builds an escaped `%term%` pattern for `searchUsing()` closures.

## 0.6.115 (2026-12-08)

Update with `composer update sunrice/commerce`, then `php artisan sunrice:assets`. Nothing to migrate.

### Security

- **A customer's page could give the Super admin role.** The super admin role has no permission of its own (the panel lets it through everything), so the "no admin access" check let it into the customer page's role list, and saving gave it. The page now offers customer roles only: never the super admin role, a role that opens the admin, or a staff role (`CustomersController::givableRoles()`), and a request for any other role is refused with "That role can't be given from a customer's page." instead of being dropped silently.

### Changed

- **Admin customer page, redesigned like the order page.** Header with back button, email (mail link) and phone (WhatsApp link) with copy buttons, badges (registered, email verified, customer roles, marketing, deletion requested) and a ⋮ menu; compact figures (orders, total spent, average order, last order, points); the 10 latest orders as a table like the Orders list with **View all orders**; loyalty points (balance, expiring soon, latest movements, adjust link); addresses with default labels and map pin links; cart and wishlist; a Profile and a Customer roles card saved with the primary Save button (unsaved changes are guarded); and an Account card with verified date, created, last sign-in and sign-in methods. Cards fold, remembered per staff member. Remove personal data asks in the panel's dialog.
- **Orders list: filter by customer** (`?filters[customer]={id}`), shown in the toolbar while on.
- **Last sign-in** is noted on the customer record at each site sign-in (`Customers\Listeners\RecordLastSignIn`, `meta.last_sign_in`).
## 0.6.114 (2026-12-08)

Update with `composer update sunrice/commerce`, then `php artisan sunrice:assets`. Nothing to migrate.

### Changed

- **Admin order page: calmer Items card.** Each line reads like the cart: a small photo when the product has one, the name, then the variant, details (a gift card's recipient and message, a personalisation) and a set's pieces each on their own small grey line, then `SKU · price` as the smallest line. The line total leads the right column with "1 × Rp500.000" muted under it (side by side on phones), rows have 16px padding with dividers, and the two lines of a flash split carry the same "Flash sale price" / "Regular price" label as Add shipment. Totals are a right-aligned two-column grid with a rule above **Total**; Paid and Refunded are muted.
- **Admin order page: fold any card.** Items, Payments, Shipments, Refunds, Downloads, Timeline, Customer, Addresses, From the customer, Details and extension panels (Biteship…) fold from their header (chevron; `aria-expanded`/`aria-controls`; keyboard; no animation with reduced motion). A folded card keeps a short summary beside its title ("Items · 2 items · Rp1.000.815", "Payments · Paid"). Each staff member's choice is kept on the server (Sunrice Admin preferences, key `commerce.cards.orders`) and the page opens already folded, with no jump; everything starts open. Indonesian: "Ciutkan" / "Bentangkan".
- New shared admin components `AdminCard` (props `id`, `title`, `summary`, `actions`, `collapsible`) and `CardFolds` (`window.SunriceCommerce.components`), see [Admin JavaScript](docs/extending.md#admin-javascript). The order page passes `collapsed` and each line's `image`.

## 0.6.113 (2026-12-08)

Update with `composer update sunrice/commerce sunrice/account` (needs Sunrice Account 0.3.8). Nothing to migrate or publish. A site with its own copy of `emails/store.blade.php` or `emails/marketing.blade.php` (made for Laravel's `x-mail::layout`) keeps its old look; delete the copy to get the new one.

### Changed

- **A proper email design for every email.** Store, staff, marketing and account emails (sign-in code, password reset, new account…) now share one frame, Sunrice Account's `<x-sunrice-mail::layout>`. Before, they used Laravel's stock layout: a narrow card that sat right of centre in Gmail's wide view, the store name as bold text, plain paragraphs, a store-name signature and "© 2026 Store." alone. Now there is a light background and a centred 600px white card (fluid on phones, a fixed table for Outlook). The card has a thin bar in the brand color, the store logo (Settings → Store → General → Logo; else the name), the heading and text, and a 44px button in the brand color. The footer reads "© 2026 Store · address" with the contacts (WhatsApp, phone if it's another number, email) and Shop / My account links. Each email also gets a hidden preview line, light/dark mode and a clean plain-text part. Unsubscribe links show only in marketing emails and promotional store emails (points expiring), in the footer. See [Emails → Design](docs/emails.md#design).
- **Staff emails show the facts at a glance.** New order, new quote, order cancelled, paid after cancel and balance overdue list Order, Customer, Placed, Total, Payment (state · method) and Delivery as label / value rows, then **View order** (was "Open the order"; id "Lihat pesanan"), then the items. A payment confirmation adds the sender and amount; stock emails list Product, SKU and In stock; return requests the return, customer and order. New account (Sunrice Account) lists name, email, when and how, with **View customer** opening the customer's page here.
- **Customer emails keep their texts** with the new blocks: payment instructions and a shipment's courier and tracking in a panel, gift card codes in a large monospace panel, the points balance in a panel. The order summary table matches the frame (thin lines, grey labels, bold total).
- Texts set in Settings → Emails (subject, heading, text per language) and `Commerce::emailTemplate()` bodies keep working. A frame set with `Commerce::emailTemplate($view)` or copied before this release keeps Laravel's mail theme (`Templates::legacyFrame()`).
- New: `Notifications\StoreMailFrame` (the store in `Account::mail()`'s frame), parts `emails/parts/order-details` and `staff_new_order`, `staff_new_quote`, `staff_paid_after_cancel`, `staff_balance_overdue`; `StoreEmail::SUMMARY_KEYS`; views get `$mailFrame` and `$preheader`; `MailText::plain()`; lang `emails.frame.*`, `emails.labels.*` (en, id).

## 0.6.112 (2026-12-08)

Update with `composer update sunrice/commerce`, then clear the full-page cache. Nothing to migrate.

### Fixed

- **Refunding a gift card that was already redeemed takes its points back.** Before, a refund disabled only the codes nobody had redeemed yet, so a buyer could redeem a code, get the order refunded, and keep both the money and the points. Refunding gift card lines (or the whole order) now switches off that many codes, unredeemed ones first; a redeemed one is **taken back**: switched off, and its value comes off the wallet that redeemed it (as far as the balance allows; ledger "Taken back (refund)", the code in the note). A taken-back code can't be switched on again, and its admin page says "Taken back by a refund".
- **Gift cards aren't for sale while Loyalty points is off.** The product kept its Add to cart button, and a paid order issued no code at all. Now the product shows no buy button and a cart line is refused ("Gift cards can't be bought right now."); a gift card paid after the module was switched off still gets its code.
- **Gift cards don't count towards "Minimum order to redeem".** A Rp1.000.000 gift card in the cart could lift a small order over the minimum and unlock points (as for earning, they already didn't count towards the earning minimum).
- **What shoppers are told matches the rules.** My Account → Points now lists the earning **Minimum order** ("Orders earn points from Rp5.000.000 of products.") and the spending **steps** ("Used in steps of 1.000."), as checkout does; "How you earn" is left out when nothing earns. With an earning minimum, the product page says "Earn 86.400 points on orders from Rp5.000.000" instead of promising points a smaller order never gets. "1 point is worth 1 of our currency" reads "1 point is worth Rp1" (the store's money) on the product page, the gift card form and the gift card emails; the buyer's gift card email no longer says "the code" when there are several.

### Docs

- `docs/pricing.md`: the cart/checkout points line for guests (no "Sign in to earn" since 0.6.82), the product page minimum, My Account's lists, gift card refunds and the module switched off; `docs/features.md`: what switching Loyalty points off hides.

## 0.6.111 (2026-12-08)

Update with `composer update sunrice/commerce`, then `php artisan sunrice:assets`. Nothing to migrate.

### Changed

- **A calmer, roomier order page.** `/order/{key}` (also the thank-you page and the staff preview) now uses the store's standard container, so its edges line up with the header like cart and checkout; it was a narrow centred column. A compact header: a small status icon inline with "Order ORD-…", one muted line with the date and "We sent the details to …", the thank-you line only on the first view after checkout, and quiet actions on the right (Buy again for finished orders, Download invoice, Cancel; none of the customer's actions in a staff preview). Under it a step tracker (Placed → Paid → Preparing → Shipped → Delivered; pickup: … → Ready for pickup → Picked up) with couriers and tracking links, replacing the Status/Payment/Shipping/Date list; cancelled and refunded orders show their status and who cancelled. The items read like the cart: photos, the variant on its own line, and a flash sale line split by the sale's limit shown once with "1 × … sale + 1 × …". From 1024px the totals (with Paid and Balance due for deposits) and one Payment card (method, state, paid date) sit in a sticky aside as wide as checkout's summary; phones get them right after the items. One Delivery card holds the address, delivery option and pin; the billing address shows only when it differs ("Billing address: same as delivery"). Pay and payment confirmation pages start at the container's edge instead of being centred.
- New: `Orders\OrderProgress`, views `order.progress`, `order.summary`, `order.details`, `order.actions`, `order.thanks`, `partials.order-lines`, `partials.order-totals` (`partials.order-items` now includes it), page data `$lines`, `$thumbnails`, `$progress`, `$justPlaced`, `$buyAgainUrl`, `CheckoutController::JUST_PLACED`, lang `checkout.order.progress.*` and friends (en + id). `order.sidebar` still ships but the order page no longer includes it: a theme overriding `order` or `order.sidebar` keeps its old layout until it drops the override. See [Orders → The customer's side](docs/orders.md#the-customers-side).

## 0.6.110 (2026-12-08)

Update with `composer update sunrice/commerce`, then `php artisan sunrice:assets`. Nothing to migrate.

### Changed

- **The Shop admin asks in its own dialog, not the browser's popup.** Move to trash, Delete for good, Mark picked up, bulk actions that ask first (move orders to the trash, delete reviews, set products out of stock), Delete and End now on form pages (vouchers, flash sales, shipping zones and methods), deleting a campaign, Stop sending, Send now for a missed campaign and the marketing editor's template questions now open the same dialog as the rest of the admin, in light and dark themes, instead of the browser's "furnishop… says" box. Each names what happens: "Move this order to the trash?" / "You can restore it from the trash." / **Move to trash**; "Delete order ORD-… for good?" / "This can't be undone." / **Delete for good** (red). Cancel, Esc or a second question cancels; the focus goes back to the button (or the ⋮ menu) that asked. English and Indonesian.
- Developers: a `DataTable` bulk action's `confirm`, a `SchemaForm` page's `deleteConfirm` and its header actions' `confirm` take a question string as before (its first question becomes the title, the rest the description) or the dialog's words: `['title' => …, 'description' => …, 'confirmLabel' => …, 'destructive' => true]`, said in the panel's language like other props. In the admin bundle, `components/ConfirmDialog.tsx`'s `useConfirm()` returns `[confirm, dialog]`; `await confirm({ title, description, confirmLabel, destructive })` resolves true or false.

## 0.6.109 (2026-12-08)

Update with `composer update sunrice/commerce`, then `php artisan sunrice:assets`. Nothing to migrate.

### Changed

- **Add shipment with one line left shows just that item.** When only one order line is left to ship, however many units ("Aruna Dining Chair · Natural Teak × 11"), the dialog shows that item and no "Ship only some items" choice; saving ships all of it. Two or more lines keep the choice.
- **"Ship only some items" looks clickable.** The toggle is underlined (offset underline, thicker on hover) with a chevron that turns when the lines are open, and a clear focus ring, in light and dark themes.

## 0.6.108 (2026-12-08)

Update with `composer update sunrice/commerce`, then clear the full-page cache. Nothing to migrate.

### Changed

- Order emails list each item the way the cart does: the product's name, then the variant on its own smaller grey line ("Smoked Teak / 200 cm" instead of "Nusa Fluted Sideboard (Smoked Teak / 200 cm)"), so names no longer wrap into three or four lines on a phone. A flash sale line shows the sale's name, and a line the sale's limit split into a sale and a regular-price part (the same product twice at two prices) is one line again with the cart's "1 × Rp4.200.000 sale + 1 × Rp5.250.000". A set lists its pieces per set. The plain-text part lists the same. Applies to every email with the order summary (order received, payment received, completed, cancelled, quotes, payment link, order changed, staff new order/cancelled, balance reminders).
- Invoices, packing slips, quotations, the order page and the checkout summary also put the variant on its own line instead of in brackets; the order page names the flash sale too.
- One rule for naming a line everywhere: `Cart\LineSummary` (name, variant, details, sale, split, a set's pieces), used by the cart, drawer, checkout, order page, emails, documents and the abandoned-cart/review product blocks; `Orders\OrderLines` joins a split line's two order items for emails. `Notifications\MailPart::isText()` tells a mail part whether it renders the plain-text part.

## 0.6.107 (2026-12-08)

Update with `composer update sunrice/commerce`, then `php artisan sunrice:assets` and clear the full-page cache. Nothing to migrate.

### Fixed

- **"Customer view" on the admin's order page no longer opens a 404.** The ⋮ menu item, now **Preview as customer** (id: "Pratinjau sebagai pelanggan"), opened `/order/{key}`, which only the order's signed-in account may see, so staff always got "not found". Staff signed in to the admin with `commerce.orders.view` (and the order in their admin order scope) now see the customer's order or quote page read-only: a bar on top says "Staff preview — this is what the customer sees" / "Pratinjau staf — ini yang dilihat pelanggan" with a link back to the order, and there are no pay, cancel, WhatsApp, quote accept/decline, "I have paid", gateway or download buttons. Every action route still belongs to the customer's account, so a preview never acts for them; the invoice opens for staff with `commerce.documents.view`. No customer session is made, the page stays noindex and private/no-store, and the full-page cache never keeps it. Visitors and other accounts see what they did before (sign in, or 404). New: `Orders\StaffPreview`, `OrderAccess::view()`/`previewing()`, middleware `Http\Middleware\OrderViewer`, partial `partials/staff-preview`, `$staffPreview` on the order views, lang keys `storefront.staff_preview.title`/`back`. See [Orders → Staff preview](docs/orders.md#staff-preview).

## 0.6.106 (2026-12-08)

Update with `composer update sunrice/commerce`, then `php artisan sunrice:assets`. Nothing to migrate.

### Changed

- **Add shipment ships everything left by default.** The admin dialog asks only for the courier, service and tracking number; the parcel reads "Ship all remaining items (31)" (id: "Kirim semua barang tersisa (31)"). The form sends `all: true` and the server counts what's left under the order lock, never from quantities the browser sent. "Ship only some items" ("Kirim sebagian barang") opens the per-line quantities for a partial parcel (furniture often goes out in parts), with errors under the row; pressing it again goes back to all. One line with one unit left shows just that item.
- Lines of the same product and variant in that list carry a small label ("Flash sale price" / "Regular price" when a flash sale's per-customer allowance split the units into two lines), and a set lists its pieces under its name.

### Fixed

- The MCP `commerce_update_order` shipment without `items` (and Picked up) count what's left under the order lock; the MCP tool also subtracted only shipped units, not refunded ones, so a partly refunded order could not be shipped in one go.
## 0.6.105 (2026-12-08)

Update with `composer update sunrice/commerce`, then `php artisan sunrice:assets` and clear the full-page cache. Nothing to migrate.

### Fixed

- **The add-to-cart toast always shows at the same spot.** On phones it sometimes appeared at the top and sometimes at the bottom: when Add to cart sat in the lower half of the screen, the toast jumped to the top edge so as not to cover the buy row (0.6.77). Now it stays where the store puts it (with `toast_position` `'bottom'`: centred just above the bottom navigation, buy bar or checkout bar on phones, bottom right on wider screens), and when it would cover the buy row, its quantity line, subtotal or an inline error, the page scrolls just enough to lift them above it (instantly with reduced motion). The `commerce-toast--clear-top` class is gone.
- **One toast at a time, never inside the page's blocks.** Every toast is appended to `<body>` (or to an open modal dialog holding the form) instead of next to the form, so a transformed or sticky parent (a card lifted on hover, a set row, the list view) can't move it. A new toast replaces the one showing, so the add-to-cart, wishlist, error and "Cart updated" toasts never overlap (they used to stack; `--commerce-toast-stack` is no longer set). A refused add that shows its reason under the buy row also removes a toast still showing. `role=status` / `alert` are unchanged.

## 0.6.104 (2026-12-08)

Update with `composer update sunrice/commerce`, then `php artisan sunrice:assets` and clear the full-page cache. Nothing to migrate.

### Fixed

- The drawer's "Cart updated" toast is placed inside the drawer (just above its totals) rather than measured against the screen, so a change made while the drawer is still sliding in no longer squeezes it into a narrow column at the edge.

## 0.6.103 (2026-12-08)

Update with `composer update sunrice/commerce`, then `php artisan sunrice:assets` and clear the full-page cache. Nothing to migrate.

### Fixed

- The "Cart updated" toast in the mini-cart drawer sits centred just above the drawer's totals instead of under its header, where it covered the first line's price.
- The status toast no longer shows as an empty dark pill for a moment before its words (it stays see-through until filled), and a repeat (+ + +) changes its words in place instead of blanking them.

## 0.6.102 (2026-12-08)

Update with `composer update sunrice/commerce`, then `php artisan sunrice:assets` and clear the full-page cache. Nothing to migrate.

### Changed

- **The cart says when it changed.** After a quantity change or a removal on the cart page (and in the mini-cart drawer), a small toast with a check says "Cart updated" / "Item removed" (id: "Keranjang diperbarui" / "Barang dihapus") for 2.5 s, where the add-to-cart toast shows (centred above the checkout bar on phones; in the drawer, under its header). Quick + + + clicks keep one toast and restart its time, nothing stacks, and it doesn't move the page. The line total and totals still fade in once. It is the one announcement for screen readers (`role=status`), so the line no longer carries a hidden "Your cart was updated.". Limits and refusals stay under their line. Answers of `cart/items/{id}` and the cart API carry it as `toast` (new keys `storefront.cart.toast_updated`, `toast_removed`).

### Fixed

- **No focus ring around a quantity stepper after a mouse click.** Pressing Shift, Caps Lock or Print Screen on their own (for example the start of a screenshot shortcut) switched the page to keyboard mode, so the stepper just clicked drew its dark keyboard ring. Keys that move nothing no longer do; Tab and the other moving keys still show the ring.

## 0.6.101 (2026-12-08)

Update with `composer update sunrice/commerce`, then `php artisan sunrice:assets` and clear the full-page cache. Nothing to migrate.

### Changed

- **List view: the price a shopper pays is the right-most item on sale rows, so it lines up with the other rows' prices.** A sale row now reads "-24% ~~Rp5.250.000~~ Rp3.952.500" (badge, struck price, price) instead of ending on the struck price; the flash-sale countdown stays right-aligned under it. This is the markup order, so screen readers read it in the same order as before. Phones show the same order; when the three don't fit beside the photo the price moves to the next line whole. Grid cards and the product page are unchanged (`.commerce-product-row__price .commerce-price__compare` is now `order: 0`, was `order: 1`).

## 0.6.100 (2026-12-08)

Update with `composer update sunrice/commerce`. Nothing to migrate, no assets to republish.

### Fixed

- **MySQL 8 and PostgreSQL: the product page no longer fails (500) for a shopper with a cart.** The "already in your cart" count (`ProductView::inCart()`, since 0.6.5) grouped the cart's lines by variant while the `items()` relation still sorted them by id, which MySQL 8's `ONLY_FULL_GROUP_BY` and PostgreSQL reject. MariaDB and SQLite accept it, so stores on those were not affected.
- **MySQL 8 and PostgreSQL: deleting a flash sale no longer fails (500).** Its product ids were read with `DISTINCT` while `items()` sorted by position (since 0.6.43).
- CI's MySQL and PostgreSQL test jobs pass again: tests no longer expect a `SUM()` to come back as an integer (MySQL and PostgreSQL return it as a string), JSON columns to keep their keys' order (MySQL's JSON type reorders them), or a failed insert to leave PostgreSQL's transaction usable (it now runs in a savepoint).

### Changed

- GitHub Actions on Node 24: `actions/checkout` v6.1.0, `actions/setup-node` v6.5.0, `actions/upload-artifact` v6.0.0 (pinned by commit, as before).

## 0.6.99 (2026-12-07)

Update with `composer update sunrice/commerce`, then `php artisan sunrice:assets` and clear the full-page cache. Nothing to migrate. A theme copy of `partials.voucher-offers` still works (its Use buttons post to the unchanged voucher routes) but loses its `.commerce-voucher-offer*` styles; copy the new one.

### Changed

- **Cart and checkout "See store vouchers": the product page's compact rows, no buttons.** The list now renders each voucher with the same partial as the product page's dialog (new `partials.voucher-row`, used by both): what it gives ("10% off up to Rp1M", "Free shipping Min. Rp5M") and one muted line of key conditions and end date, with a thin coloured left edge. No code, no Use button and no "Save Rp… with CODE · Use" suggestion: listed codes apply by themselves. A short muted state sits on the right of the headline: **Applied** ("Dipakai") or **Spend Rp450.000 more** ("Belanja Rp450.000 lagi") when only the minimum spend is missing; vouchers the cart can't use are greyed. While automatic vouchers are switched off the state shows the code ("Code WELCOME10") so it can still be typed. The typed-code field (private codes) and the × on applied chips are unchanged.
- `VoucherOffer::$missing` (the spend still missing); pricing notices keep their message values under `params`. String `storefront.voucher_offers.spend_more`; `voucher_offers.applied` in Indonesian is now "Dipakai".

### Removed

- The list's Use buttons and best-voucher suggestion, their CSS (`.commerce-voucher-offer*`, `.commerce-voucher-suggestion*`) and the strings `storefront.voucher_offers.apply`, `best`, `save`, `free_shipping`, `unavailable`, `suggestion`, `suggestion_apply`. The voucher routes, the checkout's `data-commerce-voucher-submit` handling (Apply and the chips' ×) and `VoucherOffers::best()` stay.

## 0.6.98 (2026-12-07)

Update with `composer update sunrice/commerce`, then `php artisan sunrice:assets`. Nothing to migrate.

### Fixed

- **List view rows: the keyboard focus ring of the row's text action hugs its label** (inset into the 44px tap area) instead of drawing a 44px box that touched the swatches + stock line above. The tap area is unchanged (44px tall, now 12px either side of the label).

## 0.6.97 (2026-12-07)

Update with `composer update sunrice/commerce`, then `php artisan sunrice:assets`. Nothing to migrate. A theme copy of `partials.product-table` keeps its button actions; re-copy it for the text link.

### Changed

- **List view rows (`?view=table`): the action is a quiet text link, not a button.** "Choose options →", "View →" and "Add to cart +" are ink text in medium weight at the meta line's size with a small icon (`partials.icon` `arrow`, new `plus`; decorative), no border or background, underlined on hover (hover devices only) and on keyboard focus, with a focus ring. The tap target stays 44px tall through padding pulled back by negative margins, so the action takes one text line and rows get shorter (about 20px on desktop, 24px on phones). Add to cart keeps its form, cart API, faded busy state and toast. New class `.commerce-product-row__action`; the old `.commerce-product-row__actions .commerce-button` rule stays for theme copies. Grid view unchanged.

## 0.6.96 (2026-12-07)

Update with `composer update sunrice/commerce`, then `php artisan sunrice:assets` and clear the full-page cache. Nothing to migrate. Theme copies of `partials.vouchers` keep rendering; copy the new one for the short rows.

### Changed

- **Product page Store vouchers: short rows, no buttons.** Each voucher is now a compact row: what it gives ("10% off up to Rp1M", "Free shipping Min. Rp5M") and one short muted line with its key conditions and end date ("First order only · Max discount Rp1.000.000 · Once per customer", "Min. spend Rp5.000.000"), with a thin coloured left edge and tighter padding. The separate name, description, bulleted conditions, code box and button are gone: listed codes apply by themselves in the cart and at checkout, so shoppers don't need the code. New `StoreVoucher::summary()` and strings `storefront.vouchers.short.*`; `StoreVoucher::conditions()` stays.

### Removed

- **The 0.6.93 Use / Used button** on the product page's vouchers and everything behind it: the `use=1` mode of the cart's voucher route (`CartController::useVoucher()`), `Cart\Actions\UseVoucher`, the commerce.js handler (`data-commerce-voucher-use`), `Vouchers::used()` and the strings `storefront.vouchers.use`, `used`, `used_status`. Codes a shopper kept on a cart with it stay there and apply (or show why not) like any code they typed. The cart's own store vouchers list (with its Use buttons) is unchanged, as are the one-line voucher chips from 0.6.93.

## 0.6.95 (2026-12-07)

Update with `composer update sunrice/commerce`, then `php artisan sunrice:assets`. Nothing to migrate. Clear the full-page cache after deploying. Themes that styled `.commerce-bundle-sets__add` as a secondary button should drop those rules: it now takes the theme's Add to cart style.

### Changed

- **Add set to cart looks like Add to cart.** On a piece's page, each "Buy it as a set and save" row's button is now the page's own Add to cart button (`.commerce-add__button` instead of `commerce-button commerce-button--secondary`): same fill, text colour, radius, height, hover, focus and disabled look, and the same faded busy state while it adds (`aria-disabled`). It sits on its own line 16px under the finish line, full width of the row's text on phones and its own width (min 200px) from 600px. The block keeps 28px before whatever follows it. commerce.js's main-button lookups skip the set button, so a theme that puts the sets inside the product's buy block doesn't have it switched by the piece's variant.

## 0.6.94 (2026-12-07)

Update with `composer update sunrice/commerce`, then `php artisan sunrice:assets`. Nothing to migrate. A theme copy of `partials.product-table` should be re-copied (the price and the action moved inside `__body`).

### Changed

- **List view rows (`?view=table`): the action moves left, the heart goes, ranges read "From".** Add to cart / Choose options / View now sits left-aligned under the swatches + stock line (its own width, 44px), on phones too (under the price beside the photo, no longer full width). The wishlist heart is no longer on rows (grid cards and the product page keep theirs). The price stays in the right column, now level with the name. A product whose variants cost different amounts shows "From Rp10.950.000" ("Mulai dari …") like product cards — the same `ProductView::priceLabel('from')` / `storefront.price.from` label — instead of "Rp10.950.000 – Rp12.450.000"; new config `storefront.list_view.price` (`from` default, `range`, or null to follow `card_price`). Grid view unchanged.

### Fixed

- **List view on desktop: a sale's old price no longer drops to a second line.** The price column is 280px (was 240px, which the action and heart needed), so "-24% Rp3.952.500 Rp5.250.000" fits on one line as on grid cards; it still wraps when it can't fit.

## 0.6.93 (2026-12-07)

Update with `composer update sunrice/commerce`, then `php artisan sunrice:assets`. Nothing to migrate. Theme copies of `partials.vouchers` keep working (`$how()` now returns `''`, the old copy button stays hidden); copy the new one for the Use button. Clear the full-page cache after deploying.

### Changed

- **Store vouchers on the product page: Use instead of Copy code.** Each code in the Store vouchers dialog has a **Use** ("Pakai") button that puts it on the shopper's cart, creating the cart when there is none. It applies at once when the cart qualifies; otherwise it waits on the cart (a pending chip with the reason) and applies by itself once the order qualifies (e.g. ONGKIR once the bag passes Rp5.000.000), with no error. The button then reads **Used** ("Dipakai"), disabled, with a short status for screen readers; a code already on the cart (typed, used, or applied for the shopper) shows Used from the start. Using a code the shopper removed earlier brings it back. Only refusals no cart change can fix (used up, once per customer, not for this account) are shown, under the code. Without JavaScript Use is a form post back to the product page. It posts to the cart's voucher route with `use=1` (`CartController::useVoucher()`, new `Cart\Actions\UseVoucher`). The details stay a deferred part: the product page's first HTML doesn't grow, and the Used state is read only for the deferred part, which the full-page cache never keeps for visitors with a cart.
- **No "how it's used" lines in the voucher details** ("Applied automatically in your cart…", "…at checkout…", "Enter the code…", and the automatic discounts' line). Removed strings: `storefront.vouchers.copy`, `copied`, `use_code`, `auto_code`, `auto_code_checkout`, `automatic`; new: `use`, `used`, `used_status`. `View\Components\Vouchers::how()` is deprecated (returns `''`).
- **Voucher chips in the cart and checkout are one line again** (code, amount, ×): no "Applied automatically" note under codes applied for the shopper. They are still applied automatically and a removed one stays removed. Removed string `storefront.cart.voucher_auto` and the chip's two-line layout (`.commerce-voucher-chip__auto`); codes still never break mid-word.

## 0.6.92 (2026-12-07)

Update with `composer update sunrice/commerce`, then `php artisan sunrice:assets`. Nothing to migrate. A theme copy of `partials.product-table` keeps working only if it doesn't call the removed `ProductRow` parts (see below).

### Changed

- **The listing's list view (`?view=table`) is calmer.** Each row now shows the photo (140px on desktop, 112px on phones), the name with the rating beside it in small muted text, one line of description (hidden on phones), and one line with the colour swatches and the stock line (or lead time); on the right the sale badge beside the price with the old price struck through, a running flash sale's countdown in small text under it (as on grid cards), then Add to cart / Choose options / View and the heart. Rows are vertically centred with tighter padding: about five rows fit a 1440×900 screen (was about three). Gone from rows (grid cards keep what they had): the category above the name, the key specifications line, the option counts ("3 finishes · 2 sizes"), store voucher chips and the "Buy more, save" hint. Furnishop's list page HTML is smaller. The grid view is unchanged.
- `Catalog\ProductRow` no longer has `category`, `specs`, `options` or `optionSummary()`; `SPEC_LABELS` is gone. Config `storefront.list_view.spec_labels` / `max_specs` are no longer read and `excerpt_length` defaults to 120. Lang keys `storefront.listing.row.option_names` / `option_other` are removed. See docs/listing-list-view.md.

## 0.6.91 (2026-12-07)

Update with `composer update sunrice/commerce`. Nothing to migrate.

### Fixed

- **A guest's cart always joins the account's cart after signing in**, not only when the sign-in itself merged it. The merge ran once, inside the sign-in request (`MergeOnSignIn` on Account's `SignedIn`); when that didn't happen (the sign-in request failed after signing in, e.g. during a deploy, or a sign-in path without the event) and the account already had a cart, the guest's lines stayed in an orphaned guest cart and the shopper saw only the account's older cart. `CartManager` now merges the browser's guest cart (by its cookie) into a signed-in customer's cart on the next request, then points the cookie at the customer's cart so later pages don't look again (no extra query once merged).
- **A guest cart is merged once only.** `MergeCarts` claims the guest cart (`active` → `merged`) with a conditional update before adding its lines, so two requests merging the same cart at once (the sign-in and the page right after it, a double tap) no longer add its quantities twice.
- New `tests/Feature/Cart/GuestCartSignInTest.php` walks the real pages with a cookie jar: guest adds → checkout → sign-in page → emailed code → back on checkout, for a new account (registration by code), an account with an old cart (quantities summed and clamped to stock, typed voucher kept, guest cart marked merged), sign-in from the cart page (`?return=/cart`), the session id changing at sign-in while the cart cookie (SameSite=Lax, Secure over https, HttpOnly) stays the same through the redirects, and a signed-out customer's cart never shown to the next guest.
## 0.6.90 (2026-12-07)

Update with `composer update sunrice/commerce`, then `php artisan sunrice:assets`. Nothing to migrate. Theme copies of `partials.vouchers` keep working; copy the new one (`$how($voucher)`) for the new line.

### Fixed

- **A cart line's quantity limit now counts stock held by sets in the same cart.** With the Senja Living Set ×2 (each with a Lembah Coffee Table) and a loose Lembah line, the loose line's stepper allowed 6 of the 6 tables, so + past 4 showed "Only 4 left". The line's `max` (cart page and drawer, `CartView::lineMax()`), the server's clamp (`UpdateCartItem`) and its "Only N left" now subtract what every other line takes of the same variant — loose lines with other details, and set/bundle components as chosen — the way checkout reserves stock (`Cart\LineStock`). A set line likewise stops at what loose lines leave of its components. No extra queries per line.
- **Product page without JavaScript: no empty "Voucher details" disclosure.** Since 0.6.89 its contents are a deferred part that only JavaScript loads; commerce.css now hides it when scripting is off (`@media (scripting: none)`), the badges still show the offers. No change to the page's HTML size.

### Changed

- **Voucher details say listed codes apply automatically.** With Settings → Store → Checkout → **Apply the best listed voucher automatically** on (0.6.83, the default), a listed code's details read "Applied automatically in your cart when your order qualifies." ("Otomatis dipakai di keranjang saat pesanan memenuhi syarat."); a guest looking at a first-order or members' code reads "… at checkout …" (guests' carts get only codes for everyone). With the setting off they keep "Enter the code in your cart or at checkout."; automatic discounts keep their line. The Copy code button stays. New strings `storefront.vouchers.auto_code`, `auto_code_checkout`; `View\Components\Vouchers::how()`.

## 0.6.89 (2026-12-07)

Update with `composer update sunrice/commerce`, then `php artisan sunrice:assets`. Nothing to migrate.

### Changed

- **A code applied automatically (0.6.83) reads on two short lines on phones**: the code and what it takes off, "Applied automatically" in small muted text under them, the × beside both. Before, the note sat on the same line and squeezed the code into two lines ("ONGKI / R") at 390px. The rule is specific enough to beat a theme's own `.commerce-voucher-chip` display. A voucher code never breaks mid-word in any chip (`white-space: nowrap`); the row wraps between chips.
- **Product page: the store vouchers' details are a deferred part** (`<x-commerce::deferred>`), fetched with the page's other deferred parts or as soon as a badge is touched (commerce.js waits for them before pointing the dialog at the voucher). Senja Sofa's first HTML on Furnishop went from ~13.27 KB gzip (over the 13 KB budget) to ~12.8 KB. The badges stay in the first HTML.

## 0.6.88 (2026-12-07)

Update with `composer update sunrice/commerce`, then `php artisan sunrice:assets`. Nothing to migrate. Theme copies of `partials.address-location` keep working; copy the new one to get the alert with Try again.

### Fixed

- **"Use my location" no longer times out on phones indoors** ("Finding your location took too long"). It asked only for a GPS fix, with no recent fix allowed and an 8-second limit. It now asks for a quick fix first (Wi-Fi/cell, a fix up to 5 minutes old accepted, 10 s) and only falls back to GPS (15 s) if that fails; with the location permission already granted both are asked at once. A quick fix too rough for a pin (> 100 m) still fills in the address, and a GPS fix arriving afterwards sets the pin in the background, unless the shopper moved it first. The server's address lookup (Nominatim: ~0.25–1.3 s on staging, 4 s limit, cached per position) was not the cause.
- **"Address and pin are correct" disappeared after ticking it** when the pin had been placed from the typed address of a saved address (the tick saved the pin, after which the box hid itself, was disabled and its tick was never sent). Once shown it now stays in the popup, ticked or not, and can be unticked; moving the pin unticks it (it stays visible); the tick is kept for the same pin and address when the popup is closed and reopened, after a failed save, after checkout recalculates, and after validation errors (`old()` input).

### Changed

- **Use my location: clearer states.** While it works the button reads "Finding your location…" with a spinner and is disabled (`aria-busy`) — no line appears under it, so nothing moves. Failures are a compact inline alert (warning icon, dark amber on light amber) with a specific message and a **Try again** button: blocked ("Location is blocked for this site. Allow it in your browser’s site settings, or move the pin on the map."), no position, and too slow ("Couldn’t find you quickly. Try again, or move the pin on the map."); without a map they point to typing the address. The alert clears when the shopper types or moves the pin; a site already blocked in the browser (Permissions API) is reported at once and clears itself once allowed. English and Indonesian.
- **Tidier layout:** the helper line, messages and credit are left-aligned with tighter spacing; the "Address data © OpenStreetMap contributors" line is hidden while the inline map (which credits OpenStreetMap itself) is on screen, and shown when there is no map, the map can't load, or the tiles credit someone else (`MapPins::creditsOpenStreetMap()`, `data-map-credited`). New strings `checkout.location.retry`, `checkout.location.{denied,unavailable,timeout}_map`; the `denied`/`unavailable`/`timeout` texts changed.
## 0.6.87 (2026-12-07)

Update with `composer update sunrice/commerce`, then `php artisan sunrice:assets`. Nothing to migrate.

### Fixed

- Wider screens: 0.6.85's limit band under a cart line was held to 220px by the older quantity-column `max-width` rule; it spans the line again.

## 0.6.86 (2026-12-07)

Update with `composer update sunrice/commerce`, then `php artisan sunrice:assets`. Nothing to migrate.

### Changed

- **The listing's list view is informative** (`?view=table`, the list icon next to Sort by). Each row now shows a larger photo (180px, 112px on phones, `srcset`), the category above the name, the rating, a two-line description, key specifications (dimensions, material), colour swatches with option counts ("3 finishes · 2 sizes"), the stock line or a lead time named in the specifications, the card badges (sale −%, vouchers, flash-sale countdown, bulk hint), and on the right the price, Add to cart / Choose options / View and the wishlist heart. Phones: photo left, text right, a full-width action under them. All of it from data products already have (no new fields, no queries per row): `Catalog\ProductRow`, settings in `commerce.storefront.list_view`. The grid view is unchanged. See docs/listing-list-view.md.
- The view's label is now "List" / "Daftar" (was "Table" / "Tabel"); the address keeps `?view=table`. The old two-column `<table>` markup and its `.commerce-product-table th/td` rules are gone: theme overrides of `partials.product-table` keep working; themes styling the old table cells should move to the `.commerce-product-row` classes.

## 0.6.85 (2026-12-07)

Update with `composer update sunrice/commerce`, then `php artisan sunrice:assets`. Nothing to migrate.

### Changed

- **Cart quantity stepper: no dark ring around the number after a click or tap.** A number input matches `:focus-visible` whenever it has focus — also after − / + (commerce.js puts focus back on the line after an in-place update) — so the store's focus ring was drawn tight around the number as a pill. Now the input and buttons draw no ring of their own; keyboard users get one ring around the whole stepper (`.commerce-stepper:focus-within`, only while something in it is `:focus-visible` and `html[data-commerce-input]` isn't `pointer`). Typing digits or Enter in a field no longer counts as keyboard navigation (only Tab and keys outside fields do). Applies to every stepper (cart, drawer, product page, buy bar).
- **"Your cart was updated." is for screen readers only** (still the line's polite live region, once per change). The changed line total and the totals that changed fade in once instead (`.commerce-value-changed`, ~0.5 s, none with reduced motion, no layout shift). A message box that says only "updated" gets `.commerce-line-notice--quiet` and takes no room.
- **Limits and refusals on wider screens are a band on their own row under the line** ("Only 4 of … left."), like on phones, instead of wrapping in the narrow quantity column; the icon sits on the first line. The rows are CSS subgrids of one grid (columns still line up; browsers without `subgrid` keep the old layout). The line's rule moved from the cells to the row: `--commerce-cart-line-border` (`none` for themes without rules). Placement uses `:where()`, so a theme's own `grid-template-areas` win.
- − or + pressed with the keyboard keeps focus on that button after the update, so it can be pressed again.

### Fixed

- A loose item whose stock a set in the cart shares said two different counts ("Only 6 of … left." and "Only 4 of … left."): when the calculation lowers the line further, its notice replaces the change's own message.
## 0.6.84 (2026-12-07)

Update with `composer update sunrice/commerce`, then `php artisan sunrice:assets`. Nothing to migrate.

### Fixed

- **A set's finish choices are no longer cut mid-price.** The select under each piece on a set's page takes the piece's whole text column (`width: 100%; max-width: 100%; min-width: 0` on `.commerce-bundle-offer__choice select`, was capped at 320px), so "Oatmeal Linen / 3-Seater (+Rp1.500.000)" reads whole. A sold-out choice now reads "Smoked Teak / 240 cm (sold out)" without the price it would add (was "… (sold out) (+Rp3.300.000)"). Themes that cap the select's width should drop the cap.

## 0.6.83 (2026-12-07)

Update with `composer update sunrice/commerce`, then `php artisan migrate` and `php artisan sunrice:assets`.

### Added

- **The best listed voucher applies by itself** (marketplace style), in the cart and at checkout: the codes listed to shoppers ("Show on product pages") that this shopper can use and that save them the most, within the combining rules (e.g. the best discount code plus a free-shipping code). Picked again on every change (items, address, shipping, payment, sign-in, placing): a better code replaces one, a code that stops applying goes quietly. Guests in the cart only get codes for everyone; private and single-use batch codes never apply by themselves; typed codes stay and apply first. The chip says "Applied automatically" / "Diterapkan otomatis"; removing one is remembered for the cart until it's emptied (new `commerce_carts.vouchers_declined` column). Setting: Settings → Store → Checkout → **Apply the best listed voucher automatically** (`checkout.auto_vouchers`, on). If a picked code's last use goes to another order while placing, checkout says so ("Voucher … just ran out, so we removed it…") and the next try leaves it out. Orders record `meta.auto_codes`. See docs/pricing.md → Vouchers applied automatically.
- Checkout refreshes return the voucher block (`vouchers_html`) while the setting is on; commerce.js swaps it unless a code is being typed. `VoucherEligibility::blocker()` exposes the combining rule; `CartView::for(..., autoVouchers: false)` skips the picks (the count badge does).

## 0.6.82 (2026-12-07)

Update with `composer update sunrice/commerce`, then `php artisan sunrice:assets`. Nothing to migrate.

### Changed

- **Cart totals: guests see the same points line as signed-in shoppers** ("You’ll earn 500.000 points with this order." / "Anda akan mendapat … poin dari pesanan ini."), without the "Sign in to earn … points" prompt and its Sign in link: checkout always asks for sign-in, so the prompt only added noise. The `storefront.points.order_guest` and `storefront.points.sign_in` strings and the `.commerce-totals__points-earn a` rule are gone; theme overrides of those strings can be deleted.

## 0.6.81 (2026-12-07)

Update with `composer update sunrice/commerce`, then `php artisan migrate` and `php artisan sunrice:assets`.

### Changed

- **The product video is part of the gallery** (marketplace style), not a separate section under the photos. It sits after the cover photo (`commerce.storefront.gallery_video_position`: 1, 0 first, -1 last), its thumbnail has a play badge ("Product video" for screen readers, also the name of the player once it plays), the counter counts it, and the stage shows a poster with a large play button ("Play product video"). A tap plays it in place — YouTube from `youtube-nocookie.com` with autoplay, loaded only then (before: the YouTube iframe and ~1 MB of its scripts loaded with the page); a store's own MP4 as `<video controls playsinline preload="none">` with the poster. Moving to another photo, choosing a variant or opening/closing the lightbox pauses it; the lightbox shows it as a slide too. Variant photo jumps and `?variant=` links skip past it. Without JavaScript the play button links to the video. See docs/catalog.md → Product video.
- **New optional "Video cover image"** in Display options and video (added to existing product blueprints by a migration). Without one: YouTube's thumbnail (the HD one once the shopper reaches the video) or the first product photo.
- Before, on phones a theme panel overlapping the photo could cover the separate video's controls. Themes can now reserve that room with `--commerce-gallery-player-bottom`; also `--commerce-gallery-play-size/-bg/-fg`, `--commerce-gallery-video-bg`. Pages without a video are unchanged (same HTML).

## 0.6.80 (2026-12-07)

Update with `composer update sunrice/commerce`, then `php artisan sunrice:assets`. Nothing to migrate.

### Changed

- **Cart: a set (bundle) line reads like any other line.** The unit price sits under the name ("Rp14.715.000 each" once there are several), then the "2 pieces in this set" toggle; each piece is one row ("1×" in a narrow column, the name, the finish in muted text, moving under the name as a whole when it doesn't fit). The stepper, line total and bin line up with the name at the top of every line and no longer move when a set opens; the product column takes the free width. In the drawer a set's pieces also use the space under the price; at checkout a set's photo and price stay at the top.
- **The set toggle is a quiet text toggle**: no focus box after a click or tap (commerce.js marks `html[data-commerce-input=pointer|keyboard]`; some browsers flag a clicked `<summary>` `:focus-visible`), a ring for keyboard users only.
- Themes: `--commerce-cart-control-height` (44px) sets the line total's line height so the amount sits on the stepper's middle; new `storefront.cart.unit_each` string; `partials.bundle-contents` wraps the name and finish in `.commerce-bundle-contents__piece` (`__name`, `__variant` with one span per option).

## 0.6.79 (2026-12-07)

Update with `composer update sunrice/commerce`, then `php artisan sunrice:assets`. Nothing to migrate.

### Changed

- **Cart drawer: remove is a trash icon**, the same as on the cart page (was an underlined "Remove" link). Its accessible name stays "Remove <item>".

## 0.6.78 (2026-12-06)

Update with `composer update sunrice/commerce`, then `php artisan sunrice:assets`. Nothing to migrate.

### Fixed

- **Totals: amounts no longer wrap.** With a long shipping method under its label, "Free" broke into "Fre / e" on phones; the amount column now keeps its width and the label wraps.

## 0.6.77 (2026-12-06)

Update with `composer update sunrice/commerce`, then `php artisan sunrice:assets`. Nothing to migrate.

### Changed

- **Flash sale limits cap the sale price, never the purchase** (as Shopee/Tokopedia; docs/pricing.md → Flash sale
  limits). Adding more than a customer's allowance (limit − units in their counted orders − units of that sale item
  already in the bag; also the cap's rest) is no longer refused (`Catalog` stops asking `SaleLimits`): the line is
  split, the first units at the sale price and the rest at the regular price, or a bulk price the whole quantity
  reaches (`Pricing\Stages\UnitPrices`, `CalcLine::$splitOf` / `$split`, key `{line}~regular`). Before, the whole
  line lost the sale price and a toast said "You can buy 2 more … at the sale price" while nothing was added. Cart,
  drawer and checkout show one line with "2 × Rp2.137.500 sale + 1 × Rp2.850.000" (`partials.line-split`); the order
  gets two items (sale units reserved against the cap). Vouchers and bulk prices apply to each part; "not for sale
  items" leaves out only the sale units. A changed allowance at Place order gives the usual "Your total is now …".
- **Clear wording.** Product page: "Sale price for up to 2 per customer." and, live with the stepper, "Subtotal 2 ×
  Rp2.137.500 + 1 × Rp2.850.000 = Rp7.125.000" with "2 at the sale price, 1 at the regular price", or "You've used
  your sale limit — more will be at the regular price." (`ProductView::flashAllowance()`). Add-to-cart toast: "Added
  3. 2 at the sale price, 1 at the regular price." (`Cart\AddedMessage`). English and Indonesian.
- **Toasts keep clear of the buy row on phones.** A bottom toast that would cover the buy controls, the quantity line,
  the subtotal or an inline error moves to the top edge (`commerce-toast--clear-top`); a refused add shows its reason
  under the buy row (`[data-commerce-add-error]` in `product.buy-controls`) instead of a toast. Themes overriding
  `product/buy-controls` can add that element.

## 0.6.76 (2026-12-06)

Update with `composer update sunrice/commerce`, then `php artisan sunrice:assets` (theme + admin bundle). Nothing to
migrate. Theme overrides of the checkout/account address form or `order/sidebar`: see docs/addresses.md#for-developers.

### Added

- **Free address lookup for "Use my location": Nominatim (OpenStreetMap)** as the last fallback, on by default only when
  no Google/LocationIQ/Pelias is configured and the store has a real contact email (`COMMERCE_NOMINATIM_URL`,
  `COMMERCE_NOMINATIM_EMAIL`, `COMMERCE_NOMINATIM=false`; driver `nominatim`). Keeps to the public server's usage
  policy: an identifying User-Agent + contact, at most one request a second for the whole store, one cached answer per
  ~11 m position for a day, the daily cap, a minute's pause after 403/429; credit "Address data © OpenStreetMap
  contributors" under the button. Busy stores: Google/LocationIQ or a self-hosted Nominatim (docs/addresses.md#address-lookup).
- **Postcode from Commerce's region data** when the provider gives none (the matched kelurahan's, or the one postcode
  every kelurahan of the matched kecamatan shares), for every provider; region names now also match regardless of
  diacritics.
- **The map pin is visible** in the checkout and My Account address popups: an inline 160px map right under "Use my
  location" (height reserved; Leaflet/tiles load when the popup opens, never on product or listing pages) where a tap
  or drag moves the pin directly, **Expand map** on phones, a pin shown on the typed address while there is none
  ("Check the pin is at your door"), **Move pin to this address?** after the address is rewritten, a warning when the
  pin's kecamatan/city isn't the address's ("The pin is in Coblong, but your address says Sukajadi.") that must be
  answered before saving, and **Address and pin are correct** before saving a new address with a pin
  (`{prefix}[pin_confirmed]`; a confirmed pin survives a rewrite).
- **Pin pictures**: a small static map (lazy tiles, `MapPins::thumbnail()`, `partials.pin-thumbnail`) in the checkout
  address card, the shopper's order pages and the admin order (with Open in Google Maps for staff).

### Changed

- **"Use my location" is a clear button**: full width, 44px, location icon, helper text ("Fills in your address from
  where you are"), spinner while working, coloured result line. Honest messages: "Address filled in from your location
  — please check it." only when fields were filled; "Pin saved. Please type your address below." (and focus on the
  first empty address field) when only the pin could be set — no geocoder, a failed, slow or empty lookup.
- The "No map pin yet / Set pin on map / Adjust pin / Use this pin" row and the card's "Pin on the map" text are gone.
- Location lookups: 20 a minute per account (was 6), since the popup also checks the pin's area.
## 0.6.75 (2026-12-06)

Update with `composer update sunrice/commerce`, then `php artisan sunrice:assets`. Nothing to migrate.

### Added

- **Buy a set straight from a piece's page.** Each "Buy it as a set and save" row gets an Add set to cart button,
  what the set holds ("Teduh Bed, 2 × Teduh Bedside Table — 3 pieces") and its saving as an amount ("Save
  Rp470.000"). The set goes in with the finish chosen on the page for the matching pieces ("In Smoked Teak ·
  change finishes", the link opening the set with those choices); a combination out of stock falls back to the
  set's in-stock default and says so. Same cart API, toast, mini cart and tracking as Add to cart; the bag line
  lists the pieces. The other finishes' prices load on demand (`GET api/sets/{product}`), so the product page's
  HTML stays in budget. `BundleOffers::forPiece()` / `rowOffers()`, docs/catalog.md#bundles.

### Changed

- The mini-cart drawer no longer prints an unused `<template data-commerce-drawer-empty>` on every page (~110 bytes
  gzip): the cart API's drawer body has shown the empty cart since 0.6.x. Themes that read the template should use
  the drawer body.

### Fixed

- A set's page opened with choices in its link (`?bundle[0]=…`) now shows their subtotal, not the default's.
- `add_to_cart` / `remove_from_cart` tracking for a set uses the price of the pieces chosen, not the default set's.

## 0.6.74 (2026-12-06)

- Admin smart tags panel: every tag shows its description underneath, so short and long tags line up the same way.

## 0.6.73 (2026-12-06)

Update with `composer update sunrice/commerce`, then `php artisan sunrice:assets`. Nothing to migrate.

### Changed

- **Product and listing pages carry no map-pin code.** The pin row's behaviour (0.6.70) moved from commerce.js
  (~3 KB gzip on every page) into `commerce-map.js`, which commerce.js loads only on a page with an address form that
  offers pins; Leaflet or Google Maps still load only when the map is opened. `window.CommerceMap.pin()` /
  `pinMoved()`.

## 0.6.72 (2026-12-06)

Update with `composer update sunrice/commerce`, then `php artisan sunrice:assets` (admin bundle). Nothing to migrate.

### Changed

- **Tidier smart tags panel** in the campaign and automation editors (`components/SmartTagsPanel.tsx`). Tags are
  grouped under small headings (Customer, Orders, Cart and wishlist, Store and links, Voucher; any tag without a group
  under Other, `TAG_GROUPS` / `groupTags()` in `lib/marketing.ts`). Each row is a left-aligned monospace tag chip that
  never wraps, with its description beside it or, when it doesn't fit, under it — no more right-aligned descriptions
  squeezed into ragged lines. Clicking (or Enter/Space) still inserts the tag at the cursor of the subject, preview
  text or button, or copies it for the email text, and the row now shows **Inserted** / **Copied** for a moment (also
  announced to screen readers); a missing clipboard says to type the tag. The intro is one short sentence and the
  fallback hint moved to a tip at the bottom, with the panel language's word (`{first_name|Kak}` in Indonesian). The
  side column sticks below the top bar on desktop only when it fits the window (no scrolling of its own); under
  1024px the panel sits below the form with the groups in two columns.

## 0.6.71 (2026-12-06)

Update with `composer update sunrice/commerce`. Nothing to migrate.

### Fixed

- **The store-pin map in Settings → General shows its tiles and pin.** The panel's Content-Security-Policy blocked
  OpenStreetMap's tiles (and would block Google Maps); Commerce now adds the map's sources to
  `sunrice-admin.security.csp.sources` (`MapPins::adminCspSources()`: the tile server's origin, or Google Maps'
  script, image and request hosts with a key), and the admin styles the pin marker.

## 0.6.70 (2026-12-06)

Update with `composer update sunrice/commerce`, then `php artisan migrate` (three nullable columns on
`commerce_addresses`) and `php artisan sunrice:assets` (new theme files: `commerce-map.js`, `leaflet.js`,
`leaflet.css`).

### Added

- **Map pins on delivery addresses** ([addresses.md](docs/addresses.md#map-pins)). Checkout's and My Account's
  address popups get a pin row: "Your pin is saved so couriers can find you.", **Set pin on map** / **Adjust pin**
  and **Remove pin**. **Use my location** now keeps the position as the pin as well as filling the address (and is
  offered without a geocoder, then only setting the pin). The map loads only when opened (`commerce-map.js`, Leaflet
  1.9.4 self-hosted with OpenStreetMap tiles, or Google Maps with `COMMERCE_GOOGLE_MAPS_KEY`), centred on the pin,
  the typed address or its city (`POST account/addresses/locate`, the store's geocoder), else the store's pin; drag,
  tap or arrow keys, then **Use this pin**. Saved in `commerce_addresses.latitude`/`longitude` (`decimal(10,7)`) +
  `pin_source` (`gps`, `map`, `geocoded`) and in the order's shipping address snapshot (never billing); validated
  (finite, in range, inside Indonesia for an Indonesian address); dropped when the address is rewritten, removed
  with the user's deletion, gone with anonymizing. Switch: `storefront.map_pins` (pattern `map-pin`).
- **Staff see the pin** on the order page: **Open in Google Maps** under the shipping address, with where it came
  from. Staff address corrections keep it; moving the address drops it.
- **The store's pin is picked on a map** in Settings → General (`commerce_map_point` field; still "lat, lng" text),
  the origin for couriers that price by distance.

## 0.6.69 (2026-12-06)

Update with `composer update sunrice/commerce`, then `php artisan migrate` (adds `commerce_campaigns.missed_at`).

### Changed

- **A scheduled campaign is no longer sent hours late after an outage.** When the scheduler or the queue worker
  was down at its send time, a campaign reached at most `marketing.late_grace_minutes` (60,
  `COMMERCE_CAMPAIGN_LATE_GRACE_MINUTES`; 0 = only on time, null = always) late is still sent; later than that it
  becomes **Missed** (*Terlewat*): nothing is sent, the list and the campaign show when it was due and that it
  wasn't sent, with **Send now** (confirmed) and **Reschedule**, the dashboard has a *Campaigns not sent* to-do and
  staff get the new *Campaign not sent* email (`staff_campaign_missed`). Marked once however often the scheduler
  runs (`Marketing\LateSend`, `Marketing\MissedCampaigns`). docs/marketing.md#late-and-missed-campaigns.
- **Store emails about a moment that has passed are dropped by the queue** (`StoreEmail::shouldSend()`): a flash
  sale's "it has started" reminder once the sale ended or was switched off, a points-expiry reminder after the
  points expired, a balance reminder once paid or overdue. Context `send_before` does this for any store email.

## 0.6.68 (2026-12-06)

Update with `composer update sunrice/commerce`. Nothing to migrate.

### Changed

- **Product pages a little smaller again** (Furnishop's Aruna Dining Chair: 12,589 → ~12,400 bytes gzip, inside
  the 12.5 KB aim): `CompactHtml` also drops spaces at the end of lines, runs of spaces before a tag and blank lines
  between tags, and tidies the start tag of `<script>`/`<style>` elements (the theme script's `src` relative, its JSON
  attribute in plain quotes; their contents stay as written). The "Earn N points" coin is drawn by commerce.css
  (a mask in `--commerce-points-icon`) instead of an inline `<svg>` in every product page.

## 0.6.67 (2026-12-06)

Update with `composer update sunrice/commerce`. Nothing to migrate. After updating, run `php artisan commerce:stats --rebuild` once: it recounts net sales and every customer's orders and spend with the rules below.

### Fixed

- **A set's "Earn N points" follows its finishes.** On a set's product page the points stayed at the first
  combination's figure when the shopper chose another finish (the price changed, the points didn't). The line now
  carries each combination's points (`data-combinations`, `Loyalty\ProductPoints::for($product, $bundleOffer)`) and
  commerce.js follows `commerce:bundle`.
- **A set's piece names in the bag are small again.** `.commerce-cart__info a` (the line's name, bold) also hit the
  piece links inside "7 pieces in this set", so "Surya Dining Table" was bolder than the set's own name. The rule is
  `.commerce-cart__info > a` now.
- **A voucher's destinations are named by place** ("Kota Bandung, Jawa Barat"), not "Destination 1, 2…", in the
  folded rows of Only for shipping to. The region field keeps the place's name beside its codes (`label`).
- **Net sales no longer go below zero when a whole order is refunded.** A refund counted in full against net sales,
  shipping, fees and the bank transfer's unique code included, so a refunded order took net sales below zero. Now an
  order's refunds count for goods first, up to what its goods sold for (subtotal less discounts); the rest comes off
  total sales only. The Refunds column shows the part for goods, so gross − discounts − refunds = net sales.
- **The Customers list counts orders as the reports do.** Orders and Spent counted only paid orders, so a cash on
  delivery customer had 0 orders in the list but showed in the Customers report. Both now count the reports' orders
  (paid, or Processing/Completed) and spend (what was paid, points included, less refunds); the list updates on placing
  and status changes too, and `commerce:stats --rebuild` recounts every customer.
- **Cart lines show when a flash sale ends**, in the store's time ("Ends in 2 days 04:10:00 · 14 Dec, 05:00 WIB"); the
  moment was only there for screen readers. `partials.countdown` takes `date => true`.
- **Indonesian admin:** "Melihat pesanan" and the other "Melihat …" permission/button labels read "Lihat …";
  "Marketing" is "Pemasaran"; the product editor's Commerce fields (specifications and questions switches, size guide
  presentation, related products, upsells, cross-sells and their help) have Indonesian lines (shown with Sunrice ≥ 0.8.9,
  which says blueprint fields in the panel's language).

### Moved from Furnishop

- **Smaller storefront HTML** (`Http\Middleware\CompactHtml`, `commerce.storefront.compact_html`, on by default): pages
  are sent and kept without the templates' indentation, with tidy tags, the site's own links relative in the body
  (href/src/srcset/action) and JSON attributes in plain quotes. `<pre>`, `<textarea>`, `<script>`, `<style>` and the
  `<head>` are left as they are. Furnishop's own copy (indentation only) is gone.
- **The variant picker's script is in commerce.js**, not printed inline on every product page (~1.5 KB less HTML).
- **Icons carry their line style once**, in commerce.css (`:where(.commerce-icon)`), not on every `<svg>`; a wishlist
  button's toast link takes the button's icon instead of a second copy in the page.
- **A cart line's faded "updated" note is taken out of the layout** (`hidden`) when its animation ends, on every
  browser (Furnishop's stopgap for cached older CSS).

## 0.6.66 (2026-12-06)

Update with `composer update sunrice/commerce sunrice/cms sunrice/admin`, then `php artisan migrate`
(two columns on `commerce_flash_sales`). Needs Sunrice CMS/Admin 0.8.8.

### Fixed

- **A missed payment notification can't leave a paid order unpaid.** Midtrans and Xendit tell the
  store about a payment with a webhook; when that call never arrived (store down or deploying, a
  firewall, a wrong notification URL), the order stayed unpaid until its deadline, when the expiry's
  one last check caught it — or the shopper's return did. `commerce:tick` now asks the gateway again
  about every unpaid gateway payment while it waits (`Payments\PaymentRecheck`): 2 minutes after the
  payment page, then 5, 10, 20, 30 minutes, then hourly, stopping at the payment's deadline (72 hours
  without one). Results go through the same code as the webhook (`RecordPaymentResult`, forward only
  under a row lock; `ResolveCheckoutSession::promote()` for a hosted checkout not yet an order), so a
  webhook and a re-check change a payment once. `commerce.payments.recheck` (`enabled`, `intervals`,
  `max_hours`; `COMMERCE_PAYMENT_RECHECK=false` turns it off). [payments.md](docs/payments.md#missed-notifications)
- **Saving a gateway's settings unchanged no longer switches it to live.** The Sandbox switch read
  "on" until switched off, but the form showed it off when nothing was saved, so saving the form
  as it was turned the live keys on. `GatewayMethod::gatewayFields()` now gives the switch
  `config.default = true` (Midtrans 0.3.2 and Xendit 0.2.2 did this for themselves).
- **Deleting a user is safe for the store.** A user deleted outright left their customer record and
  orders linked to an id that no longer existed, and a later account given the same id (SQLite, a
  restored backup) took them over. Now a user with an open order can't be deleted (the message says
  why; nothing is removed); otherwise their customer record and orders are unlinked and kept (a
  verified account with the same email still joins them). Erasing the person stays the explicit
  Anonymize action (Sunrice Account 0.3.3's note that Commerce anonymises on delete is superseded).
  [accounts.md](docs/accounts.md#privacy)
- **Catching up after a scheduler or queue outage.** Flash sale starts and ends were found by
  comparing with the last tick's time kept in the cache: after the cron had stopped and a
  `cache:clear` (every deploy), a start or end in between was skipped, and listings could keep a sale
  price after the sale ended. Each sale now keeps when its start and end were handled, so the next
  run catches up once, also across several servers. The queue heartbeat is unique: a stopped worker
  no longer comes back to one heartbeat job per minute. [commands.md](docs/commands.md#commercetick)
- **Octane / Swoole: no state from one request in the next.** Listeners built once by the event
  dispatcher kept per-request services (store settings, features, webhooks, vouchers, emails …) from
  the first request; they now look them up when they run, and the provider resolves through the
  request's container (`app()`). A new harness (`tests/Octane/OctaneHarness.php`) runs requests through
  Octane's own worker in one app: carts, accounts, language, settings saved in between, flash sales
  starting in between and the admin don't leak from one request to the next.
- **The store's "missing theme" warning is logged again after an hour in a long-lived process.** A
  static flag kept it silent for the rest of the process (an Octane worker, a parallel test run — the
  cause of the flaky `ThemeAssetsTest`).

## 0.6.65 (2026-12-06)

Update with `composer update sunrice/commerce`. Nothing to migrate.

### Fixed

- **Checkout: a typed voucher code was sent empty while store vouchers were offered.** With the "See
  store vouchers" list on the page (its "Use" buttons share the field's name), typing a code and
  pressing Apply (or Enter) answered "The voucher code field is required.". commerce.js now reads the
  code from the field itself.

### Added

- **Browser tests for the money flows** (`tests/E2E`, [docs/testing-e2e.md](docs/testing-e2e.md)):
  Playwright on a phone (390×844, touch) and a desktop (1440) against a fresh Furnishop demo store
  built on the checkout — browse, bulk quantity, sign-in code, pickup and delivery checkout with bank
  transfer, order page and invoice, vouchers (Use and typed), points, sets, a flash sale on a frozen
  clock, sold out, stock and cancel, a changed price, double tap, Back after ordering. `npm run
  test:e2e:install` once, then `npm run test:e2e` (~1–2 minutes); a CI job keeps screenshots, videos
  and traces of failures.

## 0.6.64 (2026-12-06)

Update with `composer update sunrice/commerce`. Nothing to migrate; tracking connectors stay off until an ID is set.

### Added

- **Shopping events for GA4, Google Tag Manager, Meta Pixel and TikTok** ([docs/tracking.md](docs/tracking.md)).
  The whole shopper journey in the GA4 ecommerce schema, pushed to `window.dataLayer` and sent as a
  `commerce:track` DOM event: `view_item_list`, `select_item`, `view_item`, `view_promotion`,
  `select_promotion`, `search`, `add_to_cart`, `remove_from_cart`, `add_to_wishlist`, `view_cart`,
  `begin_checkout`, `add_shipping_info`, `add_payment_info`, `purchase` (once per order, the order
  number as `transaction_id`), `generate_lead` (quote request, WhatsApp order or chat, marked forms),
  `login` and `sign_up`. A bundle is one item. No personal data in any event.
- **Settings → Tracking:** GA4 measurement ID, Tag Manager container, Meta Pixel ID, TikTok Pixel ID
  (each off while empty; their origins join the Content-Security-Policy only when set), a switch for
  the whole layer, and **Ask for consent first** (Google Consent Mode v2 denied until a cookie banner
  calls `commerceConsent.update()`). Env fallbacks: `COMMERCE_GA4_ID`, `COMMERCE_GTM_ID`,
  `COMMERCE_META_PIXEL_ID`, `COMMERCE_TIKTOK_PIXEL_ID`, `COMMERCE_TRACKING`, `COMMERCE_TRACKING_CONSENT`.
- Pages carry no tracking data (whole-page cache and HTML size unchanged): commerce.js reads catalog
  items from `GET commerce/api/track/items` and the server's events from JSON answers or, after a page
  load or redirect, once from `GET commerce/api/track/events`.

## 0.6.63 (2026-12-06)

Update with `composer update sunrice/commerce`. Nothing to migrate. New: [docs/security.md](docs/security.md)
(what the store protects, what to set before going live).

### Security

- **Typed text can't add links to store emails.** A shopper's name, order note, cancellation or return
  reason, gift card sender and message, or a payment confirmation's sender and bank were printed into
  Markdown emails as Markdown: a name like `[Approve payment](https://evil.example)` became a real link
  in a staff or customer email sent under the store's name. They are now printed as plain text
  (`commerce_mail_text()`, `Support\MailText::fill()` for headings and intros from Settings → Emails).
  Use them for any value you didn't write in your own email templates.
- **The Searches report can't be flooded.** The search beacon needs no form token, so a script could
  add any number of made-up searches. Each visitor address now counts at most
  `analytics.search_log.per_visitor_hourly` searches an hour (`COMMERCE_SEARCH_LOG_PER_HOUR`, 60; 0 = no limit).
- **No stock alerts for hidden products.** "Email me when it's back" accepted any variant id, also of
  draft or removed products, revealing they exist and sending their names by email later. It now
  takes only published products.
- **`commerce:doctor` checks the security settings.** A new *Security settings* check fails when debug
  pages are on in production and warns when the sign-in cookie could travel over plain http
  (`SESSION_SECURE_COOKIE=false`), be read by scripts or be sent by other sites.

## 0.6.62 (2026-12-06)

Update with `composer update sunrice/commerce`. Nothing to migrate.

### Fixed

- **Indonesian admin: the words kept in PHP lists.** A staff user on Bahasa Indonesia still saw some
  English: the dashboard's "Items sold", the Products report's "Add to carts", the Stock report's cost
  value, the store email names (Settings → Emails), the smart-tag descriptions in the email editor, the
  Automations intro, the Stock list's "out of stock", the features' "Needs: …" list, the thousands
  separator choices, repeater buttons such as "Tambah product", and the Shop permissions on the Roles
  screen. They all have Indonesian lines now, and the Indonesian-lines test also reads those lists
  (dashboard figures, report columns, smart tags, email names, permissions).

## 0.6.61 (2026-12-06)

Update with `composer update sunrice/commerce`. No migration.

### Fixed

- **A payment gateway that doesn't answer now says so.** When a gateway (Midtrans, Xendit…) can't
  open its payment page, checkout shows "Midtrans isn't responding right now. Choose another payment
  method or try again in a few minutes. You haven't been charged." (`checkout.errors.payment_unavailable`,
  English and Indonesian) instead of "We couldn't confirm your payment status". The pay page shows
  the same message and keeps the open payment for the next try; an order placed with a gateway that
  didn't open its page lands on the order page with it.

## 0.6.60 (2026-12-06)

Update with `composer update sunrice/commerce`. Nothing to migrate.

### Fixed

- **Indonesian admin: the last English bits and wrong words.** Sentences that were still glued
  together in English now go through the panel language: the product editor ("Prices from … to …",
  "Variants (3)", "(they save …)", the inherited purchase-button source, gallery/option remove and
  move buttons), the dashboard's selling mode, settings titles and
  the "switched off with it" dialog, campaign results, the CSV import's Apply button, the parcel
  dialog's "(2 left)", payment/email switches' screen-reader labels and the "Last 90 days" period.
  Wording fixed to what an Indonesian shop owner says, matching the storefront: Quote → **Penawaran
  harga** (was "Kutipan"), Order → Pesanan (the dashboard, returns and confirmations columns said
  "Urutan"), Number → Nomor, Fulfillment → Pengiriman, Inventory → Stok, Refunded → Dana
  dikembalikan, Abandoned cart → Keranjang ditinggalkan, Terms → Syarat & ketentuan, Spent → Total
  belanja, Trashed → Di tempat sampah. A new frontend test fails when English is typed into the
  admin bundle without `t()` (JSX text, labels, placeholders, aria-labels, template literals, toasts,
  confirm dialogs), and the Indonesian-lines test also covers the report period names. See
  [Admin languages](docs/extending.md#admin-languages).

## 0.6.59 (2026-12-06)

Update with `composer update sunrice/commerce`. Nothing to migrate. Themes that override
`checkout/summary` or `checkout/submit` should copy the new `data-commerce-total` attribute and the
status line's new place (under Place order, with `data-changed`).

### Fixed

- **Place order works on the first tap after a voucher, a field change or points.** A tap on Place
  order while checkout was still updating the total (a store voucher's **Use**, a typed code, a field
  just left, shipping, address or points) was dropped: the page only said "Your order total is up to
  date" and a second tap was needed. The tap now waits for the update and places the order when the
  total is still the one on screen; when the total changed it stops and says the new total ("Your
  total is now Rp…"). The status line sits under the button, so it no longer moves the button under
  the finger. A server-side stop for a changed total also names the new total.

## 0.6.58 (2026-12-06)

Update with `composer update sunrice/commerce`, then `php artisan migrate` (one new table,
`commerce_search_terms_daily`).

### Added

- **Searches with no results.** Commerce now counts what shoppers search for in the shop: the search
  page (`/search?q=`, or a product listing with `?q=`) and the live search under a search box, which
  counts once with the term the shopper stopped on (not every keystroke; `live_search_min_chars`
  respected). Each search is stored normalised (lower case, trimmed, one space, capped at 80
  characters) in one counter row per day, language and term — searches, those that found nothing,
  those followed by a click on a result, the latest result count and when it was last searched —
  with no IP address, account or cookie. Bots, staff and previews aren't counted. Live searches and
  clicks arrive in a small `sendBeacon` after the shopper is done and are written after the
  response, so pages stay cached and nothing waits for it. `commerce:prune` deletes days older than
  `analytics.search_log.keep_days` (365). New report **Reports → Searches** with two views, **Top
  searches** and **Searched but not found** (most searched first), each row with **Open search**
  (the storefront search, filled in), the usual periods, comparison and CSV export; a dashboard card
  **Top searches with no results** (top 5); `commerce_sales_report` takes `report: searches` and
  `view: top | not_found`. Reports can now have views (`Report::views()`), a row link
  (`ReportResult::$actionLabel` + a row `url`) and `datetime` columns. See
  [Searches](docs/analytics.md#searches).
  Search days follow the store time zone (0.6.57).

## 0.6.57 (2026-12-06)

Update with `composer update sunrice/commerce`. No migration. Stores whose shoppers live in another
zone than `app.timezone` (e.g. UTC storage, a Jakarta store) set `COMMERCE_TIMEZONE=Asia/Jakarta`,
then run `php artisan commerce:stats --rebuild` and `php artisan cache:clear`. Nothing stored
changes: every order, sale and voucher keeps its real moment. See docs/time-zones.md.

### Added

- **Store time zone** (`commerce.timezone` / `COMMERCE_TIMEZONE`, falling back to `app.timezone`):
  what shoppers and staff read and type, apart from the zone dates are stored in. Follows it:
  storefront labels ("Ends 13 Dec, 22:00 WIB"), order pages and lists, payment deadlines, emails,
  invoices/quotations ("7 December 2026, 00:30 WIB"), document number dates, admin lists, order and
  customer pages, date inputs ("Starts (WIB)"), campaign "Send at" and "Paid on", order/customer
  date filters, report and dashboard days and presets (midnight WIB), the nightly stats run (00:20
  store time), gift card / quote / points end-of-day, automations' default quiet-hours clock.
- Zone names shoppers know: WIB (Asia/Jakarta, Asia/Pontianak), WITA (Asia/Makassar), WIT
  (Asia/Jayapura); tzdata's numeric "+08" reads "UTC+8".
- `Support\StoreTime` (zone, local, format, date, parse, startOfDay/endOfDay, today, abbreviation)
  and the Blade helpers `commerce_time()` / `commerce_date()`; admin `lib/dates.ts`
  `formatDateTime()` / `formatDate()` and the shared `commerce.timezone_label` prop.

### Fixed

- Admin order, customer, loyalty, inventory and campaign pages showed times in the device's zone
  without saying which; they now use the store's zone with its name.
- The bank-transfer confirmation refused a transfer dated "today" between 00:00 and 07:00 WIB on a
  UTC server (`before_or_equal:today` was UTC's today); gift card "Redeem by" and quote "Valid
  until" had the same off-by-one and ended at 23:59 UTC, not the store day's end.
- A campaign scheduled in the admin used the device's zone for "Send at".

## 0.6.56 (2026-12-06)

Update with `composer update sunrice/commerce`. Nothing to migrate.

### Added

- **The Shop admin in Indonesian.** A staff user whose **Panel language** is Bahasa Indonesia now
  gets every Shop screen in Indonesian: navigation, dashboard, orders and quotes, products (variants,
  tier prices, bundles, CSV import), customers, loyalty points and rules, gift cards, vouchers and
  automatic discounts, flash sales, pricing rules, marketing campaigns, automations and results,
  reports, inventory, reviews, returns, health checks and every settings page, with their forms,
  tables, actions, help texts, empty states, flash and validation messages. It uses Sunrice Admin's
  own mechanism (English keys, `resources/lang/id.json`, `PanelLocale`); English is unchanged and
  stays the default. Dates and numbers follow the panel language too. Words like Pesanan, Produk,
  Pelanggan, Diskon otomatis, Harga grosir, Paket, Kampanye and Otomasi match the storefront.
  The reports' labels added in 0.6.53–0.6.55 (Promotions, Stock, Customers…) now show in Indonesian
  too: Commerce's `resources/lang/id.json` is loaded as JSON translations (via `hasTranslations()`)
  and shared with the admin bundle. A test fails when any admin word, on any page or report, lacks
  an Indonesian line. See
  [Admin languages](docs/extending.md#admin-languages).

## 0.6.55 (2026-12-06)

Update with `composer update sunrice/commerce`. No migration.

### Fixed

- Stock report's last column ("Waiting for restock") was cut off at 1440px: the new columns are
  "Sold, 30 days" and "Waiting" (the description says what they count).

## 0.6.54 (2026-12-06)

Update with `composer update sunrice/commerce`. No migration.

### Fixed

- The admin bundle (`dist/`) is rebuilt: 0.6.53 shipped its report date format ("7 Nov 2026"
  instead of "11/7/2026") in the source only.

## 0.6.53 (2026-12-06)

Update with `composer update sunrice/commerce`, run `php artisan migrate`, then
`php artisan commerce:stats --rebuild` so past days get the corrected product figures. From a store
owner checking every dashboard figure and report against the database (Furnishop staging).

### Fixed

- **Refunded items still counted as best sellers**: a sofa sold and fully refunded stayed in Top
  products and the Products report with its revenue. Product units and revenue now leave refunded
  items out (a line of 4 with 1 refunded counts 3 units and ¾ of its total).
- **Top customers' "Spent" ignored refunds** (a refunded Rp10.950.000 order still showed as spent).
- **Automatic discounts were missing from the Vouchers report**: it grouped by code and automatic
  discounts have none. It now groups by voucher (single-use codes fold into their voucher) and shows
  the name.
- **"This month", "Last month" and "This year" compared with the wrong period**: the same number of
  days just before (1–6 December against 25–30 November). They now compare with the calendar period
  before: 1–6 November, the month before, the same dates last year. Weeks start on Monday everywhere.
- **Returning customers were counted once per day they ordered**: the Customers report's figures now
  count each person once (Customers, New, Returning, Ordered more than once).
- **Stats could miss days**: orders placed before they were created (imports) were left out of
  `commerce:stats --rebuild`, and orders changed without an event stayed stale. The rebuild starts at
  the earliest placed order and the nightly run also recomputes older days whose orders changed.
- Stock showed "Stock value at cost Rp0" on stores without cost prices; the figure and column only
  show once costs are entered. Report dates read "7 Nov 2026" instead of "11/7/2026".

### Added

- **Promotions report**: every deal side by side, most sales first — voucher codes, automatic
  discounts, flash sales, bulk prices (product tiers and pricing rules), bundles and loyalty points —
  with orders, units, discount given and sales, plus orders with a promotion and their share of all
  orders, against the previous period. Also in `commerce_sales_report` (`promotions`).
- **Bundles count per piece too**: the Products report has an "In bundles" column (a dining set sold
  sells 6 chairs) when the period has bundle sales (`commerce_product_stats_daily.bundle_units`).
- **Stock report answers "what should I restock"**: the least left first, with units sold in the
  last 30 days (bundle pieces included) and shoppers waiting for a back-in-stock email.
- "This week" and "Last week" presets in Reports, "This week" on the dashboard.
- Index on `commerce_refunds (status, created_at)` for the daily recompute.

## 0.6.52 (2026-12-06)

### Fixed

- **Admin pickers showed internal codes**: voucher and automatic-discount conditions listed
  "Pay on delivery (cod)", "Local pickup (pickup)"; countries "Indonesia (ID)", provinces
  "Jawa Barat (32)", roles "shop-manager". Pickers now show names only: payment methods by the
  store's checkout titles, shipping by the store's own method names ("Store pickup", courier
  names; the kind as a muted hint, kinds not set up last), roles as "Shop manager", places without
  codes. A code shows only as muted secondary text where two names collide
  (`Admin\PickerOptions`, option `hint`). Same fix in pricing and loyalty rule roles, payment method
  settings, customer and campaign audience role filters, order filters (payment method by its
  current title, channel "Online store"/"Staff"/"AI assistant" instead of "Mcp"), tax classes,
  flash sale/promotion product pickers (no SKU in variant names; the SKU shows muted only when the
  search matched it), webhook events (the event key muted) and shipments (courier name, not its key).
- Payment and shipping method conditions no longer offer "Add …" for typed codes that would never
  match.

## 0.6.51 (2026-12-06)

### Fixed

- **A deleted voucher's code could never be used again**: the unique code index counted deleted
  vouchers, so re-creating WELCOME10 after deleting it said "The code has already been taken." for a
  voucher the list no longer shows. Deleting now frees the code (the deleted voucher keeps
  "WELCOME10~12"; orders keep the code they used); restoring takes it back when it's still free.
- Spend tiers fold to "From Rp5.000.000 · 5%" (0.6.50 dropped the "From" before money).

## 0.6.50 (2026-12-06)

Update with `composer update sunrice/commerce`. No migration. From a store owner clicking through every
promotion and marketing screen on a real store (Furnishop staging).

### Fixed

- **Date-times in promotion forms were typed in the device's time zone**, while lists, countdowns and the
  storefront show the store's: on a store set to UTC, an owner in Jakarta typing a flash sale for 10:00
  saw "10 Jan 2027 03:00 UTC" in the list and on the product page. `commerce_datetime_range` (flash sales,
  vouchers, pricing rules, loyalty rules) now shows and takes the store's wall-clock time and says which
  zone it is ("Store time (Asia/Jakarta)"); the server reads a time without an offset in `app.timezone`
  (`commerce.timezone` shared prop, docs/extending.md#settings-sections).
- **Bulk pricing tab named variants "#18", "#19"** for options taken from a taxonomy (Finish: Natural
  teak…): it now uses the variant names, as the Variants tab does.
- **Countries were listed twice or three times** in every country select (admin destinations, region
  fields): withdrawn ISO codes (DD, YU, UK, SU…) stay readable for old addresses but aren't offered
  (`Countries::WITHDRAWN`).
- **Validation messages in field-name speak**: "The code field format is invalid.", "The slug field format
  is invalid." and "The selected values.points is invalid." (a 0-point adjustment) now say what to type.
- **Campaign preview cut the email off** in the side column; it shows the whole email scaled to fit.
- **Automations' quiet-hours times were clipped** ("09:00 P") in 12-hour browsers; the status badge read
  "draft"/"paused"/"sent" in lower case.
- **The sidebar marked the shop's Overview** on a campaign's or automation's own pages (edit, results);
  it marks Marketing.
- **Report charts cut the money axis** ("p12.000.000"): money axes use short amounts ("Rp12M").
- **Picking a product in a targets picker left the list open over the fields below**, so the next click
  (on "Discount method", say) added another product. The list closes after a pick, Escape closes it,
  and a search without results says "No matches".

### Changed

- **Flash sales: "End now"** on a running sale's editor ends it this moment (prices back, countdown gone),
  keeping it and its results as Ended (`SaveFlashSale::endNow()`, `POST …/flash-sales/{sale}/end`).
  Deleting asks with the sale's name and points to End now.
- **Overlapping flash sales name the products and the other sale's dates**: "Sora Lamp is already in
  "Harbolnas" (13 Dec, 00:00 WIB – 14 Dec, 00:00 WIB). …" (`OverlapCheck::find()`).
- **Repeater rows read as owners say them**: spend tiers "Add a tier" and fold to "From Rp5.000.000 · 5%"
  (they showed "5000000 · 5"), with only "Percent off" or "Amount off" by the voucher's discount;
  pricing rule prices "From 10 units · Percent off · 5%"; flash sale rows "Add a product" with Percent
  off chosen; voucher destinations "Add a destination" ("Destination 1" once chosen). New repeater
  options `item_label`, `config.default`, `summary_prefix`/`summary_suffix` and form-aware row conditions
  (docs/extending.md#settings-sections).
- **Bundles show what shoppers pay** under the bundle price ("Shoppers pay Rp16.065.000 (they save
  Rp1.785.000).") and label each product's quantity.
- **Vouchers list**: the name and discount columns wrap, so Ends and Status stay on screen at 1440px
  (`Column::$wrap`); empty lists offer their New button; deleting a voucher asks with its code.
- Voucher code help ("Letters, numbers, - and _ only"), Settings → Loyalty's first card is titled
  "Earning".

## 0.6.49 (2026-12-06)

Update with `composer update sunrice/commerce`, then `php artisan migrate`.

### Added

- **Vouchers and automatic discounts: "Not for items at a bulk price"** (`exclude_bulk_priced`, off by
  default so existing vouchers behave the same; toggle next to "Not for items already on sale" in Shop →
  Vouchers, also through `commerce_save_voucher`). With it on, a line priced by a quantity tier (the
  product's bulk prices or a pricing rule's tier from 2 units, below the variant's own price:
  `CalcLine::bulkPriced()`, `bulk_priced` in `toArray()`) gets no discount and leaves the spend and item
  counts when they're counted on the eligible products. When only bulk-priced items are in the bag the
  code says "This code doesn't apply to items at a bulk price." (reason `bulk_priced`), in the cart,
  checkout and the store vouchers list; product-page voucher details list "Not for items at a bulk
  price.". "Not for items already on sale" is unchanged: a bulk price is not a sale (docs/pricing.md#conditions).

## 0.6.48 (2026-12-06)

### Fixed

- **An order the shopper cancelled said "Cancelled automatically … the payment wasn't received in time".**
  The shopper's own cancellation is recorded with the `storefront` source (`Actor::customer()`), which
  `OrderStatus::shopperCancellation()` (0.6.35) counted as automatic; it now reads "Cancelled by you on …".

## 0.6.47 (2026-12-06)

- Bulk prices on the product page: at the last step the note under the table says "You have the best price: Rp1.755.000 each (save 10%)" (`storefront.price.tier_best`, class `is-best`) instead of an empty strip, so the box keeps one line at every quantity and the stepper never moves.

## 0.6.46 (2026-12-06)

Update with `composer update sunrice/commerce`, then `php artisan migrate` and `php artisan sunrice:assets`.
A theme that copies `partials.buy` should add, as Commerce's own does (docs/catalog.md#bundles):
`$bundleOffer = BundleOffers::for($product, …)` at the top, `@include(…'partials.bundle-savings')`
under the price and `@include(…'partials.bundle-items', ['choose' => true])` inside the add form
(`['choose' => false]` outside it); one that copies the product page can add
`@include(…'product.bundles')` under the buying block, and one that copies `partials.badges` or a
product card can show `$product->bundleSavings()` ("Set · Save 12%").

### Added

- **Shoppers pick a set's finishes** (docs/catalog.md#bundles). A bundle component marked **Shopper
  picks the variant** (`bundle.items[].choose`, column `commerce_bundle_items.selectable`) offers every
  live variant of its product on the set's page (`bundle[position]` with Add to cart); the bag line keeps
  the choices in its meta (`bundle`), and price (`percent_off` / `amount_off` follow the chosen
  components), stock, weight, the order's component lines, reservations, cancellations, refunds, staff
  order edits, "buy again" and accepted quotes all use them. A saved variant that is sold out gives way
  to the first variant that can fill the set.
- **The deal is on the page.** Under a bundle's price: "Save Rp2.472.000 (12%) vs buying separately ·
  Bought separately: ~~Rp20.600.000~~" (`partials.bundle-savings`), where "separately" is what the
  chosen pieces cost on their own now at that quantity (flash sales, pricing rules, the piece's own bulk
  price), as taxes are shown, and the percent is rounded down. Then "In this set · 7 pieces": each
  piece's photo, link, quantity and worth ("worth Rp11.700.000 (6 × Rp1.950.000)"), with a select for a
  selectable piece whose dearer options say what they add ("+Rp1.500.000") (`partials.bundle-items`).
  With the `bundle-picker` pattern (`storefront.bundle_picker`) a choice updates the price, saving,
  worth and photo in place and turns Add to cart off for a sold-out combination (every combination is
  priced ahead in `data-commerce-bundle`, `Catalog\BundleOffers`; `commerce:bundle` event).
- **"Set · Save 12%" badge** on cards and the product page (`.commerce-badge--bundle`,
  `ProductView::$bundle` / `bundleSavings()`). A set that saves nothing shows none.
- **Bag, drawer and checkout fold a set's contents**: "7 pieces in this set" (`partials.bundle-contents`,
  `CartView::components()`, `components` in the cart JSON); the line links to the set with its choices.
  Order emails list a set's pieces under it, as the order page, invoice and packing slip did.
- **"Buy it as a set and save" on a piece's page**: the published, available sets holding it, best
  saving first (`product.bundles`, `BundleOffers::containing()`, `catalog.bundle_cross_links`).

### Fixed

- **Bundles shipped weightless.** Shipping rates and the order's weight read the bundle's own variant
  weight, so a set without one (as the editor saves it) went out at 0 g; they now use its components'
  weights, as the docs and the product feed always did (`CalcLine::weight()`).
- **A set and the same piece on its own could both stay in the bag** when together they wanted more
  than the stock, and checkout then refused the order. Bag lines now share stock in line order
  (`Catalog::checkMany()`), and the later line is lowered with a notice before checkout.
- Accepting a quote reserves the components a bundle was quoted with, not what it holds today.
- **An honest saving next to bulk prices.** "Bought separately" counts a piece at the bulk price its
  quantity in the set reaches on its own (six chairs at their "from 6" price), so a 12%-off set whose
  chairs have a 10% bulk price says "Save 6%", not 12%; the contents now say why ("6 × Rp1.755.000,
  bulk price"). The product page's live subtotal (0.6.44) follows the set's chosen finishes.

## 0.6.45 (2026-12-06)

Update with `composer update sunrice/commerce`, then `php artisan sunrice:assets`. No theme change needed.

### Fixed

- **Product page: tapping + into the last bulk step no longer moves the stepper.** Since 0.6.44 the note
  under the ladder disappears at the last step, which pulled the quantity and Add to cart ~45px up under the
  shopper's finger. Reached by changing the quantity, the note now keeps its room invisibly
  (`.commerce-tiers__next.is-reached`); a page that opens at the last step shows no note at all.

## 0.6.44 (2026-12-06)

Update with `composer update sunrice/commerce`, then `php artisan sunrice:assets`. No migration. A theme that
overrides `product.buy-controls` should add `@include(Layout::view('partials.buy-subtotal'))` under its
controls; one that overrides `partials.cart-line-tier` keeps working (the new copy is optional).

### Added

- **Live subtotal on the product page** (`partials.buy-subtotal`, `ProductView::subtotal()`), right under the
  quantity and Add to cart: "Subtotal Rp1.950.000" for one, "Subtotal 7 × Rp1.755.000 = Rp12.285.000" and a green
  "You save Rp1.365.000" (against the variant's own price × the quantity) once a bulk price, flash sale or
  pricing rule lowers it. The cart's math: the ladder step reached by the quantity plus what the cart holds
  (per product or per variant, as checkout counts), the per-unit price already rounded like the cart, times
  the quantity. commerce.js follows the stepper, typing, the variant (picker rows now carry `base`) and the
  cart, and announces it politely, debounced. The saving line keeps its room on products that can save, so
  nothing shifts; nothing shows when prices are hidden or on request, or while the variant is sold out.

### Changed

- **Cart line bulk info is compact** (`partials.cart-line-tier`, cart page and drawer): a small green tag and
  the saving ("[Bulk −5%] Saved Rp390.000") then a short nudge with a tag icon ("Add 2 more to save 10%"), at
  most two short lines with room above the stepper; screen readers still get the full sentences. New strings
  `cart.tier_tag`, `tier_tag_plain`, `tier_saved`, `tier_next_short`, `tier_next_short_price` (en, id).
- The product page's "Bulk price: Rp1.755.000 each (save 10%)" note under the ladder is gone (the subtotal
  says it; the active row stays marked). `price.tier_reached` is no longer used.

## 0.6.43 (2026-12-06)

Update with `composer update sunrice/commerce`, then `php artisan migrate` and `php artisan sunrice:assets`.
`partials.countdown` now writes its own words ("Ends in", "Starts in"): a theme that included it after
its own "Ends in" should drop its words (or pass `'label' => false`). A theme that overrides
`partials.buy` should include `partials.flash-block` in place of its flash strip, and pass
`'variantPrice' => $variantPrice` to `partials.badges`.

### Fixed

- **Flash sales start and end on time in any store timezone.** `SaveFlashSale` converts its dates to the
  store's timezone itself (0.6.37 did it for the admin form's dates), so a sale saved by a script or an
  extension with a UTC or `+07:00` time no longer starts hours off.
- **The tick fired "flash sale started" once, not every minute for hours.** It compared the last tick's
  UTC timestamp with local times: on Asia/Jakarta every tick for 7 hours re-fired `FlashSaleStarted`,
  re-indexed the products and cleared the page cache.
- **Kept pages flip on the second.** A page in the full-page cache (home, listings, product pages) could
  show the sale price up to its lifetime after a sale ended, or miss its start; no page is now kept past
  the next start or end (`Promotions\FlashSales\FlashSaleSchedule`).
- **Deleting a running sale puts listing prices back.** The products were re-indexed before the sale was
  deleted, so listings kept the sale price.
- **A sale whose sale price sold out no longer looks on.** The product page said "10 of 10 sold" with the
  sale's badge while the regular price applied; it now says "The sale price is sold out. The regular price
  applies.", without the Sale badge. "N left" is never more than the stock of the variants it covers.

### Added

- **Countdowns that are accurate, cache-safe and quiet** (`partials.countdown`, `commerce.js`; was an
  inline script per page). The page carries the moment; `commerce.js` counts against the server's clock
  (`GET /flash-sale/_clock`, corrects a device clock that is off), on the second without drift, pauses in
  a hidden tab, and at zero reloads once (product, sale and cart pages), recalculates the checkout in
  place, or changes the words ("Sale ended", "On now"). The clock is `aria-hidden`; screen readers read
  "Ends 13 Dec, 23:59 WIB" once, no live region. Times show in the store's timezone with its abbreviation.
- **Urgency on product pages, cards, cart and checkout.** `partials.flash-block` (the sale's name linked to
  its page, "Ends in 2 days 04:13:09", "12 sold · 3 left" with a bar, "Limit 2 per customer at this
  price."), `partials.flash-card` (a countdown line under the card's price), the sale badge reads the
  saving ("-20%", `ProductView::percentOff()`, following the chosen variant), cart and checkout lines show
  the sale and when its price ends.
- **Announced sales on product pages and cards, and "Remind me".** Products in a sale announced before it
  starts show "Starts in …"; its page, `/flash-sale`, the product pages and
  `<x-commerce::flash-sale :upcoming="true">` (new attribute: the next announced sale when none runs) offer
  "Remind me": one **Flash sale starting** email when it starts (`flash_sale_reminder`, tick step *flash sale
  reminders*; new table `commerce_flash_sale_reminders`). It sends nothing else and asks no marketing consent.
- **"The sale ended" in the cart and checkout.** A line whose flash sale ended since the shopper saw it says
  "The Payday flash sale has ended: Mug is back at its regular price, Rp50.000 (was Rp40.000)." (notice
  `flash_sale_ended`), in the checkout summary and when placing the order with the old total.
- **An ended sale's page** says "Sale ended" for 30 days (noindex, the products at their prices now)
  instead of a 404 for shoppers arriving from a countdown or an email; then 404.
- The admin's flash sale list shows times with the store's timezone, and the form says which it is.

## 0.6.42 (2026-12-06)

Update with `composer update sunrice/commerce`, then `php artisan migrate` and `php artisan sunrice:assets`.
A theme that overrides `partials.buy` should add `@include(Layout::view('partials.points-earn'))` under its
price; one that overrides `checkout` keeps including `checkout.points` (it now needs `$state`, which the
checkout view already has). Stores that leave the new loyalty settings empty behave as before.

### Added

- **Loyalty earning rules** (Shop → Customers → Loyalty rules, `Loyalty\EarnRules`): a rate for some
  products, categories (with subcategories), brands or variants ("Sofas earn 5%"), or a multiplier ("Double
  points weekend" ×2), with a priority, an optional date window (the order's placing time counts) and
  every customer or chosen roles (tiers). The highest priority wins per kind; the default rate (Settings →
  Loyalty) covers the rest. The rates are kept on the order's lines when it is placed
  (`meta.points_rate`), so what checkout promised is what completion credits. Saved through
  `Loyalty\Actions\SaveLoyaltyRule`; new table `commerce_loyalty_rules`.
- **Spending rules** (Settings → Loyalty → Spending, `Loyalty\Redemption`): minimum points to redeem,
  maximum points per order, maximum share of the order (%), minimum order to redeem, not for sale items,
  and steps (rounded down). Shoppers choose how many points to use (`points_amount`, default the most
  allowed); the checkout section says how many may be used and why not ("Points can be used from 10.000
  points. You have 4.000"), swapped from the refresh's new `points_html`.
- **Bonus points** (Settings → Loyalty → Bonus points, `Loyalty\Bonuses`): for signing up, for the first
  completed order (taken back by a full refund) and for an approved review (once per product; by default
  only for reviews of a purchase). Once per customer via the ledger's new unique `reference`.
- **Shopper UX:** "Earn 1.095 points" on product pages following the variant and quantity
  (`partials.points-earn`, pattern `points-earn` / `commerce.storefront.points_earn`, setting
  `loyalty.show_on_product`); "You'll earn N points with this order" under the cart and checkout totals
  ("Sign in to earn …" for guests); My Account → Points lists points expiring soon by date, how points are
  earned (default rate, rules running now or soon for the customer's roles, bonuses) and spent, and each
  history line's expiry.
- **Emails:** **Points earned** (`points_earned`, after a completed order earns points) and **Points
  expiring soon** (`points_expiring`, `loyalty.expiry_reminder_days` before, default 14, once per batch of
  points from `commerce:tick`). The reminder is promotional: only for customers who accept marketing, with
  an unsubscribe link and `List-Unsubscribe` headers that withdraw the consent (`Marketing\CustomerUnsubscribe`,
  `/mail/uc/{customer}/{token}`). Placeholders `:points`, `:date`, `:balance_points`.

### Changed

- **Refunds take back what the refunded lines earned.** A refund naming order lines takes those lines'
  points (their share after the order maximum; less when it refunds less than their value) instead of the
  order's average; amount-only and gateway-reported refunds keep taking the order's share; a full refund
  takes everything. `Loyalty::due()`, order meta `loyalty.items`.
- `Wallet::credit()` returns the points added and takes an optional `reference` (once per customer).
- Docs: docs/pricing.md#loyalty-points rewritten (earning, spending, bonuses, shopper view, refunds, a worked
  example); docs/theming.md, docs/emails.md, docs/marketing.md, docs/configuration.md.

## 0.6.41 (2026-12-06)

Update with `composer update sunrice/commerce`, then `php artisan sunrice:assets`.

### Fixed

- **A `?voucher=` link's notice shows.** The `commerce_notice` cookie was URL-encoded twice, so `commerce.js`
  couldn't read it and the toast never appeared (the code itself was applied or kept).
- **A buy X get Y code that frees nothing isn't applied.** With only a sofa in the bag, "LAMPU3" (lighting:
  buy 2, get 1 free) was accepted as applied while taking nothing off, and the store vouchers list offered it
  with Use. It now says what the offer needs ("Buy 2 and add 1 more of the eligible products to use this
  code."), in the field and in the list.

## 0.6.40 (2026-12-06)

Update with `composer update sunrice/commerce`. No theme change.

### Fixed

- **No "price changed" warning when the quantity moves a line along its bulk prices.** Adding the
  4th chair (2 + 2 finishes) to reach the 4+ price, or taking one away, warned on every line "The
  price of Aruna Dining Chair changed from Rp1.950.000 to Rp1.852.500", as if the store had changed
  it. A move between two prices of the line's quantity ladder is now left to the line's bulk note;
  a price the store changed is still announced.
- **A customer's role price is not a "Sale".** A pricing rule for a role from 1 unit (0.6.37 shows it
  on product pages and cards) also added the Sale badge, while the cart rightly doesn't count it as
  on sale. The badge is again for prices below the compare-at price and flash sales.
- The bulk table's first row shows its saving when it is already below the regular price (a role
  price or a flash sale: "1–5 pcs Rp1.794.000 -8%").
## 0.6.39 (2026-12-06)

Update with `composer update sunrice/commerce`, then `php artisan migrate` (voucher tiers and single-use
codes) and `php artisan sunrice:assets`. A theme that overrides `cart.vouchers` or
`partials.checkout-vouchers` should add `@include(Layout::view('partials.voucher-offers'), [...])` under its
voucher field to get the store vouchers list (see docs/pricing.md#store-vouchers-in-the-cart-and-checkout).

### Fixed

- **Buy X get Y counts every unit once.** "Buy any 1, get a lamp free" gave a lamp alone away free (the
  lamp paid for itself), and with overlapping lists (buy from Living, get from a product also in it) one
  unit counted both as bought and as free. Now the most sets whose cheapest "get" units leave enough other
  "buy" units; identical lists still give `floor(units ÷ (N + M)) × M`.
- **Minimum and maximum spend count the items' prices, not what earlier discounts left.** A Rp100.000
  minimum was refused ("Rp10.000 more") in a cart showing "Subtotal Rp100.000" when an automatic 10% applied
  first, and a free-shipping code with a minimum stopped applying next to a percent code. The free-shipping
  progress counts the same way.
- The "applies at checkout" note read "… if the payment method match"; it now says "HEMAT10 depends on the
  payment method, checked at checkout."

### Added

- **Spend tiers** on percent and amount-off vouchers and automatic discounts ("spend Rp10jt save 5%, Rp20jt
  save 10%"): the highest tier reached wins, the first is the minimum spend; store voucher badges read
  "Up to 10% off" and their details list the tiers.
- **Discount progress** in the cart and checkout summary (`<x-commerce::discount-progress>`,
  `storefront.discount_progress`): "Spend Rp2.500.000 more to get 10% off (now 5% off)." with a bar, for an
  automatic discount's minimum or the next tier, only when every other condition already holds.
- **Store vouchers in the cart and checkout** (`storefront.voucher_offers`): "See store vouchers (N)" opens the
  vouchers this shopper can use, each tried on the cart: Applied, Use + what it saves, or why not yet, with
  "Ends in 2 days"; the best is marked and suggested ("Save Rp150.000 with WELCOME10 · Use") while no code is
  applied.
- **Links that apply a code**: `?voucher=CODE` on any page applies it, or keeps it until the bag can take it,
  and tells the shopper in a toast (`storefront.voucher_links`, the `commerce_notice` cookie).
- **Single-use code batches**: "Single-use codes only" on a voucher, Generate (up to 5.000 at a time, with a
  prefix) and Download CSV (code, link, status, order) in its editor, `commerce:voucher-codes`, and
  `GenerateVoucherCodes`. A code is claimed with the order and given back when it's cancelled.
- A `tag` icon in `partials.icon`.

## 0.6.38 (2026-12-06)

Update with `composer update sunrice/commerce`, then `php artisan migrate` (wishlist prices and
marketing conversions) and `php artisan sunrice:assets` (admin bundle).

### Added

- **New marketing automations** (docs/marketing.md#recipes): *Review request* (N days after the
  order was delivered, picked up or completed, `{review_items}` with a review link per product, paid
  orders only) and *Wishlist price drop* (products in a wishlist at least N% cheaper than when saved,
  in stock, `{wishlist_items}` with the old price struck through; wishlist items now keep
  `price_seen`). *Welcome* also welcomes customers who subscribe later (newsletter, profile), once.
- **Quiet hours and a frequency cap for every automation** (a *Sending* card in the editor, defaults
  `commerce.marketing.quiet_hours` 21:00–08:00 on `commerce.marketing.timezone` or the site's clock,
  and `commerce.marketing.frequency_cap` 3 emails in 7 days). Emails due at night wait for the
  morning; someone who got enough marketing emails lately is skipped.
- **Automations stop when the customer converts.** Triggers can check their reason still holds
  right before sending (`Automations\ChecksStillDue`): an abandoned-cart email isn't sent once the
  cart was ordered or they ordered elsewhere, a win-back once they ordered again, a review request once
  everything is reviewed or the order was cancelled, a price drop once the sale ended.
- **Orders from marketing emails**: an order within `commerce.marketing.attribution_days` (7) of a
  click counts as the email's; results show orders and revenue per campaign or automation, and
  why a recipient was skipped.
- **The abandoned-cart link applies the automation's voucher** to the cart (after signing in, the
  link comes back to itself), with the green "Code X applied." confirmation.
- Product lists in marketing emails (`{cart_items}`, `{review_items}`, `{wishlist_items}`) show a
  photo, the name linked to the product page (on the variant) and the price, in an email-safe table.
- Smart tags `{order_number}`, `{review_items}`, `{wishlist_items}`, `{wishlist_url}`; audience rule
  *Email address contains*; the automation preview uses a recent real case of its trigger
  (`Automations\HasSampleContext`), so `{cart_items}` and friends aren't empty there.

### Fixed

- **The preview text of marketing emails is the first text in the email**, so inboxes show it after
  the subject instead of the store name from the header.
- The store logo in every email header has a fixed height (44px, `height` attribute too), so a large
  logo file no longer shows at its natural size in Outlook, which ignores `max-height`.

## 0.6.37 (2026-12-06)

Update with `composer update sunrice/commerce`, then `php artisan sunrice:assets`. A theme that copies
`partials.buy` should include `partials.bulk-pricing` when `$product->hasBulkPrices()` (it used to
check `$product->tiers !== []`); one that copies `partials.product-card` can add
`@include(…'partials.bulk-hint', ['product' => $card])` under the price.

### Added

- **Bulk prices are shown as they apply** (docs/pricing.md, Bulk prices on the storefront). The
  product page's table is now the variant's whole quantity ladder for the visitor: "1–3 pcs
  Rp1.950.000", "4–5 pcs Rp1.852.500 -5%", "6+ pcs Rp1.755.000 -10%" (`ProductView::tierLadder()`,
  `Promotions\TierLadder`). With commerce.js the row for the quantity is marked, the price block
  shows that unit price with the regular price struck through (the buy bar too), and a note says
  what the next step needs ("Tambah 2 lagi (pilihan apa saja), jadi Rp1.755.000 per pcs (hemat
  10%)"). Quantities already in the bag count as checkout counts them (every finish for a product's
  bulk prices). Each variant carries its own ladder (the picker rows' `tiers`), so a variant with
  bulk prices of its own shows them when chosen. Event `commerce:tier`.
- **Cart lines show their bulk saving and the next step** ("Harga grosir -5% · hemat Rp195.000",
  "Tambah 2 lagi …"), on the cart page and in the drawer (`partials.cart-line-tier`,
  `CartView::lineTier()`, the cart JSON's `lines[].tier`). Nothing is promised past the stock left.
- **Product cards hint at bulk prices** ("Beli banyak hemat s.d. 10%", `partials.bulk-hint`,
  `ProductView::bulkSaving()`).
- **Role prices on product pages and cards.** A pricing rule from 1 unit (a Reseller or Trade price)
  is that customer's price wherever prices show, struck through from the regular one; before, only
  the cart charged it.
- Switches `commerce.storefront.bulk_pricing` and `bulk_hint` (patterns `bulk-pricing`, `bulk-hint`).
- The order page and My Account show a lower unit price struck through from the regular one ("4 ×
  ~~Rp1.950.000~~ Rp1.852.500"); staff see "Bulk price: from 4 units" instead of "Bulk price: 4".

### Fixed

- **Promotion dates given with an offset are kept as that moment.** The date range field kept the
  offset and Eloquent saved its wall-clock time as UTC, so a pricing rule, voucher or flash sale saved
  with `2026-12-12T00:00:00+07:00` (MCP tools, scripts) started 7 hours late in Jakarta. Dates are now
  converted to the app's timezone first. (The admin sends UTC and was not affected.)
- Bulk price percentages follow the page's language ("-7,5%" / "-7.5%") and are rounded down, never up.
- The bulk table converts its prices like every other price when prices are shown without (or with)
  tax, and starts at the variant's minimum order quantity.

## 0.6.36 (2026-12-06)

Update with `composer update sunrice/commerce`, then `php artisan migrate` and `php artisan sunrice:assets`.
A theme that overrides the product page should wrap its reviews and recommendations in
`<x-commerce::deferred>` (see below) to get the smaller page; one that overrides
`product.information-block` should add `commerce-dialog--compact` to its `<x-commerce::dialog>`.

### Fixed

- **A guest's first taps of the wishlist heart make one wishlist.** Like the cart in 0.6.34, parallel
  taps before any wishlist cookie existed each made a wishlist, and only the last cookie survived. A
  guest's new wishlist now takes its token from the session (a keyed hash of its id and a counter),
  inserted once (`INSERT IGNORE`) and read with a locking read; an account's first wishlist is made
  under a lock on its customer row.
- **A double-tapped heart ends saved once or not at all.** Adding locks the wishlist row, and the new
  `variant_key` column (the variant id, or 0 for the product alone) is unique with the wishlist and
  product: the old unique key let a product without a variant in twice (NULLs never collide), and a
  parallel add of a variant answered with a 500 (duplicate key). The migration folds existing
  duplicates into the oldest row first. The compare list lives in the session and can't duplicate.
- **Product photo alt text.** The gallery, lightbox and share image (`og:image:alt`) use the photo's own
  alt text when it says something; when it's empty or generic (file name, `IMG_1234`, the category or
  brand name) they use the product title and the variant the photo shows ("Senja Sofa — Sage Linen"),
  else "Senja Sofa, image 2 of 4" (`Catalog\ProductImageAlt`). Product cards leave the photo's alt empty:
  the title link already names the card, so screen readers no longer read it twice.

### Changed

- **Product page HTML ~2 KB smaller compressed** (docs/performance.md, new). `<x-commerce::deferred>`
  (pattern `deferred-sections`, `commerce.storefront.deferred_sections`) leaves the reviews, upsells and
  related products out of the first HTML; `commerce.js` loads them (`?deferred=1`, one request) when the
  shopper scrolls within ~1000px or follows `#reviews`, and fires `commerce:deferred`. They render in
  place after a form post (errors and messages), with the pattern off, and on `data-commerce-disable`.
  The picker's and buy bar's JSON drop escaped slashes, and the buy bar's images skip variants that
  show the default photo. The whole-page cache keys on `deferred`.
- **Product information and size guide popups are a compact card on phones again** (the look before
  0.6.30, sized to the content, title left and × right), not a full screen that left a short table
  floating on an empty page: `.commerce-dialog--compact` (docs/dialogs.md).

### Tests

- Concurrency (MySQL): a guest's 8 parallel first hearts → one wishlist (8 before); an account's 8 → one
  wishlist, no duplicate-key errors; 10 alternating add/remove taps → at most one row (3 before).

## 0.6.35 (2026-12-06)

- Free shipping reads **Free** ("Gratis") instead of Rp0 in the cart, checkout summary, order page and order emails, and the chosen option's name shows under Shipping (e.g. "Free delivery and placement · 3–5 days"). New classes `commerce-totals__shipping`, `commerce-totals__shipping--free`, `commerce-totals__method`.
- Invoices before payment: customers can download the invoice of an open order still to be paid (it shows "Unpaid" and the bank accounts to transfer to), on by default. New store setting `documents.customer_invoice_before_payment` (Settings → Store → Documents → Also before payment); off restores paid-only. No invoice for orders cancelled, failed or expired before payment.
- Cancelled orders say who cancelled them under the status, on the order page and in My Account: "Cancelled by you on …", "Cancelled by the store on …" or "Cancelled automatically on …: the payment wasn't received in time", with the customer's own reason (staff reasons stay internal). New `OrderStatus::shopperCancellation()` and `shopperCancellationText()`, from the order timeline.

## 0.6.34 (2026-12-05)

Race conditions left open by 0.6.31. Update with `composer update sunrice/commerce`; no migration, no
config. Sunrice Account 0.3.2 fixes the sign-in code races on its side (update it too).

### Fixed

- **A guest's first taps of Add to cart land in one cart.** Tapping several times before any cart
  cookie existed made one cart per tap, and only the last cookie survived: the other units were lost.
  A new cart's token now comes from the browser session (a keyed hash of its id), so parallel first
  adds name the same cart, insert it once (`INSERT IGNORE` on the unique token) and fill it together.
  A session whose cart was ordered gets a new one; requests without a session keep a random token.
- **A used-up flash sale allowance no longer blocks buying.** Once a customer had bought their
  per-customer allowance, the item was refused in the cart and removed at checkout, although only the
  sale price should stop. Past the allowance the item is bought at the regular price, with the notice
  "Flash sale limit reached — regular price applies." (`commerce::storefront.flash.limit_reached`)
  in the cart and at checkout. An allowance used from another cart while checking out re-prices the
  line under the account lock of 0.6.31, and the totals check asks the shopper to confirm.
  Quantity above what may still be bought at the sale price is refused as before (SPEC).
- **docs/testing-concurrency.md** was empty: it now explains how to run and write the MySQL
  concurrency tests and the patterns behind the fixes.

### Tests

- Concurrency (MySQL): a guest's 8 parallel first taps → one cart, quantity 8 (8 carts before); one
  account's 4 carts with a flash sale allowance of 1 → 4 orders, 1 at the sale price (3 refused
  before).

## 0.6.33 (2026-12-05)

Update with `composer update sunrice/commerce`, then `php artisan sunrice:assets`. A theme that overrides
`partials.mega-menu.menu` should remove `hidden` from its `commerce-mega__toggle` button (see below).

- Phone header: no layout shift when `commerce.js` arrives. Before the script marks the mega menu ready, phones
  with scripting on already show the menu button and keep the drawer off the screen; before, the drawer's links
  painted inside the header and then collapsed into the button (CLS ~0.04–0.05 on Furnishop's home, catalog and
  product pages). The button no longer carries `hidden` (CSS hides it where it isn't used), so a theme's
  `[hidden] { display: none !important }` can't keep it out until the script runs.
- Product pages paint sooner: the gallery's first `mark()` no longer reads layout (the thumbnail rail follows a
  later start photo in the next frame), and the buy bar measures itself after the first paint and writes
  `--commerce-buy-bar-space` on `<html>` only when the height changes. Before, `commerce.js` forced a style and
  layout pass of the whole page while it started and restyled it again from `<html>` on the way to the first paint.

## 0.6.32 (2026-12-05)

Update with `composer update sunrice/commerce`, then `php artisan sunrice:assets` (new `commerce.css`); no migration.

- Popups (0.6.30): on phones the checkout terms and address popups now really fill the screen. Their
  base width and height came later in `commerce.css` than the phone rule and won, so without a theme
  rule of its own the terms popup stayed a 366px box. The phone rule now follows the base rules.

## 0.6.31 (2026-12-05)

Race conditions found by running parallel checkouts against MySQL (a copy of a real store, 10–50 shoppers
at once). Update with `composer update sunrice/commerce`; no migration, no config.

### Fixed

- **The first orders of a new day no longer fail or share a number.** With the daily (or monthly)
  counter not created yet, simultaneous checkouts all tried to create it; on MySQL some answered with an
  error page and others got the same order number. Counters are now one atomic upsert, and a deadlock
  retries the whole checkout instead of carrying on outside its transaction.
- **Invoice numbers no longer deadlock** when several orders are placed at once (the shopper saw an
  error although the order was placed, and later emails were skipped). The order row is the lock now.
- **Per-customer and first-order voucher limits hold when one account checks out several carts at
  once** (each one redeemed the voucher). Placing an order locks the account's customer record before
  reading anything, so the limits count orders placed a moment earlier. Flash sale per-customer limits
  benefit too.
- **Loyalty points can't be spent twice** by parallel checkouts: the balance is read from the locked
  row, not from an earlier snapshot.
- **Double taps on Add to cart count every tap**, and no longer answer with an error when the line is
  new; quantity changes and adds to one cart now take turns. An add that arrives just after the cart was
  checked out in another tab goes into a new cart instead of the finished one.
- **A second click on Place order shows the order**, not an empty cart, when the first click already
  turned the cart into an order.

### Added

- `tests/Concurrency`: a MySQL/MariaDB concurrency suite (parallel PHP processes, invariants checked in
  the database) and a CI job running it. See [Testing concurrency](docs/testing-concurrency.md).

## 0.6.30 (2026-12-05)

Update with `composer update sunrice/commerce`, then `php artisan sunrice:assets` (new `commerce.css`,
`commerce.js` and admin bundle); no migration.

### Added

- **Pickup orders read like pickup.** Order pages (order confirmation sidebar, My Account order) show
  a **Pickup** row instead of "Shipping: Unfulfilled": *Prepared after payment*, *Preparing*,
  *Ready for pickup* (with the location name), *Partly picked up*, *Picked up* (Indonesian: *Ambil
  sendiri: Disiapkan setelah pembayaran / Sedang disiapkan / Siap diambil · Toko Dago / Sudah
  diambil*). Delivery orders read *Not shipped yet* (while unpaid), *Preparing*, *Partly shipped*,
  *Shipped*; the row is hidden for orders cancelled before anything left. New
  `OrderStatus::shopperFulfillment($order)` (label, state, text) next to the 0.6.20 shopper helpers;
  labels `commerce::orders.shopper_fulfillment.*`. Themes overriding `order.sidebar` or
  `account.order` should switch their Shipping row to it. See
  [docs/orders.md](docs/orders.md#pickup-orders).
- **Mark ready for pickup / Mark picked up** on the admin order page for paid pickup orders
  (`commerce.shipments.manage`): `Orders\Actions\MarkReadyForPickup` sets order meta
  `pickup.ready_at`, adds a customer-visible timeline line and sends the new **Ready for pickup**
  email (`order_ready_for_pickup`, event `PickupReady`); `Orders\Actions\MarkPickedUp` hands over
  everything left as one shipment named after the location. `Order::isPickup()`,
  `Order::readyForPickup()`.
- **One popup shell** for every storefront dialog ([docs/dialogs.md](docs/dialogs.md)): title left
  and close × right in a header of one height, content scrolling, a fixed footer (a single button
  full width), with `--commerce-dialog-*` tokens (padding, header height, title, radius, shadow,
  prose). `<x-commerce::dialog>` takes an optional `footer` slot.
- **Readable text in popups**: CMS text (`.commerce-prose`) inside any popup gets sentence-case
  15px/600 headings, 14.5px/1.6 body text, 10px paragraph gaps and underlined links, instead of the
  page's spaced-capitals headings.

### Changed

- **Checkout terms popup**: the address popup's shell (title with a close ×, the text scrolling,
  one full-width Close fixed at the bottom); both close buttons are `<form method="dialog">`
  buttons. Full screen on phones, like the address popup (it was a floating box).
- **One phone rule for popups** (under 600px): forms and long text full screen (address, terms,
  product information and size guide, all reviews), short content as a bottom sheet (wishlist
  share, now also the voucher list), confirmations (remove from cart, cancel order) as a bottom
  sheet with Cancel + the action in one row. The address popup's breakpoint moved from 560px to
  600px; product information popups are full screen on phones (they were centred boxes).
- The address popup's header and footer carry the shell classes (`commerce-dialog__header`,
  `commerce-dialog__footer`); its title is 18px like every popup (was 20px).
- The cart's remove confirmation also closes on a backdrop tap, and focus returns to the bin
  however it closes.
- Pickup orders send no "Order shipped" email when they are collected, and the shopper's order
  page lists no shipment for them.

## 0.6.29 (2026-12-05)

Update with `composer update sunrice/commerce`, then `php artisan sunrice:assets` (new `commerce.css` rules); no migration.

### Added

- **Error pages for every store.** Storefront requests now get designed pages instead of Laravel's plain ones:
  **404** (search box, Shop all, Home and the menu's main categories), **403**, **419** ("Your session expired" with
  a way back to the form), **429** (the `Retry-After` wait) in the store layout, and self-contained **500** and
  **503** pages (inline style, no database, session or view composers; the store's name, WhatsApp, phone and email
  from a cached copy, else `app.name`). Correct status codes, `noindex`, `no-store`, no canonical or hreflang,
  English and Indonesian copy. The admin panel, JSON requests, `commerce/api`, webhooks and a 500 under
  `APP_DEBUG` keep their own answers; an app's own `resources/views/errors/{status}.blade.php` still wins.
  Themes override `commerce/errors/{404,page,minimal,…}.blade.php` via `Layout::view()`. Switch:
  `commerce.storefront.error_pages.enabled` (`COMMERCE_ERROR_PAGES`), `…error_pages.categories` (6). Maintenance:
  `php artisan down --render="commerce::storefront.errors.503"`. See [docs/error-pages.md](docs/error-pages.md).

## 0.6.28 (2026-12-05)

Update with `composer update sunrice/commerce sunrice/cms sunrice/admin -W`. Needs Sunrice CMS 0.8.5 (`conflict: sunrice/cms <0.8.5`).

- **One address per category, brand and tag page.** The CMS also served each product taxonomy's term pages inside the products collection (`/products/product-categories/sofas`, `/products/brands/kriya`, `/products/product-tags/new-arrival`) and index pages (`/products/brands`, `/products/product-categories`), each canonical to itself and in the sitemap: duplicates of the store's listings. New `Seo\TermAddresses` claims the taxonomy's shared page for the store's category, tag and brand taxonomies (`Cms::taxonomyUrlUsing()`, CMS 0.8.5): links, menus, breadcrumbs, canonicals and the sitemap use `/products/category/sofas`, `/brands/kriya`, `/products/tag/new-arrival`; the copies 301 there (query string kept but `page`), the index pages to the brands page or the shop. Other taxonomies are unchanged. Off with `commerce.seo.canonical_term_urls` (`COMMERCE_CANONICAL_TERM_URLS`). See [SEO](docs/seo.md#one-address-per-category-brand-and-tag).
- **Sold-out products hidden from search engines are left out of the sitemap** (Settings → Store → Catalog → Hide sold-out products from search engines): their pages said `noindex` while the sitemap still listed them. The kept sitemap is rebuilt when a product sells out or comes back and when the setting changes.

## 0.6.27 (2026-12-05)

Update with `composer update sunrice/commerce`, then `php artisan sunrice:assets`.

- Listing pagination (0.6.26): after **Try again** (or a Load more press while pages still load by themselves), infinite scroll goes on when the end of the grid is still near; before, the next page could wait behind a hidden button until the shopper scrolled away and back.
- Listing pagination: at the last page the pager keeps no reserved height, so no empty band sits between "Showing 14 of 14 products" and the footer.

## 0.6.26 (2026-12-05)

Update with `composer update sunrice/commerce`, then `php artisan sunrice:assets` (or
`commerce:publish-assets`) for the new `commerce.js` and `commerce.css`; no migration.

### Added

- **Listing pagination modes: infinite scroll by default.** Product listings (shop, search results,
  categories, brands, tags, other product collections) now load the next page as the shopper nears
  the end of the grid, then after 3 automatic pages show a **Load more products** button so the
  footer stays reachable. Choose `infinite`, `load_more` or `pages` (the numbered links as before)
  with `commerce.storefront.listing_pagination` (`COMMERCE_LISTING_PAGINATION`), per listing with
  `Commerce::listingPagination(fn (Listing $listing) => …)`, per template with
  `<x-commerce::products pagination="load_more">` (or `pagination` passed to `partials.listing`), or
  per request with the `commerce.listing_pagination` request attribute.
  `commerce.storefront.infinite_max_auto_pages` (default 3, `0` for no limit) sets the automatic
  pages. See [docs/listing-pagination.md](docs/listing-pagination.md).
- SEO-safe and works without JavaScript: the server still renders every `?page=N` page and its
  numbered links; the new `partials.listing-pager` adds a real **Load more products** link
  (`rel="next"`) and, past page 1, **Show previous products** (`rel="prev"`). `commerce.js` fetches
  `?page=N&fragment=products` (new `Http\Middleware\ListingFragment`: only that page's products,
  `noindex`, served from the whole-page cache under the plain `?page=N` address) and appends the cards.
- The address follows (`?page=3`, filters and sort kept, `replaceState`); Back and reload load the
  earlier pages again and return to the same product. Loading spinner, "Couldn't load more products"
  with Try again, live-region announcements ("Loaded 12 more products"), focus on the first new
  product after Load more, the listing count ("Showing 1–24 of 48 products") and a progress line
  ("Showing 24 of 48 products") kept current. A page is requested once and repeated products are
  skipped; a filter or sort change aborts a page on its way.
- Events `commerce:listing-page-loaded` (`page`, `count`, `url`, `mode`, `direction`, `trigger`) and
  `commerce:cards-added` (`cards`, `page`); classes `.commerce-pager*`, `.commerce-card--appended`;
  tokens `--commerce-pager-*`; `data-commerce-disable="listing-pagination"` turns the enhancement off
  on part of a page. New `Storefront\Listing` and `Storefront\ListingPagination`.
- Themes with their own `partials.products` keep numbered pages until they include
  `partials.listing-pager` (before and after the grid) and mark the grid `data-commerce-products-grid`
  (see the doc). The table view, fixed product blocks, the flash sale page, the wishlist, the cart,
  account orders and the reviews page are unchanged.

## 0.6.25 (2026-12-05)

- SEO (0.6.23): a product's breadcrumbs link its category's own page (`/products/category/sofas`), not the category's page within the products collection that `Term::url()` gives on a product page.
- SEO: a filtered shop listing's written description says how many products match ("Shop 2 products at Store."), not "Shop all 2 products" (`commerce::seo.shop_filtered`).

## 0.6.24 (2026-12-05)

- Wishlist sort: "Available first" is now labelled **In stock first** ("Stok tersedia dulu"). The `?sort=available` value is unchanged.

## 0.6.23 (2026-12-05)

Needs Sunrice CMS 0.8.4 (its new SEO hooks): update with `composer update sunrice/commerce sunrice/cms sunrice/admin -W`, then `php artisan sunrice:assets` and `php artisan cache:clear` (kept pages get the new head). No migration.

### SEO by default

Stores are search-engine ready without setup; what a product's, category's or listing's own **Search and sharing** card says still wins. See [SEO](docs/seo.md).

- **Product pages**: title "Senja Sofa — Sofas | Store" (the category left out past 60 characters), a description from the summary cut to 155 characters at a word (else the name, brand, price and category), `og:type` `product` with `product:price:amount`, `product:price:currency`, `product:availability`, `product:brand`, `product:condition` and the SKU, the first gallery photo as share image with its size and alt text, and one structured data graph: the page is an `ItemPage` about a `Product` with `sku`, `gtin`, `brand`, `category`, images, an `Offer` (seller, item condition, `priceValidUntil` during a flash sale, the return policy with the Returns module on) or `AggregateOffer` for variants, and `aggregateRating` plus the newest approved reviews only when there are some; no Product when Google would reject it (prices hidden and no reviews). The category joins the breadcrumbs. The standalone Product `<script>` is gone (it duplicated the CMS's node): `partials.structured-data` prints nothing while `commerce.seo.enabled` is on.
- **Shop, category, brand and tag pages**: a description when they have none ("Shop 12 Sofas products at Store. Including …"), the first product's photo as share image when the page has none, an `ItemList` of the products shown (read from the listing's own query: no extra query per card), the shop and parent categories in the breadcrumbs.
- **Robots**: private pages (cart, checkout, orders, payment, account, wishlist, compare) say `noindex, nofollow` in the head as well as the header, whatever the layout passes; filtered listings and shop searches (`?q=`) `noindex, follow`. A hidden site stays `noindex, nofollow`.
- **Sitemap**: product photos as `<image:image>`, and the brands page.
- **Brands and flash sale pages** get descriptions (`Seo\StoreSeo::describe()`).
- **Settings → Store → Catalog → Search and sharing**: product title pattern, written descriptions on/off, hide sold-out products from search engines (off by default). Config `commerce.seo.enabled`, `commerce.seo.country`.
- New: `Seo\StoreSeo`, `Seo\ProductSchema`, `Seo\ListedProducts`, `Seo\SitemapEntries`; words in `commerce::seo.*` (English, Indonesian). `ProductView::structuredData()` returns the richer Product (empty when it would be rejected).
- `composer.json` conflicts with `sunrice/cms` < 0.8.4.

### Live search

- The live search's hidden "Did you mean" and View results links carry a real `href` (the search page) until commerce.js fills them in: Lighthouse's "Links are crawlable" check failed on every page with a search box.
- **Live product suggestions start at 3 characters** (`commerce.storefront.live_search_min_chars`, `COMMERCE_LIVE_SEARCH_MIN_CHARS`, at least 1), counted as trimmed characters, SKUs and other digits included. Below it the list closes and nothing is fetched; the endpoint also answers an empty result without a lookup. commerce.js reads the minimum from its script tag (`data-commerce-search-min`), and a form's own `data-commerce-search-min` wins. A published `config/commerce.php` whose `storefront` block lacks the key gets the default (Commerce now fills missing `storefront` and `seo` keys like `address_autofill`'s).

## 0.6.22 (2026-12-05)

Update with `composer update sunrice/commerce`, then `php artisan sunrice:assets` (new `commerce.css`/`commerce.js`) and `php artisan view:clear`; no migration. Themes that override the `wishlist` view can include `partials.wishlist-sort` (it needs `$sort` and `$sorts`, which the view now receives).

- **Wishlist sort.** The wishlist page and the shared wishlist now list the newest added first (before, they followed the catalog's featured order), with a sort above the products (two or more saved) in the catalog toolbar's markup: Recently added, Oldest added, Price: low to high, Price: high to low, Name: A–Z and Available first (`?sort=recent|oldest|price|-price|name|available`; unknown values fall back to the default). A plain GET form that keeps other query parameters and works without JavaScript; commerce.js submits it on change. Price is the current one (flash sales and pricing rules included): the saved variant's, else the from-price. No query per product. New config `commerce.wishlist.default_sort` (`COMMERCE_WISHLIST_DEFAULT_SORT`, `recent`), partial `partials.wishlist-sort`, class `Wishlist\WishlistProducts`, strings `storefront.wishlist.sorts.*` and `storefront.wishlist.saved_count` ("6 saved items", now the wishlist title's count).
- Guest wishlist items keep the time they were saved when they merge into an account at sign-in.

## 0.6.21 (2026-12-05)

Update with `composer update sunrice/commerce`, then `php artisan sunrice:assets` (new `commerce.css`/`commerce.js`) and `php artisan view:clear`; no migration. Themes that override `partials.buy` should include `partials.sold-out` right after the add form (instead of `partials.stock-alert`) and put `commerce-buy--sold-out` on the buying block (`$product->variantSoldOut($default)`); themes that override `partials.product-gallery` should port the `$galleryStart` changes.

- Product page: a sold-out variant (or product) shows a **sold-out block in place of the quantity and Add to cart**: "Sold out" / "Habis", a short note (":variant is sold out." / ":variant sedang habis.", overridable with `$soldOutNote` / `$soldOutVariantNote`) and the back-in-stock form as its primary action, with no separate "Sold out?" box below. Switching to a variant that can be bought brings the controls back at once, and back again. The "Out of stock" stock line is hidden meanwhile (one message). Backorder/preorder variants are not sold out. New `partials.sold-out`, `ProductView::soldOut()` and `variantSoldOut()`, strings `storefront.sold_out.*`.
- The sticky buy bar never offers Add to cart for a sold-out variant: it shows **Notify me** (scrolls to the form and focuses the email field) or a greyed-out **Sold out** without stock alerts.
- "Email me when it's back" is sent in place (JSON) and confirmed inside the block; errors still fall back to a normal post.
- Back-in-stock email: the button links to the product page opened on the variant that is back (`?variant=<uid>`).
- Listing cards carry `commerce-card--sold-out` when no variant can be bought (every variant out of stock, none on backorder); a product with one variant left is not sold out. Worked out from the data the card already loads (no extra queries).
- Low stock is said once: when + stops at the count the stock line already names ("Only 2 left"), the quantity's limit line no longer adds "Only 2 available"; the stock line gets `commerce-stock--at-max`. Picker rows carry `low_count`, the stock line `data-low-count`.
- A link naming a variant (`?variant=<uid>` from listing swatches and the feed, or its numeric id) opens the product page on that variant's photo: the gallery starts on it server-side (`ProductGallery::start()`, `data-commerce-gallery-start`, eager + `fetchpriority=high` image, counters and thumbnail, `scroll-initial-target` plus a one-line fallback script), so there is no jump. `ProductView::defaultVariant()` also accepts the numeric id; the WhatsApp link resolves a uid from the address.
- Whole-page cache: `variant` is a keyed query parameter and product pages `read()` it, so each variant link is kept apart from the plain product page (a made-up value is never kept).
- Whole-page cache: a product selling out, coming back or running low now really drops the kept pages (`PageCache::forget()` bumps the site cache's pages version via `SiteCache::changed()`); before, it only fired `ContentChanged`, so listings and product pages kept the old stock (and no "Sold out") until the product pages' lifetime (5 minutes) ran out.

## 0.6.20 (2026-12-05)

- Order pages for shoppers (order confirmation, account order, order lists): a pending order whose payment the store still has to check shows **Awaiting confirmation** as its status (pill `commerce-status--awaiting_confirmation`, styled like pending) instead of "Pending payment". The Payment row shows the method alone ("Bank transfer (BCA or Mandiri)"), with the payment state in front only when it adds something ("Paid · …", "Refunded · …"). New `OrderStatus::shopperStatus()`, `shopperLabel()`, `shopperPayment()`. Admin is unchanged.
- Order details labels (Status, Payment, …) no longer break mid-word on narrow screens.

## 0.6.19 (2026-12-05)

- Checkout summary: the folded extra lines open with a clear full-width toggle, "Show 2 more items" / "Show fewer" ("Tampilkan 2 produk lainnya" / "Tampilkan lebih sedikit") with a chevron that turns when open, instead of the browser's triangle marker and "and 2 more". New strings `storefront.cart.show_more_lines` (plural) and `storefront.cart.show_fewer_lines`; `cart.more_lines` stays for the mini cart.
- Checkout summary: stock and cart notices are shown together in one box (one line, or a short list when there are several) instead of one box per notice; duplicates are dropped.

## 0.6.18 (2026-12-05)

Update with `composer update sunrice/commerce`, then `php artisan config:cache`; nothing else.

### Fixed

- **Google and LocationIQ keys are read in stores with a published `config/commerce.php`.** Laravel
  merges package config only one level deep, so an `address_autofill` block published before
  0.6.17 (Pelias keys only) hid `COMMERCE_GOOGLE_GEOCODING_KEY`, `COMMERCE_LOCATIONIQ_KEY`,
  `COMMERCE_GEOCODING_DRIVER`, the daily limit and the cache period, and "Use my location" stayed
  hidden. Commerce now fills in the keys the published block lacks; values the store set win.

## 0.6.17 (2026-12-05)

Update with `composer update sunrice/commerce`, then run `php artisan sunrice:assets` (or
`commerce:publish-assets`) and `php artisan config:cache`; no migration. Stores that override
`partials.address-location` should add the new credit line (see below).

### Added

- **Google Maps and LocationIQ for "Use my location".** Checkout's and My Account's address popups
  can now look up the shopper's position with the Google Maps Geocoding API
  (`COMMERCE_GOOGLE_GEOCODING_KEY`, the recommended provider) or LocationIQ's OpenStreetMap
  geocoder (`COMMERCE_LOCATIONIQ_KEY`, `COMMERCE_LOCATIONIQ_REGION` `us1`/`eu1`), besides Pelias.
  The first configured provider is used; `COMMERCE_GEOCODING_DRIVER`
  (`google`/`locationiq`/`pelias`/`none`) pins one. Both new adapters keep Pelias's safety rules:
  no lookup when the browser's accuracy is worse than 100 m, coordinates rounded (~11 m), a
  four-second timeout, a 64 KiB response cap, no logging of positions, responses or the key
  (which these providers take in the query string), and any failure falls back to manual entry.
  Google's street and house number are used only from a `ROOFTOP`/`RANGE_INTERPOLATED` address
  within the device's accuracy; approximate results fill the regions only. See
  [Use my location](docs/checkout.md#use-my-location).
- **Spending limits:** `COMMERCE_GEOCODING_DAILY_LIMIT` (default 300 a day, about 9,000 a month,
  under Google's free 10,000) caps the store's uncached Google/LocationIQ lookups; past it the
  action reports a failed lookup and the shopper types the address. One answer per rounded
  position is cached for a day (`COMMERCE_GEOCODING_CACHE_SECONDS`), the provider's per-second
  limit is shared by all shoppers, and a quota error or refused key pauses lookups for a minute.
- **Provider credit in the address popup:** "Address lookup by Google Maps" / "Pencarian alamat
  oleh Google Maps" (Google's required text attribution), or "Search by LocationIQ.com ·
  © OpenStreetMap", under the action, only for those providers (`data-commerce-location-credit`,
  `.commerce-location__credit`, `--commerce-location-credit`). A host geocoder can show its own by
  implementing `Contracts\AttributedReverseGeocoder`.

### Changed

- **Indonesian region matching understands loosely levelled names.** A provider can pass area names
  with the levels they may stand for (`Regions\Geocoding\GeocodedArea` in
  `GeocodedAddress::$areas`), as OpenStreetMap tags a kecamatan as `town`, `suburb`, `district` or
  `municipality`. Matching also accepts "Kab." / "Kota Adm." / "Kec." / "Kel." / "Ds." prefixes and
  "Daerah Khusus Jakarta", and when a provider names the kelurahan/desa but not its kecamatan, the
  kecamatan is taken from the one village of that name in the city or regency.

## 0.6.16 (2026-12-05)

Update with `composer update sunrice/commerce`, then run `php artisan sunrice:assets` (or
`commerce:publish-assets`); no migration, no template changes.

### Fixed

- **`php artisan sunrice:assets` no longer deletes the storefront theme.** Sunrice's command empties
  each plugin bundle's folder before copying it, and Commerce's admin bundle was published to
  `public/vendor/commerce`, the folder that also holds the theme (`theme/commerce.css`,
  `theme/commerce.js`). Every deploy that ran it (as Sunrice CMS's deploy notes say) left store
  pages without their stylesheet and script, silently. The admin bundle now has a folder of its own,
  `public/vendor/commerce/admin`, and `sunrice:assets` refreshes the theme as well (changed files
  only, written atomically, with `.gz`/`.br` copies; nothing else in `theme/` is removed).
  `sunrice:assets`, `commerce:publish-assets` and `vendor:publish --tag=commerce-assets` /
  `laravel-assets` can run in any order. The theme's URL is unchanged
  (`/vendor/commerce/theme/commerce.{css,js}`), so themes and server rules that name it keep
  working. Old admin files left in `public/vendor/commerce` (`admin.js`, `manifest.json`, chunks)
  are unused and can be deleted. See [Deploying](docs/installation.md#deploying).

### Added

- **A missing theme is no longer silent.** A **Storefront theme** health check (dashboard card and
  `commerce:doctor`) fails when the folder store pages link (`public/commerce-theme`, else
  `public/vendor/commerce/theme`) lacks `commerce.css` or `commerce.js`, and warns when the shipped
  copy is older than the installed Commerce. Store pages log a warning (once an hour) and, with
  `APP_DEBUG=true`, show a red notice. `Storefront\ThemeAssets` (`served()`, `missing()`,
  `outdated()`, `publish()`) is there for deploy tooling.

## 0.6.15 (2026-12-05)

Needs `sunrice/cms` 0.8.2 or later (its WhatsApp component and Settings → Site → WhatsApp;
`composer.json` now says `"conflict": {"sunrice/cms": "<0.8.2"}`). Update with
`composer update sunrice/commerce sunrice/cms sunrice/admin -W`, then `php artisan
commerce:publish-assets` (`commerce.css` and `commerce.js`) and `view:clear`; no migration. A theme
that overrides `partials.cta` or `partials.buy` should port the changes below.

### Added

- **`<x-commerce::whatsapp>`**: a WhatsApp chat button that knows the product, built on Sunrice
  CMS's `<x-sunrice-cms::whatsapp>` (`variant="button|floating|link|plain"`, `position`, `label`,
  the `--sunrice-whatsapp-*` tokens). On a product page (found by itself, or `:entry`) its link
  goes through `/go/whatsapp/{entry}?variant=…&qty=…`, so the click is counted and the number
  rotates, and the store's product message is filled on the server with the product as the
  visitor sees it: `{product}`, `{variant}`, `{options}`, `{price}` (empty while prices are hidden
  from them), `{sku}`, `{quantity}` and `{url}` (with `?variant=`). `commerce.js` keeps `?variant=`
  and `?qty=` current as the shopper picks options (`commerce:variant`) and changes the quantity
  (`data-commerce-whatsapp` names the product). Away from a product it's the CMS's button with the
  site's message. New partial `partials.whatsapp`; `WhatsApp::productValues()`, `storeNumbers()`,
  `available()`. See [Blade components](docs/blade-components.md#commercewhatsapp).
- With Settings → Site → WhatsApp → **Show a floating WhatsApp button on every page** on,
  `<x-commerce::product>` adds the floating button that knows the product, and the site's generic
  one is left out there. `commerce.css` lifts it above the bottom navigation and the buy bar.

### Changed

- **One WhatsApp number source.** A store without numbers of its own (Settings → Store → General →
  WhatsApp) uses the site's (Settings → Site → WhatsApp): product buttons, the Catalog-mode call to
  action, WhatsApp orders, the WhatsApp-mode check when saving the selling mode and the store health
  check. The store's numbers still come first. Numbers, placeholders and `wa.me` links follow the
  CMS's rules (`Sunrice\Cms\Site\WhatsApp`).
- **The Catalog-mode "Order on WhatsApp" call to action is `<x-commerce::whatsapp variant="plain">`**:
  the same `/go/whatsapp` link and `.commerce-cta__button` look, now with the WhatsApp glyph and the
  chosen variant.
- **Product messages say more.** The default is "Hello, I'm interested in {product} ({variant}) —
  {price}" with the quantity, SKU and address on their own lines (Indonesian: "Halo, saya tertarik
  dengan …"). `{variant}` is now the variant's title alone (it was wrapped in brackets): a store
  template written as `{product} {variant}` reads "Kaos M" instead of "Kaos (M)"; write
  `{product} ({variant})`. A placeholder without a value takes what it leaves behind with it (a
  line of only empty placeholders, empty brackets, a dangling dash), in order messages too.

## 0.6.14 (2026-12-05)

Run `php artisan migrate` (clears customer names taken from an email), `php artisan
commerce:publish-assets` (for `commerce.js`) and `view:clear`. A theme that overrides
`partials.shipping-methods` should use `$data->hasShippingAddress()` and the new
`checkout.delivery_enter_address` text, and one that overrides `checkout.shipping-address` or
`account.address-form` should include `partials.address-location` (below).

### Fixed

- **No name from the email's first part, anywhere a shopper sees it.** Accounts made by sign-in code
  are named `arisman.henry` by the account package. Their customer record now keeps no name
  (`Customer::personName()`; a migration clears existing ones, and the next sync clears any left),
  a name typed at checkout is no longer overwritten by that name on the next sign-in, and the account
  package's profile page starts with an empty name field (or the checkout name) while its dashboard
  greets with the email (a view composer, `Customers\AccountNameView`; the account's stored name is
  unchanged). Review author names, marketing smart tags, order emails, manual orders and a shared
  wishlist's title use `realName()`. A capitalised plain word that matches the email (`Rina` for
  `rina@…`) now counts as a real name.
- **Checkout selects the customer's default saved address** (else the first) and lists its rates on
  load, also when an earlier visit left only the form's country, name and phone on the cart (the
  picker showed "A new address"). New `CheckoutData::hasShippingAddress()`: a street and its district
  (Indonesia) or city (abroad).
- **"Delivery to an address" asks for the address** ("Enter your address to see delivery options" /
  "Masukkan alamat Anda untuk melihat pilihan pengiriman", `checkout.delivery_enter_address`) until
  a whole address is entered; "No delivery to this address" shows only for one without rates.
- The checkout's address card names the city of an Indonesian address again (the switched-off
  overseas city field blanked it).
- **Checkout: a chosen address is edited, not replaced.** With a saved (or typed) address selected, the
  card's button reads "Edit address" / "Ubah alamat" and opens the popup filled with that address (it
  said "Add address" and opened an empty form); a new address comes from the picker's "A new address".
  Saving an edited saved address updates that entry (title and defaults kept) instead of adding a copy:
  the refresh sends `edit_address_id`, and `SaveAddress::fromCheckout()` takes the address to update.
  "Use my location" is offered while editing too.

### Added

- **"Use my location" in My Account's address popup**, the same control and behaviour as checkout's,
  under the same conditions (secure page, a reverse geocoder, a store that ships). New
  `POST account/addresses/location` (`commerce.account.addresses.location`, signed-in customers, no
  cart, the checkout location rate limit) and the shared `partials.address-location` (`$url`), now
  included by `checkout.shipping-address` and `account.address-form`. A theme overriding either should
  include it. The storefront script's location and address-filling code is shared by both forms.

## 0.6.13 (2026-12-05)

Update with `composer update sunrice/commerce`, then `php artisan commerce:publish-assets` (for
`commerce.css` and `commerce.js`) and `view:clear`; no migration. A theme that overrides
`account.addresses`, `account.address-card`, `account.address-form` or `checkout.address-dialog`
should port the changes below.

### Added

- **My Account → Addresses: Add address and Edit open the same popup as checkout.** The shared
  `partials.address-dialog` (title, close button, the form scrolling between the title and a fixed
  footer with Cancel and Save address; full screen on phones, a centred card on wider screens) holds
  the account's address form with checkout's fields and province → city → district behaviour, plus
  the label and the default shipping / billing checkboxes. Edit fills it from the card's link. Saving
  sends the form with fetch: errors show under their fields inside the popup; a save swaps the address
  list in place (`account.address-list`), closes the popup and shows "The address was saved." as a
  toast. Delete is unchanged (a theme's confirmation stays). Without JavaScript, or with
  `storefront.account_address_dialog` (pattern `address-dialog`) off, the links still open the page's
  form. `POST account/addresses` and `PUT account/addresses/{id}` answer JSON (`message`, `id`,
  `count`, `html`; 422 with `errors`) to requests that ask for it; `commerce_address_dialog_attributes()`
  adds the popup's attributes to a theme's own Add / Edit links; `commerce:address-saved` follows a
  save. New strings `account.addresses.edit_title`, `.save`, `.invalid` (English and Indonesian).
- **The address popup has a close button (×)** at the top right, in checkout too, doing what Cancel
  does (off while the address is saving). A theme that added its own can drop it.

### Changed

- `checkout.address-dialog` now includes `partials.address-dialog`; its title's id is
  `checkout-address-dialog-title`. The Addresses page always shows Add address.

### Fixed

- Deleting an address returns to the address book. It went "back", which could be the regions API
  the address form had just called (a page of JSON); the form's region requests now also say they are
  background requests (`X-Requested-With`), so they are not remembered as the previous page.

## 0.6.12 (2026-12-05)

Update with `composer update sunrice/commerce`, then `php artisan commerce:publish-assets` (for
`commerce.css` and `commerce.js`) and `view:clear`; no migration. A theme that overrides
`checkout`, `checkout.contact`, `checkout.shipping-address`, `checkout.billing-address` or
`partials.shipping-methods` should port the changes below.

### Changed

- **Pickup asks no address.** With a pickup rate chosen, checkout hides the shipping address, the
  saved-address picker, "save this address" and the billing address (server-rendered and live when the
  shopper switches rate), asks only the name and phone in the contact section and shows the chosen
  location's instructions (opening hours) under its rate. The "This address will be used if you
  select delivery" note is gone (`checkout.pickup_address` stays for copied templates; the script
  keeps an older template's `data-commerce-pickup-note` hidden). The hidden address stays in the form
  so the courier rates stay listed, but the server neither validates nor saves it: a half-filled
  address can't block a pickup order. A pickup order stores no billing address any more
  (`CheckoutData::billingAddress()` is null for pickup, so taxes based on billing use the store's)
  and normalizes the phone without the hidden address's country.
- While only pickup rates are listed (no address yet), the rates list offers **Delivery to an
  address** (`shipping_rate` empty, `data-commerce-delivery-choice`), which brings the address form
  back. The checkout view gets `$deliveryOffered`.
- **Billing is the shipping address by default**, behind a quiet "Use a different billing address"
  link (a `<details>` disclosure, `data-commerce-billing`) that reveals the billing fields, with "Same
  as shipping address" to go back. The `billing_same` field is unchanged (`1` same, `0` different):
  without JavaScript the disclosure holds a radio pair. The checkbox in `checkout.shipping-address`
  is gone; its billing fieldset moved into `checkout.billing-address`.
- The invoice shows "Pickup at" with the location for a pickup order, and the WhatsApp order message
  fills `{address}` with it.

### Added

- Hooks `data-commerce-delivery-only` / `data-commerce-pickup-only` (hidden / shown while pickup is
  chosen), `data-commerce-billing`, `data-commerce-billing-choice`, `data-commerce-billing-label`,
  `data-commerce-pickup-detail`, `data-commerce-delivery-choice` and `data-commerce-shipping-step`;
  `data-commerce-pickup-contact` moved to `checkout.contact`. See
  [theming.md](docs/theming.md#checkout).
- Translations `checkout.billing_different`, `checkout.billing_same_as_shipping`,
  `checkout.delivery_option`, `checkout.delivery_unavailable` and `documents.pickup_at`.

## 0.6.11 (2026-12-05)

Update with `composer update sunrice/commerce`, then `php artisan commerce:publish-assets` (for
`commerce.css`) and `view:clear`; no migration. A theme that overrides `account.orders`,
`account.quotes`, `account.order` or `partials.order-items` should port the changes below; one that
published `account.order-table` to restyle the order list should restyle `account.order-list` instead.

### Added

- `commerce.storefront.account_home` (default `'orders'`): where My Account (`/account`) opens, by the
  key of a page on its menu (`'wishlist'`, `'addresses'`, `'profile'`, `'points'`, an extension's), or
  `'overview'` for the account package's dashboard. A page that isn't on the menu falls back to Orders.
- While My Account opens elsewhere, the account package's dashboard ("My account") leaves the menu
  unless something adds cards to it: it was an empty first tab that customers opened and found blank.
  It stays reachable at `/account/overview`. `Storefront\AccountHome` resolves both.
- `Orders\OrderThumbnails`: photos of what was ordered (the variant's photo, else the product's
  first), a few queries for a whole page of orders.

### Changed

- My Account → Orders and Quotes list orders as cards (`account.order-list`): number, date, status
  badge, up to four photos of what was ordered ("+2" for more), item count, total and "View order"; the
  whole card opens the order. The search and filters show only once the customer has an order, and the
  empty state reads "No orders yet" with a short line and a Start shopping button.
- The order page in My Account: the date under the title, the status as a badge, payment method and
  delivery state, the items with their photos (`partials.order-items` takes optional `$thumbnails`), the
  delivery address, method and tracking, then Buy again as the main action beside the order page and
  invoice links.

## 0.6.10 (2026-12-05)

### Fixed

- Checkout no longer fills the recipient name with the first part of the email ("arisman.henry") for an account made from an email alone (a sign-in code), and a name the shopper types at checkout now becomes the customer's name instead of being ignored. New `Customer::realName()` (null when the name is just the email's first part).

## 0.6.9 (2026-12-05)

Update with `composer update sunrice/commerce`; no assets, migration or template changes.

### Changed

- Shop search order (the default sort): after products whose title holds the whole query, products
  come by how many of its words their title holds, in any form (plural, synonym). "kursi" with
  `[['kursi', 'chair']]` lists the chairs before a table whose text only mentions chairs, and "Lighting"
  lists lamps before the storage products of a "Storage & Lighting" category.

## 0.6.8 (2026-12-05)

Update with `composer update sunrice/commerce`, then `php artisan commerce:publish-assets` (for
`commerce.css` and `commerce.js`) and `view:clear`; no migration. A theme that overrides
`partials.product-search-feedback` or `partials.products` should port the changes below.

### Changed

- Shop search (`ProductQuery::search()`, the listing's `?q=` and the live search) matches word by
  word, in any order: "teak sofa" finds the sofa in teak (before, only that exact phrase matched,
  so most two-word searches found nothing). Each word may be in the title or text, a SKU, a
  category, brand, tag or attribute term name (a parent category finds its children's products:
  "living room"), or an option label ("3-seater"). English plurals match their singular
  ("sofas" → "sofa"). Small words ("the", "for", "untuk") are skipped. New
  `Catalog\ProductSearch`.
- In the default order, products whose title holds what was typed come first.
- The live search answers after 350ms instead of 1s.

### Added

- `commerce.catalog.search_synonyms`: groups of words searched as one (`[['kursi', 'chair']]`), for a
  store whose shoppers search in another language than its product names.
- The live search lists the first matching products (photo, name, price) above the count:
  `partials.product-search-results`, `commerce.storefront.live_search_products` (default 4, up to 8; 0
  for none). The endpoint returns `html`, `suggestion` and `suggestion_message` too, and the form
  fires `commerce:search`. Screen readers hear only the count, through `[data-commerce-search-status]`.
- "Did you mean “sofa”?" when a search finds nothing (`ProductSearch::suggest()`: each word that
  matches nothing replaced by the closest product-title, term or synonym word, offered only when
  that finds products), in the live search and on the listing.
- `partials.empty` takes an optional `$suggestion` link (`.commerce-empty__suggestion`).

### Fixed

- A listing search with no results said "Try removing a filter" and offered "Clear filters" with
  no filter set. It now says "No products match “…”", suggests checking the spelling or a more
  general word, and offers Clear search (Clear filters when filters are set too).

## 0.6.7 (2026-12-05)

### Fixed

- Cart: "Your cart was updated." no longer leaves an empty band under the line when it goes. `commerce-line-notice-out` now fades the message and then folds it away (height, padding and margin to 0), so the line closes up smoothly. `--commerce-line-notice-done-fade: none` still keeps it.

## 0.6.6 (2026-12-05)

Update with `composer update sunrice/commerce`, then `php artisan commerce:publish-assets` (for
`commerce.css` and `commerce.js`) and `view:clear`; no migration.

### Added

- Product page reviews: the page shows only the newest approved reviews, as many as the new store
  setting Settings → Store → Catalog → Reviews → **Reviews shown on the product page**
  (`catalog.reviews_on_product`, 1–50, default 5; config default `commerce.defaults.catalog.reviews_on_product`),
  with no page links. The rating summary and breakdown still count them all, and the buyer's own
  review and the form are unchanged. **Reviews show** (`catalog.reviews_approval`) moved into the
  same Reviews group.
- With more reviews than that, "See all reviews (23)" / "Lihat semua ulasan (23)" under the list
  (`.commerce-reviews__all-link`, hook `data-commerce-reviews-all`). Without JavaScript it goes to the
  new reviews page `GET reviews/{product}` (route `commerce.reviews.index`, template `reviews`, body class `commerce-reviews-index`): every
  approved review, newest first, 10 a page with `?page=2` links, marked `noindex, follow` (the
  product page stays the reviews' page in search results); 404 for a product that is removed or not
  published in that language, and while the `reviews` module is off.
- All reviews dialog (pattern `reviews-dialog`, `commerce.storefront.reviews_dialog`, on by default;
  `data-commerce-disable="reviews-dialog"`): with `commerce.js` the link opens a native `<dialog>`
  (`partials.reviews-dialog` on `<x-commerce::dialog>`: focus kept inside, Escape and a backdrop tap
  close it, focus back to the link), full screen on phones and a centred panel from 600px. It loads
  the reviews 10 a page from `GET reviews/{product}/list?page=N` (route `commerce.reviews.list`, the
  HTML of `partials.reviews-page`), with Previous / Next and "Page 2 of 5" swapped in place, back
  at the top of the list with focus on it, `aria-busy` while loading; a failed request goes to that
  page of the reviews page. Hooks `data-commerce-reviews-dialog`, `data-commerce-reviews-dialog-content`,
  `data-commerce-reviews-list`, `data-commerce-reviews-page`; event `commerce:reviews`; tokens
  `--commerce-reviews-dialog-radius`, `--commerce-reviews-busy-opacity`.
- `partials.review`: one review's markup, shared by the product page, the reviews page and the dialog.
- Language keys `storefront.reviews.see_all`, `all`, `all_for`, `back`, `loading`, `page`, `pages`.

### Changed

- The product page no longer pages its reviews with `?reviews=2`. A published copy of
  `partials.reviews` keeps working and shows the newest reviews without page links (its
  `$reviews->links()` renders nothing), but has no "See all reviews" link: merge the package's
  partial to get it (`commerce:overrides`).

## 0.6.5 (2026-12-05)

Storefront fixes from a phone. Update with `composer update sunrice/commerce`, then
`php artisan commerce:publish-assets` (`commerce.css`, `commerce.js`) and `view:clear`; no migration.
A copied `product/buy-controls.blade.php` keeps 0.6.4's behaviour until it is merged
(`commerce:overrides`); the server's "Only N of … left." stays the fallback either way.

### Fixed

- Product page: the quantity's max counts what the cart already holds of the chosen variant. A shopper
  with some of a variant in the cart could pick the whole stock, and the add was then refused ("Only 6
  of Kala Lounge Chair (Ivory Bouclé) left.") with no warning on the page. The max is now what the add
  endpoint accepts: the per-order maximum or the stock left, less every cart line of the variant
  (`ProductView::inCart()`, `addMax()`, `addMin()`; once some are in the cart the least one add takes
  is one quantity step). The line under the quantity says "You have 2 in your bag · 4 more available"
  (`storefront.product.quantity_in_cart`), and when nothing more fits "You already have all 6 in your
  bag" (`storefront.product.quantity_all_in_cart`) with Add to cart off; with nothing in the cart it
  stays "Only N available" at the max. New on `[data-commerce-quantity-limit]`: `data-in-cart`,
  `data-variant`, `data-min`, `data-order-max`, `data-message-in-cart`, `data-message-all-in-cart`,
  `data-cart-state`; `commerce.js` writes `data-in-cart-count` and `data-remaining` there and marks a
  button it turned off with `data-commerce-cart-full`. Cache-safe: the in-cart quantities are rendered
  only on pages the full-page cache never keeps (a visitor with a cart gets a fresh page), then follow
  every `commerce:cart` event that lists the whole cart (the add response's cart, also on a refused
  add), so after an add the max and message update without a reload; a page restored from the
  back-forward cache asks the cart API again.
- Error toasts (and every other bottom toast) sit above the bottom navigation, buy bar or a theme's own
  bottom bar like the add-to-cart toast: the offset (`--commerce-sticky-space`,
  `--commerce-toast-bottom-offset`, the safe area; `max()`) is now in the `.commerce-toast` rule
  itself, with either `toast_position`. The `html:has(.commerce-bottom-nav) .commerce-toast:not(…)`
  rule is gone. Toasts showing at once stack (newest at the edge, older ones moved by
  `--commerce-toast-stack`, set by `commerce.js`) instead of covering each other.
- No sticky hover on phones: a tapped button kept its `:hover` colour, so after Add to cart the dark
  button turned grey (`#3a3a3a`) and looked disabled. Every `commerce.css` rule whose selector applies
  only on `:hover` is now inside `@media (hover: hover)`, in its old place; rules shared with a real
  state (`[aria-current]`) are split, `:is(:hover, :focus-within)` is unchanged. A frontend test keeps
  it that way; the convention is in [theming](docs/theming.md#hover-styles-only-where-there-is-hover).
  Themes overriding hover colours should wrap theirs the same way.

## 0.6.4 (2026-12-05)

### Added

- Product page: when the quantity reaches what one add can take (the stock left, or the per-order maximum), "Only N available" appears under the quantity, so a greyed-out + always comes with a reason. Hook `data-commerce-quantity-limit` (with its `data-message`) in `product/buy-controls.blade.php`, class `.commerce-add__limit`, language key `storefront.product.quantity_limit`. A copied `buy-controls` without the hook simply shows no message.

### Fixed

- Lightbox: a tap on the empty space around a photo closes it again. Since 0.6.3 each slide's image filled the whole slide (letterboxed with `object-fit: contain`), so the space beside a photo counted as the photo; the image is now only as large as the photo (`max-width`/`max-height: 100%`).

## 0.6.3 (2026-12-05)

Storefront fixes from testing a store on a phone. Update with `composer update sunrice/commerce`, then
`php artisan commerce:publish-assets` (for `commerce.css` and `commerce.js`) and `view:clear`; no
migration. A published copy of `partials.product-gallery` keeps working (the lightbox then changes
photo with its arrows and keys but doesn't swipe); merge it to get the track (`commerce:overrides`).

- The lightbox swipes as smoothly as the page's gallery. It is now a native scroll-snap track
  (`.commerce-gallery__lightbox-track`, `data-commerce-gallery-track`) with one slide per photo
  (`.commerce-gallery__lightbox-slide`, `data-commerce-gallery-lightbox-slide`, the full-size image,
  `loading="lazy"` and `decoding="async"`; the current photo and its neighbours load when shown), so a
  swipe is the browser's own scroll with momentum and one photo per flick, instead of a drag that
  swapped the image on release. It opens already on the tapped photo (no visible scroll); the counter
  and the page gallery follow the track as it scrolls; the arrows and arrow keys scroll it (smoothly
  unless the shopper prefers reduced motion); closing it returns focus and leaves the page gallery on
  the last photo viewed. `data-commerce-gallery-zoom` now marks the current slide's image. Removed:
  the drag code, `--commerce-lightbox-drag`, `.commerce-gallery__lightbox--dragging` and the
  lightbox's `touch-action: pan-y pinch-zoom` (the track has `pan-x pinch-zoom`).
- Fix: with `toast_position` `'bottom'` the add-to-cart and wishlist toasts sat one bar too high
  when a theme had its own bottom bar: `--commerce-toast-bottom-offset` was added on top of
  `--commerce-sticky-space`, which reserves room for the buy bar even while it is hidden. The toast now
  sits 16px above the tallest of the two and the safe area (`max()`); the offset is the height of the
  theme's own bottom bar. New `--commerce-toast-radius` (default `var(--commerce-radius)`) rounds
  the bottom toast.
- The compare icon (`partials.icon`, `compare`) is now two opposite arrows; the old lines read as
  "†↓" on phones.

## 0.6.2 (2026-12-05)

Cart page fixes from testing a store on a phone. Update with `composer update sunrice/commerce`, then
`php artisan commerce:publish-assets` (for `commerce.css` and `commerce.js`) and `view:clear`; no
migration. Published copies of `partials.cart`, `cart.line`, `cart.vouchers` and
`partials.checkout-vouchers` keep working (the cart then reloads as before); merge them to get the
changes (`commerce:overrides`).

- The cart page no longer reloads and jumps when a line's quantity changes. − and +, a typed number
  and Remove are saved in the background and the server's lines and order summary are swapped in
  place: the page keeps its scroll position and address, the line's message shows under it as
  before, and the header count follows. On a touch screen the line's message takes focus (no
  keyboard), with a mouse or keyboard the line's quantity; after Remove, the next line's Remove and a
  toast. Changes made while one is saving wait their turn (the latest per line); a network error,
  419 or 5xx posts the form as before. New pattern switch `commerce.storefront.cart_in_place`
  (`cart-in-place`, on by default; `data-commerce-disable="cart-in-place"`).
  `PATCH`/`DELETE cart/items/{id}` answer JSON requests with `lines` (the new partial `cart.lines`,
  inside `[data-commerce-cart-lines]`), `summary`, `line`, `message`, `error`, `items`, `cart`, and
  `empty` (the whole cart) once the last line goes; without JSON they redirect exactly as before. New
  hooks `data-commerce-cart-lines`, `data-commerce-cart-quantity`, `data-commerce-cart-items`, the
  `commerce:cart-page` event and `--commerce-cart-busy-opacity`.
- Fix: on phones a cart line with a message redefined the row's `grid-template-areas` in a
  `tr:has(…)` rule that outranked a theme's own `.commerce-cart__lines tr` areas, so a theme's phone
  layout was scrambled on just those lines. The message now takes a full-width automatic row
  (`grid-column: 1 / -1`) under any layout; a theme can still give it a `notice` area. A theme that
  repeated Commerce's `:has()` selector to win can drop it.
- "Code … applied." and "Code removed." now show under the voucher field in the cart and at
  checkout, as a small success line with a check icon (`partials.voucher-status`,
  `.commerce-voucher-status`, `--commerce-voucher-success`), and stay a live region
  (`role="status"`). Before they were only announced to screen readers.
- The lightbox's "2 / 5" counter is a small pill at the bottom centre and sets all of its own
  position and size, so a theme rule that places the stage counter can no longer stretch it over the
  photo. The backdrop is darker (`--commerce-lightbox-backdrop`, `rgb(0 0 0 / .92)`) so the page
  behind doesn't show through.

## 0.6.1 (2026-12-05)

Storefront fixes and polish from testing a store on phones. Update with
`composer update sunrice/commerce`, then `php artisan commerce:publish-assets` (for `commerce.css` and
`commerce.js`) and `view:clear`; no migration. Published copies of `partials.stock`,
`partials.variant-picker`, `product.buy-controls`, `partials.product-gallery`, `partials.toast` and
`partials.cart-line-messages` keep working; merge them to get the changes (`commerce:overrides`).

- Fix: a variant with few left showed "In stock". Each picker row (`ProductView::$variants`) now
  carries `stock_message` and `low_stock`, worked out like a simple product's line (`catalog.show_stock`
  and the variant's own low-stock threshold; no count when Show stock is `never`). `partials.stock`
  shows the selected variant's line, and the picker and `commerce.js` swap it on variant change
  (`aria-live` kept). A low count adds `commerce-stock--low` next to the status modifier, for simple
  products too; it keeps the in-stock colour unless a theme sets `--commerce-stock-low`.
- Fix: the product page's quantity could go above the stock left. Its `max` is now what one add can
  take: the per-order maximum, lowered to the stock left when stock is tracked without backorders
  (a bundle: `Bundles::available()`), from the new `ProductViewFactory::orderMax()` and
  `ProductView::orderMax()`. Picker rows carry it as `max` (`max_qty` is unchanged); on variant change
  the picker and `commerce.js` update it, and the stepper clamps the value and re-checks − and +
  whenever the input's `min` or `max` changes (the buy bar's copy too).
- Fix: changing a cart line's quantity on a phone opened the keyboard. Back on the cart after a
  change, a touch screen (`pointer: coarse`) now focuses the line's message (`tabindex="-1"` in
  `partials.cart-line-messages`) instead of the number input, so it is still read out; mouse and
  keyboard users keep focus on the quantity. In the cart drawer a disabled + hands focus to −
  rather than the quantity on touch screens. − and + never move focus into the input, and tapping
  the field still lets the shopper type.
- The gallery lightbox changes photo on a horizontal touch swipe of 40px or more: the photo follows
  the finger (not with reduced motion; `--commerce-lightbox-drag`,
  `.commerce-gallery__lightbox--dragging`) and vertical gestures and pinch zoom stay the browser's
  (`touch-action: pan-y pinch-zoom`). It shows a "2 / 4" counter of its own
  (`.commerce-gallery__counter--lightbox` in `partials.product-gallery`, with the gallery counter
  switch, `--commerce-lightbox-counter-*`); every `data-commerce-gallery-current` in a gallery is
  kept current.
- New `commerce.storefront.toast_position`: `'top'` (default, as before) or `'bottom'`, which puts the
  add-to-cart and wishlist toasts just above the bottom navigation or buy bar
  (`.commerce-toast--bottom`, `--commerce-sticky-space`). A theme with its own bottom bar adds its
  height with `--commerce-toast-bottom-offset`. A toast with an action (View cart, View wishlist)
  now opens it when tapped anywhere in the box: the link stretches over the toast and stays its only
  focusable element.
- On phones a cart line's message gets its own full-width row under the line, as a small band
  (`--commerce-line-notice-bg`), instead of squeezing under the stepper. The "updated" confirmation
  fades out after `--commerce-line-notice-done-delay` (4s; without the fade with reduced motion,
  `--commerce-line-notice-done-fade: none` keeps it); limits and refusals stay.
- Fix: the listing filters showed an empty accordion for a facet with no terms (sizes in a category
  where no product has a size). `partials.filters` now leaves out a term facet without options;
  price and availability are unchanged.

## 0.6.0 (2026-12-04)

**Commerce is the engine; its storefront UI is optional.** 0.6 moves the KAIN theme out to
[sunrice-commerce-starter](https://github.com/Digital-Citra-Kreatif/sunrice-commerce-starter)
(`commerce:starter kain`), gives every storefront pattern a switch and a documented way to restyle
or replace it, and adds an optional mega menu, clean filter addresses, the bottom navigation, a
richer buy bar and cart drawer, free-shipping progress, store vouchers on product pages,
accessible form errors and template override tracking (`commerce:overrides`). It works with
`sunrice/account` 0.2 and 0.3.

**Upgrading from 0.5**: `composer require sunrice/commerce:^0.6 -W`, then `php artisan migrate`
(adds `commerce_term_slugs`), `commerce:publish-assets`, `sunrice:sync-permissions`,
`commerce:seed-roles` and `view:clear`. Scripts that ran `commerce:install --starter` run
`commerce:starter kain` from the starter package instead. Run `commerce:overrides` to find
published templates to merge. See [Upgrading from 0.5](docs/upgrading.md#upgrading-from-05) for
the removed and renamed hooks and the Account 0.3 sign-in error key.

- Allow `sunrice/account` 0.3 (`^0.2.2 || ^0.3`). Account 0.3 reports a refused sign-in under an
  `auth` error key instead of `email`; Commerce doesn't read it, and CI tests both 0.2 and 0.3. See
  [Account 0.3 sign-in errors](docs/upgrading.md#account-03-sign-in-errors).
- `commerce:starter --list`, and `commerce:starter kain` or `sela` while that starter isn't
  installed, now say both KAIN and Sela are in `digital-citra-kreatif/sunrice-commerce-starter` and
  link its install steps (it used to name Sela only).
- Installation docs checked on a fresh Laravel 13 app with and without the starter: the admin user
  (`sunrice:make-admin`), the welcome route, the starter's Git repository, `KAIN_STOREFRONT` and
  the demo's prerequisites, and an [Upgrading from 0.5](docs/upgrading.md#upgrading-from-05) guide.

- Fix three storefront CSS bugs a theme had to work around. The mega menu's phone backdrop now goes
  inside `.commerce-mega`, next to the drawer, so its `calc(var(--commerce-mega-z) + 5)` is valid
  (it was `z-index: auto` on `<body>`, where the token isn't set) and it stays under the drawer in a
  sticky header's stacking context; `panel()` in `commerce.js` takes an optional backdrop parent.
  The phone bottom sheet (`.commerce-dialog.commerce-dialog--sheet`) now wins over a dialog's own
  width, so the wishlist share sheet is full width instead of 24px short. Every Commerce `<dialog>`
  sets `margin: auto` itself (`dialog:where([class*="commerce-"])`, below any class), so a host with
  Tailwind's preflight no longer gets dialogs pinned to the top left. Republish `commerce.css` and
  `commerce.js`; a theme can drop its `.commerce-mega__backdrop` z-index, a header lift while the
  drawer is open, a `.commerce-dialog--sheet` width and a `:where(dialog) { margin: auto }` rule.
- Clear, accessible form errors by default in every storefront form, so themes no longer need to
  add them. `partials.field-error` gives each message a stable id (`commerce_field_error_id()`) and
  `data-commerce-field-error`, and inputs get `aria-invalid` and `aria-describedby` from the new
  `commerce_field_error_attributes()` helper, rendered by the server. New tokens
  `--commerce-error`, `--commerce-error-bg`, `--commerce-error-ring` and `--commerce-error-icon`
  style `.commerce-field__error` (regular weight, an icon, under the field), `.commerce-message--error`
  and invalid inputs (error border and a soft ring); `--commerce-focus-ring` and
  `--commerce-focus-offset` are one `:focus-visible` ring for inputs, filters and buttons. Field
  messages no longer have `role="alert"`: after a failed submit `commerce.js` focuses the first
  invalid field, in the address dialog too (rather than its heading). Friendlier validation
  wording in English and Indonesian (`commerce::validation.fields` and `.rules`), including the
  region `required_if` messages. On phones the checkout address dialog fills the screen. Field
  errors now use `--commerce-error` instead of `--commerce-accent`, and Account's
  `--account-danger` follows it. See [Form errors](docs/theming.md#form-errors).
- One [shared drawer](docs/theming.md#shared-drawer) for the menu, filter and cart drawers and the
  dialogs: one `--commerce-backdrop` token (plus `--commerce-drawer-width`, `-duration` and
  `-shadow`), Escape and backdrop-tap close, focus in and back, scroll lock, a side option
  (`storefront.mini_cart_drawer_side`, `storefront.filters.drawer_side`, `data-commerce-drawer-side="left"`) and reduced motion. A theme's menu
  drawer now dims the page. Fix a menu backdrop that a header with `backdrop-filter` shrank to the
  header (it now goes on `<body>`), and a drawer that was still hidden when it took focus, so focus
  stayed on its button and Escape did nothing.

- Write down the storefront principle: Commerce is the engine, and every UI pattern it ships can be
  turned off, restyled, rearranged or replaced. [The architecture](docs/storefront-architecture.md#commerce-is-the-engine-its-ui-patterns-are-optional)
  and `AGENTS.md` now carry a checklist new storefront UI must pass, and
  [theming.md](docs/theming.md#storefront-ui-patterns) audits every pattern Commerce ships.
- Add a `commerce.storefront.*` switch for each storefront UI pattern: `buy_bar`,
  `mini_cart_drawer`, `filter_drawer`, `live_filters`, `gallery_lightbox`, `add_toast`,
  `live_search` and `quantity_stepper`, next to `bottom_nav.enabled` and `gallery_counter`. Off
  means no markup, no `commerce.js` work and no reserved space. `data-commerce-disable="buy-bar …"`
  on `<body>` or any element turns them off on part of a page, and `<x-commerce::mini-cart
  :drawer="false">` sends one bag link straight to the cart page. `Storefront\Patterns` lists them.
- `storefront.bottom_nav.enabled` set to `false` now stops `<x-commerce::bottom-nav>` rendering
  anywhere, not only in Commerce's minimal layout.
- The toast and the quantity stepper buttons are Blade markup now (`partials.toast`,
  `partials.stepper-button`) that `commerce.js` clones or wires. Add the `commerce:toast` event
  (cancel it to show your own toast) and `commerce:listing` (after a live listing update). The
  filter drawer styles now need `.commerce-listing--drawer` on the listing as well as `html.js`. See
  [Build your own](docs/theming.md#build-your-own) and [upgrading](docs/upgrading.md#storefront-ui-switches).
- Set the star colour once for every rating: `--commerce-review-star` and the new
  `--commerce-review-star-empty` are declared at `:where(:root)` in `commerce.css`, and product
  cards and the product heading read the token too, instead of a fixed `#e0a800` (cards' stars are
  now the reviews' `#956300`, which reaches 3:1 contrast on white). Empty stars are wrapped in
  `.commerce-rating__empty`. A theme that set the token on `.commerce-reviews` keeps working there;
  set it on `:root` to reach the cards. See [Theming](docs/theming.md).
- Add `<x-commerce::mega-menu>`, an optional category menu for theme headers: a row of top items
  with panels of columns (images, counts, "Shop all", a featured block) on wide screens and a
  drawer on phones. Panels open on hover after a short delay, on click and from the keyboard (arrow
  keys, Home, End, Escape), one at a time, and work without JavaScript. The data comes from the new
  `Storefront\MegaMenu` service: product categories or a CMS menu, with roots, exclusions, depth,
  per-column limits, ordering, empty-category hiding, product counts and images, cached per
  language, plus `modifyQueryUsing()`, `modifyTreeUsing()` and a `modifier` class. Pass `items` to
  render a tree from your own query. Configure it in `commerce.storefront.mega_menu` (its
  `enabled` key is the `mega-menu` pattern switch; `data-commerce-disable="mega-menu"` turns it off
  on part of a page; the phone drawer is the shared drawer), restyle it
  with `--commerce-mega-*` tokens and `commerce-mega__*` classes, and copy any of its five partials.
  `<x-commerce::mega-menu.panel>` renders one panel. `ProductQuery::entryIds()` returns the
  matching products' entry ids as a subquery. See
  [Blade components](docs/blade-components.md#commercemega-menu) and
  [theming](docs/theming.md#mega-menu).
- Clean listing filter addresses: `?brand=acme,nusa&color=oak,walnut&in_stock=1` instead of
  `?brand[]=14&attr[colors][]=18&in_stock=1`. Terms by slug in the visitor's language, attribute
  filters named after their taxonomy (`colors` → `color`), each filter once with its values sorted
  and comma-joined, in a fixed order. One class, `Catalog\FilterUrls` (with `Catalog\FilterState`),
  reads and writes them for the filter form, `commerce.js`, the chips, page links, the sort, the
  grid and table views, `ProductQuery::fromRequest()` (and the new `ProductQuery::fromState()`), the
  product search count API (which now also reads the filters), the term pages and the page cache.
  Old addresses, ids, other languages' slugs and a term's former slugs (kept in the new
  `commerce_term_slugs` table) still read and 301 to the clean address on GET, keeping `utm_*` and
  other parameters. Combinations of filters are `noindex, follow`. Configure it under
  `commerce.catalog.filter_urls` (`slugs`, `separator`, `params`, `redirect`, `noindex_from`,
  `indexable`) and adjust it with `FilterUrls::customize()`. See
  [Filter addresses](docs/catalog.md#filter-addresses). Templates changed: `partials/filters`,
  `partials/filter-option`, `partials/active-filters`, `partials/listing`, and `commerce.js`. See
  [Upgrading](docs/upgrading.md#clean-filter-addresses).
- Fix the full-page cache serving the unfiltered listing for filtered, sorted or table-view
  addresses: the filter parameters and `view` now tell kept pages apart.

- Add opt-in road-distance shipping with a per-kilometer price, optional base and minimum fees,
  and an optional maximum delivery distance per method. Commerce supports Google Routes or a
  host-bound route distance provider. See [Road distance shipping](docs/shipping.md#road-distance-shipping).
- Add optional browser location autofill for editable delivery addresses, backed by a configurable
  Pelias resolver and a reusable reverse geocoder contract. See [Use my location](docs/checkout.md#use-my-location).

**Breaking (0.6)**: Commerce no longer bundles the KAIN starter theme. `resources/views/starter`,
the `commerce-starter` publish tag, `Templates::starter()`, `StarterStoreSeeder` (with
`Starter\Artwork` and `Starter\Catalog`), the site-shell rules of `commerce.css` and the
starter-only `storefront.theme.*` strings are gone. KAIN now lives in
[sunrice-commerce-starter](https://github.com/Digital-Citra-Kreatif/sunrice-commerce-starter) and
installs with `php artisan commerce:starter kain`. Its starter package needs a Commerce constraint
that allows 0.6. `commerce:install --starter` now stops before installing anything and explains the
move, and `--demo` always seeds Commerce's own demo store. Published copies keep working. See
[Upgrading](docs/upgrading.md#the-bundled-starter-theme-moved-out).

- Add `php artisan commerce:overrides` (with `--json`, `--strict` and `--mark`): it lists the app's
  copies of Commerce templates and flags those the package changed since they were copied.
  Publishing now records each copied file's hash and the Commerce version in
  `resources/commerce-overrides.json`; commit it with the templates. See
  [tracking copied templates](docs/theming.md#tracking-copied-templates).
- Add [docs/theming.md](docs/theming.md): the override ladder with a whole-store skin example, every
  `--commerce-*` design token, the stable and internal CSS classes, every `data-commerce-*` hook and
  `commerce:*` event, and the hooks a copied template must keep. Document the
  `checkout-contact-fields`, `collection-button`, `filter-option`, `filter-tree` and
  `product-search-feedback` partials.
- Add `<x-commerce::product-gallery>` and `<x-commerce::product-card>` so a theme can place the
  gallery and a single card without copying templates, and `Catalog\ProductGallery::forEntry()`
  (the photo list the product page uses).
- `commerce.css` uses `--commerce-bg` instead of a fixed white for inputs, secondary buttons, the
  drawers, dialogs and variant values, so a skin's background colour reaches them. The default look
  is unchanged.
- Make the listing filters better for every store, from what Furnishop built on top of Commerce:
  every section is a `<details>` accordion (Availability too) and the first few open
  (`commerce.storefront.filters.open_sections`, the component's `open`), with any in use; open
  sections are remembered across updates and pages; on wide screens a change applies at once and
  Apply hides (`commerce.storefront.filters.instant`, `instant`); the column has no heading and
  never scrolls sideways (`overflow-x: hidden`, `overscroll-behavior: contain`); swatches take one
  column in a narrow sidebar; short attribute sets (sizes, seats) are compact one-line chips with
  a small count, filled with a check when selected (`--commerce-filter-chip-radius`), and longer
  sets a checkbox list. Apply reads "Apply". On phones the drawer has Clear all and "Show 12 products", counted
  before applying, and closes when nothing changed; it slides from the right or left
  (`commerce.storefront.filters.drawer_side`). The sort moved to the listing toolbar, joined to the
  filter form, so it no longer reloads the page; the Filters button shows the number in use and
  stays in sync. Add content between `<x-commerce::product-filter>`'s tags, the `filters.start`
  and `filters.end` slots, the component's `sort` attribute, the `data-commerce-filter-section`,
  `data-commerce-sort` and related hooks, and the `--commerce-filters-width` and
  `--commerce-filters-drawer-width` tokens. Commerce's store layout and `commerce.js` now set
  `html.js`. See [Blade components](docs/blade-components.md#commerceproduct-filter) and
  [Upgrading](docs/upgrading.md#filter-panel-defaults-06).
- Add `<x-commerce::bottom-nav>`, a mobile shopping bar with Home, Shop, Saved, Bag (with the live
  cart count) and Account. Its items are configurable (`commerce.storefront.bottom_nav.items`), it
  follows the wishlist, cart and accounts features and it reserves the bottom of the page, safe area
  included. Commerce's store layout renders it (`commerce.storefront.bottom_nav.enabled`). See
  [Blade components](docs/blade-components.md#commercebottom-nav).
- Show one sticky bar at a time: on a product page the buy bar replaces the bottom navigation once
  the buy form has scrolled up past the screen, and the navigation returns when the form is back. The page keeps
  `--commerce-sticky-space` clear, so nothing jumps. Add `html[data-commerce-sticky]`, the
  `commerce:sticky-bar` event and the `product.buy_bar` slot for content in the bar. See
  [Bottom navigation and the buy bar](docs/templates.md#bottom-navigation-and-the-buy-bar).
- Show the product in the sticky buy bar on wider screens: a small photo (the selected variant's
  own when it has one), the title, the chosen variant ("Choose options" while one is open) and the
  live price on the left, the quantity and add button on the right, lined up with the page
  container. It follows the variant picker with no extra requests; while an option is still open its
  button leads to the picker. Phones keep the compact bar. The bar is quieter: a light stepper
  border and a sentence-case button, set by `--commerce-buy-bar-*` tokens. Add
  `partials/buy-bar.blade.php`, `ProductView::thumbnails()` and `ProductView::variantImages()`. See
  [The product summary in the buy bar](docs/templates.md#the-product-summary-in-the-buy-bar).
- Fix the buy bar staying up (and the bottom navigation hidden) after a scroll that jumps over the
  buy form, such as tapping the status bar to go to the top: the bar now follows the form's position.
- Add a "2 / 5" photo counter to the product gallery (`commerce.storefront.gallery_counter`), the
  `commerce:gallery` event (`index`, `count`) and the `product.gallery_stage` slot.
- Let product cards show "From {lowest price}" for products whose variants cost different amounts
  (`commerce.storefront.card_price`: `from`, `range` or `null` for the store setting), add
  `price-display` to `<x-commerce::price>` and `$priceDisplay` to `partials.price`, and add
  `ProductView::priceLabel()`. The default still shows the range. The Indonesian text is now
  "Mulai dari :price".
- Tidy the wishlist share block: a quiet **Share** action and a **Shared** state now sit in the
  wishlist header, and the link, privacy note, **Copy link** (with "Copied" feedback), the device share
  sheet and **Stop sharing** (with a confirm step) open in a share dialog that becomes a bottom sheet
  on phones. Without JavaScript the link still shows in the page. The share route answers JSON
  requests with `shared`, `url` and `message`. Add the `commerce-dialog--sheet` dialog class, the
  `share` and `link` icons and the `wishlist.share_action`, `share_title`, `shared_status`,
  `copy_link`, `link_copied`, `share_via`, `stop_confirm`, `keep_sharing` and `share_failed`
  strings. See [Wishlist sharing](docs/templates.md#wishlist-sharing).
- Fix copy buttons on plain http: `navigator.clipboard` needs a secure context, so the wishlist
  link, the payment amount and account number buttons and the voucher code button now fall back to
  `execCommand('copy')`, and when that fails too they select the text and say "Press Ctrl+C to
  copy." (⌘C on Apple devices; `commerce::payments.copy_manual`).
- Make the close control of `<x-commerce::dialog>` (size guide, product information popups, the
  wishlist share dialog) an icon-only X: `.commerce-dialog__close` with `aria-label` "Close"/"Tutup", a 44px tap target
  (`--commerce-dialog-close-size`), no border, and a focus ring only on keyboard focus. It no longer
  has the `commerce-button commerce-button--secondary` classes, so move theme rules that targeted
  those to `.commerce-dialog__close`. Escape and backdrop clicks still close the dialog.
- Hide table columns that are empty in every row in size guides and product information
  (`Catalog\HtmlTables::withoutEmptyColumns()`).
- Voucher answers on the cart page show in the order summary, not as a page-top banner. The cart's
  summary gets a voucher block again (`cart.vouchers`, `commerce.storefront.cart_vouchers`, on by
  default): applied codes are chips with what they take off and a remove button, a refused code
  ("not found", minimum not met, expired) is an error under the field tied to it with
  `aria-describedby`, and "Code … applied." goes to a live region. The forms work without
  JavaScript (the answer comes back in the session as `voucherError`, `voucherMessage` and
  `voucherCode`, not `commerce.success` / `commerce.error`); with `commerce.js` they post in the
  background and the summary (`data-commerce-summary`) is swapped. The checkout's voucher block
  shows the same chips, amounts and live region. Page-top messages stay for everything else.
- Add `<x-commerce::free-shipping-progress>`: "Add Rp… more for free shipping" over a thin bar,
  then "You qualify for free shipping", from the store's own rules (free shipping methods with a
  minimum subtotal and free-shipping vouchers the shopper can use, `Shipping\FreeShippingProgress`),
  the lowest goal within reach. Regions are named only when that rule is limited to them. It shows
  in the cart's order summary (new `cart.summary_before_totals` slot) and the mini-cart drawer by
  default, and in the checkout summary and the product page's sticky buy bar as options
  (`commerce.storefront.free_shipping_progress`).
  The cart JSON and `commerce:cart-updated` carry `free_shipping`, and `commerce.js` keeps the bar
  current. New tokens `--commerce-progress-track`, `--commerce-progress-fill`,
  `--commerce-progress-height`. See [Blade components](docs/blade-components.md#commercefree-shipping-progress).
- Cart and drawer lines show their price before order discounts: a voucher is a row of the totals,
  and a line is struck through only for a product's own sale. Order discounts are still spread over
  the lines for tax and accounting (`total` in the cart JSON); new `line_price` and
  `regular_line_price` fields carry the displayed price.
- Redesign the mini-cart drawer's lines: a square thumbnail (the variant's photo), the product name
  on up to two lines with the variant on its own muted line, a quantity stepper and Remove (saved
  through the cart API), and the price on the right; the photo and name link to the product with
  that variant. The header reads "Cart (3)" with an icon-only close button, and the footer has the
  subtotal, discounts, free-shipping progress and Checkout / View cart. The cart JSON adds
  `product_title`, `variant_title`, `details` and `image` to each line, and `url` chooses the
  variant. New token `--commerce-drawer-thumb`.
- The drawer's lines and totals are rendered on the server from new partials
  (`partials/mini-cart-lines`, `partials/mini-cart-line`, `partials/mini-cart-summary`): the cart
  API returns them as `drawer.body` and `drawer.summary` with `?drawer=1`, and `commerce.js` swaps
  them in instead of building markup. Copy `partials/mini-cart-line` to change a line. The
  quantity stepper and Remove are forms that also work without JavaScript (`step` on the cart's
  update route). The drawer's `data-label-*` attributes, `data-commerce-drawer-more`,
  `data-commerce-drawer-totals` and `data-commerce-drawer-free-shipping` are gone; the footer has
  `data-commerce-drawer-summary`.
- Messages about one cart line show on that line, under its quantity, instead of a page-top banner
  that didn't say which product: "Only 2 of Kaos Kopi (M) left.", "You can buy up to 3 of … per order."
  (new `availability.max_per_order` string), a refused quantity, a sale's limit, a new price. More
  than the line can hold sets the most it can, the stepper's `max` is that limit and + is disabled
  there. The quantity points at the message with `aria-describedby`; the drawer announces it in a live
  region. Lines that had to leave the cart are listed above the lines, by name. The cart's update
  route flashes `commerce.line` (`Cart\LineFeedback`) and redirects to `#cart-line-{id}`; the cart
  API's update adds `line`. New `Cart\Actions\SetCartItemQuantity`, `CartView::lineMax()`,
  `lineMessages()`, `removedLineNotices()` and `pageNotices()`, `CartException::$details`, the `alert`
  icon, the `--commerce-line-notice-color` and `--commerce-line-notice-error` tokens, and the
  `partials/cart-line-messages` and `partials/cart-removed-lines` templates.
- Templates changed: `cart/summary`, `cart/line`, `partials/cart`, `partials/checkout-vouchers`,
  `partials/checkout-summary`, `partials/mini-cart`; new `cart/vouchers`,
  `partials/free-shipping-progress`, `partials/cart-free-shipping`, `partials/mini-cart-lines`,
  `partials/mini-cart-line`, `partials/mini-cart-summary`.
- Write down the rule for new storefront work in
  [the storefront architecture](docs/storefront-architecture.md#the-rule-for-new-work).
- Templates changed: `layouts/store`, `partials/price`, `partials/product-card`,
  `partials/product-gallery`, `partials/buy`, `partials/icon`, `components/dialog`, `wishlist`,
  `partials/wishlist-share`, `partials/order-payment`, `payments/bank-transfer`; new
  `partials/bottom-nav`.
- Add store vouchers: `<x-commerce::vouchers>` lists the vouchers a shopper can use on a product
  as compact badges ("Diskon Rp10RB", "Gratis Ongkir Min. Rp100RB") that open a details dialog
  with terms, minimum spend, expiry and a copy-code button. Vouchers opt in with **Show on product
  pages** and get shopper-facing **Terms** (`php artisan migrate`). Product pages show them in the
  new `product.after_price` slot (`commerce.storefront.vouchers_slot`); product cards can show them
  too (Settings → Catalog → **Show store vouchers**, off for cards by default). Eligibility follows
  the voucher's dates, uses, targets, sale exclusion, customer rule and per-customer limit; the
  list is cached and cleared with the full-page cache when a listed voucher changes. Adds
  `commerce_money_compact()` / `MoneyFormatter::compact()`. Templates changed: `partials/buy`,
  `partials/product-card`; new `partials/vouchers`, `partials/product-vouchers`. See
  [Store vouchers](docs/pricing.md#store-vouchers-on-product-pages).

## 0.5.0 (2026-12-02)

**Upgrading from 0.4**: customer accounts move to `sunrice/account` (^0.2.2) and guest checkout is
gone. Before `composer update`, remove `HasOneTimePasswords` from the user model and any
`StaffUserResource` registration. Then run
`composer require sunrice/commerce:^0.5 -W`, add `AccountPlugin` and `AccountUserResource` to the
panel provider, and run `php artisan route:clear`, `php artisan account:install`,
`php artisan migrate` (customer profile handoff, product information fields),
`php artisan commerce:publish-assets`, `php artisan sunrice:sync-permissions` and
`php artisan commerce:seed-roles`. Set up sign-in again in **Settings → Accounts**, because the old
Settings → Store → Accounts values aren't carried over. If you published storefront templates,
delete your copies of the account sign-in templates (`account/login`, `register`, `code`…,
`checkout-access`, `track-order`) and compare the rest with the package's. See
[Upgrading](docs/upgrading.md#customer-accounts-on-sunriceaccount).

- Add ordered product information blocks and let merchants present the existing size guide as a
  popup. See [the editor and storefront integration](docs/catalog.md#product-information).
- Give fresh stores an explicit signup form through the Accounts store portal while preserving
  merchant-enabled sign-in methods. Existing stores can opt in through
  [the storefront signup policy](docs/accounts.md#storefront-signup).
- Add `commerce:starter` to list and run importers registered by installed starter packages.
  See [Starter packages](docs/commands.md#commercestarter) for the CLI and registration API.
- **Security fixes** (from an audit of the store, `COM-001`–`COM-017`):
  - **Payments**: paying for an order locks the payment and the order and works the total out again from the order's own figures, so fees and unique codes don't add up over retries; an open payment with the same method is reused. A provider's result in another currency than the payment's is refused (`PaymentResult::paid(..., currency: ...)`, noted on the timeline). More money on an order already paid in full (or paid in full and refunded, or refunded and closed) dispatches the new `PaymentOverpaid` event instead of another `OrderPaid`; a deposit order whose deposit was partly refunded still gets `OrderPaid` when its balance is paid, and an order is only settled once its payments reach its total (its payment status then says it was partly refunded, when it was).
  - **Refunds**: quantities of the same line are added up before they're checked, each payment is refunded at most what it took, and the provider is asked outside database locks. While it's asked the refund is pending and another refund of the order waits. One left pending (the request died first) can be settled on the order page after 15 minutes (`RecordRefund::settle()`, `POST orders/{order}/refunds/{refund}/settle`): staff check with the provider and record it as made or not; if the provider answers after all, its answer is noted on the timeline. The order page and `commerce_get_order` show each refund's status. A refund through several providers that fails part way records what was refunded and still dispatches `OrderRefunded`.
  - **Orders**: editing an order, marking it paid, quotes, shipments, cancelling and payment confirmations lock what they change and check it again inside the lock. Editing an order's items cancels its open gateway payments. Delivered and cancelled shipments can't be changed, and cancelling a shipment puts its quantities back. A manual discount, and a manual order's shipping cost below the cheapest rate the store quotes for its address, need `commerce.orders.override-prices` (`StaffPricing::calculate(..., keptShipping:, keptDiscount:)`, `CreateManualOrder::handle(..., pricesAllowed:)`). A staff-made order shows in a customer's My Account only once their email is verified.
  - **Accounts**: an unverified account can't claim an existing customer record (nor its orders, cart, wishlist or addresses); a verified one claims a record with the same email that has no account or whose account was deleted. Addresses, points and cart points need a verified email (`sunrice.account.verified`). Staff can't send a password reset, mark verified or change roles of staff accounts from Shop → Customers.
  - **Admin and MCP**: `AdminOrderScopes` reads the panel's guard and shows nothing when no one is signed in; returns and every MCP order, confirmation and customer tool follow it. The email preview uses a sample order, not a real one.
  - **Webhooks**: endpoints must be on port 443 or one from 1024 up; IPv4-mapped IPv6, carrier-grade NAT, `0.0.0.0/8` and trailing-dot hosts are refused; a delivery connects to the address that was checked (`EndpointUrl::inspect()`, `resolveUsing()` for tests); errors stored on deliveries carry no transport details. Calls from payment providers are kept `commerce.webhooks.keep_calls_days` (90) days, unverified unmatched ones a day.
  - **Marketing and content**: campaign bodies are sanitised after their tags are filled in, button links are checked after it too (no `//` links), and the full-size preview is a sandboxed frame. Brand websites must be `http(s)` links. Payment proofs are sent with a sandboxing Content-Security-Policy, PDFs as attachments.
  - **Limits**: cart, wishlist, compare, account and payment-return writes share `commerce-cart`, now 120 a minute per shopper (account, else session) and IP with 600 a minute per IP; vouchers 20 a minute and confirmations 30 an hour per IP on top of their own limits. See [Rate limits](docs/checkout.md#rate-limits-and-spam-protection).
  - **Data**: flash-sale limits count a sale's quantities across a cart's lines and are checked again under lock; voucher state is checked again under lock; stock events (`StockChanged`, `StockLow`, `StockOut`, `StockBackIn`) fire after the transaction commits. Checkout's extra fields are limited to those configured and sanitised. Anonymising a customer also clears confirmations (and their proof files), checkout data, gift-card recipients and download logs; partly refunded gift-card lines disable their cards (`GiftCards::disableForItem()`).
  - **Digital downloads** need a private disk (a public one is refused when uploading); files a web server might run (`.php`, `.phtml`, `.jsp`, `.asp` …) are refused, and filenames are cleaned for the download's headers.
  - Guest cart and wishlist cookies follow `session.secure`; CI workflows pin their actions to commits.
- Keep the `BooksShipments` and `BookingResult` shipping APIs used by Biteship 0.3.
- Install the basic demo store when region import is skipped on a fresh app.
- Carry existing Commerce profile data into Accounts, honor recorded marketing opt-outs, and keep
  Shop → Customers edits and store email unsubscribes in sync with the account profile.

- **Breaking: customer accounts are built on `sunrice/account`, and guest checkout is gone.**
  Set up the Accounts settings after updating. The upgrade carries forward customer profile data
  as described in [Upgrading](docs/upgrading.md#customer-accounts-on-sunriceaccount).

  **What an app must do**

  1. Before updating Composer, remove the `HasOneTimePasswords` trait and its import from the user
     model if they were added for Commerce, and remove any reference to the old Users resource.
     Commerce requires `sunrice/account` (^0.2.2). See [Upgrading](docs/upgrading.md#customer-accounts-on-sunriceaccount)
     for the dependency update.
  2. In the panel provider, add the account plugin before commerce and use its Users screen
     (`Sunrice\Commerce\Admin\StaffUserResource` is removed):

     ```php
     $panel->userResource(\Sunrice\Account\Admin\AccountUserResource::class)
         ->plugin(CmsPlugin::make())->plugin(AccountPlugin::make())->plugin(CommercePlugin::make());
     ```

     `CommercePlugin::requires()` now includes the account plugin.
  3. Run `php artisan migrate` and `php artisan account:install`.
  4. Set up sign-in in **Settings → Accounts** (the account package's): registration, email
     verification, the emailed code (on by default), Google, the default roles of new accounts
     and the account emails.

  **Accounts (1)**

  - Removed from commerce, now the account package's: the sign-in, registration, forgot and reset
    password, emailed-code and Google controllers, routes and views; the profile, password,
    deletion-request and announcement pages; the account navigation registry; the welcome,
    verification, password reset, sign-in code and deletion-request emails (`account_welcome`,
    `verify_email`, `login_code`, `password_reset`, `staff_deletion_request`); the accounts health
    check; `Customers\Events\AccountDeletionRequested`.
  - Removed config: `commerce.auth` (the `commerce` guard and password broker), `commerce.google`,
    and the storefront paths `account` and `track_order`. The signed-in customer is the account
    package's guard (`Sunrice\Account\Auth\SiteGuard::name()`, `account` by default);
    `commerce_customer()` and `CurrentCustomer::guard()` return it. The `commerce.auth` middleware
    is removed: use `sunrice.account.auth`.
  - Removed settings: the Settings → Store → Accounts section (`accounts.registration`,
    `accounts.verify_email`, `accounts.require_phone`, `accounts.customer_roles`,
    `accounts.code_minutes` and the announcement settings). New customers get the account
    package's default roles, not `accounts.customer_roles`.
  - Removed features: `passwordless_login` and `google_login`.
  - Commerce's My Account pages (orders, quotes, downloads, points, addresses, and the wishlist
    link) are registered with the account package's `Account::routes()` and `Account::page()`.
    `/account` opens Orders. `Commerce::registerAccountPage()` still exists and forwards to
    `Account::page()`.
  - Route name `commerce.account.order` is now `commerce.account.orders.show`. The routes
    `commerce.account`, `commerce.account.login`, `.register`, `.profile`, `.announcement` and
    the password and code routes are gone; link to sign-in with
    `\Sunrice\Account\Facades\Account::signInUrl()`.
  - Cart and wishlist merging and the customer record hang on the account package's `SignedIn`
    and `Registered` events. Removing an account's personal data (the account package's
    `AnonymizeAccount`) clears the store's records through `AnonymizeCustomer`; Shop → Customers'
    anonymize, password link and "mark verified" actions call the account package.

  **Every order belongs to an account (2)**

  - Checkout is behind `sunrice.account.auth` and `sunrice.account.verified`. A visitor who opens
    `/checkout` is sent to sign in and comes back with their cart; with the emailed code, one
    email field signs in or creates the account. Browsing, the cart, the wishlist and comparing
    still work without an account. The feature `checkout` now requires `accounts`.
  - Removed checkout settings: "Who can check out" (`checkout.access`, and the older
    `checkout.guest_checkout` and `checkout.require_verified_account`) and "Accounts at checkout"
    (`checkout.create_account`). Removed: the checkout email-code pages (`/checkout/access`),
    `VerifiedAccountCheckout`, `SignInWithCheckoutCode`, and the marketing-consent checkbox and
    the password and "create an account" fields at checkout. The contact section shows the
    account's email read-only, and the order always goes to that email.
  - Removed: the track-order page and its emailed code (`/track-order`, `OrderAccessChallenge`,
    `GuestOrderCode`), the confirm-payment lookup form, `LinkGuestOrders`,
    `Order::wasPlacedAsGuest()` and the `placed_as_guest` and `checkout_account_requested` order
    meta.
  - `/order/{key}`, its pay, invoice, cancel and quote pages and `/confirm-payment?order={key}`
    open only for the order's signed-in account (`Orders\OrderAccess`): a visitor is sent to sign
    in and comes back, anyone else gets 404. The gateway return (`/order/{key}/payment/return`)
    still checks the payment for anyone, then sends a visitor to sign in and on to the order.
  - Order emails link to the account's order page (`/account/orders/{id}`).
  - A customer without an account now exists only when staff create a manual order for an email
    (Orders → New). Those orders join the account once someone signs in with that address
    verified.

  **Published storefront templates**

  - The account sign-in templates are gone: `account/login`, `register`, `code`,
    `forgot-password`, `reset-password`, `profile`, `navigation`, `announcement`,
    `announcement-banner`, and `checkout-access` and `track-order`. Delete your copies; the
    account package's views are published with `--tag=sunrice-account-views`.
  - Account pages fill `@section('commerce-account')` instead of `@section('account')`;
    `account/layout` now extends the account package's layout.
  - The checkout partials no longer get `$guest`, `$offerAccount`, `$accountRequired` or
    `$verifiedCheckoutEmail` (`checkout`, `checkout/contact`, `checkout/shipping-address`,
    `checkout/submit`). `confirm-payment` has no lookup form, and `order` no longer gets
    `$invite` or `$registerUrl`.

- Security: a download that is an external link only redirects to an http(s) address. Links are
  already checked when a product is saved; `/downloads/{token}` now also answers 404 for any
  other scheme (a link stored before that check, or written to the database directly), before
  the download is counted.

- **Changed:** a gift card bought with a discount is worth what was paid for it, not its price
  before discounts. It used to be issued at the higher of the regular and the paid price, so a
  voucher, pricing rule or sale price on a gift card was a repeatable gain once the code was
  redeemed for points. Each unit's code is now worth its share of the line's total after
  discounts; a line discounted to nothing issues no code. Codes already issued keep their value.

- A payment made at the gateway after its payment was cancelled here is no longer ignored. A
  customer who chose another method on the pay page and then paid on the gateway page they had
  left open, or who paid after the order was cancelled by them or by staff, had their money taken
  with nothing recorded. A `cancelled` payment now accepts `paid`: on an open order it counts
  towards the order (timeline note, other open payments cancelled once paid in full); on a
  cancelled order it goes the "paid after cancellation" way (`PaymentAfterCancellation`,
  `staff_paid_after_cancel`). New translation `orders.timeline.paid_on_cancelled_payment`.

- Security: creating a manual order as already paid (Orders → New, and the `commerce_create_order`
  AI tool) now needs `commerce.payments.verify`, the permission "Mark as paid" takes. Staff with
  only `commerce.orders.create` could record a payment that way; they now create the order unpaid.
  Give `commerce.payments.verify` to roles that take payment at the counter.

- Privacy: a signed-in customer's cart is no longer reachable by its cookie alone. After signing
  out, the next visitor on that browser (or another customer signing in there) used to get the cart
  with the name, phone and address typed at checkout; it now waits for its owner to sign in again.
  Guest carts are unchanged.

- Security: an account that was registered but never verified loses the password it was registered
  with when its email is first proven another way (a sign-in code, a checkout code, Google). Anyone
  can register someone else's address, so that password wasn't the owner's to trust; the owner sets
  a new one from My Account without the current one. Verified accounts and staff are unaffected,
  and following the verification link keeps the password as before
  (`Customers\Auth\ConfirmMailbox`).

## 0.4.0 (2026-11-21)

**Upgrading from 0.3**: needs Sunrice 0.8. Run
`composer require sunrice/commerce:^0.4 sunrice/admin:^0.8 sunrice/cms:^0.8 -W`, then
`php artisan migrate` (gift cards, gift card recipients, variants without a price),
`php artisan commerce:publish-assets`, `php artisan sunrice:sync-permissions` and
`php artisan commerce:seed-roles` (the new `commerce.gift-cards.manage` permission). If you published
storefront templates, compare them with the package's: the cart line, checkout contact and submit,
buy button, order items, payment methods, points, totals and compare table templates changed, and
`checkout-access` and `checkout-payment-check` are new (see
[Upgrading](docs/upgrading.md#published-templates)). Update `sunrice/commerce-biteship` to 0.3 at
the same time.

- Gift cards can go straight to someone: the product form takes an optional recipient name, email
  and message (line meta `gift_card`), and once paid each code is emailed to them
  (`gift_card_received`), with a copy to the buyer. Staff can resend it. Migration
  `add_recipients_to_commerce_gift_cards`.

- Requires Sunrice 0.8 (`sunrice/admin` and `sunrice/cms` `^0.8`). Upgrade with
  `composer require sunrice/commerce sunrice/admin:^0.8 sunrice/cms:^0.8 -W`.

- Fix: the storefront's `commerce` guard took its user provider from `sunrice-admin.guard`, a config
  key that doesn't exist, so it always used the `web` guard's provider. It now uses the provider of
  the panel's guard (`$panel->guard()`), so a panel on a guard of its own shares its users with the
  shop.

- Gift cards as loyalty points: a product can be a **Gift card**. Paying for it issues a code per
  unit (emailed, `gift_card_issued`) that a customer redeems once in My Account → Points for points
  worth its value. Staff see, make and disable codes in Shop → Promotions → Gift cards
  (`commerce.gift-cards.manage`). Settings → Loyalty → Gift cards sets how long codes can be
  redeemed and how long their points last, apart from earned points. Migration
  `create_commerce_gift_cards_table`. The starter store's digital gift card now works this way.

- Tests: `phpunit.xml` raises PHP's memory limit to 1G, so `composer test` runs the whole suite
  without `-d memory_limit`, and `pest --parallel` is reliable: the template publishing tests write
  into an app folder of their own (`TestCase::isolateAppFolder()`).

- Vouchers: **Only with payment methods** and **Only with shipping methods** are searchable
  multi-selects instead of comma-separated text (comma-separated input is still read).
  `commerce_choices` gains the `payment_methods` source.

- Price on request: a variant's price can be left empty (`price` is now nullable; migration
  `allow_variants_without_a_price`). Customers who can't see prices, or products without one, can go
  into the cart when checkout can become a quote request (Quotation mode or **Customers can also
  request a quote**). Such a cart shows no prices or totals and is always sent as a quote request;
  the quote shows "To be quoted" until staff price it, and an unpriced line must be priced before the
  quote is sent. Without a quote path the cart refuses them as before.

- Checkout: in Online store mode, **Customers can also request a quote** (`checkout.quote_requests`:
  everyone, or only some customer roles) adds **Request a quote instead** below Place order. The same
  cart goes through the existing quote flow (staff price it, the customer accepts it into an order);
  My Account → Quotes shows whenever quote requests are possible.

- Fix: the header cart count counted lines that can't be bought now (for example after the store's
  button changed from Add to cart), so it showed items while the cart page was empty. It now counts
  what the cart shows; those lines stay saved for when they can be bought again. The cart notice
  names the product (":Product can't be bought online right now.").

- Settings → Catalog: **Default storefront button** moved to the top card and defaults to **Add to
  cart** (`catalog.default_purchase_mode` = `cart`, the same behaviour as the earlier `default`).

- Store address: optional **Map coordinates** (pasted as "latitude, longitude"), and a separate
  **Shipping origin** when **Ship from the store address** is off. Invoices keep the store address;
  `ShippingOrigins::store()` returns the origin and `ShippingOrigins::storeAddress()` the store
  address.

- Fix: the weight and dimension unit settings now apply. The product editor shows and takes
  weights and sizes in them (stored values stay grams and millimetres, so changing a unit converts
  nothing), and the storefront compare table shows weights in the weight unit.

- Tax rates: one rate can apply to several countries, and in Indonesia to several provinces and
  cities, chosen from searchable lists. It is saved as one row per place, and the form shows those
  rows as one rate again. The earlier `region` input still works.

- Settings → Emails: the customer and staff lists fold away (remembered per browser), say how many
  of their emails are sent while folded, and can be expanded or collapsed together.

- Checkout: **Who can check out** (`checkout.access`) replaces the verified-account, guest and
  account switches with one choice: `guest`, `guest_verified` (new), `account` or
  `verified_account`. With `guest_verified`, shoppers confirm their email with an emailed code and
  check out as guests, with no account made unless they ask for one. **Accounts at checkout**
  shows only for the guest choices. Existing stores keep their behaviour until the setting is
  saved.

- Loyalty: **Maximum points per order** (`loyalty.max_points`) caps what one order earns. The
  points page tells customers the cap.

- Courier presets can be managed in Settings → Shipping → Edit couriers: rename, change tracking
  links, switch off, remove, reorder and add couriers. The presets in config and from
  `Commerce::registerCourier()` are the starting list. `Couriers::all()` now includes `active`;
  `Couriers::offered()` lists the ones switched on.

- Email settings: the subject, heading and text show their default wording (an unchanged default
  isn't stored, so it keeps following translations), placeholders are chips that insert at the
  cursor, and copy, staff address and role recipients are chosen as chips. The order received email
  attaches the invoice by default when the customer pays by transfer, QRIS or another manual method
  (`invoice_to_pay`); the payment link email attaches it by default, and order completed can.

- Payment method settings: countries, provinces, shipping method types and customer roles are now
  searchable multi-select dropdowns (new `commerce_choices` field type) that also accept values
  not in the list. Payment method and email settings pages link back to their list in the
  breadcrumbs and header.

- Redesigned the store dashboard with clearer period comparisons, highlighted total sales,
  and tables for top products and recent orders. Today compares directly with yesterday.

- Added optional media library logos to each payment method’s checkout and pay-page rows.

- Added support for cancellable hosted checkout sessions. Shoppers can return to their saved
  checkout before they start payment. Confirmed pending and paid transactions place the order.

- Added an opt-in verified-account checkout with an emailed code, automatic account creation after
  email verification, and a password sign-in option for returning shoppers. See
  [Verified-account checkout](docs/checkout.md#verified-account-checkout).

## 0.3.1 (2026-11-19)

A fix for orders with more than one payment. Update with `composer update sunrice/commerce`; nothing
else to run.

- Fix: the newest payment of an order is used where it should be. `Order::payments()` is ordered by
  id, so `->latest('id')` on it still returned the oldest payment: the gateway return checked an
  earlier payment after the customer switched method or paid a deposit's balance, and Mark paid,
  refunds via the gateway and payment confirmations could pick an older payment. Refunds were also
  spread over the payments oldest first instead of newest first. They now use
  `->reorder('id', 'desc')`.

## 0.3.0 (2026-11-19)

**Upgrading from 0.2**: still on Sunrice 0.7. Run `composer require sunrice/commerce:^0.3 -W`, then
`php artisan migrate` (deposits, cart line keys, confirmation reminders, product presentation
fields), `php artisan commerce:publish-assets`, `php artisan sunrice:sync-permissions` and
`php artisan commerce:seed-roles` (the new `commerce.products.export` and
`commerce.reviews.manage` permissions). If you published storefront templates, compare them with
the package's: account, cart, checkout, order, product and `track-order` templates changed (see
[Upgrading](docs/upgrading.md#published-templates)). Update the gateways at the same time:
`sunrice/commerce-midtrans` and `-xendit` 0.1.2 and `sunrice/commerce-biteship` 0.2.0 accept
commerce 0.3.

**Behaviour changes to check.**

- **Order pages need ownership or verification**: an account's orders open for its owner only; a
  guest's order opens in the checkout browser for an hour, then after an emailed code on Track
  order. Links in emails go through Track order. A customer returning from a payment gateway
  without access has the payment checked, then is asked to verify or sign in.
- **Product CSV exports need `commerce.products.export`** (they include internal cost); reviews
  need `commerce.reviews.manage`. Sync permissions and reseed roles after upgrading.

**Highlights.**

- **Deposits**: an extension asks for part of the total at checkout and the balance by a due date,
  with reminders and an overdue notice (`DepositPaid`, `BalanceOverdue`).
- **Branches**: ship from another origin (`Commerce::shippingOriginUsing()`), limit staff to their
  orders (`Commerce::scopeAdminOrders()`), extension catalog filters and line details.
- **Payments**: gateway amount mismatches are noted on the order; staff are reminded of waiting
  payment confirmations.
- **Storefront**: catalog table view, product image carousel and video, reusable product
  specifications, FAQ and size guides, a points balance with expiry and history, an account
  announcement, and individually overridable checkout, cart, product, account and order sections.

- Note on the order's timeline when a payment gateway reports a paid amount that isn't the
  payment's (once per amount; the payment stays unpaid), so staff see it without the webhook log.
  Gateway packages built on `GatewayMethod` (Midtrans, Xendit) get it without changes.

- Record a gateway return even when the customer can't open the order there (a guest whose access
  lapsed while paying, or who came back in another browser), then send them to verify the order
  or sign in instead of a not-found page. The published `track-order` template now shows flash
  messages.

- Share the empty cart message and Continue shopping link with the cart drawer, and hide its checkout actions when empty.

- Make checkout, cart, product, account, and order sections individually overridable and load an optional app CSS skin.
- Select the first available delivery option when checkout has no valid delivery selection, keeping store pickup explicit.
- List payment confirmations in the standard admin table and reuse the review dialog in order detail.
- Put available order status changes in a visible action in the order header.

- Let apps override the bulk pricing presentation through its own Blade partial.

- Use icon-only catalog view links and offer a separate Blade override for the table columns.

- Keep Apply visible while catalog filters scroll, and offer a paginated table beside the grid view.
- Make Store settings sections visible in a vertical menu and open the Shop overview for shop managers.
- Identify saved bundle components that can no longer be sold and withhold incomplete price totals.
- Show shipping zones that are wholly or partly covered by earlier zones. Put the regional starter zone first.
- Show store defaults and active pricing rule links on category and brand editors in CMS versions that support editor presentation.

- Reuse storefront collection and taxonomy records and preload category banners with other home media.

- Default downloadable variants to one unit per order and name saved checkout addresses from the
  street when the shopper leaves the title blank.

- Default the variant option name to the selected taxonomy title.
- Show product and variant images in one carousel with thumbnails and a lightbox. Selecting a
  variant opens its image in the carousel.

- Require a dedicated permission for product CSV exports, which include internal cost. Sync
  permissions and reseed the default shop manager role after upgrading.
- Authenticate Commerce admin requests before resolving order and customer models.
- Keep region API responses private to the browser and send the JSON no-sniff header.
- Warn when dated reports may be stale due to a missing queue heartbeat.
- Batch image queries on the starter homepage and product page, reject unreadable payment
  images, and return successful reviews to their product page.
- Show a localized stock message if inventory changes while placing an order or accepting a quote.

- Group product settings separately from content. Reuse specifications, questions and size guides
  across store, category and brand defaults. Product editors can override or hide sections.
- Reorder product images in the CMS and add a local or external product video. Existing product
  blueprints pick up the new controls after migrations run.
- Downloadable items skip shipping, including existing items with a legacy shipping flag.
- Hide the live search results link when there are zero matches.
- Require a positive cart quantity and keep item removal on the separate trash action.

- When a guest checks out with an existing verified account's email, open the new order and
  payment pages in the checkout browser and offer email-code recovery through Track order.

- Preselect the first available payment method at checkout and include its fees in the initial total.

- Show a localized product count and a results link after a one-second pause in storefront search.

- Share a compact payment panel between the confirmation and account order pages. Simplify the
  return form and surface the share link above the Wishlist products.

- My Account opens Orders, with compact filters, a collapsible date range, and a back link from
  order details. Points has a balance summary, expiry and history. Staff can publish a localized
  announcement as the first tab or above or below account content. Update published account
  templates and the starter stylesheet to pick up the changes.

- Only verified buyers can submit storefront reviews. Staff can add a review linked to a buyer's
  paid order and edit or delete reviews in Shop → Products → Reviews.

- Keep the sticky product purchase panel within the product gallery and details so it clears the
  review form and related products. Update the published product template and starter stylesheet.

- Continue shopping links in Compare, Wishlist, Cart, and order confirmation share a Catalog
  setting. Automatic uses the localized catalog with a homepage fallback. Staff can choose a
  published CMS page or collection listing.

- Add space inside the scrollable catalog sidebar so checkbox borders and keyboard focus rings
  stay visible when zoomed.

- New checkout addresses can have an editable title. The checkout uses the title in the address
  picker and keeps it when the customer saves the address to their account.

- Show the voucher field directly before payment in a dedicated checkout panel. Order notes use
  the storefront’s accordion styling.

- Require order ownership or a verified guest session for storefront orders, payment pages,
  invoices and quote actions. Guests can verify their email with a short-lived one-time code.
  Update the published track-order template when upgrading.

- Product buttons inherit across Store, Category, Brand, and Product. The product editor shows
  the inherited action and its source, and cart eligibility uses the same rule.
- Flash Sale separates product selection, pricing and quantity limits. A rule now applies to
  every selected product and variant.

- Keep Shop → Products selected in the product editor. Align labels and controls across the
  editor and let permitted staff record stock adjustments there without saving the product draft.

- Wishlist and Compare confirmations include shortcuts to their pages. The starter header
  also links to Compare. Merge the updated storefront templates and theme assets into published
  copies and include the new `partials/collection-button.blade.php` partial.

- Storefront buttons use tighter padding. Secondary actions in grouped controls use a link style,
  including Cancel in the cart and checkout dialogs. Merge the changed storefront templates and
  theme assets into published copies.

- The product page keeps quantity and Add to cart within reach when the original controls are
  outside the viewport. Add-to-cart confirmations appear at the top. Merge the updated buying
  and variant picker partials and storefront theme assets into published copies.

- Cart items use denser rows, with a trash icon and a confirmation dialog before removal.
  Merge the updated cart and icon partials, storefront translations and theme assets into published copies.

- The add-to-cart success toast includes a shortcut to the cart. Merge the updated
  `partials/add-recovery.blade.php` and storefront theme assets into published copies.

- Shoppers can apply or remove vouchers before payment in checkout. Selecting pickup keeps the
  delivery address and courier options available. If automatic recalculation fails, **Update total**
  submits the current selections. Merge the updated checkout, cart and checkout partials, the new
  `partials/checkout-vouchers.blade.php`, checkout translations and theme assets into published copies.

- Password sign-in, password-reset requests and final checkout submissions support the configured
  Sunrice captcha. Merge the three form templates, `partials/captcha.blade.php` and the storefront
  script into published copies.

- Delivery collects the recipient name and phone with the shipping address. Checkout uses a
  compact saved-address selector, an Add address link and a collapsible notes field. Merge
  `checkout.blade.php`, the new `partials/checkout-contact-fields.blade.php`, checkout translations
  and the storefront theme assets into published copies.

- Back-in-stock alerts follow the selected variant, and the product's Add to cart button has more
  padding. Merge the product buying, stock, stock-alert and variant-picker partials and theme CSS
  into published copies.

- Checkout shows an address summary and lets shoppers pick a saved address or enter a new one in a
  dialog. Merge the updated `checkout.blade.php`, checkout translations and storefront theme assets
  into published copies.

- The option to pay with loyalty points now sits next to the payment methods at checkout. The
  cart shows the order before payment choices. Merge your published `checkout.blade.php`,
  `partials/cart.blade.php` and the checkout and account translations to show the new option.

- My Account now opens the address form on demand and shows saved addresses in expandable rows.
  The order history supports search by order number or product name, an order status filter and
  an inclusive date range, with filters preserved between pages. If you maintain published
  storefront copies, merge `account/addresses.blade.php`, `account/orders.blade.php`,
  `commerce.css` and the new account translation keys. See
  [Published templates](docs/upgrading.md#published-templates).

- Checkout totals follow the billing address when the shopper unchecks the shared address. Payment
  methods appear if shipping makes a free cart payable. Choosing a saved address updates its region
  codes and clears any optional fields missing from that address.

- Checkout labels totals as estimated before shipping is selected, and preserves the latest selections while refreshing.

- The add-to-cart form links customers to their cart if the response is interrupted. For published
  storefronts, merge the updated checkout and address partials, `commerce.js` and the
  `partials/add-recovery.blade.php` notice. See [Theme assets](docs/templates.md#theme-assets).

- The load-test seeder uses the current Sunrice CMS APIs. The workbench build publishes the
  Sunrice Admin assets for the demo. See [Load testing](docs/commands.md#load-testing-the-package).

- **The product import can create products**: tick "Create products for SKUs no product has" and rows with new SKUs and a `product` title become products (rows with the same title one product with variants by `variant`, named by `option`; `category` by name or slug), as drafts or published.
- **Nothing stays held after a cancellation**: if giving back a cancelled order's stock, sale quantities, vouchers or extension reservations fails, `commerce:tick` tries again (30 days). **Confirmations waiting for review** are sent to staff again after `checkout.confirmation_reminder_hours` (24). Run `php artisan migrate` (`commerce_payment_confirmations.reminded_at`).

- **Shipping origins**: `Commerce::shippingOriginUsing()` lets an extension quote a cart's rates from another address than the store's (a branch); the order keeps it, `Order::shippingOrigin()` returns it for carriers. `Address` gains `latitude` and `longitude`.
- **Order scopes for staff**: `Commerce::scopeAdminOrders()` limits the orders a staff member sees in the admin (list, export, bulk actions, dashboard, customer page, payment confirmations); orders outside it are not found.
- **Catalog filters**: `Commerce::registerCatalogFilter($key, $read, $apply)` adds a filter of an extension's to product listings, search and facet counts, read from the query string; `ProductQuery::filter($key, $value)` sets one in code.

- **Deposits**: an extension's calculation stage can ask for a deposit (`CalculationState::$deposit`). The order is paid in two parts: the deposit at checkout, the balance on the pay page by `balance_due_at`. New payment status **Partially paid**, events `DepositPaid` and `BalanceOverdue`, emails `balance_reminder` and `staff_balance_overdue`, and the setting Checkout → "Remind of an unpaid balance". `OrderPaid` still fires once, when the total is paid. Run `php artisan migrate` (`commerce_orders.deposit_total`, `balance_due_at`). See [payments.md](docs/payments.md#deposits).
- **A cart line is a variant and its meta.** `AddToCart::handle($variantId, $qty, $meta)` with other
  meta adds another line of the same variant (a rental on other dates, say); the same meta adds to
  its line. Lines without meta merge by variant as before. Stock and quantity rules count all of a
  variant's lines, and signing in merges by variant and meta. Run `php artisan migrate`
  (`commerce_cart_items.line_key`).
- **Line details**: `Commerce::describeLinesUsing()` turns a line's meta into short lines shown under it in the cart, at checkout, on the order page, in emails, on documents and in the admin (`OrderItem::details()`).

## 0.2.0 (2026-11-07)

**Upgrading from 0.1**: commerce now needs Sunrice 0.7. Run `composer require sunrice/commerce:^0.2 sunrice/admin:^0.7 sunrice/cms:^0.7 -W`, then `php artisan migrate` (the webhook tables) and `php artisan sunrice:assets`. Update the gateways at the same time: `sunrice/commerce-midtrans` and `-xendit` 0.1.1 and `sunrice/commerce-biteship` 0.1.0 accept commerce 0.2.

**Highlights.**

- **Outgoing webhooks**: signed, queued, retried and logged, for orders, shipments and stock.
- **The admin matches the panel**: page headers, menus and widths are the panel's. Settings sections are tabs, and nothing shifts while a page loads.
- **Forms fold and sum themselves up**: cards show a one-line summary when folded, with Expand all / Collapse all. Groups are headings, repeater rows fold, and text in each language goes in language tabs.
- **Products show once in the sidebar**, under Shop. With several product collections, New product asks which one.
- **The order timeline reads in each reader's language.**

- **Forms fold and sum themselves up, as the panel's do**: a folded card (Settings, vouchers,
  pricing rules, flash sales, shipping, payments) says in one line what it holds. Forms with two or
  more cards get Expand all / Collapse all. A group is a small heading with a rule, not another
  label over a box. Repeater rows (bank accounts, price tiers, pickup locations, weight tables) fold
  to a one-line summary; new rows and rows with errors stay open. Text in each language (payment
  titles and instructions, shipping method titles, email subjects, WhatsApp messages) is in language
  tabs instead of one input per language. The region picker uses the panel's Select. The six
  copies of the per-language builder are now one, `SchemaForm::perLanguage()`; see
  [Extending](docs/extending.md).

- **Products and their taxonomies show once in the sidebar**: with Sunrice 0.7 (now required), the
  product collections and the product categories, brands, tags and attribute taxonomies are listed
  only under Shop → Products (`ContentNavigation::listElsewhere()`), not again under Content and
  Taxonomies; the attribute taxonomies (Settings → Catalog) join that submenu. With several product collections, **New product** asks which one, offering only those the user may add to.

- **The order timeline reads in each reader's language**: entries were written once, in the store's
  language, so an English admin read "Status berubah dari Diproses ke Selesai". Commerce now records
  what it says as an `Orders\TimelineText` (`Timeline::text($key, $replace)`, with labels as nested
  texts and `->then()` for tracking numbers and reasons), kept with the entry and translated when the
  admin order page or the AI tools read it (`OrderEvent::text()`); notes people wrote stay as they
  are, and entries recorded before keep their text. Return, download and payment link entries have
  translations of their own now.

- **The admin looks and works like the rest of the panel**: Shop pages use the panel's page header
  (the title in its display style, one primary action, the rest in a "⋮" menu, a back button), the
  panel's width and spacing (lists, dashboards and order pages full width; forms at the forms'
  width, left-aligned) instead of their own padding and centred columns, and the panel's lists (a
  search box, `Status: all` filters with the rest under "More filters", a Columns menu, the table in
  a card with its pages at the foot, rows that open when clicked). Forms put Save in the header and
  warn before leaving with unsaved changes, lay out in titled cards that fold away, with fields side
  by side and shown only when they apply (the CMS's `width` and `condition`, plus a field's
  `section`; vouchers, pricing rules, flash sales and Settings → General use them), and use the
  panel's selects and checkboxes. Store settings show their sections as tabs, so one menu stays at
  the side. On an order, the status badges sit by its number, its next steps are buttons and the
  rest (customer view, edit items, refund, cancel, trash) is in the "⋮" menu. The Shop group comes
  first in the sidebar and its dashboard is called Overview. The dashboard's loading placeholders
  are as large as what replaces them, so nothing moves while it loads.

- `webhooks` module (off by default): Settings → Webhooks (`commerce.settings.webhooks`) sends
  orders (`order.placed`, `order.paid`, `order.status_changed`, `order.cancelled`,
  `order.completed`, `order.refunded`), shipments (`shipment.created`, `shipment.delivered`) and
  stock changes (`stock.low`, `stock.out`, `stock.back_in`) to endpoints as signed JSON POSTs,
  queued after the change is saved, retried for about 11 hours and logged; endpoints that keep
  failing are switched off. Public HTTPS addresses only. Config `commerce.webhooks.*`; new tables
  `commerce_webhooks` and `commerce_webhook_deliveries`. See [docs/webhooks.md](docs/webhooks.md).

## 0.1.0 (2026-11-06)

The first release, for `sunrice/admin` and `sunrice/cms` 0.6. Until 1.0, minor versions (0.2, 0.3…) may change
the public API; each change is listed here with the steps to take. Commerce is a plugin for the Sunrice panel (`sunrice/admin`) and CMS
(`sunrice/cms`), on PHP 8.4 and Laravel 13: products are CMS entries edited in the CMS's entry
editor, the store's admin pages live in the panel under Shop, and the storefront renders through
the CMS's templates and full-page cache.

### Fixes
- `commerce:install` stops with instructions when the app has no Sunrice panel or the panel
  doesn't have `CommercePlugin`, instead of failing on the store structure with "The selected
  type is invalid". The quick start runs `sunrice:install --plugins` first.

### Loyalty points
- `loyalty` module (off by default, Online store mode): a points wallet on each customer account
  (1 point is 1 unit of the store's currency). Settings → Loyalty sets one store-wide rule (a
  percentage of the products after discounts, products to include or leave out, a minimum order,
  an expiry in days); completed orders earn and refunds take back their share. Signed-in customers
  pay with their points in the cart, after tax, up to the balance (a new last calculation stage,
  `Loyalty\Loyalty`, and `totals.points`); points are taken when the order is placed, given back
  when it's cancelled, and refunds beyond the money paid go back onto the wallet. My Account →
  Points; Shop → Customers → Loyalty points (`commerce.loyalty.manage`) to see and adjust balances;
  expiry in `commerce:prune`. New column `commerce_customers.loyalty_points` and table
  `commerce_loyalty_transactions`.
- Refunds lock the order while they're worked out, and send only the money part to the payment
  provider.

### Returns
- `returns` module (off by default): customers request returns of completed orders within
  `checkout.returns_days` from My Account (items, quantities, reason, details); staff review them
  in Shop → Orders → Returns (`commerce.returns.manage`) with a note emailed to the customer; the
  "Return requested" (staff) and "Return updated" emails; entries on the order's timeline. New
  tables `commerce_returns` and `commerce_return_items`.

### Product CSV
- Shop → Products → Export CSV (every variant) and Import CSV: bulk price, compare-at price, cost,
  stock, weight and active changes by SKU, previewed with every change and every unusable row before
  they apply, through the product field (live value and draft) and stock movements ("import").

### Product feeds
- `product_feeds` module (off by default): `/feeds/products.xml` for Google Merchant Center and
  Meta catalogs (RSS 2.0 with `g:` fields), one item per buyable variant at the price the product
  page shows; its address on the Store health page.

### Back-in-stock alerts
- `stock_alerts` module (needs Stock tracking): "Email me when it's back" on sold-out products and
  variants, the "Back in stock" store email sent once by `commerce:tick` when the variant can be
  ordered again, customers waiting per variant in Shop → Inventory, pruning and anonymisation. New
  table `commerce_stock_alerts`; `Notifications\Notifier::sendTo()` sends a store email to an
  address of its own.

### Reviews
- Product reviews and ratings (`reviews` module): a 1–5 star rating and text on the product page
  (`<x-commerce::reviews>`), verified purchases, who may review and whether reviews need approval
  (Settings → Store → Catalog), moderation and replies in Shop → Products → Reviews
  (`commerce.reviews.manage`), the rating on cards and in the product's JSON-LD
  (`aggregateRating`), a honeypot, captcha for guests and a rate limit, and anonymisation with the
  customer. New table `commerce_reviews`; `commerce_products` gets `rating_count` and
  `rating_average`.

### Starter theme
- `commerce:install --starter` (tag `commerce-starter`) publishes a complete shop: the storefront
  templates plus Sunrice's layout, a sticky header with a department mega menu (a drawer on phones),
  product search, account, wishlist and cart icons, a footer, the home page (hero, category tiles,
  flash sale with countdown, new arrivals, best sellers, brands), content pages, search results
  and a 404 page.
- The storefront theme is restyled in a clean, product-first look and its templates gained:
  breadcrumbs, a product gallery with thumbnails, colour swatches in the variant picker, on cards
  and in the filters (from a colour term's `swatch` field), size boxes, collapsible product
  details, bundle contents and digital delivery details, upsells; a listing layout with a filter
  column (a drawer on phones), a category tree, active-filter chips, product counts and empty
  states; a two-column cart and checkout with step indicator, line images and a sticky summary;
  a thank-you page; account pages, sign-in with a "new customer" panel, wishlist add-to-cart.
  New partials: `listing`, `active-filters`, `product-extras`, `breadcrumbs`, `empty`,
  `pagination`, `icon`. Slots, `data-commerce-*` hooks and class names are kept.
- `commerce.css` uses design tokens (`--commerce-fg`, `--commerce-accent`, `--commerce-font`…);
  `commerce.js` adds the menu and filter drawers, quantity steppers and gallery thumbnails.
- Invoices, packing slips, quotations and store emails share the look.
- `StarterStoreSeeder` (`--starter --demo`): an apparel store with about 50 products, variants,
  placeholder artwork, bundles, digital products, promotions, shipping, payments, pages, menus and
  a demo customer (`customer@example.com` / `password`) with orders and a wishlist.

### Store
- Products as Sunrice entries with a Product data field: simple, variable (up to 3 options),
  bundle and digital products; external links and calls to action (WhatsApp, inquiry, shop links);
  stock with backorders, low-stock alerts and history; brands, categories, tags and attribute
  taxonomies with filters; wishlist and compare.
- Pricing pipeline: tier prices, pricing rules by audience, flash sales with caps and per-customer
  limits, vouchers and automatic discounts (percent, fixed, free shipping, buy X get Y), taxes,
  fees and staff overrides.
- Cart (guest and signed in, merged at sign-in), checkout for four selling modes (online store,
  quotation, WhatsApp order, catalog), Indonesian addresses down to the village, and a totals check
  so customers never pay a price they didn't see.
- Orders and quotes with a state machine, timeline, manual orders, editing unpaid orders,
  shipments, refunds, numbering formats, expiry of unpaid orders, and invoices, packing slips and
  quotations as PDFs.
- Payments: bank transfer with unique codes and payment confirmations, payment instructions
  (QRIS and others), cash on delivery, and the gateway contracts with signed, idempotent webhooks.
- Shipping: zones over Indonesian regions, flat, weight-based, free and pickup methods, courier
  presets and tracking.
- Customer accounts: password, emailed sign-in codes and Google; orders, quotes, downloads,
  addresses and deletion requests; anonymization for staff.
- Taxes by shipping, billing or store address, with prices shown including or excluding tax.
- Emails for every order event, editable in Settings → Store → Emails, with the store logo and
  brand color.
- My Account overview with recent orders and quick links; terms and captcha at registration.
- Everything the store needs in the admin's Shop group: products with their categories, brands
  and tags, and Store settings.
- Hidden copies of customer emails; `Commerce::emailTemplate()`, `emailTheme()` and
  `documentTemplate()` replace email bodies, the email frame, account emails, invoices, packing
  slips and quotations with a site's or package's own views.
- Customers admin with filters by role, orders, spending and sign-up date, and CSV export.
- Analytics: daily statistics, a dashboard with KPIs, a sales chart and to-dos, eight reports with
  CSV export, and view and click tracking without personal data.
- 23 store tools for AI agents on Sunrice's MCP server; refunds, payment reviews, cancelling,
  store features and price-changing saves need `confirm: true`.
- Storefront templates (publishable), Blade components, slots, SEO (JSON-LD, canonical URLs,
  noindex on private pages) and query budgets guarded by tests.

### For developers
- The `Commerce` registration API, contracts for payments, shipping, pricing (including
  `ReservesDiscounts`), checkout completions, inventory, taxes and documents, events, and
  `window.SunriceCommerce` for the admin; documented in `docs/extending.md`.
- `Payments\Methods\GatewayMethod`, the base for redirect gateway packages
  (`sunrice/commerce-midtrans`, `sunrice/commerce-xendit`): sandbox keys from `.env`, a payment
  page created once per payment, status checks on return, and the amount checked against the
  payment.
- `commerce:install [--templates] [--demo]`, `commerce:doctor`, `commerce:stats` and the other
  commands in `docs/commands.md`.
- Documentation in `docs/`.
- Template helpers `commerce_values($entryOrTerm)` (a CMS entry translation's or term's field
  values, worked out once per request) and `commerce_body_classes()`; see `docs/helpers.md`.
- `ProductView::$variants` (the picker rows) is built the first time it's read, and the variants'
  option values load then, in one query for the page. Listing cards, cart lines and checkout no
  longer build a row per variant, which made pages of products with many variants slow (24
  products with 100 variants: about 550 ms to 190 ms on SQLite; a 200-line cart about 870 ms to
  470 ms; `COMMERCE_BENCH=1 vendor/bin/pest tests/Feature/Catalog/ProductViewBenchmarkTest.php`). The rows, `variantsJson()`, `jsonSerialize()` and the JSON-LD `offerCount` are
  unchanged. `ProductView`'s constructor and `with(variants: …)` also take a closure that builds
  the rows.

### Marketing emails
- New `marketing` module (off by default): email campaigns to customers who accept marketing, with
  audience rules (days since the last order, recent buyers, new customers, spending, products
  bought, location, engagement…) and a live count; automations with templates (abandoned cart,
  welcome, no first order yet, after an order, win back); texts per language with smart tags,
  preview and test sends; open and click tracking with per-link results; one-click unsubscribe.
  Sent by queued jobs in batches (`commerce.marketing.*`). Permission `commerce.marketing.manage`;
  run `php artisan migrate` and `php artisan commerce:seed-roles` (Shop Manager gets it). See
  [docs/marketing.md](docs/marketing.md).
- `Commerce::registerMarketingTrigger()` adds automation triggers from packages.

### Fixes
- CSV exports (orders, customers, reports) write text that starts like a formula as plain text, so a
  customer's name can't run in Excel or Sheets.
- Changing or resetting a storefront password signs out "remember me" on other devices, and
  changing the email needs the current password. Sites that published `account/profile.blade.php`
  need its new `current_password` field (`php artisan vendor:publish --tag=commerce-templates`, or
  copy it in).
- The customer page only gives or takes away roles with less access than the staff member's own
  (Sunrice's permission ranking); other roles the account has are kept.
- The Shop Manager role gets `sunrice.guide.view` (run `php artisan commerce:seed-roles`).
- Full-page cache: product, shop and product term pages are cached for anonymous visitors for
  `commerce.cache.product_pages_ttl` seconds (300), and cleared when a product sells out, runs
  low or comes back, and when prices change. Visitors with a cart, wishlist, comparison or
  customer account are never served a cached page, so they don't see someone else's header or an
  empty cart count. Needs Sunrice's `bypassPageCacheUsing()`; on older versions product pages
  stay out of the cache.
- A gateway payment confirmed after its deadline cancelled the order is recorded paid, but the order
  stays cancelled and isn't fulfilled (no downloads, invoice number or "payment received"):
  `PaymentAfterCancellation` fires and staff get the new `staff_paid_after_cancel` email.
- A gateway reporting less than the amount due no longer marks the order paid; the timeline notes it.
- A webhook that fails while recording gives its event id back, so the gateway's retry is processed
  instead of ignored as a duplicate.
- Cancelling, refunding with restock or editing an order returns the components a bundle was sold
  with, even after the bundle's contents changed.
- One payment or quote that fails to expire no longer stops the others in `commerce:tick`.
- Guest orders join an account only when its email is verified (or the account was made by that
  checkout), so registering someone else's address doesn't collect their orders.
- With the storefront sharing the admin's guard and Sunrice's two-factor login on, staff can't sign
  in with their password on the storefront (it skipped the code step).
- The SKU check, variant search and targets picker APIs check permissions (product editing, order
  editing, or managing vouchers, flash sales or pricing rules).
- Bulk packing slips are rendered 25 orders at a time (`commerce.documents.batch_size`) into one
  PDF, so 200 orders no longer run out of PHP's memory. Renderers can do the same by implementing
  `Documents\BatchRenderer`.
- A cart holds up to 500 different products (`commerce.cart.max_lines`); adding another is refused
  with a message (`cart_full`), on the add-to-cart form, the cart API, "Buy again" and the sign-in
  merge. More of a product already in the cart is still fine. The cart page shows 25 lines a page
  (`commerce.cart.per_page`, `?page=`) with the whole cart's totals, and the drawer and checkout
  summary list the first 10 (`commerce.cart.preview_lines`) and then "and 3 more". The cart JSON
  has `line_count`, and `GET {api}/cart?lines=10` lists only the first lines. Changed templates:
  `partials/cart`, `partials/mini-cart`, `partials/checkout-summary`, and the theme's `commerce.js`
  and `commerce.css`; published copies keep showing every line until updated.
