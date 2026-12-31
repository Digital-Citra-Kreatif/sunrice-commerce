# Browser tests (the money flows)

Commerce's Pest suite proves the rules; it never taps a button. The browser suite in `tests/E2E`
does: it builds a fresh store from the **Furnishop starter with its demo data** on top of *this*
checkout, then buys things in a real Chromium the way a shopper does, on a **phone (390×844, touch
input)** and on a **desktop (1440 wide)**. Each scenario runs once per device.

It's deterministic (every run starts from the same database, the store's clock can be frozen, no
retries) and takes about 1–2 minutes (budget: under 5).

## Running it

Once, to build the store (needs PHP 8.4, Composer, Node 22; about 2 minutes):

```bash
npm ci
npx playwright install chromium          # the browser, once per machine
npm run test:e2e:install                 # = tests/E2E/bin/install → .e2e/app
```

Then, as often as you like:

```bash
npm run test:e2e                         # both devices
npm run test:e2e -- --project=phone      # one device
npm run test:e2e -- safety               # one spec file (tests/E2E/specs/safety.spec.mjs)
npm run test:e2e -- -g "double tap"      # one scenario by name
npm run test:e2e -- --headed --workers=1 # watch it
```

`npm run test:e2e` starts the store itself (`tests/E2E/bin/serve`: restores the pristine demo
database, clears sessions and caches, republishes `commerce.js/css` from this checkout, serves it on
`127.0.0.1:8790`) and stops it afterwards. Code changes in `src/`, `resources/` and
`stubs/theme/` are picked up on the next run: the store uses this checkout through a symlinked path
repository. Rebuild the store (`rm -rf .e2e/app && npm run test:e2e:install`) only after changing
migrations, the starter or `tests/E2E/support/E2eServiceProvider.php`.

| Variable | Default | |
|---|---|---|
| `E2E_STARTER_PATH` | shallow clone of the starter's `main` into `.e2e/starter` | a local `sunrice-commerce-starter` checkout to build from (install) |
| `E2E_STARTER_REF` | `main` | branch or tag to clone (install) |
| `E2E_PORT` | `8790` | port of the store |
| `E2E_WORKERS` | `3` | browsers at once |
| `E2E_BASE_URL` | – | run against a store you started yourself (no webServer) |
| `PHP`, `COMPOSER_BIN` | `php`, `composer` | binaries |

## When it fails

Every failed scenario leaves, in `test-results/e2e/<scenario>-<device>/`:

- `test-failed-1.png`: the screen at the failure;
- `video.webm`: the whole scenario;
- `trace.zip`: every step with the DOM, network and console: `npx playwright show-trace test-results/e2e/…/trace.zip`;
- `error-context.md`: the page's accessibility tree at the failure (often enough on its own).

`playwright-report/index.html` sums the run up, and the store's own log is
`.e2e/app/storage/logs/laravel.log` (the PHP server's in `e2e-server.log`). In CI the job `e2e`
(`.github/workflows/tests.yml`) uploads all of these as the `e2e-failures` artifact.

Failures are never retried: a money flow that passes only sometimes is a bug, in the store or in
the test. When a run fails, run the scenario alone (`-g`) a few times before blaming load.

## What it covers

| Spec | Scenario | Checks |
|---|---|---|
| `checkout` | Guest browses → PDP finish + 4 pieces → bag → sign in with an emailed code → pickup + bank transfer | bulk row lights up; live subtotal + saving under the buy button; bag line at the bulk price; checkout lands back after sign-in; pickup asks no address; one order with the right SKU/qty/unit price and a unique code under Rp1.000; stock −4; order page: number, "Transfer exactly …", bank account, time in WIB; invoice is a real PDF before payment |
| `checkout` | Delivery to a new address | address popup (province → city → district); weight-based rate chosen; shipping in the summary and on the order = 38 kg × Rp8.000 |
| `promotions` | Store voucher with **Use** | WELCOME10 applied ("Code … applied.", new total), then **one** tap places the order with Rp920.000 off |
| `promotions` | Typed voucher | FURNI10 typed while "Use" offers are on the page, Apply, one tap: order total = what the summary showed (with the automatic Belanja 20jt tier) |
| `promotions` | Loyalty points | 250.000 points ticked → total −Rp250.000 → order; balance 0; history lists the order |
| `promotions` | Set with chosen finishes | sold-out combination marked; chosen table + chairs priced at 12% off the pieces; bag line has both finishes |
| `promotions` | Flash sale, frozen clock | countdown "1 day 02:03:04" follows the (frozen, then moved) clock; sale price on the PDP and in the bag; regular price after the end |
| `admin-stock` | Adjust stock, typed | "-5", "5", "-", an empty box and pasted text stay as typed; the stock saved is what the dialog says; anything but a whole number is refused; the keyboard alone opens the menu, saves, and lands back on it |
| `admin-unsaved` | An order made, noted, emailed and edited by staff | Leaving asks only when something isn't saved; Ctrl+S saves but never places or sends; the payment link is asked first and sent once |
| `admin-two-people` | Two staff members with the same voucher open | The later save is refused and keeps what was typed; Load theirs and Save mine anyway work; the same person saving twice is never refused |
| `safety` | Sold out | sold-out finish replaces qty + Add to cart with "Email me when it's back"; subscribing confirms; an in-stock length restores the buttons |
| `safety` | Stock and cancel | order takes 2 from stock; cancel from the order page (confirm sheet) → "Cancelled by you", stock back |
| `safety` | Price changed during checkout | first Place order is refused with "changed from Rp… to Rp…" and the new total; no order; the next tap orders at the new price |
| `safety` | Double tap on Place order | two real taps/clicks 60 ms apart → one order, stock −1 |
| `safety` | Same checkout sent twice at once | two simultaneous POSTs past every button guard → one order, stock −1 |
| `safety` | Back after placing | Back shows the empty bag (no Place order button), no second order; Forward shows the order again |

## How it's built

- **The store** (`tests/E2E/bin/install`): `laravel/laravel` + this checkout (Composer path
  repository, symlinked, posing as the newest tag or the starter's minimum, whichever is higher) +
  Sunrice Account + the starter; `commerce:starter furnishop --demo`. SQLite, file sessions/cache,
  sync queue, mail to the log, Jakarta store time, honeypot off. A copy of the fresh database
  (`database/e2e-pristine.sqlite`) is restored before every run.
- **Test hooks** (`tests/E2E/support/E2eServiceProvider.php`, copied into the app; active only with
  `COMMERCE_E2E=true` outside production): the `e2e_now` cookie freezes the server's clock for
  that browser (`freezeClock()` sets it together with Playwright's page clock), and its requests
  never clear old sessions, which would sign out the shoppers of tests running beside it; every mail's
  recipients and subject go to `storage/e2e-mail.jsonl` (sign-in codes are read from there);
  rate limits use an array store (one IP runs every scenario); SQLite waits for locks and takes
  the write lock up front (`transaction_mode IMMEDIATE`: a deferred read-then-write transaction
  fails at once with "database is locked" when another worker writes). `/_e2e/variants/{sku}`
  (read; POST `stock`/`price`), `/_e2e/points`, `/_e2e/orders` (read by `email`; POST an order's columns), `/_e2e/staff` (POST `email`,
  `locale`) and `/_e2e/mail?to=` let tests set up and check the database without the admin.
- **Specs** (`tests/E2E/specs/*.spec.mjs`) share helpers in `tests/E2E/support/store.mjs`:
  `tap()` (touch on the phone, mouse on the desktop), `signIn()`, `addToBag()`, `choosePickup()`,
  `checkoutTotal()` (waits until no checkout update is in flight), `placeOrder()`, `money()`/`rupiah()`.

### Writing a scenario

- **Isolate by data, not by order.** Scenarios run in parallel against one store. Each uses its
  own shopper (`shopper(testInfo, 'name')` → `qa-name-phone@furnishop.test`, plus a unique phone:
  per-customer voucher limits also count by phone) and its own variant per device (e.g. Natural
  Teak on the phone, Smoked Teak on the desktop). Never change the price or stock of a variant
  another scenario reads; check stock as a difference (`before - 2`), not an absolute number.
- **Wait for the state, not for time.** Use web-first assertions (`await expect(…).toContainText()`)
  and `checkoutTotal()` before pressing Place order; never `waitForTimeout`.
- **Use real input.** `tap()` / `page.touchscreen` on the phone project, so hit-testing and touch
  handlers are exercised; don't `element.click()` from JS.
- **Assert money in the database too** (`orders()`), not only on screen.
- Labels and messages are the store's English copy (Furnishop overrides some core strings); when
  Furnishop's wording changes, the scenario changes with it.

## Bugs it found

- **0.6.65** — checkout: a voucher code typed while store vouchers are offered was sent empty
  ("The voucher code field is required."): the "Use" buttons share the field's name, so
  `form.elements.namedItem('voucher_code')` was a list. Regression test in
  `tests/Frontend/checkout-first-click.test.mjs`.
- Furnishop's order page and payment-confirmation overrides printed the order time in UTC while the
  pay-by deadline said WIB (starter fix: they now use `commerce_time()`/`StoreTime` like core).
