# Testing concurrency

Stock, vouchers, flash sales, gift cards, points, payments, refunds, order numbers and carts are
changed by many requests at once: two shoppers buying the last unit, a double tap on **Add to cart**
or **Place order**, a payment gateway retrying its notification while the shopper cancels. The usual
suite can't show what goes wrong then: it runs on SQLite (one writer at a time) and wraps every test
in a transaction. `tests/Concurrency` runs the real thing: several PHP processes on one MySQL or
MariaDB database, doing the same thing at the same instant, and then checks what must always hold.

## Running it

The tests are skipped unless both are set: `COMMERCE_CONCURRENCY_TESTS=1` and a MySQL/MariaDB
connection. Use an **empty database** of its own: each test migrates it and commits its rows (the
workers can't see rows inside the test's transaction).

```bash
COMMERCE_CONCURRENCY_TESTS=1 DB_CONNECTION=mysql DB_HOST=127.0.0.1 DB_PORT=3306 \
DB_DATABASE=commerce_race DB_USERNAME=race DB_PASSWORD=secret \
vendor/bin/pest tests/Concurrency
```

A database and user for it on a local MariaDB:

```sql
CREATE DATABASE commerce_race;
CREATE USER 'race'@'127.0.0.1' IDENTIFIED BY 'secret';
GRANT ALL ON commerce_race.* TO 'race'@'127.0.0.1';
-- afterwards: DROP DATABASE commerce_race; DROP USER 'race'@'127.0.0.1';
```

CI runs it in the `concurrency` job of `.github/workflows/tests.yml` (MySQL 8 service). It takes a
minute or two: every race boots its workers first.

## How a test works

```php
it('puts a guest\'s parallel first taps into one cart', function () {
    $session = Str::random(40);

    $results = $this->race(array_fill(0, 8, ['guestAddToCart', ['session' => $session, 'variant' => $this->mug->id]]));

    expect($this->unexpected($results, []))->toBe([])
        ->and(Cart::query()->count())->toBe(1);
});
```

- `ConcurrencyTestCase::race($calls)` starts one PHP process per call (`tests/Concurrency/worker.php`).
  Each boots the workbench app on the test's database, waits for a shared start time (`$lead`
  seconds after launch, so every worker has booted) and runs one method of `Scenarios` with its
  arguments. It returns each worker's outcome: `['ok' => true, 'result' => …]`, or the exception's
  short class name and message.
- `unexpected($results, ['CheckoutRefused'])` keeps only the answers that aren't fine: SQL errors,
  deadlocks that escaped a retry, crashes. A refusal you expect (out of stock) is listed.
- Assert the **invariant**, not one timing: never oversold, one order per submit, limits never
  exceeded, balances never negative, numbers unique.
- To prove a test catches its bug, run it once on the code before the fix (`git stash` the fix):
  it must fail there.

Workers run with array cache and sessions: a scenario that depends on the browser session sets the
session id itself (`guestAddToCart`). Add a scenario method to `Scenarios` for anything new.

## What is covered

| Test | Invariant |
|---|---|
| `CheckoutRaceTest` sells the last units | few units, more buyers at once: as many orders as units, the rest refused, stock 0, never below |
| … numbers the first orders of a new day | no daily counter yet, 10 checkouts at once: numbers 1–10, invoices unique, no error |
| … keeps a voucher's total limit | a voucher with 2 uses, more checkouts at once: 2 redemptions |
| … per-customer and first-order voucher limits | 4 carts of one account at once: the voucher once |
| … a single-use code once | 8 shoppers check out with the same batch code at once: one order gets it, one redemption |
| … flash sale allowance across one account's carts | per-customer limit 1, 4 carts at once: all 4 bought, 1 at the sale price, 3 at the regular price, 1 sold |
| … sells the last sets | a set of six chairs whose finish the buyer picks, six of each finish, 8 checkouts at once picking both: 2 orders, both finishes at 0, 12 chairs on the orders' component lines |
| `AddressRaceTest` saves the first addresses | 8 customers without an address save one at once, in the address book and while placing an order: no deadlock, one default shipping and billing address each |
| … moves the defaults of returning customers | 4 customers move their defaults while 4 others save a first address: no deadlock, one default each |
| … one customer saves several addresses | 4 saves by one customer at once: 4 addresses, one default |
| `CartAndWalletRaceTest` counts every tap | 8 taps of Add to cart: one line, quantity 8 |
| … a guest's parallel first taps | 8 taps before any cart cookie: one cart, one line, quantity 8 |
| … never adds more than the stock | stock 3, 8 taps: 3 in the cart |
| … spends points once | 5 debits of 30 from 100 points, each after reading the balance: 90 taken, balance 10 = ledger |
| … gives a bonus once | 6 credits of one bonus reference (sign-up) at once: 10.000 added once, one ledger line |
| `PaymentsRaceTest` | a gateway's repeated notification recorded once; cancel, expiry and payment together end consistent; refunds never exceed what was paid, restock once |

## Patterns that held up

- **Lock before the first plain read.** On MySQL (REPEATABLE READ) a transaction's plain reads come
  from a snapshot taken at its first plain read; a lock taken later doesn't refresh it. `PlaceOrder`
  locks the cart, then the account's customer row, before anything else, so the per-customer counts
  (vouchers, first order, flash sale allowance) see orders the account placed meanwhile. Read
  balances from the locking read itself (`Wallet::debit`).
- **Insert-or-get on a unique key for things made on first use.** `FOR UPDATE` on a missing row
  takes a gap lock that two transactions share, and both then insert: deadlock. Use one atomic
  upsert (`Sequences::next`) or `INSERT IGNORE` on a unique key followed by a locking read (a new
  guest cart: `CartManager::create()` derives the token from the session, so parallel first adds
  name the same cart).
- **Update a customer's rows by id, not by `customer_id`.** An `UPDATE … WHERE customer_id = ?` also
  locks the gap where that customer's next row goes, and matches nothing for a new customer, whose gap
  every other new customer shares: both then insert and deadlock. `SaveAddress` locks the customer
  row, reads the ids to change and updates those.
- **Never catch a deadlock inside a nested transaction.** MySQL has already rolled the whole
  transaction back; the code would carry on in autocommit. Let it reach the outer
  `DB::transaction(…, 3)`, which retries.
- **Re-price, don't refuse, when a limit runs out under you.** A flash sale allowance used by another
  cart meanwhile makes the line fall back to the regular price with a notice; the totals check then
  asks the shopper to confirm the new total (`CheckoutChanged`).

### Repeatable catalog and checkout profile

Run this separately from the multi-process database tests, on an idle machine
with the default in-memory SQLite test configuration.

```sh
COMMERCE_BENCH=1 COMMERCE_BENCH_RUNS=20 vendor/bin/pest tests/Feature/Catalog/ProductViewBenchmarkTest.php
```

Compare the same PHP version, database, hardware and sample size. This reports
the median, nearest-rank p95 and last query count for each operation on 2,400
variants and a 200-line cart. The default five samples are for quick checks.
Use 20–100 for comparisons. The HTTP requests run inside Laravel, excluding
network and browser time. Run CheckoutRaceTest separately against a disposable
database to check that 20 shoppers competing for five units place exactly five
orders, with five units deducted once.
