# Payments

Commerce records payments; payment methods say how the customer pays. Three manual methods are
built in (bank transfer, payment instructions such as a QRIS code, and cash on delivery).
Gateways come from extension packages.

## Contents

- [Modules](#modules)
- [Payment settings](#payment-settings)
- [Bank transfer](#bank-transfer)
- [Payment instructions (QRIS, e-wallets…)](#payment-instructions-qris-e-wallets)
- [Cash on delivery](#cash-on-delivery)
- [Fees](#fees)
- [Deadlines](#deadlines)
- [Deposits](#deposits)
- [The pay page](#the-pay-page)
- [Payment confirmations](#payment-confirmations)
- [Marking an order paid](#marking-an-order-paid)
- [Payment states](#payment-states)
- [Webhooks](#webhooks)
- [Missed notifications](#missed-notifications)
- [Gateways](#gateways)

## Modules

| Feature | Gives |
| --- | --- |
| `payments` | Payment at checkout, the pay page and webhooks. Needed by Online store mode. |
| `manual_payments` | Bank transfer, payment instructions and cash on delivery, payment confirmations and Shop → Payments to verify. Needs `payments`. |

Both are available in Online store and Quotation modes. With `payments` off no method is offered.
See [features.md](features.md).

## Payment settings

Settings → Store → Payments (`commerce.settings.payments`) lists the methods in checkout order.
Move them up and down, switch each on or off, and open one to edit it. Settings are stored in the
store settings under `payments.methods.{key}`, the order under `payments.order`.

Every method extending `Payments\PaymentMethodBase` has these fields:

| Field | Key | |
| --- | --- | --- |
| Active | `active` | Off by default. |
| Title, per language | `title` | What customers see; empty uses the method's label. |
| Description at checkout, per language | `description` | |
| Checkout logos | `checkout_logos` | Optional images from the media library. |
| Only from an order total of | `min_total` | |
| Only up to an order total of | `max_total` | `0` or empty: no limit. |
| Only for countries | `countries` | ISO codes (`['ID', 'SG']`), chosen from a searchable list or typed. Empty: everywhere. |
| Only for provinces | `provinces` | Province codes (`['31', '32']`), chosen from the imported provinces or typed. Empty: everywhere. |
| Only with shipping method types | `shipping_methods` | Shipping type keys (`['flat', 'pickup']`). Empty: any. |
| Only for customer roles | `roles` | Role names. Empty: everyone. |
| Fee (fixed) | `fee_fixed` | See [Fees](#fees). |
| Fee (%) | `fee_percent` | |
| Payment deadline (hours) | `deadline_hours` | `24` by default; `0`: never. |

A method is offered when it is active, its module is on and all its rules match the order.

Choose **Checkout logos** to show bank, card or wallet logos below a payment method’s name.
Add alt text to the images in the media library. The logos describe the payment options the
method accepts. The gateway’s own settings control which payment options are available.

## Bank transfer

`Payments\Methods\BankTransfer`, key `bank_transfer`.

- **Bank accounts** (1 to 20): bank, account number, holder, branch and logo. The bank list comes
  from `config('commerce.payments.banks')` (BCA, Bank Mandiri, BNI, BRI, BSI, CIMB Niaga,
  PermataBank, Danamon, BTN, Bank Jago), plus "Other" with a free-text name.
- **Unique code** (`unique_code`): `off`, `add` or `subtract`, between `unique_min` and
  `unique_max` (1–999). See below.
- **Instructions**, per language: shown on the order page and in the "order received" email.
- **Payment confirmation** (`confirmation`): `required` (with a proof), `optional` or `off`.

The order page shows the accounts with copy buttons, the exact amount, the deadline and the
"I have paid" button.

**Unique codes.** With the code on, each open order's transfer amount is different, so you can
tell transfers apart in the bank statement. When the order is placed, `Payments\UniqueCodes`
picks a random value in the range that doesn't give the same amount as another unpaid bank
transfer order from the last 7 days (up to 20 tries). It is added to (or subtracted from) the total
as a `unique_code` adjustment labelled "Unique code". Subtracting never takes the total to zero.

```text
Total Rp150.000  →  with code 237 (add)  →  transfer Rp150.237
```

## Payment instructions (QRIS, e-wallets…)

`Payments\Methods\PaymentInstructions`, for anything that is "pay here, then tell us": a static
QRIS code, an e-wallet number, a marketplace link.

- An **image** (for example the QRIS code), **instructions** per language and the **payment
  confirmation** setting, as for bank transfer.
- You can have several: "Add" on the Payments page creates an instance with a key like
  `instructions_k3x9a` (inactive until you switch it on). Each instance has its own title,
  rules, fee and deadline. Instances can be removed.

## Cash on delivery

`Payments\Methods\CashOnDelivery`, key `cod`.

- Offered only when something needs shipping, plus the shared rules. Use "Only for provinces" and
  "Only with shipping method types" to limit where and how.
- An optional extra fee through the shared fee fields.
- The order goes straight to Processing, unpaid. There is no deadline and no confirmation. Staff
  mark it paid when the cash arrives. A cash-on-delivery order can be completed before it is
  marked paid.

## Fees

`Payments\PaymentFeeProvider` adds the chosen method's fee to the calculation as a fee adjustment
(`payment_fee:{key}`): `fee_fixed` plus `fee_percent` of the subtotal after discounts plus
shipping, less shipping discounts. The fee is part of the totals the customer sees, and of the
totals hash. Methods are offered by the amount before any payment fee.

## Deadlines

When an order is placed with a method, its `Payment` gets `expires_at` from `deadline()`:
`deadline_hours` from now (24 by default), or none for `0` and for cash on delivery. The order's
`expires_at` mirrors it.

- `commerce:tick` expires `pending` and `failed` payments past their deadline, which cancels the
  order and releases its stock, sale quantities and voucher uses (see
  [orders.md](orders.md#expiry-of-unpaid-orders)).
- While a payment confirmation awaits review, the payment is `awaiting_confirmation` and is not
  expired: the customer has paid, as far as anyone knows. After `checkout.confirmation_reminder_hours`
  (24 by default; Settings → Checkout; 0 for never), `commerce:tick` sends staff the "payment
  confirmation to verify" email again, once, and notes it on the timeline.
- A rejected confirmation resumes the deadline, extended by the time it spent in review.

## Deposits

An order can be paid in two parts: a **deposit** at checkout, then the **balance** by a due date.
Commerce has no deposit rule of its own. An extension asks for one from a calculation stage that
runs after the totals (priority above 90) and sets `CalculationState::$deposit`:

```php
class RentalDeposit implements CalculationStage
{
    public function run(CalculationState $state): void
    {
        $state->deposit = [
            'amount' => intdiv($state->totals['total'] * 30, 100), // paid at checkout
            'balance_due_at' => '2026-12-08T00:00:00+07:00',        // or null
            'label' => null,                                        // shown instead of "Pay now (deposit)"
        ];
    }
}

Commerce::registerCalculationStage(RentalDeposit::class, 95);
```

- The deposit counts only when it is more than 0 and less than the total
  (`CalculationState::depositDue()`). It is part of the totals hash, and the cart and checkout
  totals show it with the balance and its due date.
- **Placing the order**: its payment is for the deposit (plus any unique code), with
  `meta.part = deposit`. The order keeps `deposit_total` and `balance_due_at`. An unpaid deposit
  expires like any payment and cancels the order.
- **Deposit paid**: the order is **Partially paid** (`partially_paid`) and moves to Processing.
  `paid_at` stays empty. `DepositPaid` fires and the customer gets "payment received", whose
  summary shows what was paid and the balance. `OrderPaid` fires only once the total is paid.
- **The balance** is paid on the pay page ("Pay the balance" on the order page): a new payment
  for `total − paid_total` with the chosen method (`meta.part = balance`). Fees and unique codes
  don't change once part is paid. If that payment expires, the order stays Partially paid and
  open. Staff can also mark the order paid (`MarkOrderPaid` records the open payment, or the
  balance).
- **Reminders**: `commerce:tick` emails the customer `balance_reminder`
  `checkout.balance_reminder_days` days before the due date (2 by default, 0 for none; Settings →
  Checkout). Once the date passes unpaid, it records it on the timeline, emails staff
  `staff_balance_overdue` and fires `BalanceOverdue`, once per order. Nothing is cancelled; staff
  decide.
- `Order::isPartiallyPaid()` and `Order::balanceDue()` read the state. While something is paid
  and something is left, the payment status is Partially paid, whatever the balance payment is
  doing. Refunds keep their own statuses.

## The pay page

`/order/{key}/pay` (`commerce.order.pay`) lets the customer pay an unpaid order again or with
another available method. The order page links it ("pay again") when the order:

- is not a quote and has a total, with nothing paid;
- is Pending payment or Failed, and unpaid or failed;
- is not a WhatsApp order.

Choosing a method (`Payments\Actions\PayWithMethod`):

- the same method with a pending payment keeps that payment;
- otherwise the open payment is cancelled, the old method's fee is taken out of the total and the
  new one's added, the order gets the new method and deadline, and a new `Payment` starts.

Accepted quotes and unpaid manual orders are paid here too. Staff can email the link with "Send
payment link" on the order page.

A gateway that sends the customer back uses `/order/{key}/payment/return`
(`commerce.order.payment-return`); methods that implement `HandlesReturn` read the result there.
The result is recorded whoever returns, so a `handleReturn()` should ask the gateway rather than
trust the query string. The order's signed-in account goes to the order. A visitor who isn't
signed in (back in another browser from an e-wallet app, for example) is sent to sign in, then to
the order. Someone signed in to another account gets 404. Nothing about the order is shown before
that.

## Payment confirmations

For bank transfer and payment instructions with confirmation `required` or `optional`.

**1. The customer confirms** at `/confirm-payment` (`commerce.confirm-payment`), reached from the
order page or My Account (`/confirm-payment?order={key}`). The page is for the order's signed-in
account; without an order key it goes to My Account → Orders.

| Field | Rules |
| --- | --- |
| Sender name | Required |
| Sender bank | Optional |
| Amount | Required, whole amount |
| Transfer date | Required, not in the future |
| Account paid into | Required when the method has accounts |
| Proof | An image (jpg, png, webp; not animated, up to 16 million pixels) or PDF up to `commerce.payments.proof_max_kb` (5,120 KB); required when confirmation is `required` |
| Note | Optional |

The form has a honeypot, a rate limit of 10 an hour per order and IP, and a captcha when Sunrice
has one configured. Proofs are stored on the private `commerce.payments.proof_disk` (images are
checked before they are unpacked, then re-encoded with PHP GD or Imagick: upright, and at most 6 million pixels) and deleted by `commerce:prune` after `proof_retention_days` (365).
Staff with `commerce.payments.verify` open them at `admin/commerce/confirmations/{id}/proof`: images inline,
PDFs as a download with `Content-Security-Policy: sandbox`, or inline (still sandboxed) with `?view=1` so the
browser's PDF viewer shows them. They stream through `Support\FileStream`, so they open on
[restricted hosting](installation.md#restricted-hosting) where `fpassthru()` is disabled.

`Payments\Actions\SubmitPaymentConfirmation` creates the `PaymentConfirmation` (`submitted`) and
records the payment as **Awaiting confirmation**, which pauses its deadline. The customer is
emailed "payment confirmation received"; staff get "payment confirmation to verify" (the
addresses in the email's settings and users with its roles, Shop Manager by default).

**2. Staff review** is available in **Shop → Payments to verify** and from **Review** in the
order's Payments section. Both open the same dialog for staff with
`commerce.payments.verify`. The dialog shows the sent and expected amounts, transfer details
and any proof. The list supports searching by order number or sender, sorting and pagination.
Use the status tabs to see waiting, approved and rejected confirmations.

| Action | `Payments\Actions\ReviewPaymentConfirmation` | Result |
| --- | --- | --- |
| Approve | `approve($confirmation, $actor, anyway: false)` | The payment is recorded paid (reference `confirmation:{id}`, dated the transfer date). The order moves to Processing and the paid effects run. A smaller amount than expected needs "approve anyway". |
| Reject | `reject($confirmation, $reason, $actor)` | The payment is pending (Unpaid) again and its deadline resumes. The customer is emailed the reason and a link to confirm again. |

## Marking an order paid

Staff with `commerce.payments.verify` can mark an unpaid order paid without a confirmation (a
transfer seen in the bank app, cash collected, a WhatsApp order settled), with a reference, a date
and the account (`Orders\Actions\MarkOrderPaid`). The open payment is used, or a manual one is
created for what's left.

## Payment states

A `Payment` is one attempt to pay an order with a method:

| Status | Order payment status |
| --- | --- |
| `pending` | Unpaid |
| `awaiting_confirmation` | Awaiting confirmation |
| `paid` (a deposit, the balance still due) | Partially paid |
| `paid` | Paid |
| `failed` | Failed |
| `expired`, `cancelled` | Unpaid |
| `partially_refunded`, `refunded` | Partially refunded, Refunded (by the order's totals) |

`Payments\Actions\RecordPaymentResult` is the only writer of payment state: payment rows, the
order's payment status, `paid_total` and `refunded_total`. Never update them yourself.

```php
app(RecordPaymentResult::class)->handle($payment, PaymentResult::paid($amount, $reference), Actor::gateway('midtrans'));
```

It locks the payment and the order and accepts only results that move the payment forward:

| From | Accepted results |
| --- | --- |
| `pending` | paid, awaiting confirmation, failed, expired, cancelled |
| `awaiting_confirmation` | paid, pending, failed, cancelled |
| `failed` | paid, pending, awaiting confirmation, expired, cancelled |
| `expired`, `cancelled` | paid |
| `paid`, `partially_refunded` | refunded |
| `refunded` | — |

Anything else is ignored and `handle()` returns `false`, so webhooks, returns and staff can report
the same thing twice. Each accepted result writes a timeline line and moves the order:

- paid → Processing (from Pending payment or Failed);
- failed → Failed (from Pending payment);
- pending → Pending payment (from Failed);
- expired → Cancelled (from Pending payment or Failed).

After commit it dispatches `PaymentRecorded`, and `PaymentSucceeded` with `OrderPaid`,
`PaymentFailed` or `PaymentExpired`. `OrderPaid` sends "payment received", grants downloads (with `digital.grant_on`
`paid`), and updates sales counts and customer stats.

Three results are treated with care:

- **Less than due**: a paid result whose amount is below the payment's is not recorded (the payment
  stays open); a timeline note shows both amounts, and staff can mark the order paid.
- **Paid on a cancelled payment**: cancelling a payment here (the customer chose another method on
  the pay page) doesn't close the gateway's page, so the customer can still pay there. While the
  order is open that payment is recorded paid and counts towards the order, with a timeline note;
  once the order is paid in full, its other open payments are cancelled. The order's total keeps
  the method chosen last, so a different fee can leave a small balance or surplus for staff to
  settle. When the order itself was cancelled, the next rule applies.
- **Paid after cancellation**: a gateway can confirm a payment after the order was cancelled (by its
  deadline, the customer or staff) and its stock, sale quantities and vouchers were released. The payment is recorded paid, but the order
  stays Cancelled and `OrderPaid` doesn't fire (no downloads, invoice or "payment received"). Instead
  `PaymentAfterCancellation` fires, the timeline says so, and staff get `staff_paid_after_cancel` to
  refund the customer or reinstate the order.

## Webhooks

`POST /commerce/webhooks/{method}` (`commerce.webhooks`; the path is
`commerce.storefront.paths.webhooks`) has no session and no CSRF, and is limited to 300 calls a
minute per IP. It needs the `payments` feature, and the method must implement `HandlesWebhooks`
(404 otherwise).

Each call is logged in `commerce_webhook_calls` (method, event id, a SHA-256 of the payload,
status, error, payment):

1. The method parses and verifies it (`parseWebhook()`). A bad signature (`InvalidWebhook`)
   answers `400` and is logged `failed`.
2. **Duplicates** are ignored: an event id already logged for this method answers `200` with
   `duplicate: true` and is logged `ignored`. A unique index catches two copies arriving at once.
3. The payment is found by method and reference; an unknown reference answers `200` and is logged
   `ignored`.
4. The result goes through `RecordPaymentResult`. The call is logged `processed`, or `ignored`
   when the result changed nothing. An exception answers `500` so the gateway retries: the failed
   call gives its event id back (kept in its error), so the retry is processed, not ignored.

## Missed notifications

A gateway tells the store about a payment with a webhook. If that call never arrives (the store was
down or deploying, a firewall, a wrong notification URL in the gateway's dashboard), the order would
stay unpaid although the shopper paid. `commerce:tick` (every minute) therefore asks the gateway
again about each payment still waiting (`Payments\PaymentRecheck`):

- only methods that can be asked: `SupportsStatusCheck::check()` (Midtrans, Xendit and every
  `GatewayMethod`), or `StartsCheckoutSession::checkoutStatus()` for a hosted checkout not yet
  promoted to an order;
- first 2 minutes after the payment page was made (the webhook usually comes first), then backing
  off: 5, 10, 20, 30 minutes, then hourly;
- it stops at the payment's deadline, where the order expiry asks one last time and expires it
  ([Deadlines](#deadlines)), or after 72 hours for a payment without one;
- what the gateway says goes through the same code as its webhook (`RecordPaymentResult`, which only
  moves a payment forward under a row lock; `ResolveCheckoutSession::promote()` for a hosted
  checkout), so a webhook and a re-check reporting the same payment change it once — one timeline
  line, one `OrderPaid`, one email;
- the next ask is saved on the payment (`meta.recheck`: count, last and next time) before the
  gateway is called, so overlapping runs or a hanging gateway never ask twice in a row; a payment
  whose check fails is reported and asked again at its next time; at most 50 payments are asked per
  run. After a scheduler outage, the next run asks every payment that is due.

```php
// config/commerce.php
'payments' => [
    'recheck' => [
        'enabled' => env('COMMERCE_PAYMENT_RECHECK', true), // false: webhooks only
        'intervals' => [2, 5, 10, 20, 30, 60],              // minutes between asks; the last one repeats
        'max_hours' => 72,                                  // payments without a deadline
    ],
],
```

A published `config/commerce.php` without the `recheck` block keeps these defaults. Status checks
count against the gateway's API limits: with hourly asks after the first hour, a payment waiting a
day is asked about 30 times. Webhooks stay the main path; the re-check is the safety net.

## Gateways

Gateway packages register their own methods with `Commerce::registerPaymentMethod()`: redirects,
embedded widgets or virtual accounts, with returns, webhooks, refunds, cancelling, status checks
and unique codes as optional contracts. See [extending.md](extending.md#payments).

| Package | Gateway |
| --- | --- |
| [`sunrice/commerce-midtrans`](https://github.com/Digital-Citra-Kreatif/sunrice-commerce-midtrans) | Midtrans Snap: cards, e-wallets, QRIS, virtual accounts |
| [`sunrice/commerce-xendit`](https://github.com/Digital-Citra-Kreatif/sunrice-commerce-xendit) | Xendit invoices: virtual accounts, e-wallets, QRIS, cards |

Each adds a module (Settings → Store → Features, Payments) and a method under Settings → Store →
Payments; its README covers the keys and the webhook URL.

### Hosted checkout sessions

A redirect gateway implementing `Payments\Contracts\StartsCheckoutSession` can open a
payment page before an order is placed in Online store mode. Commerce passes the gateway an order
snapshot for the amount and customer details. It holds the checkout's stock and discounts until
payment starts or Commerce confirms the shopper can return to editing.

- `checkoutStatus(Payment)` returns `null` only when the provider has no transaction for the
  session. Throw for connectivity errors or ambiguous responses.
- `cancelCheckoutSession(Payment)` returns `true` only when the hosted session can no longer
  accept a payment. A missing transaction alone is insufficient.
- A verified pending, awaiting-confirmation, or paid result promotes the snapshot to a numbered
  order. The browser return, checkout page, and webhooks can all reconcile the payment.
  `commerce:tick` reconciles overdue reservations using the gateway's payment deadline.

For hosted drafts using the standard `GatewayMethod::start()`, Commerce records a claim on
the payment, releases its own database locks, then calls `createPayment()`. The provider
must return the URL to Commerce and leave delivery to the storefront. Commerce publishes
that URL only after checking the draft and claim again. A competing submission can reuse
a saved URL but cannot open another page while creation is in progress. If the process
dies before it saves the URL, the reservation stays until draft expiry. Keep the scheduler
running. Custom start implementations and payments on placed orders retain their locking
behavior. A transaction opened by the calling application still spans the gateway call.

By default, `commerce:tick` checks overdue hosted checkout sessions inline. For slow providers,
start a worker on a dedicated queue (for example `php artisan queue:work --queue=payment-checks`)
and set `COMMERCE_SESSION_EXPIRY_QUEUE=payment-checks` with an asynchronous queue connection.
If you published the config, add `payments.session_expiry_queue` to `config/commerce.php`.
A sync connection keeps inline processing. Monitor the queue since reservations stay held
until a worker confirms the result. Clear the setting to return to inline checks after draining it.

The scheduler reads IDs in groups of 100. Each job rechecks the deadline and draft state before
contacting the provider. Use a shared cache supporting atomic locks across schedulers and workers.
Duplicate dispatches and overlapping workers have separate 15-minute locks. Keep provider and
worker timeouts below that interval and the worker timeout below the queue retry interval.
An inconclusive payment check keeps the reservation for the next tick.
