# Sunrice Commerce — Specification

Sunrice Commerce (`sunrice/commerce`) is a Laravel package that adds a store to a site built with
[Sunrice CMS](https://github.com/Digital-Citra-Kreatif/sunrice-cms): a product catalog, cart and
checkout, orders, payments, shipping, promotions, customer accounts and store analytics, managed in
the same admin. It aims at what WooCommerce and Shopify give small and medium stores, with
Indonesian defaults (Rupiah, Bahasa Indonesia, provinces and cities, bank transfer, WhatsApp) and no
Indonesia-only assumptions.

This file is the source of truth for **behaviour**. `ARCHITECTURE.md` explains how it is built.
`EXECUTION_PLAN.md` is the source of truth for structure, naming and order of work. If they
disagree, follow this file and record the conflict in the pull request.

## Stack

- Laravel 13, PHP 8.4 or newer, SQLite, MySQL or PostgreSQL.
  - Sunrice itself runs on PHP 8.3; commerce needs 8.4 because `sunrice/account` (customer
    accounts) requires it.
  - PHP 8.4 also allows Sunrice's optional full-page cache (`spatie/laravel-responsecache`).
- Sunrice CMS 1.x: content, admin shell (Inertia, React 19, Tailwind 4, shadcn), roles and
  permissions (`spatie/laravel-permission`), assets, forms, activity log and MCP server.
- Storefront: Blade templates in the host application, plain CSS and one small dependency-free
  script, in the style of Sunrice's starter templates.

## Design principles

1. **Build on Sunrice, don't duplicate it.** Products are entries of a Sunrice collection;
   categories, tags, brands and attributes are taxonomies; images are assets. Product pages get
   Sunrice's templates, SEO, translations, revisions, sitemap, search and menus. The product inquiry
   form is a Sunrice form. Staff use Sunrice's users, roles, activity log and MCP server.
2. **Operational data lives in commerce tables.** Stock, carts, orders, payments, shipments,
   vouchers and statistics change on their own, so they are regular tables (prefix `commerce_`),
   never entry JSON.
3. **Features switch off safely.** Every feature is a module with declared requirements. A module is
   active only when everything it needs is active. Switching one off hides it and keeps its data;
   switching it back on restores it. No module breaks because another one is off.
4. **The server decides money.** Prices, discounts, shipping, taxes and totals are always computed
   on the server from the catalog and the rules. The browser only sends intents: variant, quantity,
   code, choice.
5. **Orders are snapshots.** An order copies the names, SKUs, prices, discounts, taxes, addresses,
   shipping and payment instructions it was placed with. Later catalog or settings changes never
   change a placed order.
6. **Prefer the simplest implementation that is good enough.** Use a column or a small helper
   before adding a package or a workflow state. Offer clear extension points instead of building in
   every gateway and courier.
7. **Extendable by packages.** Payment gateways, shipping carriers, third-party integrations and
   loyalty programs are separate Composer packages. They plug in through documented contracts,
   events, settings sections, admin panels and storefront slots.

---

## Confirmed behavior

### Installation and scaffolding

- Install with `composer require sunrice/commerce`, then `php artisan commerce:install`.
- `commerce:install` publishes the config and admin assets, runs the migrations and creates the
  store structure in Sunrice (below). It also creates the **Shop Manager** and **Customer** roles,
  syncs permissions and imports the Indonesian regions. The regions step asks first; it defaults to
  provinces, cities and districts when the store country is Indonesia.
- Customer accounts are the Accounts plugin's (`sunrice/account`, installed with commerce). The
  app's panel provider has `AccountPlugin` beside `CommercePlugin` and uses
  `AccountUserResource` for the Users screen; `php artisan account:install` sets accounts up.
- `--templates` also publishes the storefront templates; `--demo` adds demo products, vouchers and
  shipping zones.
- The command is safe to run again. It only adds what is missing and never overwrites structure the
  admin has changed (it reports the differences); `--force` overwrites.
- Structure created (handles are fixed; titles are in the main language and can be renamed):
  - Collection `products`: entry URL `/products/{slug}`, listing (Shop page) at `/products`,
    translatable, sidebar icon `shopping-bag`, default blueprint `product`.
  - Blueprint `product`:
    | Field | Type |
    | --- | --- |
    | `product` | Product data (the commerce field) |
    | `excerpt` | textarea |
    | `description` | rich text |
    | `gallery` | images |
    | `specifications` | repeater of label/value |
    | `faq` | repeater of question/answer |
    | `related_products`, `upsells`, `cross_sells` | entries, limited to products |
    | `size_guide` | rich text |
    | `commerce_information` | ordered repeater of title, rich text and accordion or popup presentation |
  - Taxonomies:
    | Handle | Kind | Term pages | Blueprint fields |
    | --- | --- | --- | --- |
    | `product_categories` | hierarchical | `/products/category/{slug}` | image, banner, description |
    | `product_tags` | flat | `/products/tag/{slug}` | — |
    | `brands` | flat | `/brands/{slug}` | logo, banner, description, website |
  - Form `product_inquiry`: name, email, phone, quantity, message, plus hidden product fields. It
    notifies the store email.
  - Legal pages, created only when a `pages` collection exists and saved as drafts: Privacy Policy,
    Terms & Conditions, Returns & Refunds, Shipping Policy. Each has starter text in Indonesian and
    English to review.
  - Menu `shop` (optional): Shop, top categories, Brands, Cart, Account.
- The structure can be changed afterwards in Sunrice: add fields to the product blueprint, rename
  titles, change routes. Commerce depends only on the handles named in `commerce.catalog.*`: the
  product collection, the category, brand and attribute taxonomies, and the product field handle.

### Selling modes

Settings → Store → General → **Selling mode**, one of:

| Mode | Cart | Checkout ends with | Payment methods | Typical use |
| --- | --- | --- | --- | --- |
| Online store (`shop`) | yes | An order, paid with a payment method | required | A normal web shop |
| Quotation (`quote`) | yes | A quote request. Staff reply with prices; when the customer accepts, it becomes an order (paid online if Payments is on) | optional | B2B, made-to-order |
| WhatsApp order (`whatsapp`) | yes | An order recorded as Pending; the customer is then sent to WhatsApp with a pre-filled message | no (payment is arranged in the chat) | Social selling |
| Catalog (`catalog`) | no | — (each product shows a call-to-action instead) | no | Showroom; brands that sell on marketplaces |

- **Catalog call-to-action**: the store sets a default and each product can override it. The
  options are the inquiry form, a WhatsApp chat, external links (several buttons per product, e.g.
  Shopee, Tokopedia, TikTok Shop, with presets) or none.
- **Purchase mode** per product: `default` (follow the store), `cart`, `inquiry`, `whatsapp`,
  `external` or `none`.
  - `cart` is honoured only in modes that have a cart; otherwise the product falls back to the
    store's catalog call-to-action.
  - So in Online store mode one product can show "Ask for a price" (inquiry) or "Buy on Tokopedia"
    (external) instead of Add to cart.
- **WhatsApp settings**:
  - One number, or several in rotation (random or round-robin).
  - Message templates per language, with these placeholders: `{product}`, `{variant}`,
    `{quantity}`, `{price}`, `{url}`, `{order_number}`, `{items}`, `{total}`, `{name}`, `{phone}`,
    `{address}`, `{shipping}`, `{notes}`.
  - Links have the form `https://wa.me/{number}?text=…`.
- Clicks on calls-to-action (WhatsApp, external links, inquiry form views and submissions) are
  counted for analytics through a redirect endpoint. No personal data is stored.
- **Pause orders** (General settings): the catalog and cart stay; checkout shows the store's message
  and refuses new orders. Use it for holidays or stock-taking.
- Changing the mode never deletes data. A save that would leave checkout unable to finish is
  refused, with the reason: for example, Online store with no active payment method, or WhatsApp
  mode without a number.

### Feature modules

Settings → Store → **Features** lists the modules in groups. Users with `commerce.settings.features`
switch them on and off.

**Rules**

1. A module is **active** only when all three hold: it is switched on, every module it requires is
   active, and it is available in the current selling mode. Its own switch is remembered
   separately.
   - Example: switching Cart off makes Checkout and Vouchers inactive; they show "Off — needs Cart".
     Switching Cart back on restores them as they were.
2. The Features page shows each module's requirements and dependents. Switching off a module that
   others need asks for confirmation and lists what becomes inactive.
3. When a module is inactive, these stop: its admin pages and sidebar links, storefront routes (they
   answer 404), Blade components (they render nothing), MCP tools (not listed), emails, scheduled
   jobs and listeners. Its data stays, and so do its permissions, so role grants survive.
4. A module never depends on a module it doesn't require. Optional connections go through contracts
   with a "nothing" implementation: with Inventory off, every product is in stock and nothing is
   decremented; with Taxes off, tax is zero; with Shipping off, checkout has no shipping step.
5. What customers already paid for keeps working.
   - Downloads granted before Digital products was switched off work until they expire.
   - An order placed with a payment or shipping method that is now inactive still shows its saved
     instructions.

**Modules**

| Group | Key | Label | Requires | Selling modes | Default |
| --- | --- | --- | --- | --- | --- |
| Catalog | `catalog` | Products, prices and product pages | — (always on) | all | on |
| Catalog | `variants` | Variable products (options and variants) | catalog | all | on |
| Catalog | `bundles` | Bundles | catalog | all | on |
| Catalog | `digital` | Digital products and downloads | orders | all | on |
| Catalog | `brands` | Brands and brand pages | catalog | all | on |
| Catalog | `inventory` | Stock tracking | catalog | all | on |
| Selling | `cart` | Cart and mini cart | catalog | shop, quote, whatsapp | on |
| Selling | `orders` | Orders (and manual orders) | catalog | all | on |
| Selling | `checkout` | Checkout | cart, orders; also payments in Online store mode | shop, quote, whatsapp | on |
| Selling | `documents` | Invoices, packing slips and quotation PDFs | orders | all | on |
| Selling | `taxes` | Taxes | catalog | all | off |
| Payments | `payments` | Payment methods at checkout and the pay page | orders | shop, quote | on |
| Payments | `manual_payments` | Bank transfer, QRIS/e-wallet instructions, cash on delivery | payments | shop, quote | on |
| Shipping | `shipping` | Shipping zones, rates and shipments | orders | all | on |
| Promotions | `pricing_rules` | Bulk, tier and customer-role prices | catalog | all | on |
| Promotions | `flash_sales` | Flash sales | catalog | all | on |
| Promotions | `vouchers` | Vouchers and automatic discounts | cart | shop, quote, whatsapp | on |
| Customers | `loyalty` | Loyalty points | accounts, checkout | shop | **off** |
| Customers | `accounts` | Customer accounts and My Account | catalog | all | on |
| Customers | `wishlist` | Wishlist | catalog | all | on |
| Customers | `compare` | Product comparison | catalog | all | on |
| Customers | `marketing` | Marketing emails | catalog | all | off |
| Insights & AI | `analytics` | Store analytics and reports | catalog | all | on |
| Insights & AI | `ai_tools` | Store tools for AI agents (MCP) | catalog | all | on |

Extension packages add modules of their own (group "Integrations") whose requirements name these
keys, for example a Midtrans package requiring `payments`.

### Products

**What a product is**

- A product is an entry of the products collection. Its **Product data** field holds the commerce
  part. Title, slug, description, images, SEO, translations, categories, tags and brand work as in
  any Sunrice entry.
- Draft/publish, preview, revisions and edit locks apply to product data too: changed prices and
  variants go live when the entry is published.
- **Stock is the exception.** It is changed directly, through Inventory, and is never part of a
  draft.
- Only entries that Sunrice considers published can be bought. This covers scheduled publishing,
  unpublishing, trash and deleted collections, and is checked against Sunrice on every request.

**Types and kinds**

- Product types: **Simple** (one hidden variant), **Variable** (needs `variants`) and **Bundle**
  (needs `bundles`).
- Kind flags are set per product and can be overridden per variant:
  - **Requires shipping** marks a physical product.
  - **Downloadable** marks a digital product and needs `digital`.
  - A product that is neither is **virtual**: a service, ticket or booking.

**Variable products**

- Up to 3 options (for example Size and Color) and up to 100 variants; both limits are configurable.
- Each option is either **custom** or **global**:
  - Custom: values are typed in the product and are not translated.
  - Global: linked to a Sunrice taxonomy that is listed as an attribute taxonomy in settings (for
    example `colors`). Its values are that taxonomy's terms, so they are translated and filterable
    by slug on the storefront. They can show a swatch (a color or an image from the term's
    blueprint).
- The editor generates the variant combinations. Each variant has:
  - SKU, barcode (GTIN), price, compare-at price and cost (used in profit reports, never shown);
  - weight and dimensions, and an image (asset);
  - stock settings, minimum/maximum/step quantity, an active switch and downloads.

**Prices, SKUs and limits**

- Prices are whole numbers in the store currency's minor unit; for Rupiah that is whole rupiah.
- The compare-at price shows as a struck-through "was" price, with the saving.
- SKUs are unique across the store when filled in.
- Quantity rules per variant: minimum, maximum per order and step (sold in multiples).
- Products can be marked **featured**. Products published within the last N days (setting) get a
  "new" badge.

**Bundles**

- A bundle is a fixed list of variants of other products (simple or variable), each with a quantity.
  Bundles can't contain bundles.
- Price: either a fixed price, or the components' sum minus a percentage or an amount.
- Availability: a bundle is available while every component is. Its stock is the smallest
  component stock divided by that component's quantity.
- Weight is the sum of the components' weights, unless the bundle sets its own.
- Ordering a bundle decrements its components. The order shows the bundle with its components, and
  downloadable components deliver their files.

**Inventory (`inventory`), per variant**

- Track stock with a quantity, or set the stock status by hand (in stock / out of stock).
- Backorders: no / allow / allow and tell the customer.
- Low-stock threshold, with a store default of 5.
- Every change is a movement with a reason (order, cancellation, refund, manual, import) and a user,
  and is shown as history.
- Store settings:
  - show stock: always / only when low ("Only 3 left") / never;
  - hide out-of-stock products from listings;
  - who is notified of low and out-of-stock items.

**Back-in-stock alerts (`stock_alerts`, needs `inventory`)**

- A sold-out product (or a variable product's sold-out variants) offers "Email me when it's back":
  an email for guests, none asked from signed-in customers; once per address and variant.
- When the variant can be ordered again (back in stock, or on backorder), everyone waiting gets the
  store email "Back in stock" once, in the language they asked in, linking to the product. "Can be
  ordered" is the checkout's own rule (`Catalog::check()` for the smallest quantity it is sold in):
  an unpublished product, a failed sync, a switched-off purchase mode or too little stock for the
  minimum order keep the alerts waiting.
- Shop → Inventory shows how many wait for each variant and filters those with someone waiting.
- Sent alerts are deleted after 30 days, unsent ones after 180; anonymising a customer deletes theirs.

**Product feeds (`product_feeds`, off by default)**

- `/feeds/products.xml`: an RSS 2.0 feed with Google's `g:` fields, read by Google Merchant Center
  and Meta catalogs: every buyable variant of the live products with its price shown, at the
  product page's price (regular and sale), availability, link, image, brand and weight; variants
  grouped by product. Cached an hour or until the catalog changes.

**Languages**

- Product data is shared across languages. Translated text (title, description, names of global
  attribute values) comes from Sunrice translations and terms.
- Custom option values are not translated.

**Admin**

- **Shop → Products** lists products with columns, filters, search and bulk actions:
  - columns: image, title, type, SKU, price range, stock, status (Published / Draft / Scheduled /
    Trashed, from Sunrice), categories;
  - filters: type, stock status, category, brand, published state;
  - search: title and SKU;
  - bulk actions: mark featured, set stock status.

  Opening a product goes to Sunrice's entry editor.
- **Shop → Inventory** lists variants with their stock. Permitted users adjust stock inline (add,
  subtract or set, with a reason).
- **CSV export and import** (Shop → Products): every variant as CSV; an import changes price,
  compare-at price, cost, stock, weight and active by SKU, showing every change and every unusable
  row before it applies.
- **Product data errors**: when the product data can't be applied (for example, a SKU used by
  another product), the product is not purchasable and the editor shows why. Validation normally
  catches this before publishing.

### Price visibility

- Settings → Store → Catalog → **Show prices to**, one of:
  - everyone (the default);
  - signed-in customers;
  - customers with chosen roles;
  - nobody ("Contact us for the price").
- When prices are hidden from a visitor, nothing reveals them. That covers listings, the product
  page, structured data, sorting and filtering by price, the compare page and the JSON endpoints.
- Add to cart is replaced by "Sign in to see prices" (signed-in mode) or by the catalog
  call-to-action.

### Prices and promotions

**Unit price of a cart line**, for the current customer and quantity:

1. Start from the variant price. A bundle starts from its own price rule.
2. Gather the candidates:
   - an active flash sale price, if the item has sale quantity left and the customer is within the
     per-customer limit;
   - the best matching pricing rule for the customer and the quantity;
   - the product's own bulk tiers.
3. The lowest candidate wins (the best price for the customer). Candidates never stack. The source
   that won is saved on the cart line and on the order item.
4. The compare-at price is for display only.

**Order-level discounts** come after unit prices: first automatic discounts (by priority), then
voucher codes (in the order they were applied).

- Each discount works on what is left of the eligible amounts and never goes below zero.
- Discounts are spread over the eligible lines in proportion, exactly to the minor unit, so per-line
  refunds and taxes stay correct.
- Shipping discounts (free shipping) apply to the shipping total.

**Rounding**: every amount is a whole number of minor units, percentages round half up per line,
and totals are sums of lines.

**Pricing rules (`pricing_rules`)**

- A rule has a name, an active switch, an optional start and end, and a priority (used only for
  display order). It also has:
  - **Who**: everyone, guests, signed-in customers, or chosen roles (for example "Reseller").
  - **What**: all products, chosen products or variants, categories (including subcategories), or
    brands.
  - **Tiers**: from quantity N, either percent off, amount off or a fixed unit price.
  - **Quantity counted** per variant, per product (all its variants together), or across every item
    the rule covers (mix and match).
- A role price (for example wholesale) is a rule with one tier starting at quantity 1.
- Products can also have their own bulk tiers in Product data; those apply to everyone.
- The product page shows the tier table that applies to the visitor, for example "Buy 10+:
  Rp90.000 / pc".

**Flash sales (`flash_sales`)**

- A sale has:
  - a name, and a start and end (date and time, in the store timezone);
  - items: variants, or a whole product meaning all its variants. Each item has a sale price
    (fixed, percent off or amount off), an optional sale quantity (a cap) and an optional
    per-customer limit;
  - display options: badge text, a countdown on the product page and cards, a "sold" progress bar,
    and whether to show the sale before it starts (teaser).
- A variant can be in only one sale at a time; saving overlapping sales with the same variant is
  refused.
- The sale price applies only between start and end, and while sale quantity remains. When the sale
  quantity runs out, the item goes back to its normal price.
- While the sale price applies, quantity above the per-customer limit is refused. Once a customer
  has bought their allowance, the sale price no longer applies to them: they can still buy the item,
  at the regular price, and the cart and checkout say "Flash sale limit reached — regular price
  applies". An allowance used from another cart while checking out re-prices the line the same way
  (the shopper confirms the new total).
- Sale quantity is reserved when an order is placed and released if the order is cancelled.
- `/flash-sale` lists the current and upcoming sales; each sale also has its own page.
- Carts recalculate when a sale starts or ends. If that happens during checkout, checkout shows
  "Prices changed".

**Loyalty points (`loyalty`, off by default)**

- A points wallet on each customer account; 1 point is 1 unit of the store's currency.
- One store-wide rule (Settings → Loyalty): a percentage of the products after discounts, products
  or categories to include or leave out, a minimum order, and an expiry in days (0: never).
- Points are earned when an order is completed and taken back in proportion when it's refunded.
- Signed-in customers pay with their points at checkout, after tax, up to the balance, with no cap;
  an order paid in full is placed as paid. Points are taken when the order is placed and given back
  if it's cancelled; refunds go to the money paid first, then back onto the wallet.
- My Account → Points shows the balance, the next expiry and the history; staff see balances, the
  history and adjust points with a note.

**Vouchers and automatic discounts (`vouchers`)**

- **Code**: case-insensitive and unique, made of letters, digits, `-` and `_`. A voucher can also be
  **automatic**: it has no code and applies by itself when its conditions are met.
- **Types**:
  - percent off, with an optional maximum discount;
  - fixed amount off the cart;
  - fixed amount off each eligible item;
  - free shipping, or a shipping discount up to an amount;
  - buy X get Y: buy N of the targets, get M of the targets (cheapest first) at a percentage off or
    free.
- **Conditions**:
  - start and end dates;
  - minimum and maximum subtotal, of the eligible items or of the whole cart;
  - minimum quantity of eligible items;
  - products, variants, categories and brands to include or exclude;
  - exclude items already on sale (flash sale or compare-at);
  - exclude items at a bulk price (a quantity tier below the variant's own price; separate from sale);
  - customers: everyone, signed-in only, chosen roles, specific customers or emails, or first order
    only;
  - payment methods;
  - shipping destinations (countries, provinces) and shipping methods.
- **Limits**: total uses; uses per customer (by account, or by email or phone for a customer without one); maximum
  discount.
- **Combining**:
  - One code per order, unless every applied code is marked combinable.
  - Automatic discounts combine with codes unless marked exclusive.
  - A free-shipping voucher combines with one other code by default (setting).
- **Usage** is counted when the order is placed. It is given back if the order is cancelled or
  expires, but not on refund.
- **Messages** say exactly why a code doesn't apply:
  - not found;
  - not started yet, or expired;
  - minimum spend not reached (with how much more is needed);
  - not valid for these products;
  - used up;
  - only for signed-in customers, or only for certain customers;
  - can't be combined;
  - not for this payment method, shipping method or destination.
- Code attempts are rate-limited per visitor.
- **Admin**: a list with uses, discount given and revenue; create, edit, duplicate and deactivate.
  Deleting a used voucher keeps the snapshots in its orders.
- **Store vouchers**: a voucher marked "Show on product pages" (off by default) is listed on the
  products it applies to, to shoppers who can use it, as short badges by the price (type, amount,
  minimum spend) that open its details (terms, conditions, expiry, code to copy). Product cards can
  list them too (setting, off by default).

**Taxes (`taxes`, off by default)**

- Tax classes: Standard plus any you add (for example Zero).
- Rates by country, optionally narrowed to a province. Each rate has a name (for example PPN), a
  percentage (for example 11%), and switches for compound and for applying to shipping.
- Settings:
  - prices are entered including or excluding tax;
  - prices are shown in the store including or excluding tax;
  - tax is based on the shipping address, the billing address or the store address;
  - rounding is per line.
- Invoices show tax per rate.
- Optional checkout fields for company name and tax ID (NPWP) support B2B invoices.

### Cart (`cart`)

- **Storage**: each visitor has one cart, stored in the database and identified by a cookie holding
  a long random token. Signed-in customers keep their cart across devices.
- **Signing in**: a visitor's cart merges into the customer's cart. Quantities of the same line are
  added together, within stock and quantity rules.
- **Lines** are a variant, a quantity and optional meta set by an extension (a rental's dates, for
  example). The same variant with other meta is another line; stock and quantity rules count every
  line of the variant. Adding a line checks the product is purchasable:
  published, purchase mode cart, price visible, variant active, stock, quantity rules and flash sale
  limits.
- **Mini cart**: a count and subtotal in the header, with a drawer or list loaded from a small JSON
  endpoint. Every action also works as a plain form post without JavaScript.
- **Cart page**:
  - items, quantity changes and removal;
  - voucher field;
  - shipping estimate (optional, by destination province and city);
  - totals;
  - cross-sells, from the products' Cross-sells field;
  - a notice when a price or availability changed since the item was added.
- **Cleanup**: untouched carts are deleted after N days (default 30). Carts that were merged or
  turned into an order are kept, linked to the order, for analytics.

### Checkout (`checkout`)

**Page**

One page, in sections:
- contact: the signed-in account's email (shown, not asked), phone, name;
- shipping address, when something in the cart needs shipping. When a reverse geocoder is
  configured, shoppers can request a device location in a supported secure browser and review
  suggested delivery fields in the editable address. Saved and manually entered addresses are
  protected, and only the shopper-confirmed address is retained through checkout;
- billing address: the same as shipping by default, optionally separate;
- shipping method;
- payment method (Online store mode);
- voucher;
- order notes;
- dropshipper (optional): sender name and phone, printed on the packing slip;
- terms acceptance, linking the Terms page (setting);
- order summary.

**Who can check out**

- Every order belongs to an account; there is no guest checkout. Browsing, the cart, the wishlist
  and comparing work without an account.
- Checkout is for signed-in accounts with a verified email (while the Accounts plugin requires
  verification). A visitor who opens checkout is sent to the sign-in page and comes back to
  checkout with their cart. Fresh stores use an Accounts store portal whose registration form
  is its only account creation method. Existing customers can still use any merchant-enabled
  sign-in method. Existing stores keep their signup behavior until they configure the portal.
- The order goes to the signed-in account's email, whatever the form posts.

**Settings**

- Require a phone number (default yes).
- Ask for company and tax ID.
- Ask for address line 2.
- Require a postal code.
- Minimum order amount.
- Order notes on or off.
- Dropshipper fields on or off.

**Addresses**

- Indonesia uses cascading selects: province → city/regency → district (kecamatan) → village
  (kelurahan/desa; optional, per settings). The storefront loads the choices for a new address
  with JavaScript. The postal code is suggested from the village.
- Other countries use free text for state, city and postal code.
- Signed-in customers can pick one of their saved addresses.

**Shipping methods** are recalculated when the address or the cart changes. Without JavaScript,
an "Update shipping" button does the same.

**Placing the order**

- Everything is recomputed on the server. If anything changed since the customer last saw the
  totals (price, a sale ending, a voucher no longer valid, shipping rate, stock), the order is not
  placed and checkout shows what changed.
- Placing is idempotent: a double submit creates one order.
- Stock, flash sale quantities and voucher uses are reserved when the order is placed, all or
  nothing.

**Completion by selling mode**

- **Online store**: the order is Pending payment. Zero-total orders and cash on delivery go straight
  to Processing. The payment method then takes over (it shows instructions or sends the customer to
  a gateway), and the order page follows.
  For gateways that support cancellable hosted checkout sessions, opening the payment page holds
  the checkout's stock and discounts but leaves the cart active. Going back before payment starts
  returns to the saved checkout once the old session is cancelled. A confirmed pending or paid
  gateway transaction places the order with the original totals.
- **Quotation**: a quote request is created. The thank-you page says the store will reply, and the
  customer and staff are emailed.
- **WhatsApp**: the order is Pending, with payment "Arranged via WhatsApp". The thank-you page opens
  WhatsApp with the order message, plus a button in case it didn't open.

**Order page (thank you)**

- It shows:
  - the order number, status, items and totals;
  - payment instructions: bank accounts, the exact amount to transfer including any unique code,
    and the deadline;
  - an "I have paid" confirmation link;
  - downloads, once paid;
  - the WhatsApp button (WhatsApp mode).
- A random URL key names the order; it never opens it by itself. The order page and its pay,
  invoice, cancel, quote and payment confirmation pages are for the order's signed-in account
  only. A visitor is sent to sign in and comes back; anyone else gets 404. The response is
  private and `noindex`.
- There is no order lookup or tracking page for visitors. Order emails link to the order in My
  Account.
- The gateway return checks the payment whoever returns, then sends a visitor to sign in and on
  to the order.

### Orders (`orders`)

**Numbers**

- Configurable format: tokens `{Y} {y} {m} {d} {seq}`, with padding like `{seq:5}`, plus fixed
  text.
- The sequence resets never, yearly, monthly or daily. The default is `ORD-{Y}{m}{d}-{seq:4}`.
- Numbers stay unique under concurrent checkouts.

**States**

Each order has three states, shown separately:
- **Status**: Pending payment, On hold, Processing, Completed, Cancelled, Refunded, Failed.
- **Payment**: Unpaid, Awaiting confirmation, Paid, Partially refunded, Refunded, Failed.
- **Fulfilment**: Unfulfilled, Partially shipped, Shipped, Not required (nothing to ship).

Quotes have their own statuses: Requested, Quoted, Accepted (it became an order), Declined, Expired,
Cancelled.

The server enforces the transitions below. Every change goes on the order timeline (who and when)
and into Sunrice's activity log.

| From | To | When | Effects |
| --- | --- | --- | --- |
| (new) | Pending payment | Order placed, unpaid | Stock, sale quantity and voucher uses reserved; emails "order received" (customer) and "new order" (staff) |
| (new) | Processing | Placed with a zero total or cash on delivery | Same reservations and emails |
| Pending payment | Processing | Payment recorded as paid (a gateway, staff approving a transfer, or staff marking it paid) | Digital access granted; email "payment received" |
| Pending payment | Cancelled | The customer cancels (if allowed, before paying), staff cancel, or the payment deadline passes | Stock, sale quantity and voucher uses released; payment cancelled; email "order cancelled" |
| Pending payment | Failed | A gateway reports a failure | Email "payment failed" with a pay-again link; reservations kept until the deadline |
| Failed | Pending payment | The customer pays again | — |
| Pending payment or Processing | On hold | Staff | — |
| On hold | The status before | Staff | — |
| Processing | Completed | Staff; or automatically when fully shipped (setting); or straight away when nothing needs shipping (setting) | Email "order completed" |
| Processing or Completed | Refunded | Refunds reach the amount paid | Email "order refunded" |
| Processing | Cancelled | Staff. If the order is paid, it must be refunded first; the dialog offers that | As for cancelling |

**Payment deadline**: each payment method sets one (bank transfer defaults to 24 hours; gateways
set their own). While a payment confirmation awaits review, the deadline is paused.

**Admin: Shop → Orders**

- **List**:
  - search: number, name, email, phone, SKU;
  - filters: status, payment, fulfilment, payment method, shipping method, date range, voucher,
    channel;
  - saved column choices and CSV export (permission);
  - bulk actions: mark Processing or Completed, print packing slips, export.
- **Order page**:
  - items, with bundle components;
  - a totals breakdown: where each unit price came from, discounts, shipping, taxes, fees;
  - customer and addresses, editable until shipped;
  - payments and confirmations;
  - shipments: add tracking (a courier preset or free text, service, tracking number), with
    partial shipments by item quantity;
  - timeline: status changes, emails sent, notes (internal, or to the customer — those are
    emailed);
  - documents: invoice and packing slip;
  - actions, per permission: mark paid, cancel, refund, complete, resend emails, edit, trash.
- **Manual orders**: staff create an order for a customer, for example from a chat. They pick
  products, variants and quantities. With permission they can override unit prices. They set the
  shipping method and cost, any discount and the payment status. The customer can be emailed the
  order link to pay.
- **Editing items** is allowed only while the order is unpaid. Totals recalculate, and the customer
  can be notified.
- **Refunds** are recorded by hand: amount, items, reason, and whether to restock. Gateway refunds
  come with gateway packages.
- **Trash** (soft delete) needs `commerce.orders.delete`. Orders with payments can't be deleted for
  good.
- **Returns** (`returns`, off by default): customers ask to return items of a completed order within
  a number of days (items and quantities, a reason, details) from My Account; staff approve, reject,
  receive and close them in Shop → Orders → Returns with a note the customer is emailed; requests
  and changes go on the order's timeline. Refunds are recorded on the order as before.

### Payments (`payments`, `manual_payments`)

**Methods**

- Payment methods are listed in Settings → Store → Payments, in order. Each has:
  - an active switch;
  - a title and description per language;
  - availability: minimum/maximum order total, countries or provinces, shipping methods, customer
    roles;
  - an optional fee (fixed and/or percent);
  - a payment deadline.
- **Built-in manual methods**:
  - **Bank transfer**:
    - several bank accounts (bank, account number, holder, branch, logo);
    - an optional **unique code**: 1–999 added to or subtracted from the total, so each open
      order's transfer amount is unique;
    - instructions on the order page and in the "order received" email, with copy buttons and the
      deadline;
    - a payment confirmation, which can be required or optional.
  - **Payment instructions**: a title, an image (for example a static QRIS code) and
    instructions, for QRIS, e-wallets or anything else. Confirmation works as for bank transfer.
  - **Cash on delivery**: an optional extra fee, limited to chosen destinations and shipping
    methods. The order goes to Processing unpaid; staff mark it paid when the cash arrives.

**Deposits**

- An extension can ask for a deposit at checkout instead of the whole total, with a due date for
  the balance (for example a rental: part now, the rest before the pickup day). The cart and
  checkout show the deposit and the balance.
- Once the deposit is paid, the order is Partially paid and is processed. The balance is paid on
  the pay page with any available method, or marked paid by staff. Then the order is Paid.
- The customer is reminded a set number of days before the balance is due (Settings → Checkout).
  Staff are told when it passes unpaid. Nothing is cancelled automatically after the deposit.

**Payment confirmation** (bank transfer and instructions methods)

1. The customer submits a confirmation from the order page, from My Account, or from the public
   `/confirm-payment` page (order number plus email).
   - Fields: sender name, sender bank, amount, transfer date, the account paid into, proof (image
     or PDF, up to 5 MB) and a note.
   - The form is protected by a honeypot, a rate limit, and a captcha when one is configured.
2. The payment becomes **Awaiting confirmation** and the deadline pauses. Staff are notified:
   - by email, to the addresses in settings and to users with chosen roles (Shop Manager by
     default);
   - with a badge in the admin;
   - through an MCP tool.
3. Staff with `commerce.payments.verify` see the proof next to the expected amount and the order:
   - **Approve**: the payment is Paid, the order moves to Processing, and the follow-up effects run.
   - **Reject**, with a reason: the payment goes back to Unpaid and the deadline resumes. The
     customer is emailed a link to submit again.
4. Staff can also mark an order paid without a confirmation, entering a reference, date and
   account.

**Pay page** (`/order/{key}/pay`): for unpaid orders, the customer pays again or chooses another
available method. Accepted quotes and manual orders use it too.

**Gateways**: gateway packages add methods (redirect, embedded or virtual-account flows) and their
webhooks through the payment method contract. The core records the results.

### Shipping (`shipping`)

- The store origin address is set in Settings → Store → General.
- **Shipping zones**: each has a name and regions — countries, and for Indonesia also provinces,
  cities/regencies and districts. Zones are checked in order and the first match wins. An optional
  "everywhere else" zone catches the rest.
- **Methods**: each zone has one or more, in order. Every method has a title per language, an
  estimated delivery text (for example "2–3 days") and availability (minimum/maximum cart subtotal,
  maximum weight). The built-in methods:
  - **Free shipping**: always, above a minimum subtotal (after discounts), or with a free-shipping
    voucher.
  - **Flat rate**: per order, plus an optional amount per item.
  - **By weight**, one of:
    - a price per kg, rounding up after a tolerance (for example 1.3 kg counts as 1 kg and
      1.31 kg as 2 kg), with a minimum weight and optional volumetric weight (L×W×H ÷ divisor,
      default 6000);
    - a weight table (up to X kg costs Y).
  - **Road distance**: opt in per zone with a per-kilometer price and optional base fee, minimum
    shipping fee and inclusive maximum driving distance. Charge the base plus the proportional
    distance fee rounded half up to a minor unit, with the minimum as a floor. Use the effective
    shipping origin and the checkout delivery address. If a route is unavailable or exceeds the
    limit, omit this method and keep other eligible methods. Recalculate at placement.
  - **Local pickup**: pickup locations with an address and instructions; no shipping address is
    needed.
- So "free shipping", "a fixed price per province" and "a price per country" are all a zone plus a
  method.
- Carrier packages (for example RajaOngkir or Biteship) add method types that ask the carrier's API
  for live rates.
- **Shipments** record the courier (presets for common Indonesian couriers with their tracking
  links, or free text), service, tracking number and items. The customer is emailed "shipped" with
  the tracking link. Staff then mark the shipment delivered.
- Orders with nothing to ship skip shipping.

### Indonesian regions

- **Bundled data**:
  - provinces (38), cities/regencies (514), districts (7,285), and villages (83,762) with postal
    codes;
  - source: Kepmendagri 300.2.2-2430/2025, through the MIT-licensed `cahyadsn/wilayah` and
    `cahyadsn/wilayah_kodepos` datasets, converted to database-independent files, with
    attribution.
- **Import**: `php artisan commerce:regions:import --level=district` (levels: province, city,
  district, village). The installer defaults to district.
- **Codes** are the official Kemendagri codes: `32`, `32.73`, `32.73.01`, `32.73.01.1001`.
- **Updates** arrive with package releases. Re-importing updates names, adds new codes and marks
  removed codes inactive, never deleting them.
- Addresses store both codes and names, so an address still prints correctly after a region is
  renamed.
- Other countries use a built-in ISO 3166 country list with free-text state and city.
- Carrier packages map region codes to their own location ids in a shared mapping table.

### Customers and accounts (`accounts`)

**Who customers are**

- Customer accounts are built on the Accounts plugin (`sunrice/account`). It owns sign-in,
  registration, the emailed code, Google, email verification, password reset, the profile page,
  the My Account menu and announcement, the account emails, Settings → Accounts and
  Administration → Accounts. Its documentation specifies them.
- Customers are users of the site's user model (Sunrice's `sunrice.auth.user_model`) plus a
  commerce customer record holding phone, addresses, statistics and marketing consent. An account
  gets its customer record when it is created.
- New accounts get the Accounts plugin's default roles (Settings → Accounts).
- Every order placed at checkout belongs to an account. A customer record without an account
  exists only when staff create a manual order for an email that has none.

**Kept apart from the Sunrice admin**

- Customers sign in on the site, with their own pages and the site's layout, never in the
  Sunrice admin.
- The signed-in customer is the Accounts plugin's session guard (`account` by default, on the same
  user table). A storefront sign-in never opens the admin.
- Staff accounts can shop too; they sign in on the storefront separately.

**At sign-in and registration**

- At every sign-in, the visitor's cart and wishlist merge into the customer's.
- Orders staff made for an email before it had an account join the account once someone signs in
  with that address verified. An unverified address never claims them.

**My Account (`/account`)**

- The Accounts plugin draws My Account (menu, overview, profile, sign out). Commerce adds the
  store's pages to it. `/account` opens Orders while orders are on.
- Orders: the customer's orders, searchable by order number or product name and filterable by
  status and date, 10 per page. The date fields expand on demand. Each order's details include:
  - a link back to the full order list;
  - timeline, payment instructions and payment confirmation;
  - tracking and invoice download;
  - buy again, and cancel (if allowed).
- Quotes (Quotation mode, or when customers can also request a quote).
- Downloads: the digital library.
- Points (loyalty).
- Wishlist.
- Addresses: expandable summaries for saved addresses, an add form opened by the customer, edit
  and delete actions, and defaults for shipping and billing.

**Removing personal data**

- Removing an account's personal data (in Administration → Accounts or Shop → Customers) also
  removes it from the store's records: the customer record, addresses, wishlists and the orders'
  personal fields, while financial data is kept.

**Admin**

- **Shop → Customers** has a list and a page per customer:
  - list filters: has an account, role, number of orders, total spent, sign-up date;
  - customer page: profile, addresses, orders, statistics, roles, notes;
  - actions: send a password reset link, mark the email verified, anonymize. These call the
    Accounts plugin.
- Sunrice's Users screen lists staff only (the Accounts plugin's `AccountUserResource`). Customers
  are managed in Shop → Customers.

### Digital products (`digital`)

- **Files** belong to a product or a variant. They are uploads to a private disk (never public URLs)
  or external links (for example a course URL).
- **Delivery**: the store sets a default and each product can override it. One or more of:
  - **Email attachment**: files up to the per-file limit (default 10 MB) are attached to the
    "your downloads" email. Larger files are sent as links.
  - **Email link**: personal download links.
  - **My Account library**: downloads are listed under Account → Downloads.
- **Access** starts when the order is paid (setting: or when it is completed).
- **Limits**: downloads per file (default unlimited) and expiry in days (default never). Per order,
  staff can resend, extend, reset counts or revoke.
- **Links** use random tokens and can be opened without signing in. Anyone holding a valid link
  can use it, including someone to whom it was forwarded. Local files stream through the app;
  cloud disks that support temporary URLs use a five-minute URL. Every download request that
  claims a use is logged with its time and IP.
- Orders with only digital or virtual items skip shipping and can complete automatically when paid
  (setting).

### Invoices, packing slips and quotations (`documents`)

- Every document is available as a PDF and as printable HTML.
- **Invoice** contents:
  - store logo, name, address and tax ID;
  - invoice number and date, and the order number;
  - billing (and shipping) address;
  - items, discounts, shipping, fees, taxes per rate and total;
  - payment method and status, with bank details while unpaid;
  - notes and footer text.
- **Packing slip** contents: the shipping address with the sender (the store or the dropshipper),
  items and quantities (no prices), notes and the order number.
- **Quotation**: like the invoice, titled "Quotation", with its validity date (Quotation mode).
- **Invoice numbers** have their own format and sequence (default `INV/{Y}/{m}/{seq:4}`, reset
  monthly). They are assigned when the order is placed or when it is paid (setting).
- Documents are in the order's language. Their templates are publishable Blade views.
- **Admin**: download or print per order, or in bulk (packing slips for the selected orders as one
  PDF).
- **Customers**: download the invoice from the order page or My Account (setting).
- Emails can attach documents; see Notifications.

### Notifications

**How emails work**

- Every email can be switched on or off.
- Each has a subject and heading per language, with defaults in Indonesian and English.
- Templates are publishable Blade (markdown) views with the store logo and color.
- Emails are queued, and each one sent is recorded on the order timeline.

**The emails**

- To customers:
  - order received (with payment instructions);
  - payment confirmation received;
  - payment rejected;
  - payment received / order processing;
  - shipped (with tracking);
  - order completed, order cancelled, order refunded;
  - a note from the store;
  - downloads ready;
  - quote received, and quote ready (prices plus an accept link).
  - Emails about an order link to its page in My Account.
  - The account emails (welcome, verify email, sign-in code, password reset) are the Accounts
    plugin's.
- To staff:
  - new order;
  - payment confirmation submitted (with a link to the proof);
  - order cancelled (by the customer or the deadline);
  - new quote request;
  - low stock, out of stock;
  - account deletion request.

**Recipients and attachments**

- Staff emails go to the addresses and/or the users with chosen roles set per email (default: Shop
  Manager).
- Attachments are set per email:
  - invoice PDF: on customer emails for order received, payment received and order completed;
  - packing slip PDF: on the staff new-order email;
  - digital files: on the downloads-ready email.
- Customer emails are sent in the order's language; staff emails in the main language.

### Wishlist and compare

**Wishlist (`wishlist`)**

- A heart button on product cards and the product page.
- Guests' wishlists are stored by a cookie token and merge into the account at sign-in.
- The wishlist page has add-to-cart buttons. Customers can share a read-only link.
- Up to 200 items.

**Compare (`compare`)**

- Up to 4 products by default (configurable from 2 to 6).
- The compare page lists image, price, stock, brand, categories, options, the product's
  specifications (matched by label) and any fields chosen in settings.
- The list is stored in the session, so it works for guests.

### Reviews (`reviews`)

- Customers rate a product 1–5 and write a review (optional title, text) on its page.
- Only signed-in customers with a paid processing or completed order for the product can submit
  a review. One review per customer and product; writing again replaces it.
- Reviews show once approved or immediately, by setting. In Shop → Products → Reviews, staff
  can record a review on behalf of a buyer using the paid order number and product. Staff can edit
  the rating, title and text, approve or reject, reply, and delete reviews.
- The product page shows the average, a breakdown by rating, the approved reviews (newest first,
  paged) with the store's replies and the form; cards and the product title show the rating;
  JSON-LD gets `aggregateRating`.
- Spam: a honeypot and 5 reviews an hour per address.
- Anonymising a customer removes their name, email and address from their reviews.

### Marketing emails (`marketing`)

- Email campaigns: one email to an audience of customers who accept marketing, sent now or at a
  chosen time; templates to start from; a live count of the audience; sent campaigns can't change.
- Audience rules, all or any: days since the last order, ordered recently, never ordered, order
  count, total spent, bought products or categories/brands, joined recently or long ago, account
  type, role, language, province or city, cart or wishlist with products, opened marketing email
  recently or not, received an earlier campaign or not.
- Automations: a trigger and a delay (abandoned cart, welcome, no first order yet, after an order,
  win back), optional audience rules, one email per cart, customer or order; turning one on starts
  from that moment.
- Texts per language (subject, preview text, rich text, button) with smart tags and fallbacks;
  preview and test sends.
- Open and click tracking (clicks redirect only to the email's own links); one-click unsubscribe
  (RFC 8058) with a confirmation page; consent checked again when each email is sent.
- Sent by queued jobs in batches, optionally spread to a per-minute limit, on their own queue and
  mailer if configured. Details in `docs/marketing.md`.

### Store dashboard and analytics (`analytics`)

**Shop → Dashboard** (in the Sunrice admin, `commerce.dashboard.view`)

- A setup checklist until everything is done: add products, a payment method, shipping, the store
  address and the legal pages, then place a test order.
- Store health warnings, any of:
  - no payment method in Online store mode;
  - no shipping zone for physical products;
  - mail not delivering;
  - queue or scheduler not running;
  - regions not imported;
  - product data errors;
  - full-page cache on.
- To do: orders awaiting payment confirmation, orders to ship, quotes to answer, low stock.
- KPIs for today, 7 or 30 days, against the previous period: total sales, orders, average order
  value, items sold, new customers. Plus a sales chart, top products and recent orders.

**Shop → Reports** (`commerce.reports.view`)

| Report | Shows |
| --- | --- |
| Sales over time | Gross, discounts, refunds, net, shipping, taxes and total, per day, week or month |
| Products | Units, revenue, views, add-to-carts, conversion |
| Categories and brands | — |
| Vouchers | Uses, discount given, revenue |
| Customers | New vs returning, top customers |
| Stock | Low, out of stock, stock value at cost |
| Calls-to-action | WhatsApp, external and inquiry clicks per product |

Reports take a date range and a comparison period, and export to CSV (`commerce.reports.export`).

**Definitions**

- Gross sales: item totals before order-level discounts, for orders that are paid (or Processing or
  Completed), counted by placement date.
- Net sales: gross minus discounts minus refunds.
- Total: net plus shipping, taxes and fees.
- Average order value: net sales divided by orders.
- Cancelled orders, failed orders and quotes are excluded. Refunds count on the date they were made.

**Tracking**

- Product views and call-to-action clicks are counted per day without personal data. Staff and
  known bots are excluded.
- The Sunrice dashboard gets a small Store card (today's sales, to-do counts) for users who may see
  the store dashboard.

### Admin integration

- **Sidebar group "Shop"**:
  - Dashboard, Orders (badge: to process), Quotes (Quotation mode), Payment confirmations (badge),
    Customers, Products, Inventory, Vouchers, Flash sales, Pricing rules, Reports;
  - each link shows only when its module is active and the user has the permission.
- **Settings → Store**: a tab next to General and SEO. Each section needs its own permission
  (`commerce.settings.<section>`), and extension packages can add sections.
  | Section | Contents |
  | --- | --- |
  | General | Store identity, address, contact, WhatsApp, currency format, units, selling mode, pause orders |
  | Features | Modules |
  | Catalog | Price visibility, call-to-action, stock display, badges, attribute taxonomies, compare fields |
  | Checkout | Fields, terms, minimums, order numbers |
  | Payments | Methods |
  | Shipping | Zones and methods, courier presets |
  | Taxes | — |
  | Emails | Each notification, recipients, attachments, texts |
  | Documents | Invoice details and numbering |
- **Product editing** stays in Sunrice's entry editor, through the Product data field.
- **Activity log**: everything staff change in commerce is recorded in Sunrice's activity log —
  orders, payments, refunds, stock, vouchers, sales, rules, settings, features and customers.

### Storefront

**Templates and assets**

- Package fallback views render a working store without publishing anything.
- `php artisan vendor:publish --tag=commerce-templates` publishes editable templates into the app:
  - `resources/views/sunrice/products/…` and the product taxonomy folders for product, listing and
    term pages (Sunrice's template resolution finds them);
  - `resources/views/commerce/…` for store pages;
  - `public/commerce-theme/commerce.css` and `commerce.js`.
- Templates extend the site layout `sunrice.layouts.app` from Sunrice's starter templates when it
  exists.

**Pages**

- Shop (product listing with filters, sorting and pagination), product page, category page, brand
  page, brands index, tag page and product search results.
- Cart, mini cart (a header partial), checkout, order page (thank you), pay page, payment
  confirmation and quote page.
- Flash sale page, wishlist (and shared wishlist), compare.
- The store's pages in My Account (orders, quotes, downloads, points, addresses). The sign-in,
  register, password and profile pages are the Accounts plugin's.
- Legal pages, which are Sunrice pages.

**Filters and sorting**

- Filters: categories (with counts), brands, price range, attributes (global attribute
  taxonomies), in stock, on sale, and search text (title, excerpt, SKU).
- Sorts: featured/manual, newest, price low to high, price high to low, best selling, name.
- URLs are shareable, for example `/products?category[]=shoes&price_min=100000&sort=price`. The form
  works without JavaScript, and only declared filters are read.

**Product page** contents:
- a gallery whose image switches with the variant;
- title and brand;
- price: sale or compare-at, a range for variable products, a tax suffix;
- flash sale countdown and progress, and the tier table;
- variant picker: option buttons or swatches, with unavailable combinations disabled;
- quantity, Add to cart or the call-to-action, and the stock message;
- wishlist and compare buttons;
- description, specifications and FAQ, related products and upsells, breadcrumbs;
- structured data: schema.org Product, Offer and AggregateOffer, without prices when they are
  hidden.

**Languages and indexing**

- Every store page is in the visitor's language, with URL prefixes as in Sunrice (`/cart`,
  `/en/cart`).
- Interface text ships in Indonesian and English, as publishable translations.
- Cart, checkout, order, account, wishlist and compare pages are `noindex`.

**JavaScript.** Standard forms cover add to cart, variant selection, order filters and manual
shipping refresh. The storefront also uses JavaScript for AJAX, countdowns and interactive
controls. Entering a new Indonesian address requires JavaScript to load the region choices.

**For developers**: Blade components that contain logic only (the markup is in the templates, as in
Sunrice) and helpers, all documented:
- `<x-commerce::products>`, `<x-commerce::product-filter>`, `<x-commerce::product>`;
- `<x-commerce::cart>`, `<x-commerce::mini-cart>`, `<x-commerce::checkout>`;
- `<x-commerce::price>`, `<x-commerce::flash-sale>`, `<x-commerce::wishlist-button>`,
  `<x-commerce::compare-button>`, `<x-commerce::region-select>`, `<x-commerce::slot>`;
- `commerce_product($entry)`, `commerce_cart()`, `commerce_customer()`, `commerce_money($amount)`,
  `commerce_url($name)`;
- `@commerceFeature('wishlist') … @endcommerceFeature`.

### Webhooks (`webhooks`)

- Settings → Webhooks (`commerce.settings.webhooks`) lists endpoints: a name, a public `https://`
  URL, the events it receives and a signing secret made when it is saved (and replaced on request).
- Events: `order.placed`, `order.paid`, `order.status_changed`, `order.cancelled`,
  `order.completed`, `order.refunded` (staff refunds and refunds the payment provider reports, each
  sent once), `shipment.created`, `shipment.delivered`, `stock.low`, `stock.out`, `stock.back_in`.
- Each is a queued, signed JSON `POST` (`X-Sunrice-Signature: t=<time>,v1=<HMAC-SHA256 of
  "<time>.<body>">`) sent once the change that caused it is saved; nothing is sent for a change that
  is rolled back. A delivery without a 2xx answer is retried (seven attempts over about 11 hours);
  after `commerce.webhooks.disable_after` failed deliveries in a row the endpoint is switched off.
- Local, private and reserved addresses are refused when saving and before each delivery; redirects
  are not followed. The delivery log is kept for `commerce.webhooks.keep_days`.

### AI agents (MCP)

- While `ai_tools` is active, commerce adds tools to Sunrice's MCP server. They use the same token
  and permissions, and the activity log records them with source "AI agent".
- Tools for inactive modules, or that the token's user lacks permission for, are not listed.
- The tools:
  | Area | Tools |
  | --- | --- |
  | Start | `commerce_get_store_info` |
  | Orders | `commerce_list_orders`, `commerce_get_order`, `commerce_update_order` (status, notes, shipment), `commerce_create_order`, `commerce_refund_order` |
  | Payments | `commerce_list_payment_confirmations`, `commerce_review_payment_confirmation` |
  | Catalog | `commerce_list_products`, `commerce_get_product`, `commerce_adjust_stock` |
  | Customers | `commerce_list_customers`, `commerce_get_customer` |
  | Promotions | `commerce_list_vouchers`, `commerce_save_voucher`, `commerce_list_flash_sales`, `commerce_save_flash_sale`, `commerce_save_pricing_rule` |
  | Reports | `commerce_sales_report` |
  | Settings | `commerce_get_store_settings`, `commerce_update_store_settings`, `commerce_set_store_feature` |
  | Shipping | `commerce_quote_shipping` |
- Product content and product data are edited with Sunrice's entry tools (`cms_save_entry` with the
  `product` field); `commerce_get_product` explains the field's shape.
- The server instructions tell agents to ask before approving payments, refunding, cancelling,
  changing prices in bulk or switching features.

### Extension points (for separate packages)

- **Payment gateways**: the payment method contract covers availability, fees, starting a payment
  (instructions, redirect or embedded token), the return, the webhook (verified, idempotent),
  refund/cancel/status capabilities, thank-you and email partials, and a settings schema.
- **Shipping**: the shipping method type contract covers settings, rates for a package to a
  destination, and optional tracking and booking. A region mapping table holds carrier location
  ids.
- **Integrations**:
  - domain events for everything that happens: order placed, paid, cancelled, refunded and shipped,
    payments, stock, customers, vouchers;
  - checkout field hooks;
  - order admin panels and actions, dashboard widgets, settings sections and features;
  - storefront slots.
- **Loyalty**: a discount provider contract (for example, redeeming points), My Account pages,
  checkout and cart slots, order lifecycle events (earn on paid or completed, reverse on refund or
  cancel) and customer data.

Details are in `ARCHITECTURE.md` § Extension contracts.

### Security and privacy

**Access**

- Permissions are checked on the server everywhere: admin endpoints, MCP tools and actions.
  Policies deny access to inactive modules.

**Storefront protection**

- Every storefront form has CSRF protection.
- Public forms have a honeypot and rate limits: payment confirmation, inquiry, voucher codes and
  add to cart. The sign-in and registration forms are the Accounts plugin's, with its own.
- A captcha is added when one is configured in Sunrice.

**Orders and money**

- Order pages open only for the order's signed-in account; the long random key alone opens
  nothing. Nothing personal appears in URLs.
- Payment proofs and digital files are stored on private disks and served only to authorized users.
  Uploads are checked for type (jpg, png, webp, pdf) and size.
- Prices and totals are never accepted from the browser.
- Webhooks are verified (signature checks per gateway) and processed idempotently.

**Credentials**

- Passwords, sign-in codes and sessions are the Accounts plugin's.
- Download tokens and order keys are long random strings.

**Personal data**

- Accounts can be deleted or anonymized.
- Payment proofs are pruned after N days (setting, default 365).
- IP addresses are kept only where needed (orders, downloads) and can be pruned.

### Performance

- **Listings**: product listings add a fixed number of queries whatever the page size, because
  prices, stock and sale data load in bulk. Tests guard this, as in Sunrice.
- **Caching**:
  - Prices are never cached with pages. Sunrice's query cache stores only entry ids, so it stays
    valid.
  - With the full-page cache on, product pages and store pages are excluded (needs upstream U11;
    until then the store dashboard warns that the full-page cache is on).
- **Hot paths**: add-to-cart, checkout and stock changes never bump Sunrice's content cache version.
- **Statistics** are pre-aggregated per day.

---

## Permission matrix

All commerce permissions use the `commerce.` prefix and appear in Users → Roles under the "Store"
groups (registered with `Sunrice::registerPermission()`):

| Permission | Grants |
| --- | --- |
| `commerce.dashboard.view` | The store dashboard |
| `commerce.orders.view` | Viewing orders and quotes |
| `commerce.orders.create` | Creating manual orders |
| `commerce.orders.edit` | Editing orders: addresses, items while unpaid, notes, status changes |
| `commerce.orders.override-prices` | Changing unit prices in manual and unpaid orders |
| `commerce.orders.cancel` | Cancelling orders |
| `commerce.orders.refund` | Recording refunds |
| `commerce.orders.delete` | Trashing orders |
| `commerce.orders.export` | Exporting orders |
| `commerce.quotes.respond` | Pricing and sending quotes |
| `commerce.payments.verify` | Approving and rejecting payment confirmations; marking orders paid |
| `commerce.shipments.manage` | Adding and editing shipments and tracking |
| `commerce.documents.view` | Downloading and printing invoices, packing slips and quotations |
| `commerce.customers.view`, `.edit`, `.delete`, `.export` | Customers (`delete` = anonymize) |
| `commerce.inventory.view`, `.adjust` | Stock levels; adjusting them |
| `commerce.vouchers.manage` | Vouchers and automatic discounts |
| `commerce.marketing.manage` | Email campaigns and automations |
| `commerce.flash-sales.manage` | Flash sales |
| `commerce.pricing-rules.manage` | Pricing rules |
| `commerce.reports.view`, `.export` | Reports; exporting them |
| `commerce.settings.general`, `.features`, `.catalog`, `.checkout`, `.payments`, `.shipping`, `.taxes`, `.emails`, `.documents` | One per Settings → Store section; `.features` switches modules |

Product content uses Sunrice's own permissions: the entry permissions of the products collection
(`sunrice.entries.{id}.*`) and the term permissions of the product taxonomies.

## Default roles

| Role | Gets |
| --- | --- |
| Shop Manager | `sunrice.access`, `cms.entries.view-drafts`, every entry permission of the products collection, the term permissions of the product categories, tags, brands and attribute taxonomies, `sunrice.assets.view`/`upload`/`edit`, the inquiry form's submission permissions, and every `commerce.*` permission |
| Customer | No admin permissions. A storefront role for price visibility and pricing rules. New accounts get the Accounts plugin's default roles; add Customer to them to give it to everyone |
| Administrator (Sunrice's) | Every `commerce.*` permission as well |

- `php artisan commerce:seed-roles` creates or updates these roles. It only adds permissions, so run
  it again after adding attribute taxonomies.
- Suggested custom roles (documented, not seeded):
  - **Fulfilment**: `orders.view`, `shipments.manage`, `documents.view`.
  - **Finance**: `orders.view`, `payments.verify`, `orders.refund`, `reports.*`.
  - **Reseller**: a customer role used in pricing rules.

## Packages

| Need | Package |
| --- | --- |
| Customer accounts (sign-in, registration, emailed codes, Google, My Account) | `sunrice/account` (requires PHP 8.4) |
| PDF documents | `barryvdh/laravel-dompdf` (dompdf, pure PHP), behind a renderer contract |
| Indonesian regions | Data from `cahyadsn/wilayah` and `cahyadsn/wilayah_kodepos` (MIT), vendored as files |
| CSV export | `spatie/simple-excel` (already used by Sunrice) |
| Admin charts | `recharts` (bundled into the commerce admin script) |

Confirm that each package's current release declares Laravel 13 support before adding it.

Deliberately not used:

- `brick/money`, `moneyphp/money`: integers in minor units plus a small helper are enough. Both
  libraries also treat IDR as having two decimals.
- `laravolt/indonesia`: older decree, about 140 truncated names, and a cache clear that flushes the
  whole application cache.
- Payment and shipping SDKs: they belong in the separate gateway and carrier packages.

## Out of scope for v1

- Multiple currencies; multiple stores or warehouses; marketplaces (multi-vendor); point of sale.
- Payment gateway and courier API integrations (separate packages); shipping labels.
- Product Q&A.
- Subscriptions and memberships; gift cards beyond codes redeemed for loyalty points (no guest
  redemption, partial balances on the card itself or physical cards); loyalty tiers and referral rewards.
- Price-drop alerts.
- Configurable bundles (customer-picked components), product add-ons and personalization fields,
  installments (more than a deposit and a balance). Deposits themselves are in: an extension asks
  for one, see Payments.
- Exchanges, and refunds started from a return (they're recorded on the order).
- Creating products from CSV beyond one option per product (the import creates simple products and
  products with one option, such as Size).
- A headless/REST API (the MCP server and the Blade components are the interfaces); search engines
  (Scout).
- e-Faktur/Coretax tax invoices and accounting integrations (separate packages).
- B2B company accounts with several buyers, approval workflows and credit limits.
