# Pricing, promotions and taxes

One calculator prices everything: the cart, checkout, placing an order, manual orders, order edits,
quotes and the MCP tools. The browser only sends what the customer wants (a variant, a quantity, a
code, a choice); every amount is computed on the server from the catalog and the rules.

## Contents

- [Money](#money)
- [The calculation](#the-calculation)
- [Unit prices](#unit-prices)
- [Pricing rules](#pricing-rules)
- [Bulk prices on the storefront](#bulk-prices-on-the-storefront)
- [Flash sales](#flash-sales)
- [Vouchers and automatic discounts](#vouchers-and-automatic-discounts)
- [Store vouchers on product pages](#store-vouchers-on-product-pages)
- [Store vouchers in the cart and checkout](#store-vouchers-in-the-cart-and-checkout)
- [Vouchers applied automatically](#vouchers-applied-automatically)
- [Loyalty points](#loyalty-points)
- [Taxes](#taxes)
- [Staff prices in manual orders, edits and quotes](#staff-prices-in-manual-orders-edits-and-quotes)
- [Running a calculation in code](#running-a-calculation-in-code)

## Money

- Every amount is an **integer in the currency's smallest unit**. For Rupiah (0 decimals) that is
  whole rupiah: `150000` is Rp150.000. With 2 decimals, `1999` would be 19,99.
- Percentages are **basis points**: `1100` is 11%, `10000` is 100%.
- Percent math rounds half up: `amount × basisPoints ÷ 10000`.
- An amount spread over lines (an order discount, a tax) uses the largest-remainder method, so the
  parts always add up to the whole exactly (`Support\Allocator::proportional()`).

The currency is set in Settings → Store → General → Currency (`general.currency`):

| Key | Default | |
| --- | --- | --- |
| `code` | `IDR` | Three letters. Can't be changed once there are orders. |
| `symbol` | `Rp` | |
| `position` | `left` | `left` or `right` of the amount |
| `space` | off | A space between symbol and amount |
| `thousands` | `.` | `.`, `,`, space or none |
| `decimal` | `,` | `,` or `.` |
| `decimals` | `0` | 0 to 3 |

```php
commerce_money(150000);              // "Rp150.000"
commerce_money(150000, false);       // "150.000"
Commerce::money(150000)->format();   // "Rp150.000"
app(\Sunrice\Commerce\Support\MoneyFormatter::class)->parse('Rp150.000'); // 150000
```

`Support\Money` is an immutable value with `add()`, `subtract()`, `multiply()`, `percent()` and
`format()`. In the admin bundle, `api.formatMoney()` and `api.parseMoney()` use the same format.

Only one currency per store is supported.

## The calculation

`Pricing\Calculator` runs stages in priority order over a `CalculationState`:

| Priority | Stage | What it does |
| --- | --- | --- |
| 10 | Lines | Drops lines that can't be bought (unpublished, out of stock, hidden prices, quantity rules…) with a notice; a line with too little stock is cut to what's left. Sets each line's flags: needs shipping, downloadable, tax class. |
| 20 | Unit prices | Asks every price candidate provider; the lowest candidate wins (see [Unit prices](#unit-prices)) |
| 25 | Staff prices | Unit prices set by staff (admin and quote channels only) |
| 30 | Subtotals | Line subtotal = unit price × quantity |
| 40 | Discounts | Automatic discounts, then voucher codes, then extension discounts |
| 45 | Staff discount | A discount set by staff, spread over the lines |
| 50 | Shipping | Rates for the destination when a line needs shipping; the chosen rate's cost |
| 55 | Staff shipping | A shipping label and cost set by staff, replacing the quoted rate |
| 60 | Shipping discounts | Free-shipping vouchers and extension shipping discounts |
| 70 | Fees | The payment method's fee and extension fees |
| 80 | Taxes | The tax calculator (zero while Taxes is off) |
| 90 | Totals | Adds it all up |
| 95 | Loyalty points | The customer's points pay part or all of the total (see [Loyalty points](#loyalty-points)) |

The totals:

```
total = subtotal − discount + shipping − shipping_discount + fee + tax added on top − points
```

- A line is never discounted below zero, and the total never goes below zero.
- Shipping discounts never exceed the shipping cost.
- With prices including tax, the tax is part of the subtotal and only reported (`tax`). With prices
  excluding tax, it is added to the total.
- For bank transfers with a unique code, the code is added to (or taken off) the total when the
  order is placed (see [payments.md](payments.md)).

The state also collects **notices**: lines removed or cut, codes that don't apply, flash sale
limits. The cart and checkout show them.

`CalculationState::hash()` fingerprints what the customer will pay. Checkout renders it in the form
and placing the order compares it, so a price that changed in between (a sale ended, a rule was
edited) shows "Prices changed" instead of charging a different amount (see
[checkout.md](checkout.md)).

Extensions add providers and stages at any priority; see [extending.md](extending.md#pricing).

## Unit prices

For each line, every price candidate provider offers zero or more prices. The **lowest wins**, and
candidates never stack. When two are equal, the provider registered with the lower order number
wins.

| Order | Provider | Candidate | Module |
| --- | --- | --- | --- |
| 0 | Base price | The variant's price; for a bundle, its bundle price (see [catalog.md](catalog.md#bundles)) | — |
| 5 | Flash sale | The running sale's price, for the units the cap and the customer's limit leave (the rest of the line is split off at the regular price, see [Flash sale limits](#flash-sale-limits)) | `flash_sales` |
| 10 | Product bulk prices | The best of the product's own tiers reached by the quantity | `pricing_rules` |
| 20 | Pricing rules | The best tier of every matching rule, for the counted quantity | `pricing_rules` |
| 100 | Extensions | Registered with `Commerce::registerPriceCandidateProvider()` (order 100 unless given) | — |

The winner's source is saved on the cart line and the order item (`price_source`: `type` is
`base`, `flash_sale`, `tier`, `price_rule` or `manual`, with its id and label), so the order page
shows where each unit price came from.

**Compare-at price** is for display only: it shows as the struck-through "was" price. It is never a
candidate. A line counts as **on sale** when its price came from a flash sale, or its unit price is
below the variant's compare-at price. Vouchers can leave such lines out.

Tier and rule prices are computed from the variant's own price, not from another candidate:

| Tier type | Unit price |
| --- | --- |
| `percent_off` | price − price × value (basis points) |
| `amount_off` | price − value, not below zero |
| `fixed_price` | value |

Example: a shirt costs Rp100.000. A flash sale prices it at Rp85.000; a "Reseller" rule gives 20%
off from 1 unit (Rp80.000); the product's own tier gives 10% off from 10 units (Rp90.000). A
reseller buying 12 pays Rp80.000 per unit; the line's source is the pricing rule.

## Pricing rules

Shop → Pricing rules (`pricing_rules` module, permission `commerce.pricing-rules.manage`) holds bulk,
tier and customer-role prices.

| Field | Values |
| --- | --- |
| Name, Active | |
| When | An optional start and end |
| Customers (audience) | `everyone`, `guests` (only), `signed_in`, `roles` (with chosen roles, for example Reseller) |
| Products (scope) | `all`, `products`, `variants`, `categories` (including subcategories), `brands` |
| Count the quantity (quantity basis) | `variant` (the line), `product` (all the product's variants in the cart), `rule` (every item the rule covers: mix and match) |
| Prices (tiers) | 1 to 20 tiers: from N units, percent off, amount off per unit, or a fixed unit price |
| Priority | Display order only; the best price always wins |

- A rule applies while it is active, inside its dates, the customer is in its audience and the
  variant is in its scope.
- A **role price** (wholesale, reseller) is a rule for that role with one tier from 1 unit.
- Of all matching rules, the lowest price wins.
- The product page shows the visitor's quantity ladder: one unit at the current price, then every
  quantity where the product's tiers or the matching rules give a lower price, with the unit price
  and the saving (see [Bulk prices on the storefront](#bulk-prices-on-the-storefront)).
- **Dates** are moments: the admin sends them in UTC, and a date with an offset
  (`2026-12-12T00:00:00+07:00`, from an MCP tool or a script) is kept as that moment (before 0.6.37
  its wall-clock time was saved as UTC, 7 hours late in Jakarta). A rule that starts or ends on a
  schedule changes kept product pages within `commerce.cache.product_pages_ttl` (5 minutes); carts
  and checkout price with the current time, so checkout shows "Prices changed" across a boundary.
- The **priority** only orders the list: the lowest price wins whatever the order.

Products' own bulk prices (product data → Bulk prices) work the same way for everyone; see
[catalog.md](catalog.md#bulk-prices).

## Bulk prices on the storefront

Since 0.6.37 a bulk price is visible wherever the shopper decides, worked out by the same rules the
calculator charges with (`Promotions\TierLadder`).

Example: **Aruna Dining Chair**, Rp1.950.000, in Natural Teak and Smoked Teak, with the product's
own bulk prices 4+ at 5% off and 6+ at 10% off:

| Quantity | Unit price | Saving |
| --- | --- | --- |
| 1–3 pcs | Rp1.950.000 | |
| 4–5 pcs | Rp1.852.500 | -5% |
| 6+ pcs | Rp1.755.000 | -10% |

**How the quantity is counted.** The product's own bulk prices for all its variants, and pricing
rules counted *per product*, add up every variant in the cart: 2 Natural + 1 Smoked is 3 chairs
(regular price), 2 + 2 is 4 (5% off on both lines). A variant's own bulk prices, and rules counted
*per variant*, count that variant's line only. Rules counted *across every product of this rule*
add up all the cart lines the rule covers (mix and match).

**Math.** Percent tiers come off the variant's own price and round half up to the currency's
smallest unit: 5% of Rp1.999.999 is Rp99.999,95, so Rp100.000 off (Rp1.899.999). Amount-off tiers
never go below zero; fixed prices replace the price. Savings shown in percent are rounded *down* to
a tenth (Rp1.300.000 → Rp1.200.000 is 7,69%: "-7,6%"), so a shopper is never promised more than
they get.

**With other promotions.**

- **Flash sales:** the lowest candidate wins, never stacked. A 7% flash price beats the 4+ step
  (5%) and loses to the 6+ step (10%); the ladder on the product page leaves out steps the running
  sale already beats ("1–5 pcs Rp1.813.500, 6+ pcs Rp1.755.000"). Flash sale units count against
  the sale's cap only when the sale price is the one charged.
- **Vouchers** apply after unit prices: a 10% voucher on 4 chairs at Rp1.852.500 takes Rp741.000
  off Rp7.410.000. A bulk-priced line is **not "on sale"** (only flash sale prices and prices below
  the compare-at price are), so **Not for items already on sale** still applies to it. To keep a
  voucher off bulk-priced lines, turn on its own condition **Not for items at a bulk price**
  (0.6.49, see [Conditions](#conditions)).
- **Loyalty points** are earned on what the order paid for products after discounts, so on the bulk
  price.
- **Taxes** are worked out per line on the bulk-priced total (Rp7.410.000 + 11% = Rp8.225.100 with
  prices excluding tax; Rp734.324 included with prices including tax). When prices are shown
  differently from how they are entered, the ladder is converted like every other price.
- **Role prices** (a pricing rule for a role from 1 unit, "Trade -7%") are the visitor's price on
  product pages and cards too, struck through from the regular price. Only that role sees them:
  signed-in visitors never get a kept page. Bulk steps lower than the role price still win once
  reached. A role price is not a sale: no Sale badge (0.6.40), and vouchers for items not on sale still
  apply to it. Listing filters and sorting by price use the public price.

**Where shoppers see it** (switches in [theming.md](theming.md#bulk-prices)):

- **Product page** (`partials.bulk-pricing`): the ladder of the chosen variant, the row for the
  quantity marked. With commerce.js the marked row follows the quantity, plus what the cart already
  holds (counted as above); the price block shows that row's unit price with the regular price
  struck through; a note says what the next step needs ("Tambah 2 lagi (pilihan apa saja), jadi
  Rp1.755.000 per pcs (hemat 10%)"); since 0.6.44 nothing once the last step is reached (the marked
  row and the subtotal below say it). Choosing another variant shows its ladder; a variant without one
  hides the table. The floating buy bar copies the price again.
- **Product page subtotal** (`partials.buy-subtotal`, 0.6.44, `ProductView::subtotal()`): right under the
  quantity and Add to cart, "Subtotal Rp1.950.000" for one, "Subtotal 7 × Rp1.755.000 = Rp12.285.000" and
  a green "You save Rp1.365.000" (against the variant's own price × the quantity) when a bulk price, flash
  sale or pricing rule lowers it. Same math as the cart: the unit price is the step reached by the
  quantity plus what the cart holds (counted as above), already rounded per unit like the cart, times the
  quantity. It follows the stepper, typing, the variant and the cart, is announced politely once the
  quantity settles, keeps its saving line's room (no layout shift) and is absent when prices are hidden or
  on request. With prices shown converted for tax (entered incl., shown excl.), the cart converts the line
  total, so it can differ from this unit × quantity by rounding.
- **Product cards** (`partials.bulk-hint`): "Beli banyak hemat s.d. 10%" / "Buy more, save up to
  10%", for the products whose first variant has a ladder for the visitor.
- **Cart page and drawer lines** (`partials.cart-line-tier`): since 0.6.44 two short lines, a small tag
  and the saving ("[Grosir −5%] Hemat Rp195.000") and the nudge ("Tambah 2 lagi, hemat 10%"); screen
  readers get the full sentences ("Harga grosir -5% · hemat Rp195.000", "Tambah 2 lagi (pilihan apa
  saja), jadi Rp1.755.000 per pcs (hemat 10%)"). Nothing is promised past the
  stock left (a step counted per variant needs room on the line; per product, in all its variants).
  The cart JSON carries it as `lines[].tier`.
  Moving along the ladder (the 4th chair reaches the 4+ price, or one fewer leaves it) doesn't
  show the cart's "The price of … changed" warning: that warning is for prices the store changed
  (0.6.40).
- **Orders** keep the unit price, the regular unit price and its source (`price_source`: `tier` with
  the quantity it starts at, or `price_rule` with the rule's name). The order page and My Account
  show the regular price struck through ("4 × ~~Rp1.950.000~~ Rp1.852.500"); staff see "Bulk
  price: from 4 units" or "Pricing rule: Trade". Later changes to the rules don't change placed
  orders. A refund is an amount staff choose (orders.md, Refunds): for 2 of 6 chairs bought at
  the 6+ price, refund what they paid, 2 × Rp1.755.000; the chairs kept are not re-priced to the
  4–5 step. Loyalty points come back in the same share.

In code:

```php
use Sunrice\Commerce\Catalog\ProductView;
use Sunrice\Commerce\Promotions\TierLadder;

$view = commerce_product($entry);              // ProductView
$view->tierLadder();                           // the default variant's steps for this visitor
$view->tierLadder($variant);                   // [['min_qty' => 4, 'max_qty' => 5, 'amount' => 1852500,
                                               //   'price' => 'Rp1.852.500', 'was' => 'Rp1.950.000',
                                               //   'percent' => 5.0, 'label' => '-5%', 'basis' => 'product'], …]
$view->hasBulkPrices();                        // any variant has a ladder
$view->bulkSaving();                           // 10.0 (the card hint), or null
TierLadder::formatPercent(7.5);                // "7,5%" in Indonesian, "7.5%" in English

$cart = \Sunrice\Commerce\Cart\CartView::for($cartModel);
$cart->lineTier($cart->lines[0]);              // ['saving' => 390000, 'unit_saving' => 97500, 'percent' => 5.0,
                                               //  'next' => ['count' => 2, 'price' => 1755000, 'percent' => 10.0, 'any' => true]]
```

```blade
{{-- A theme's own bulk table: the default variant's ladder. --}}
@foreach ($product->tierLadder() as $step)
    <p>{{ $step['max_qty'] ? $step['min_qty'].'–'.$step['max_qty'] : $step['min_qty'].'+' }} pcs:
       {{ $step['price'] }} {{ $step['label'] }}</p>
@endforeach
```

Setting one up in code, as the admin does (Shop → Pricing rules; the product editor's **Bulk prices**
tab for a product's own):

```php
use Sunrice\Commerce\Promotions\Actions\SavePricingRule;

$save = app(SavePricingRule::class);
$save->handle($save->blank(), [
    'name' => 'Aruna 4+ / 6+', 'active' => true, 'audience' => 'everyone',
    'scope' => 'products', 'targets' => [['type' => 'product', 'id' => $product->id]],
    'quantity_basis' => 'product', 'priority' => 0, 'dates' => ['start' => null, 'end' => null],
    'tiers' => [
        ['min_qty' => 4, 'type' => 'percent_off', 'percent' => 5],
        ['min_qty' => 6, 'type' => 'percent_off', 'percent' => 10],
    ],
]);
```

## Flash sales

Shop → Flash sales (`flash_sales` module, permission `commerce.flash-sales.manage`).

| Field | |
| --- | --- |
| Name, URL slug | The sale's page is `/flash-sale/{slug}`; an empty slug is made from the name |
| Active | |
| When | Start and end, both required |
| Badge | Short text, for example "12.12" |
| Description, Banner | Per language; an image |
| Show a countdown | On product pages and cards |
| Show how much is sold | A progress bar, for items with a cap |
| Announce it before it starts | The teaser: the sale is listed (and its page opens) before it starts |
| Units per customer | The default per-customer limit at the sale price |
| Products | 1 to 200 items (below) |

Each item is a **product** (all its variants) or one **variant**, with:

- a sale price: percent off, amount off, or a fixed price;
- a cap: units at this price (optional);
- units per customer (optional; overrides the sale's).

How it works:

- The sale price applies only between the start and the end, while the sale is active.
- A variant's own item wins over an item for its whole product.
- **Overlaps are refused**: an active sale can't share a variant with another active sale whose
  dates overlap.
- **Cap.** While units are left, the sale price applies. If a line asks for more units than are
  left, those units are at the sale price and the rest at the regular price (0.6.77, see
  [Flash sale limits](#flash-sale-limits)). When the cap is used up, the item is back at its regular
  price, on listings too.
- **Per customer.** The limit caps how many units get the sale price, never how many can be bought
  (0.6.77; before, adding more was refused). See [Flash sale limits](#flash-sale-limits).
- **Reservation.** Sale units are counted when the order is placed, in one atomic step, so a cap
  can't be oversold: if the cap filled up meanwhile, checkout refuses the order. A cancelled or
  expired order gives them back.
- **Start and end, on the second.** Prices are worked out with the current time on every request, so
  a product page, card, cart or checkout shows the sale price from the start's first second to the
  end's last. `commerce:tick` (every minute) also finds sales that started or ended, refreshes their
  products' listing prices (sorting and the price filter, up to a minute late) and dispatches
  `Promotions\FlashSales\Events\FlashSaleStarted` or `FlashSaleEnded`, once each.
- **Kept pages flip on time.** No page is kept in the full-page cache past the next start or end of
  an active sale (`Promotions\FlashSales\FlashSaleSchedule`, a `lifetimeUsing()` of the CMS page
  cache): a home page kept at 23:59:30 before a midnight sale lives 30 seconds. Saving or deleting a
  sale bumps the catalog version, which drops kept pages and re-reads the times.
- **Timezones.** The admin form takes times in the store's zone (`commerce.timezone`, else
  `app.timezone`; see [Time zones](time-zones.md)) and saves that moment, so "00:00" typed for a
  Jakarta store is 00:00 WIB (17:00 UTC the day before) whichever zone storage or the server uses.
  The storefront shows times in the store's zone with its name ("Ends 13 Dec, 23:59 WIB",
  `FlashSaleDates::label()`). Before 0.6.43 a store on any timezone but UTC started and ended its sales
  hours off, and the tick fired "started" again every minute for hours.
- **When a sale ends during checkout.** The cart and checkout lines show the sale's name and its
  countdown. At zero the cart reloads and the checkout recalculates its summary in place; the line
  says "The Payday flash sale has ended: Mug is back at its regular price, Rp50.000 (was
  Rp40.000)." (notice `flash_sale_ended`, `Promotions\FlashSales\EndedSales`), and placing the order
  with the old total is refused with the same words ("Your order changed").
- **Sale stock and regular stock.** "N left" is the cap's rest, but never more than the stock of the
  variants the item covers. Once the cap is used up, the product page says "The sale price is sold
  out. The regular price applies." and the product can still be bought at its regular price while
  stock lasts.

### Flash sale limits

Since 0.6.77 a sale's cap and its **units per customer** work as on Shopee or Tokopedia: they cap how
many units get the sale price, and never stop anyone buying (stock permitting).

**Allowance.** The units a customer can still get at the sale price:

```
allowance = min(cap left, limit − units in the customer's counted orders) − units of that sale item already in the bag
```

- *Counted orders*: order items priced by that sale item (`flash_sale_item_id`), for the customer's
  account, or their email or phone; cancelled and expired orders don't count (their units come back).
- *In the bag*: earlier lines of the same sale item (a product-wide item counts every variant), in
  the bag's order. A guest's bag counts only itself (no orders are known); at sign-in the bag is
  priced for the account (its orders counted) and checkout prices it again under the account's lock.

**The split.** A line asking for more than the allowance is split by the calculation
(`Pricing\Stages\UnitPrices`): the first units stay on the line at the sale price, the rest move to a
line of their own (key `{line}~regular`, `CalcLine::$splitOf`) priced **without** the sale. Rimba
Bedside Table, Rp2.850.000, Year-End sale Rp2.137.500, 2 per customer, 3 in the bag:

| Line | Quantity | Unit price | Source |
| --- | --- | --- | --- |
| `i12` | 2 | Rp2.137.500 | `flash_sale` |
| `i12~regular` | 1 | Rp2.850.000 | `base` |

Subtotal Rp7.125.000. The cart, drawer and checkout show it as **one line of 3** (`CartView` joins the
two: `CalcLine::joined()`, `$line->split`), with "2 × Rp2.137.500 sale + 1 × Rp2.850.000" under the
name (`partials.line-split`, `storefront.cart.split`). The order gets **two items**: 2 with
`flash_sale_item_id` (reserved against the cap) and 1 without, so counting, refunds and reports stay
per unit price.

**Precedence with other promotions** (the calculation's usual rules, applied to each part):

- **Bulk prices and pricing rules** count the whole quantity (both parts, `CalculationState::lineQuantity()`).
  The lowest candidate still wins the line first: a bulk price as low as the sale price prices every
  unit and nothing is split. Otherwise the sale units keep the sale price and the regular units get
  the best price without the sale — the variant's price, or a bulk step the whole quantity reaches
  (3 mugs, sale Rp20.000, 3+ at 10% off: 2 × Rp20.000 + 1 × Rp45.000).
- **Vouchers** apply after unit prices to both parts. *Not for items already on sale* leaves out only
  the sale units: a 10% voucher on 2 × Rp20.000 + 1 × Rp50.000 takes Rp9.000, or Rp5.000 with that
  condition.
- **Loyalty points** pay part of the total after everything else, as usual; points earned follow
  the order items' amounts.

**What the shopper reads.**

- Product page: "Sale price for up to 2 per customer." in the sale block (`flash.per_customer`). The
  live subtotal under the buy row follows the stepper (`ProductView::subtotal()` / `flashAllowance()`,
  commerce.js `commerceFlashSplit()`): past the allowance "Subtotal 2 × Rp2.137.500 + 1 × Rp2.850.000
  = Rp7.125.000" (`product.subtotal_split`) and, on its own line, "2 at the sale price, 1 at the
  regular price" (`flash.split`); with nothing left, "You've used your sale limit — more will be at
  the regular price." (`flash.limit_used`). The allowance is read per render (the visitor's orders
  and bag); a page kept in the full-page cache is only ever one for a visitor with no account or bag,
  whose allowance is the whole limit. After each add the bag is recounted without a reload.
- Add to cart: "Added 3. 2 at the sale price, 1 at the regular price." (`cart.added_split`), or "Added
  1 at the regular price. You've used your sale limit." (`cart.added_regular`); within the allowance the
  usual ":product was added to your cart." (`Cart\AddedMessage`).
- Cart lines: the split under the name; a line with no sale units left says
  `flash.limit_used`. Nothing ever says a quantity can't be bought because of the limit.

**Placing the order.** Checkout locks the account, prices the bag again and compares it with the
totals the shopper saw. If another order used the allowance meanwhile (another tab, another device),
the split moves and the order isn't placed: checkout shows "Your total is now Rp…" (the usual changed-
total answer) and the next Place order buys at the new total. The sale units are then reserved under
the sale item's row lock, so the cap and the limit are never exceeded (MySQL race tests in
`tests/Concurrency/CheckoutRaceTest.php`).

**Toasts.** The add toast stays at its one spot; when it would cover the buy row, its quantity line,
subtotal or an inline error, the page scrolls just enough to lift them above it (since 0.6.105; before,
the toast moved to the top edge). A refused add shows its reason under the buy row
(`[data-commerce-add-error]`) instead of a toast.

### On the storefront

- `/flash-sale` lists the running sales and up to six upcoming ones with a teaser ("Starts in" and
  "Remind me"). A sale's page shows "Starts in" and "Remind me" before it starts (with a teaser),
  the countdown while it runs, and "Sale ended" for 30 days after it ends (noindex, the products at
  their prices now); then 404.
- **Product pages** (`partials.flash-block`, under the price): the sale's badge or name (a link to its
  page), "Ends in 2 days 04:13:09", "12 sold · 3 left" with a thin bar ("Only 5 left at this price"
  before the first sale) for items with a cap when *Show how much is sold* is on, and "Sale price for
  up to 2 per customer.". For a sale announced before it starts: "Starts in …" and Remind me. The
  sale badge reads the saving, "-20%" (`ProductView::percentOff()`), and follows the chosen variant.
- **Cards** (`partials.flash-card`, under the price): "Ends in 06:12:09" or "Starts in 1 day 23:00:00".
- **Cart and checkout lines**: the sale's name and "Ends in …".
- **Home or any page**: `<x-commerce::flash-sale />` shows the running sale (or `slug="…"`) with its
  countdown and products; with `upcoming` it shows the next announced sale when none runs, so a home
  section is never empty between sales (see [blade-components.md](blade-components.md)).
- Product views carry the sale: `commerce_product($entry)->flashSale` with `state` (`running` or
  `upcoming`), `name`, `badge`, `url`, `starts_at`/`ends_at` (ISO 8601) and `starts_label`/`ends_label`,
  `countdown`, `progress`, `sold`, `limit`, `left`, `sold_percent`, `sold_out`, `per_customer`. Only a
  running sale whose cap has room adds the `sale` badge.

### Countdowns

`partials.countdown` (`$until`, `$mode` `ends`|`starts`, `$zero`, `$label`) renders the moment, not
the time left, so a page kept in the full-page cache still counts right:

```blade
@include(\Sunrice\Commerce\Storefront\Layout::view('partials.countdown'), [
    'until' => $sale->ends_at->toIso8601String(),
    'zero' => 'ended',   // reload (default) | refresh (checkout) | ended (only the words change)
])
{{-- <span class="commerce-countdown" data-commerce-countdown="2026-12-13T23:59:00+07:00" data-zero="ended" data-mode="ends">
       <span class="commerce-countdown__label" aria-hidden="true">Ends in</span>
       <time class="commerce-countdown__clock" datetime="…" aria-hidden="true">02:14:09</time>
       <span class="commerce-visually-hidden" data-commerce-countdown-text>Ends 13 Dec, 23:59 WIB</span></span> --}}
```

- **Accurate.** `commerce.js` counts against the server's clock: after the page has loaded it asks
  `GET /flash-sale/_clock` (`{"now": ms}`, never cached) once per tab every 10 minutes and corrects a
  device clock that is a second or more off. Every tick reads the time again on the second, so the
  clock never drifts; a hidden tab stops ticking and catches up when shown.
- **Accessible.** The ticking clock and its label are `aria-hidden`; screen readers read the fixed
  date ("Ends 13 Dec, 23:59 WIB") once. No live region, no `role="timer"`.
- **No layout shift.** The server renders the clock in the format `commerce.js` counts in ("2 days
  04:13:09", "02:14:09") with tabular digits on one line.
- **At zero.** `reload` (product and sale pages, the cart) says "Updating prices…" and reloads once
  1.5 s later (a hidden tab when it is shown again; never twice for the same moment, so a wrong device
  clock can't loop); `refresh` fires `commerce:flash-sale-changed` and the checkout recalculates in
  place; `ended` says "Sale ended" ("On now" for a start) and marks the block `.is-ended`.

### Remind me

A sale announced before it starts (*Announce it before it starts*) offers "Remind me" on its page,
`/flash-sale`, the home section and the products' pages (`partials.flash-remind`,
`POST /flash-sale/{id}/remind`, honeypot, 20 an hour per address). Guests give an email; signed-in
customers aren't asked. When the sale starts, `commerce:tick`'s *flash sale reminders* step sends
the **Flash sale starting** email (Settings → Emails, `flash_sale_reminder`) once, in the language
they asked in, linking to the sale.

Consent: the form says it sends one email and nothing else ("No newsletter"), and the address
joins no list, so no marketing consent is asked or recorded; `accepts_marketing` is untouched.
Reminders are deleted a week after their sale ends, and with the customer (AnonymizeCustomer).

```php
use Sunrice\Commerce\Promotions\Actions\RemindOfFlashSale;

app(RemindOfFlashSale::class)->handle($sale, 'rina@example.com');   // once per address; refused once started
```

## Vouchers and automatic discounts

Shop → Vouchers (`vouchers` module, permission `commerce.vouchers.manage`). A **voucher** has a code
the customer enters before choosing a payment method in checkout. An **automatic discount** has no
code and applies by itself when its conditions are met.

**Codes** are letters, digits, `-` and `_`, up to 64 characters, unique, and case-insensitive (they
are stored in capitals). A new voucher gets a random 8-character code. Code attempts are limited to
10 a minute per cart and IP address.

### Types

| Type | Discount |
| --- | --- |
| `percent` | A percentage of the eligible items, optionally capped by a maximum discount |
| `fixed_cart` | An amount off the order, at most the eligible items' total |
| `fixed_item` | An amount off each eligible unit, at most each line's total |
| `free_shipping` | The shipping cost; with an amount, at most that amount |
| `buy_x_get_y` | Buy N units, get M units free, at a percentage off, or an amount off |

**Buy X get Y.** "Buy from" and "Get from" are product targets. An empty "Buy from" means any
eligible item; an empty "Get from" means the same products as "Buy from". The cheapest eligible
"get" units are discounted first, and **every unit counts once**: a unit that is the free one can't
also be one of those bought.

- The number of sets is the most `k` for which the `k × M` cheapest "get" units leave at least
  `k × N` "buy" units.
- When both lists are the same (an empty "Get from" included) that is `floor(units ÷ (N + M)) × M`
  free units: buy 2 get 1 free with 3 shirts in the cart gives 1 shirt free.
- "Buy any 1, get a lamp free" with only a lamp in the cart gives nothing (the lamp would pay for
  itself); with a sofa and a lamp, the lamp is free. Before 0.6.39 the lamp alone was free, and
  overlapping lists (buy from Living, get from Lighting & Mirrors when a lamp is in both) counted a
  unit twice.

**Spend tiers** ("spend more, save more"; percent off, amount off the order, amount off each item):
a voucher or automatic discount can have up to 10 tiers, each a spend and a percent or amount. The
highest tier the spend reaches replaces the voucher's own value; the lowest tier is also its minimum
spend. Example: *Belanja 20jt*, automatic, from Rp10.000.000 5% off, from Rp20.000.000 10% off.
`Voucher::$tiers` is `[{min_subtotal, value}]` (basis points or minor units). The cart shows how far
the next tier is (see [Store vouchers in the cart and checkout](#store-vouchers-in-the-cart-and-checkout)).

### Conditions

| Condition | |
| --- | --- |
| When | Start and end (empty: always) |
| Only for / Except | Products, variants and terms (categories with their subcategories, brands, tags) |
| Not for items already on sale (`exclude_sale_items`) | Leaves out lines from a flash sale or below their compare-at price |
| Not for items at a bulk price (`exclude_bulk_priced`, 0.6.49) | Leaves out lines priced by a quantity tier: the product's own bulk prices or a pricing rule's tier from 2 units up, below the variant's own price (`CalcLine::bulkPriced()`). A role or wholesale price from 1 unit is not a bulk price. Off by default |
| Minimum spend, Maximum spend | Counted on the whole cart or the eligible items only (setting "Spend counted on"), at the items' prices before any discount: a shopper whose cart shows "Subtotal Rp100.000" meets a Rp100.000 minimum even with an automatic discount (before 0.6.39 earlier discounts were taken off first) |
| Minimum items | Counted on the same basis |
| Customers | `everyone`, `signed_in`, `roles`, `customers` (a list of emails, matched to accounts), `first_order` (no earlier order that wasn't cancelled or expired) |
| Payment methods | Method keys, for example `bank_transfer` |
| Shipping methods | Method types, for example `flat`, `weight`, `pickup` |
| Shipping to | Countries, optionally narrowed to a province or city |

**Sale and bulk are separate conditions.** A bulk price is not a sale: **Not for items already on
sale** never leaves out a bulk-priced line, and **Not for items at a bulk price** never leaves out a
flash-sale line or one below its compare-at price. Turn both on to give the voucher only to lines at
their regular price. The same product counts again once its quantity is below the first bulk step
(3 chairs at Rp1.950.000 are eligible, 6 at the Rp1.755.000 bulk price are not). Left-out lines also
leave the spend and item counts when **Spend counted on** is *The eligible products only*; with *The
whole cart* they still count towards the minimum but get no discount. When every line in the bag is
left out only because of its bulk price, the message is "This code doesn't apply to items at a bulk
price." (`bulk_priced`) instead of the general `no_eligible_items`; store voucher details on product
pages list "Not for items at a bulk price.".

Destination, payment and shipping conditions are checked once the customer has chosen them. Until
then the voucher applies with the notice "HEMAT10 depends on the payment method, checked at checkout."

### Limits

- **Uses in total** and **uses per customer**. Per customer counts by account, email or phone.
- **Single-use codes** (code batches): choose **Single-use codes** under *How shoppers get it* on a
  voucher, save, and generate codes for it (Shop → Vouchers → the voucher → Single-use codes: how many, a prefix; or
  `php artisan commerce:voucher-codes FURNI-VIP 100 --csv=codes.csv`). Each code (`FURNI-VIP-K7QM3XA`:
  the prefix and 7 characters without look-alikes) works once, with the voucher's discount and
  conditions; the voucher's own code is then only the batch's prefix: it isn't accepted and isn't
  listed on product pages. **Download CSV** gives code, a link that applies it (`/?voucher=CODE`),
  status, order and when it was used. A code is claimed by the order in the same step as the use is
  counted, and given back when the order is cancelled or expires. The voucher's limits still apply
  to the batch as a whole. In code: `app(GenerateVoucherCodes::class)->handle($voucher, 100, 'WA')`.
  Listing, switching off and deleting codes: [Managing single-use codes](#managing-single-use-codes).
- Use is counted when the order is placed, in one atomic step under the limit; if the limit was
  reached meanwhile, checkout refuses the order. It is given back when the order is cancelled or
  expires, but not on refund.

### Managing single-use codes

The voucher's **Single-use codes** card (Shop → Vouchers → the voucher, permission
`commerce.vouchers.manage`) shows the batch's totals ("200 codes · 3 used · 1 switched off"),
Generate (how many, prefix) and the codes themselves, 25 a page by default, newest first; a batch
just generated is highlighted.

- **Columns:** code (with Copy), status, used on (the order number, linked when the staff member can
  view orders), used by (the order's customer), used at, created.
- **Statuses** (also the Status filter): *Available*; *Reserved*: held by an order that isn't paid yet,
  given back if it's cancelled or expires; *Used*; *Switched off*. A used code that was switched off
  shows both.
- **Search** by code or order number. Search, filter, sort and pages reload only the card (the form
  above keeps what you typed), on the server: a batch of thousands never goes into the page.
- **Switch off / Switch on** (`commerce_voucher_codes.disabled_at`): checkout refuses a switched-off
  code with "This code is no longer valid.", also when it was applied before it was switched off
  (the order claims only codes that are still on), and a `?voucher=` link ignores it. Switching off a
  used code keeps it from working again if its order is cancelled and gives it back.
- **Delete** removes unused codes only. A used (or reserved) code belongs to its order and the
  reports, so it can't be deleted, in the list or on the server: switch it off instead.
- **Ticked rows:** Switch off, Switch on, Delete (used ones are kept and counted in the message).
  **Delete all unused** deletes every unused code after a confirmation. Every action is limited to
  this voucher's codes.
- **Download CSV** exports the current search and status filter (all codes without one): code, link,
  status (`available`, `reserved`, `used`, `disabled`), order number, used at.
- **Deleting the voucher** keeps its codes and their orders (vouchers are soft-deleted); the
  confirmation says how many orders used a code.

In code: `app(ManageVoucherCodes::class)->disable($voucher, $ids)` / `enable()` / `delete()` (returns
`['deleted' => n, 'kept' => n]`) / `deleteUnused($voucher)`; the list is `VoucherCodeList`.

### Order and combining

1. Automatic discounts apply first, higher **priority** first.
2. Then the codes, in the order the customer entered them.
3. Each one works on what is left of the eligible lines after the earlier ones, and is spread over
   them in proportion, exactly to the smallest unit, so per-line refunds and taxes stay right.

A voucher joins those already applied when, for each of them:

- neither is **exclusive** (an exclusive voucher always stands alone);
- one of the two is an automatic discount (automatic discounts combine with codes), or both are
  marked **combinable** (new vouchers are), or
- one is a free-shipping code and it is the only other code, while **A free-shipping code can be
  used with one other code** is on (Settings → Store → Checkout, on by default).

To keep codes from stacking with an automatic discount, mark one of them exclusive.

### Why a code doesn't apply

Conditions are checked in this order, and the first that fails is the message:

| Reason | Message |
| --- | --- |
| `not_found` | The code :code doesn't exist. |
| `inactive` | This code is no longer valid. (also a single-use code staff switched off) |
| `not_started`, `expired` | This code is valid from :date. / This code has expired. |
| `sign_in`, `audience`, `first_order` | Sign in to use this code. / This code isn't for your account. / This code is for a first order only. |
| `usage_limit`, `customer_limit` | This code has been used up. / You have already used this code. |
| `code_used` | This code has already been used. (a single-use code) |
| `bxgy_incomplete` | Buy :buy and add :get more of the eligible products to use this code. (buy X get Y that frees nothing yet) |
| `destination`, `payment_method`, `shipping_method` | This code isn't valid for your shipping address / with the chosen payment method / with the chosen shipping. |
| `no_eligible_items` | No product in your cart qualifies for this code. |
| `bulk_priced` | This code doesn't apply to items at a bulk price. (every line left out only by **Not for items at a bulk price**) |
| `min_subtotal`, `max_subtotal`, `min_quantity` | Spend at least :amount to use this code (:missing more). / … |
| `not_combinable` | This code can't be combined with :code. |

The messages are translations in `commerce::validation.voucher.*`.

The admin list shows each voucher's code (or "Automatic"), discount, uses (against the limit),
discount given, end date and status (Active, Scheduled, Expired, Used up, Off), and filters codes
from automatic discounts. Vouchers can be created, edited, switched off and deleted. Orders keep a
snapshot of the discount, so deleting a used voucher doesn't change them.

## Store vouchers on product pages

Turn on **Show on product pages** on a voucher or automatic discount (Shop → Vouchers; off by
default, so codes you only give to some people stay private) to list it to shoppers as a store
voucher: compact badges by the price ("Diskon Rp10RB", "Gratis Ongkir Min. Rp100RB") that open
its details. **Terms** on the voucher are shown in those details. Settings → Catalog →
**Show store vouchers** chooses where: on product pages (the default), on product pages and
product cards, or nowhere. Cards show up to **Vouchers per product card** (2) and "+N". The
vouchers module must be on. The component is `<x-commerce::vouchers>`
([blade-components.md](blade-components.md#commercevouchers)).

A product lists a voucher when:

- it is active and not deleted, it has started and not ended, and it has uses left in total;
- the product is sold by cart and its price is shown to the visitor;
- at least one of the product's active variants passes its **Only for** and **Except** targets
  (the product, the variant, or one of its categories, brands or tags, subcategories included), as
  checkout checks each cart line, and for Buy X get Y, that variant is in "Buy from" or "Get from";
  with **Not for items already on sale**, that variant must also be at full price (not in a flash
  sale, not below its compare-at price). **Not for items at a bulk price** doesn't hide a voucher
  (one unit is never at a bulk price); its details list "Not for items at a bulk price.";
- the visitor can use it: **Everyone**, **First order only** (guests, and customers without an
  earlier order), and for signed-in customers **Signed-in customers**, their **roles** and
  **These customers**. A customer who reached **Uses per customer** no longer sees it.

Minimum spend and items, payment, shipping and destination conditions don't hide a voucher (they
depend on the cart); the details list them. Checkout still checks every condition when the code is
entered.

The details list each voucher as a ticket: what it gives, then one line with its key conditions
and end date (0.6.96; a ticket with side notches since 0.6.142, [blade-components.md](blade-components.md#commercevouchers)).
They show no code and no how-to: listed codes apply by themselves ([below](#vouchers-applied-automatically)),
and the cart's "See store vouchers" list has a Use button on each.

**Labels** come from the type, with amounts in short form (`commerce_money_compact()`): amount off
("Diskon Rp10RB", "Rp10K off"), amount off each item, percent off with its maximum ("Diskon 10% s.d.
Rp50RB"), free shipping (with the most it covers) and Buy X get Y, followed by the minimum spend
("Min. Rp100RB"). The texts are the translations `commerce::storefront.vouchers.*`.

The details (each voucher's short row) are a [deferred part](performance.md#deferred-sections) of the
product page (0.6.89): they arrive with the page's other deferred parts, or as soon as a badge is
touched, so they don't weigh on the page's first HTML. Without JavaScript the disclosure stays empty.

**Performance.** `Promotions\Vouchers\StoreVouchers` keeps the listed vouchers, with their targets
and categories expanded, in one cache entry, read once per request. A listing page loads its
products' categories and brands in one query (only when a listed voucher targets them), and the
visitor's own checks run once per request, so cards don't add queries per product. Saving,
deleting or hiding a listed voucher, and one being used up or given back, clears that entry and
the [full-page cache](templates.md#full-page-cache); a voucher starting or ending on a schedule
shows within the page cache lifetime. Cached pages are the ones a guest sees: signed-in customers,
whose vouchers can differ, always get fresh pages.

```php
app(\Sunrice\Commerce\Promotions\Vouchers\StoreVouchers::class)->forProduct(commerce_product($entry)); // StoreVoucher[]
```

## Store vouchers in the cart and checkout

Under the voucher field of the cart's order summary and of checkout:

- **See store vouchers (3)** opens a bottom sheet (`voucher-offers`, `commerce.storefront.voucher_offers`)
  with the codes listed to shoppers ("Show on product pages") that this visitor can use, as tickets
  (0.6.142, `partials.voucher-row`, the same body as the product page's dialog): what each gives as the
  headline ("10% off up to Rp1M", "Free shipping"), one muted line of key conditions and end date
  (`StoreVoucher::summary()`), a status line, and a stub after a perforated line with the action. Each is
  tried on the cart as it is, with the calculator that prices the order (`Promotions\Vouchers\VoucherOffers`):
  - **applied**: "✓ Applied" ("Dipakai") and **Remove** ("Hapus"), which works like the chip's ×;
  - **usable**: **Use** ("Pakai"). It applies the code like the field, with `use=1`: a code it can't be
    combined with comes off in its place (the ticket says "Replaces HEMAT10" / "Menggantikan HEMAT10"
    when the shopper entered that one; automatic picks are simply picked again around it). This is how a
    shopper takes back a listed code they removed, or switches vouchers;
  - **not usable**: greyed, a disabled Use and why: "Add Rp450.000 more to use" ("Belanja Rp450.000 lagi
    untuk memakai") when only the minimum spend is missing, otherwise the calculation's own reason ("No
    product in your cart qualifies for this code.", "Buy 2 and add 1 more of the eligible products…").

  Applied first, then usable, then the rest. The code itself isn't shown: Use applies it, and a private
  code (FURNI10) is typed in the field. Without JavaScript the list is a disclosure below the field and
  every button still posts. Each voucher tried is a whole calculation, so at
  most `commerce.storefront.voucher_offers_max` (8) are tried.
- **Discount progress** (`discount-progress`, `commerce.storefront.discount_progress.cart` /
  `.checkout`; `<x-commerce::discount-progress :cart="$cart" />`): an automatic discount the shopper
  can get but whose minimum spend the cart hasn't reached, or the next spend tier of an automatic
  discount or an applied code: "Spend Rp2.500.000 more to get 10% off (now 5% off).", over a thin bar;
  "You get 10% off with Belanja 20jt." at the top tier. Every other condition (dates, audience, uses,
  items, combining) is checked first, so a discount the shopper can't get is never promised.

**Links that apply a code** (`voucher-links`, `commerce.storefront.voucher_links`): any storefront page
opened with `?voucher=CODE` (in an email, a WhatsApp message, an ad) applies the code to the bag when
it has items, or keeps it in the session and applies it as soon as it can (after an add or a quantity
change, e.g. once its minimum spend is reached), then redirects to the same address without the
parameter. The shopper sees what happened as a toast on the next page ("Code WELCOME10 applied to your
bag." / "… is saved: it applies when you add items to your bag." / "… isn't applied yet: Spend at least
…" / "… can't be used: This code has expired."); the message travels in the `commerce_notice` cookie,
read by `commerce.js`, so pages from the full-page cache show it too. Codes that can never apply
(unknown, expired, used up, not for this account) aren't kept. Link attempts are limited to 20 a
minute per IP address.

```php
// The offers for a cart, applied first
foreach (CartView::for($cart)->voucherOffers() as $offer) {
    $offer->voucher->text(); $offer->status; $offer->saving; $offer->reason; $offer->missing; $offer->best;
}
CartView::for($cart)->discountProgress()?->message(); // "Spend Rp2.500.000 more to get 10% off (now 5% off)."
```

## Vouchers applied automatically

Like marketplace apps, the cart and checkout apply the store's listed codes that save the shopper
the most, without typing (`Promotions\Vouchers\AutoVouchers`). Settings → Store → Checkout →
**Apply the best listed voucher automatically** (`checkout.auto_vouchers`, on by default) turns it
off; the store vouchers list stays either way (with the code on each row while it is off, 0.6.99).

- **Which codes.** Only codes listed to shoppers (**Show on product pages**) that this shopper can
  use now: started and not ended, uses left in total and for them, their audience (**First order
  only**, **Signed-in customers**, roles, **These customers**), minimum spend and items, eligible
  products, and the destination, shipping and payment once checkout knows them (a code that waits
  for one of those isn't applied in the cart). Guests, in the cart before signing in, only get codes
  for **Everyone**; checkout always signs in, so first-order and member codes apply there. Private
  codes (not listed) and a batch's single-use codes are never applied by themselves.
- **Which combination.** Each candidate is tried with the calculator that prices the order, after the
  codes the shopper typed; then every combination the [combining rules](#order-and-combining) allow
  is checked, and the one saving the most wins (discounts plus shipping discounts), e.g. the best
  discount code plus the free-shipping code. Before a shipping option is chosen (the cart) a
  free-shipping code that applies counts too, its amount not known yet. Equal savings: fewer codes,
  then the listed order (higher **priority**, then the older voucher).
- **Always current.** Picks aren't stored: every calculation (items, quantities, address, shipping,
  payment, signing in, placing the order) picks again. A bigger cart can swap a code for a better
  one, and a code that stops applying just goes, without a "Spend at least …" message the shopper
  never asked for. At checkout the voucher block is swapped after each update, unless the shopper is
  typing a code.
- **The shopper's own codes stay.** Typed codes (and "Use" in the list, and `?voucher=` links)
  apply first and are kept as they are; automatic picks only fill around them within the
  combining rules.
- **Removing one.** An applied code shows like a typed one: a one-line chip with the code, what it
  takes off and × (`.commerce-voucher-chip--auto`; no "Applied automatically" note since 0.6.93).
  Its × (or Remove on its ticket) removes it and the cart remembers that (`commerce_carts.vouchers_declined`):
  it isn't applied by itself again until the cart is emptied. **Use** on its ticket in "See store
  vouchers" (0.6.142), or typing it, applies it again.
- **Placing the order.** The order is priced again under the checkout's lock, so the totals the
  shopper saw are checked as usual: a code used up meanwhile is left out and checkout shows the new
  total ("Your order changed. The new total is …"). If the last use goes to another order in the
  very last moment, the order isn't placed and checkout says "Voucher HEMAT just ran out, so we
  removed it. Check the new total, then place your order again." (`checkout.errors.voucher_auto`);
  the next try leaves it out. Uses are counted when the order is placed and given back on
  cancellation, as for typed codes. The order keeps the codes in `meta.codes` and the automatic ones
  in `meta.auto_codes`.
- **Cost.** Each candidate is one more calculation, at most `commerce.storefront.voucher_offers_max`
  (8), only while there are listed codes this shopper can use; picks are remembered for the request.
  The cart count badge doesn't pick (`CartView::for($cart, autoVouchers: false)`). Cart and checkout
  pages are personal, so the full-page cache never keeps them.

```php
$view = CartView::for($cart);       // with the picks
$view->autoCodes;                   // ['WELCOME10', 'ONGKIR']
$view->state->appliedCodes;         // typed and automatic codes, in the order they applied
```

## Loyalty points

**Loyalty points** (`loyalty` module, off by default, Online store mode, needs customer accounts) are
a wallet on each customer account. 1 point is worth 1 unit of the store's currency (1 point is
Rp1 in rupiah).

- [Where staff set it up](#where-staff-set-it-up): Shop → Loyalty and its tabs
- [Earning](#earning-points): the default rate, earning rules (per category, dates, roles), the order's minimum and maximum
- [Spending](#spending-points): minimum, maximum, share of the order, sale items, steps
- [Bonus points](#bonus-points): signing up, the first order, reviews
- [What shoppers see](#what-shoppers-see): product page, cart, checkout, My Account → Points, emails
- [Refunds, cancellations and expiry](#refunds-cancellations-and-expiry)
- [Staff](#points-for-staff): balances, history, adjustments
- [A worked example](#loyalty-example)

### Where staff set it up

Everything loyalty lives in one admin entry, **Shop → Loyalty** (`commerce/loyalty/{tab}`, 0.6.129), one tab each:

| Tab | What | Permission |
|---|---|---|
| Earning (`earning`) | The default rate card (Points earned, Only for / Except, Minimum order, Maximum points per order), the earning rules as exceptions (one line each: "5% on Sofas, always"), and **Check a product**: what matching products earn today at their regular price for a role, and which setting or rule decides it (`GET commerce/loyalty/check?q=&role=`, JSON, from `EarnRules::explain()`) | `commerce.settings.loyalty` for the card, `commerce.loyalty.manage` for the rules |
| Spending (`spending`) | Minimum points, maximum per order, maximum share, minimum order, not for sale items, steps | `commerce.settings.loyalty` |
| Bonuses (`bonuses`) | Sign-up, first order, review (only for purchases) | `commerce.settings.loyalty` |
| Expiry & display (`expiry`) | Expiry, reminder, "Show Earn N points", links to the Points earned / Points expiring emails | `commerce.settings.loyalty` (emails: `commerce.settings.emails`) |
| Customers (`customers`) | Balances; a customer's history and add/take points (`commerce/loyalty/{customer}`) | `commerce.loyalty.manage` |
| Gift cards (`gift-cards`) | Codes (make, disable, re-enable; `commerce/gift-cards/…`) and the gift card settings | `commerce.gift-cards.manage` for the codes, `commerce.settings.loyalty` for the settings |

A tab shows only with its permission; with the module off the entry is hidden and every page answers 404. Each
settings tab saves just its own keys of the same `loyalty` store settings section
(`PUT commerce/loyalty/settings/{tab}`, `SaveStoreSettings::handle($section, $input, $only)`), so the
other tabs' values stay as stored. The older URLs redirect: `settings/loyalty` and `loyalty/rules` →
Earning, `loyalty` → the first tab the user may open, `gift-cards` → Gift cards. Settings → Loyalty
is no longer in the store settings menu.

### Earning points

Customers with an account earn when an order is **completed** (`OrderCompleted`), once. Each product
line earns **its rate** of its price after discounts, without the tax the price includes. Shipping,
fees and taxes don't earn, and neither does the part paid with points; a gift card neither earns nor
counts towards the minimum.

A line's rate (`Loyalty\EarnRules`, in basis points: 500 = 5%):

1. **Rate rules** (Shop → Loyalty → Earning → Earning rules, kind *Earn a percentage*): of the active rules
   running at that moment for the customer's roles that cover the product, the one with the
   **highest priority** sets the rate (equal priorities: the bigger rate). A rate rule of 0% makes
   products earn nothing (a clearance).
2. Otherwise **the default** (Settings → Store → Loyalty, `commerce.settings.loyalty`):
   **Points earned (%)** (`earn_percent`), for the products in **Only for** (`include`, empty: all)
   and not in **Except** (`exclude`).
3. **Multiplier rules** (kind *Multiply what is earned*, e.g. ×2 for a "double points weekend"): the
   highest-priority one covering the product multiplies its rate. Multipliers don't stack with each
   other. The rate is at most 100%.

| Rule field | |
| --- | --- |
| Name, Active, Priority | Highest priority wins among the rules of one kind that cover a product |
| Kind | `rate` (`percent`, two decimals) or `multiplier` (`multiplier`, 1–10, two decimals) |
| When | An optional start and end (`starts_at`, `ends_at`): the order's **placing** time counts |
| Products / Except | Products, variants, categories (with their subcategories) or brands; empty: every product |
| Customers | Every customer with an account, or customers with chosen **roles** (tiers such as VIP or Reseller) |

The whole order:

- **Minimum order** (`min_subtotal`): the products after discounts (without included tax); a
  smaller order earns nothing.
- **Maximum points per order** (`max_points`): the most one order earns, after the rates; the lines
  share the capped total in proportion to what they would have earned.

**What checkout promised is what completion credits.** The rates are worked out while the customer
shops (`Loyalty` stage, `$state->data['loyalty']['rates']`) and kept on the order's lines when it is
placed (`order_items.meta.points_rate`). An order completed after its "double points weekend" ended,
or after a rule was edited, earns at the rates it was placed with. Orders without kept rates (manual
orders, staff edits, orders placed before 0.6.42) use the rules running when they were placed, for the
customer's roles. Each line's share of what the order earned is kept in the order's meta
(`loyalty.items`) for refunds.

```php
use Sunrice\Commerce\Loyalty\Loyalty;
use Sunrice\Commerce\Loyalty\EarnRules;

app(EarnRules::class)->rate($variant, now(), ['vip']);   // basis points for that variant
app(EarnRules::class)->explain($variant, now(), []);     // ['rate', 'base', 'rule', 'multiplier']
app(Loyalty::class)->earning($order);                     // ['points' => 54000, 'items' => [itemId => points]]
```

Rules are saved through `Loyalty\Actions\SaveLoyaltyRule` (the admin form's values), so code and the
admin share one validation.

### Spending points

Signed-in customers with points see their balance at checkout and turn on **Use points**, then
choose how many (**Points to use**, the most allowed by default). Points act as store credit: the
`Loyalty\Loyalty` stage runs after the totals, so prices, discounts and taxes are as without them, and
the points pay what is left within the **spending rules** (Shop → Loyalty → Spending,
`Loyalty\Redemption`):

| Setting | Key | |
| --- | --- | --- |
| Minimum points to redeem | `redeem_min_points` | A smaller balance can't be used yet; less can't be used at once (a smaller amount typed becomes the minimum) |
| Maximum points per order | `redeem_max_points` | An absolute cap |
| Maximum share of the order (%) | `redeem_max_percent` | Of the order total before points (with shipping and tax); two decimals |
| Minimum order to redeem | `redeem_min_order` | The products after discounts, without included tax; gift cards don't count |
| Not for sale items | `redeem_exclude_sale` | Lines on sale (a flash sale, or a unit price below the compare-at price) and their tax are paid otherwise; shipping can still be |
| Use points in steps of | `redeem_step` | E.g. 1.000: whole thousands, rounded down |

All empty: the balance pays up to the whole total (the behaviour before 0.6.42). The checkout section
(`checkout/points.blade.php`, one card like the voucher card since 0.6.122) is described under
[What shoppers see](#what-shoppers-see); it is swapped from the checkout refresh's `points_html` after
each change. `totals.points` is what the points pay and
`totals.total` what remains. An order paid in full with points is placed as paid. Orders keep the
points as an adjustment of kind `points`.

- Placing the order takes the points in its transaction (`Loyalty::commit()`, a
  `ReservesDiscounts`): points spent elsewhere in between refuse the order ("Your points balance
  changed").
- Spending uses the points that expire first.
- Orders paid partly with points can't be edited (re-pricing would drop them) and orders that took
  points can't be deleted for good. Staff pricing (manual orders, edits, quotes) takes no points.
- Reports count what points paid as sales (total sales, the Customers report and customers' total
  spent).

Checkout input: `use_points` (`1`/`0`) and `points_amount` (digits, thousands separators allowed;
empty: the most allowed). `PricingContext::$usePoints`, `::$pointsAmount`.

### Bonus points

Shop → Loyalty → Bonuses (`Loyalty\Bonuses`). Each is given once per customer: the ledger
line's `reference` is unique per customer (`signup`, `first_order`, `review:{product id}`), checked with
the customer row locked and backed by a unique key. Ledger kind `bonus`; bonuses expire like earned
points.

| Bonus | Key | When |
| --- | --- | --- |
| Signing up | `bonus_signup` | The account's email is verified (`Sunrice\Account\Events\Verified`: its link, a sign-in code, Google, a password reset link, staff marking it verified). Accounts verified as they are made (sign-in code, Google) get it once. On a store that doesn't ask new accounts to verify their email: at registration. Accounts that got it at registration before Commerce 0.6.133 keep it. |
| First order | `bonus_first_order` | The customer's first order is completed (no other completed before). Refunding that order in full takes it back |
| A review | `bonus_review` | A review is approved (or saved approved), once per product. With **Only for reviews of a purchase** (`bonus_review_verified`, on by default) only reviews linked to an order |

A sign-up bonus is free points for a new address: keep it small or pair it with **Minimum order to
redeem**. Rejecting a review later doesn't take its bonus back; staff can (Loyalty → Customers → the
customer → Add or take points).

### What shoppers see

- **Product page:** "Earn 1.095 points" under the price (`partials.points-earn`, pattern
  `points-earn`): what one unit of the chosen variant earns at its price for this visitor (guests: the
  rules for every customer; signed-in: their roles), without included tax (the store address's
  rates), up to the order maximum. With a **Minimum order** for earning it reads "Earn 86.400 points
  on orders from Rp5.000.000", since a smaller order earns nothing. `commerce.js` follows the variant and the quantity. Hidden for gift
  cards, hidden prices and products that earn nothing. Off: **Show "Earn N points" on product pages**
  (`loyalty.show_on_product`) or `commerce.storefront.points_earn` = `false`.
- **Cart and checkout:** "You'll earn 54.000 points with this order." under the totals, for guests too
  (checkout signs them in; no "sign in to earn" prompt since 0.6.82), from the same calculation that
  completion uses. Nothing is said when the order earns nothing (e.g. below **Minimum order**).
- **Checkout** (signed in with a balance; `checkout/points.blade.php`, 0.6.122): one card in the voucher
  card's style.
  - **Header:** the balance in bold ("100.000 points") with "worth Rp100.000" muted under it, and a
    **Use points** switch on the right (a real checkbox `use_points` with `role="switch"`, so it works
    without JS and for screen readers).
  - **Switched on**, the amount opens under it (CSS only, `:has(:checked)`; no jump, no animation with
    reduced motion): **Points to use** with a "points" suffix, a **Use max (20.000)** text button (JS
    only), and "You save **Rp20.000** on this order" in green. A typed amount is normalised to the step
    and the maximum when the field is left (12.345 → 12.000), as the server does, and the saving
    follows typing.
  - **One muted line with the limit that holds now**, only when it is below the balance: "Max 20.000
    points per order", "Max 2.979.000 points on this order (30% of the total)", "… (sale items
    excluded)".
  - **How points work** (a native `<details>`, folded): one line per spending rule that is switched on,
    in the My Account → Points wording (`account.points.spend_*`): "Use from 10.000 points", "In steps
    of 1.000 points", "On orders from Rp3.000.000", "Up to 30% of an order", "Max 20.000 points per
    order", "Not for sale items". No rule repeats; none shows when no rule is set.
  - **When the balance can't be used:** the reason as one muted line ("Points can be used from 10.000
    points. You have 4.000.", "Points can be used on orders from Rp3.000.000.", "Points can't pay for
    sale items, and everything in this order is on sale.") and the switch disabled; no amount field.
  - What the points pay shows in the order summary as **Paid with points −Rp20.000** above the total.
- **My Account → Points** (`account/points.blade.php`, redesigned in 0.6.121), top to bottom:
  - **Summary card**: the balance ("116.000 points"), "= Rp116.000 to spend at checkout", what expires
    soon in the same card ("7.000 points expire on 20 Dec", one line per date for the next 30 days, or
    the reminder's days when longer; "No points expire in the next 30 days" when points expire at all but
    none soon), a **Shop now** button (the shop's listing) and a **How points work** link to the rules.
    A zero balance shows just "0 points" with the two links.
  - **Recent activity**: the newest 10 movements (what, with the order linked; the date and, for points
    still there, when they expire; + in green, − in the text colour). **Show more** adds 10 more each
    time (`?history=20`, a plain link that lands on the first new row; up to 500,
    `PointsController::HISTORY_PAGE` / `HISTORY_MAX`). Empty: "No points yet. You earn points when an
    order is completed." (the second sentence only when something earns).
  - **How points work**: two cards, **Earn** and **Spend**, as native `<details>`: folded on phones,
    open without a toggle from 768px in browsers with `::details-content` (others keep the toggle).
    Every line comes from a setting and is left out when that setting is off, with the number in bold:
    Earn = "2% back on products (5% on Sofas)" (the rules running now or starting within 30 days for the
    customer's roles go in brackets; without a default rate each rule is its own line), "+10.000 when you
    create an account", "+25.000 on your first order", "+5.000 per approved review of something you
    bought", "On orders from Rp5.000.000 of products", "Max 500.000 points per order", then "Points are
    added when the order is completed."; no Earn card when nothing earns. Spend = "1 point = Rp1", "Use
    from 10.000 points", "On orders from Rp3.000.000", "Up to 30% of an order, max 20.000 points per
    order" (or either half), "In steps of 1.000 points", "Not for sale items", then "Choose “Pay with my
    points” at checkout." The earning maximum sits only in Earn and the spending maximum only in Spend.
  - **Have a gift card?** "Its value is added to your points." The code field and **Redeem** share a row
    from 600px (stacked on phones). The answer shows in this card (the page reopens at `#gift-card`): a
    refused code under the field (unknown, used, switched off, expired), a redeemed one as a green line
    above it (session `commerce.gift_card`, not the page-top message).
  Strings: `commerce::account.points.*` (en + id). Themes restyle the `commerce-points__*` classes.
- **Emails** (Settings → Emails): **Points earned** (`points_earned`, transactional: after a completed
  order earns points, with the balance) and **Points expiring soon** (`points_expiring`, see below).

### Refunds, cancellations and expiry

- **Refunds take back what was earned for what came back.** A refund that names order lines takes
  what those lines earned (`loyalty.items`; a part of the quantity, its share), and less when the
  refund is smaller than those lines' value (a goodwill split). A refund of an amount without lines,
  or one the payment provider reports, takes the same share of the order's points as of its total.
  A full refund takes everything the order earned and its first order bonus. Points are taken as far
  as the balance allows; a refund before completion is taken off at completion.
- A refund goes to the money paid first (only that part is sent to the payment provider), then back
  onto the wallet; the order is Refunded once both are back. An order paid in full with points is
  refunded onto the wallet. Refunds of one order are serialized (the order is locked).
- **Cancelling** the order, or its expiry unpaid, gives the points it took back, with a new expiry.
- **Expiry:** **Points expire after (days)** (`expiry_days`, from when they are earned, given back or
  given as a bonus; 0: never). Expired points leave the wallets in `commerce:prune` ("loyalty
  points"). Lots expire at the end of their day in the app's timezone.
- **Reminder:** **Remind customers before points expire (days)** (`expiry_reminder_days`, default 14;
  0: none). `commerce:tick` emails each customer once per batch of points entering that window
  (`Loyalty\ExpiryReminders`, the lot's `reminded_at`, claimed with a conditional update). It is a
  promotional email, so it follows [marketing consent](marketing.md#who-gets-marketing-email): only
  customers who accept marketing get it, with an unsubscribe link and one-click unsubscribe headers
  (`List-Unsubscribe`, RFC 8058) that withdraw the consent (`Marketing\CustomerUnsubscribe`, a link
  signed per customer under `/mail/uc/`). Points earned is an account notice and goes to everyone.

### Points for staff

**Staff** with `commerce.loyalty.manage` see balances in Shop → Loyalty → Customers, open a
customer's history, and add or take points with a note (never below zero). The paginated history
shows each movement's timestamp, point change, resulting balance, order, source, expiry and note.
Filter it by activity or search the notes. The same permission manages Shop → Customers → **Loyalty
rules**. Every change goes through `Loyalty\Wallet` (`credit()`, `debit()`), with the customer row
locked, so a balance always matches its ledger (`commerce_loyalty_transactions`).

### Loyalty example

Default 2%, "Sofas earn 5%" (Sofas category), "Accessories earn 3%", maximum 500.000 points per order;
spending: minimum 10.000 points, at most 30% of the order, steps of 1.000. Prices without tax.

A cart with a sofa (1.000.000), a vase (100.000, Accessories) and a mug (50.000), shipping 10.000:

- Earns 50.000 + 3.000 + 1.000 = **54.000 points** ("You'll earn 54.000 points with this order").
- With 400.000 points the customer can use up to 30% of 1.160.000 = **348.000 points**; they use
  150.000. The order then earns on the 1.010.000 paid otherwise: 54.000 × 1.010.000 / 1.160.000 =
  **47.017 points**.
- During "Double points weekend" (×2, Friday 00:00 – Sunday 23:59) the same cart earns 108.000, even
  when the order is completed on Tuesday.
- Refunding the vase (its line, 100.000) takes back the vase's share (3.000 of the 54.000 without
  points), not 54.000 × 100.000 / 1.160.000.

- **Free shipping** vouchers apply in the shipping discounts stage, to the chosen rate's cost (and
  only when a line needs shipping). A free-shipping voucher limited to shipping methods doesn't
  apply with another method.
- **Payment fees**: the chosen payment method's fee: a fixed amount plus a percentage of the
  discounted subtotal plus shipping minus shipping discounts, as set on the method (see
  [payments.md](payments.md)).

How rates are quoted is in [shipping.md](shipping.md).

### Gift cards

A gift card is a code a customer with an account redeems once, in **My Account → Points**, for
loyalty points worth its value (1 point is 1 unit of the store's currency). After that the points
work like any others: they pay at checkout after tax, go back when an order is cancelled or refunded,
and show in the points history as "Gift card". The Loyalty module must be on; a store that doesn't
reward purchases keeps **Points earned (%)** at 0 and uses points only as a wallet.

- **Selling gift cards.** Switch on **Gift card** on a product (Fulfillment, in the product editor,
  with Loyalty on; `gift_card` in the product data). It isn't shipped. When an order with it is
  **paid** (`OrderPaid`), each unit becomes a code worth what was paid for it: the line's total
  after its discounts (sale prices, pricing rules, vouchers), shared between its units. A card
  bought at 20% off is worth 80% of its price, so a discount can't be turned into points; a line
  discounted to nothing issues no code. The customer gets the **Gift card codes** email (`gift_card_issued`) with a link to My Account →
  Points. Buying a gift card earns no points and doesn't count towards the minimums for earning or
  spending points.
- **Refunds.** Refunding gift card lines (or the whole order, or cancelling it) switches off as many
  of its codes, the ones not redeemed yet first. A code already redeemed is **taken back**: it is
  switched off and its value comes off the wallet that redeemed it (ledger kind `revoke`, the code in
  the note; `GiftCards::takeBack()`), as far as the balance allows, so a refund can't pay out the
  money and leave the points. Points already spent stay spent: check the code's page (Redeemed by)
  before refunding. A taken-back code can't be switched on again.
- **With the module off** a gift card product can't be bought (no buy button; a cart line is refused,
  `gift_card_off`). A gift card paid after the module was switched off still gets its codes (redeemable
  once it is back on).
- **Sending it to someone.** A gift card's product form has optional **Recipient's name**, **email**
  and **Message** (up to 300 characters; `gift_card[name|email|message]`). They become the cart
  line's meta `gift_card` (`Loyalty\GiftCardRecipient`), so cards for two people are two lines, and
  the line shows "For Ana (ana@example.com)" and the message in the cart, at checkout, on the order
  and in emails. When the order is paid, each of its codes is also emailed to the recipient (**Gift
  card for a recipient**, `gift_card_received`: the code, the buyer's name and the message); the
  buyer's email lists every code and who it went to. Staff can email a code to its recipient again
  from its page while it isn't redeemed (`GiftCards::send()`).
- **Making codes.** Staff with `commerce.gift-cards.manage` see every code in Shop → Loyalty →
  Gift cards (who redeemed it, from which order), make up to 100 at a time (value, redeem-by date,
  note) and disable or re-enable a code not redeemed yet.
- **Settings** (Shop → Loyalty → Gift cards, under the codes): **Gift card codes can be redeemed for (days)**
  (`loyalty.gift_card_valid_days`, from when a code is made; 0, the default: any time) and **Points
  from a gift card expire after (days)** (`loyalty.gift_card_points_expiry_days`, from redeeming; 0,
  the default: never). Gift card points don't follow **Points expire after (days)**.
- Codes are 12 characters without look-alikes (no 0/O or 1/I/L), shown as `ABCD-EFGH-JKLM`; typed
  codes may use any case, spaces or dashes. Redeeming allows 10 tries an hour per account.
- In code: `Loyalty\GiftCards` (`make()`, `issueFor(Order)`, `redeem(Customer, $code)`,
  `disableFor(Order)`) and `Loyalty\Models\GiftCard`. Balance top-ups made this way are
  `LoyaltyTransaction` rows of kind `gift_card`.

## Taxes

Taxes need the **Taxes** (`taxes`) module, which is **off** by default. While it is off, tax is zero.

Settings → Store → Taxes:

| Setting | Key | Default |
| --- | --- | --- |
| Prices include tax | `taxes.prices_include_tax` | on (usual in Indonesia) |
| Show prices | `taxes.display_prices`: `incl` (including tax, with an "incl. tax" note), `excl` (excluding tax, with an "excl. tax" note), `none` (as entered, no note) | `incl` |
| Tax by | `taxes.based_on`: `shipping` (the shipping address), `billing` (the billing address; the shipping address while there is none) or `store` (the store address) | `shipping` |
| Tax classes | `taxes.classes`; `standard` always exists | `['standard']` |

When prices are shown differently from how they are entered (entered including tax, shown excluding
it, or the other way round), the store converts them: product pages, cards and variant prices with
the rates of the product's tax class at the store address (the visitor's address isn't known yet),
cart lines with the tax worked out for them. Totals, orders and invoices always show what is
charged. In templates, `app(\Sunrice\Commerce\Taxes\TaxDisplay::class)` does the conversion
(`price($amount, $taxClass)`, `line($calcLine, $amount)`).

Each product picks a **tax class** (`tax_class` in product data; empty is `standard`).

**Rates** (Settings → Store → Tax rates, permission `commerce.settings.taxes`): up to 200 rows of

| Field | |
| --- | --- |
| Name | For example PPN. Invoices show tax per rate name. |
| Tax class | |
| Rate (%) | For example 11 |
| Countries | Several can be chosen; empty for everywhere |
| Provinces and cities in Indonesia | With Indonesia among the countries: several provinces, cities or regencies; empty for the whole country |
| Compound | Charged on top of the other taxes |
| Also on shipping | Taxes the shipping cost too |
| Priority | Order of the rates |

A rate is stored as one row per place (`commerce_tax_rates`, one `country` and `region_code`
each), so the calculation is unchanged. The form shows rows that are alike but for where they
apply as one rate. Everywhere, whole countries and Indonesian regions stay separate rates.

How tax is worked out:

- Per line, on the line's total after discounts, with the rates of its class for the address.
  Rounding is per line.
- With **Tax by: shipping**, the shipping address is used once known; before that (in the cart),
  the store address.
- A rate for a province or city replaces the general rate with the same name there.
- **Prices include tax**: the tax is taken out of the price. Rp111.000 at 11% contains Rp11.000 of
  tax, and the total doesn't change.
- **Prices exclude tax**: the tax is added on top. Rp100.000 at 11% becomes Rp111.000.
- Compound rates apply to the amount plus the other taxes.
- Shipping is taxed with the `standard` class rates marked "Also on shipping", on the shipping cost
  after shipping discounts.

"Show prices" adds the tax note next to prices on the storefront; the amounts shown are the prices
as you entered them. For company names and tax numbers (NPWP) at checkout, turn on Settings → Store
→ Checkout → Ask for a company name and tax number. Invoices are in [documents.md](documents.md).

To use an external tax engine, bind your own `Contracts\TaxCalculator` (see
[extending.md](extending.md#swappable-services)).

## Staff prices in manual orders, edits and quotes

Manual orders, edits of unpaid orders and quotes are priced by the same calculator, in the `admin`
or `quote` channel (see [orders.md](orders.md)). In these channels:

- Lines skip the storefront purchase checks (published, stock, price visibility…), but removed
  variants are still refused.
- **Unit prices** can be set per line. That needs the permission
  `commerce.orders.override-prices`; without it, a changed price is refused ("You may not change
  prices."). Quotes are priced by whoever may respond to them, without that permission. The line's
  source becomes `manual`.
- **When editing an unpaid order**, existing lines keep the price they were placed with; new lines
  get today's price.
- **Shipping**: a label and a cost replace the quoted rates, when a line needs shipping.
- **Discount**: an amount with a label, spread over the lines in proportion, after vouchers. It is
  capped at what's left of the lines.

Everything else (vouchers, shipping discounts, fees, taxes, totals) runs as usual.

## Running a calculation in code

```php
use Sunrice\Commerce\Pricing\Calculator;
use Sunrice\Commerce\Pricing\PricingContext;

$state = app(Calculator::class)->calculate(
    [[$variant, 2], [$otherVariantId, 1]],   // [variant or id, quantity, meta?]
    PricingContext::current(),               // the storefront visitor
    ['HEMAT10'],                             // voucher codes
);

$state->totals;     // subtotal, discount, shipping, shipping_discount, fee, tax, total
$state->lines;      // CalcLine: unitPrice, regularUnitPrice, priceSource, subtotal, discounts, taxes
$state->notices;    // [['code' => 'voucher_min_subtotal', 'message' => '…', 'voucher' => 'HEMAT10'], …]
$state->toArray();  // everything, with the hash
```

`PricingContext` carries the customer and roles, the time, the language, the channel (`storefront`,
`admin`, `quote`), the destination, the chosen shipping rate and payment method, and the email and
phone (for per-customer limits). Change any of them with `with()`:

```php
$ctx = PricingContext::for($user)->with(['destination' => ['country' => 'ID', 'province_code' => '31']]);
```
