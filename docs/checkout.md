# Checkout

The checkout is one page that turns the visitor's cart into an order, a quote request or a
WhatsApp order, depending on the store's selling mode. Everything is recalculated on the server
when the customer places the order; nothing the browser sends is trusted for prices or totals.

## Contents

- [Selling modes and how checkout ends](#selling-modes-and-how-checkout-ends)
- [The checkout page](#the-checkout-page)
- [Checkout settings](#checkout-settings)
- [Accounts at checkout](#accounts-at-checkout)
- [Addresses](#addresses)
- [Use my location](#use-my-location)
- [Shipping and payment choice](#shipping-and-payment-choice)
- [The totals hash](#the-totals-hash)
- [Placing an order, step by step](#placing-an-order-step-by-step)
- [Quote requests](#quote-requests)
- [WhatsApp orders](#whatsapp-orders)
- [Rate limits and spam protection](#rate-limits-and-spam-protection)
- [Extra fields and custom completions](#extra-fields-and-custom-completions)

## Returning from hosted payment

For a gateway that supports checkout sessions, the store saves the checkout and temporarily reserves its
stock and discounts before opening the payment page. The cart stays active. The store assigns an
order number and sends its usual order notifications when the gateway confirms that payment has started.

If the shopper goes back before starting payment, the store cancels the old payment session and
reopens checkout with the same cart, addresses, shipping choice, vouchers, and payment method.
Checkout recalculates availability and totals as usual before submission. If the gateway has already
issued a payment code, started card verification, or received payment, the shopper goes to the order
page with the original totals. If the gateway is temporarily unavailable, the store offers a retry
while it confirms the outcome.

## Selling modes and how checkout ends

Settings → Store → General → **Selling mode** (`general.selling_mode`) decides what the checkout
does. Each mode has a completion strategy in `src/Checkout/Completion/`:

| Mode | Completion | Creates | First states (status / payment) | Reserves stock | Payment chosen at checkout |
| --- | --- | --- | --- | --- | --- |
| Online store (`shop`) | `order` (`OrderCompletion`) | An order | Pending payment / Unpaid | yes | yes |
| Quotation (`quote`) | `quote` (`QuoteCompletion`) | A quote request | Requested / Unpaid | no | no |
| WhatsApp order (`whatsapp`) | `whatsapp` (`WhatsAppCompletion`) | An order | Pending payment / Unpaid, "Arranged via WhatsApp" | yes | no |
| Catalog (`catalog`) | — | Nothing: there is no cart | — | — | — |

In Online store mode two cases skip Pending payment:

- a **zero total** starts as Processing / Paid;
- **cash on delivery** (`cod`) starts as Processing / Unpaid. Staff mark it paid when the cash
  arrives.

The fulfilment status starts as Unfulfilled when something in the cart needs shipping, and Not
required otherwise.

After placing, the customer goes to the order page (`Order::url()`), or to the gateway when the
payment method starts with a redirect. WhatsApp orders go to the order page with `?whatsapp=1`,
which opens WhatsApp.

A mode needs its modules: Online store needs Cart, Orders, Checkout and Payments; Quotation and
WhatsApp need Cart, Orders and Checkout. Saving a mode whose modules are off is refused with the
reason. See [features.md](features.md).

**Pause orders** (`general.pause_orders`) keeps the catalog and cart open but refuses new orders
with `general.pause_message` (or a default text).

## The checkout page

| Route | Name | What it does |
| --- | --- | --- |
| `GET /checkout` | `commerce.checkout` | Shows the page. Redirects to the cart when it is empty. |
| `POST /checkout` | `commerce.checkout.submit` | Saves the form. With `action=place` it places the order; with `action=update` it saves and recalculates totals (the "Update total" button). |
| `POST /checkout/voucher` | `commerce.checkout.voucher` | Applies or removes a voucher and recalculates totals when Vouchers are enabled. |
| `POST /checkout/location` | `commerce.checkout.location` | JSON: suggests editable delivery fields from a device position when a reverse geocoder is available. |
| `POST /account/addresses/location` | `commerce.account.addresses.location` | The same for My Account's address form (signed-in customers, no cart). |
| `POST /checkout/refresh` | `commerce.checkout.refresh` | JSON: saves what was entered and returns rates, payment methods, totals, notices, the new hash and rendered partials. |

The path comes from `commerce.storefront.paths.checkout`; other languages get the `/{locale}`
prefix. The routes need the `checkout` feature, are `noindex`, and are for signed-in accounts with
a verified email (`sunrice.account.auth:store` when the store portal is configured, followed by
`sunrice.account.verified`); see
[Accounts at checkout](#accounts-at-checkout).

The page has these sections, in order:

1. contact: the account's email, read-only (and company and tax number when asked). Orders without
   shipping collect a name and phone here when required;
2. shipping address, when something needs shipping and Shipping is on: recipient name and phone,
   a saved-address selector and "save this address". With a pickup rate chosen this section, the
   billing address and the saved addresses are hidden: pickup asks only the contact's name and
   phone (in the contact section) and shows the location's address and instructions under the rate;
3. billing address: the shipping address by default. "Use a different billing address" (a
   `<details>` disclosure; `billing_same` = `0`) opens the billing fields, "Same as shipping
   address" closes them again. Without JavaScript the disclosure holds a `billing_same` radio pair;
4. shipping method;
5. vouchers, followed by loyalty points for customers with a balance and payment
   methods for the remaining total in Online store mode;
6. order notes, dropshipper and extra fields;
7. order summary (the first 10 lines, `commerce.cart.preview_lines`, and the rest behind "and 3
   more"), terms;
8. the "Update total" fallback and the submit button: "Place order", "Request a quote" or "Order via WhatsApp".

What the customer types is kept on the cart (`commerce_carts.checkout`, see
`Checkout\CheckoutData::KEYS`), so a reload keeps it. Customers start with their name, phone and
default shipping address. The first view sets
`started_at` and dispatches `Checkout\Events\CheckoutStarted`.

Storefront slots let packages add to the page: `checkout.before`, `checkout.after_contact`,
`checkout.after_shipping`, `checkout.after_payment` and `checkout.before_submit`. See
[extending.md](extending.md#storefront-slots).

The points checkbox updates the amount due and the payment options. If points cover the full total,
the order is placed as paid. The **Update total** button is available with JavaScript off.
See [Loyalty points](pricing.md#loyalty-points).

## Checkout settings

Settings → Store → Checkout (section `checkout`, permission `commerce.settings.checkout`):

| Setting | Key | Default | Effect |
| --- | --- | --- | --- |
| Customers can also request a quote | `quote_requests` | `off` | Online store mode: `everyone` or `roles` (`quote_request_roles`) get **Request a quote instead**. See [Quote requests](#quote-requests). |
| Require a phone number | `require_phone` | on | Contact phone and address phone are required. |
| Ask for a company name and tax number | `company_fields` | off | Adds `fields.company` and `fields.tax_id`. |
| Second address line | `address_line2` | on | Shows `line2`. |
| Require a postal code | `require_postal_code` | off | |
| Ask for the village (kelurahan/desa) | `village_level` | off | Adds the fourth region select and requires it for Indonesia. |
| Order notes | `order_notes` | on | A notes box (up to 1,000 characters). |
| Dropshipper details | `dropshipper` | off | Sender name and phone, saved on the order (`dropship`) and printed on the packing slip. |
| Minimum order | `minimum_order` | `0` | See below. |
| Terms page | `terms_page` | none | An entry; customers must tick that they accept it. |

The same section holds order settings: customer cancelling, order and quote numbers, quote
validity and auto-complete. They are described in [orders.md](orders.md).

**Minimum order.** Checkout refuses a cart whose subtotal minus discounts (vouchers included) is below
`minimum_order`. Shipping and fees don't count. `0` turns it off.

## Accounts at checkout

Every order belongs to an account; there is no guest checkout. Browsing, the cart, the wishlist
and comparing work without one.

- A visitor who opens `/checkout` signs in and comes back with their cart. Fresh stores use the
  storefront portal's explicit signup form. Customers with an account can still sign in with an
  emailed code or Google when those methods are enabled. See [Storefront signup](accounts.md#storefront-signup).
- An account whose email isn't verified yet is sent the verification link first, while Settings →
  Accounts requires verified emails.
- The order goes to the signed-in account's email, whatever the form posts. Placing without being
  signed in is refused with "Please sign in to check out."
- The order gets the account's `Customer` record. Name, phone and locale are filled in when empty.
- Customers can save an address to their address book from the shipping address dialog.
- A cart that belongs to another account is refused.

See [accounts.md](accounts.md).

## Addresses

An address is a `Support\Address`: `name`, `phone`, `company`, `country`, the four region codes,
their names, `state`, `postal_code`, `line1`, `line2` and `notes`.

- **Indonesia** (`country` `ID`) uses cascading selects: province → city/regency → district →
  village (village only with `village_level`). The storefront uses JavaScript to load those
  choices from the regions JSON endpoint. Keep JavaScript enabled to enter a new Indonesian
  address. Choosing a village fills an empty postal code.
- **Other countries** use free text for city (required) and state.

`Support\AddressRules` validates an address under a prefix:

```php
$rules = AddressRules::rules('shipping_address', ['phone' => true, 'postal_code' => false, 'village' => false]);
$validator->after(fn ($v) => AddressRules::after($v, 'shipping_address'));
$address = AddressRules::normalize($input); // names from the region table, phone in E.164
```

- `rules()`: name and `line1` required; country must be an ISO code; for Indonesia province, city
  and district codes are required (village when asked); outside Indonesia `city` is required.
- `after()`: the Indonesian codes must exist, be active and form one chain (the city is in the
  province, and so on).
- `normalize()`: fills `province`, `city`, `district` and `village` from the codes, fills the
  postal code from the village when empty, and normalizes the phone.

The order keeps the address as a snapshot, codes and names together. See [regions.md](regions.md).

A delivery address can also carry a **map pin** (`latitude`, `longitude`, `pin_source`), set only by the shopper
(Use my location, a tap or drag on the address popup's map, or confirming the pin shown for the typed address) and used by couriers that price by distance. Rules, the map
provider and privacy: [addresses.md](addresses.md#map-pins).

A signed-in customer with saved addresses starts checkout on their default shipping address (else
the first one), selected in the picker with its delivery rates listed, unless they already entered a
whole address on this cart. The form's leftovers from an earlier visit (its country, the contact's name
and phone) are no address: `CheckoutData::hasShippingAddress()` is true only with a street and its
place (the district in Indonesia, the city abroad). The rates list uses the same check: while only
pickup is listed and no address is entered, **Delivery to an address** reads "Enter your address to
see delivery options"; "No delivery to this address" shows only for a whole address without rates.

At checkout, choosing a saved address fills both its fields and its region codes. Switching
addresses also clears optional values missing from the new selection. The shipping section shows a
summary and a saved-address selector when available. **Add address** opens a dialog. Give the
address an optional title to identify it in the selector. The street address is used if the title is
blank. **Save this address to my account** is selected by default for a new address.
With an address chosen (saved or typed) the card's button reads **Edit address** and opens the popup
filled with it; a new address comes from the picker's **A new address**. Saving an edited saved address
updates that entry in the address book (its title and defaults stay; the refresh sends
`edit_address_id`). **Use this address** saves and selects the address immediately when checked, then refreshes shipping
rates. Uncheck it to use the address for this checkout only. **Cancel** keeps the previous address.
With JavaScript off, the form is inline and **Use saved address** applies the
selection through a regular form submission. For separate billing, the
billing address is used for any tax rules based on billing. The **Update total** button appears when automatic refresh fails or JavaScript is off.

## Use my location

The editable delivery address offers **Use my location** in English and **Gunakan lokasi saya**
in Indonesian. With map pins on (default) the position also becomes the address's pin, and the button shows even
without a geocoder, then only setting the pin ([addresses.md](addresses.md#what-the-shopper-sees)). The shopper starts the lookup and the browser handles permission. In the address
dialog the shopper reviews the suggestions, adds the house or building number and applies the
address. Applying uses checkout's existing address validation, shipping quotes and totals. It is
offered in the popup for a new address and while editing one; the address in use stays until the
popup's address is applied.

My Account → Addresses offers the same action in its address popup (and the page's form), with the
same conditions (a secure page, a reverse geocoder, a store that ships). It looks up through
`POST account/addresses/location` (`commerce.account.addresses.location`, signed-in customers, no
cart needed, the same rate limit) and fills only the empty fields. The control is the shared
`partials.address-location` (`$url`), included by `checkout.shipping-address` and
`account.address-form`; `CheckoutLocationController::accountUrl()` gives the account form's URL.

### Enable it in a store

1. Keep **Shipping** and **Checkout** active in Settings → Store. For Indonesian addresses, import
   the active region data as described in [Regions](regions.md). Import villages too if
   **Village level** is enabled in Checkout settings.
2. Choose a reverse geocoder and set its key in the server environment (`.env`), never in the
   database, a theme or a published file. The first configured provider wins, in this order:

   | Provider | Environment | Notes |
   | --- | --- | --- |
   | **Google Maps Geocoding API** (recommended) | `COMMERCE_GOOGLE_GEOCODING_KEY` | Best Indonesian coverage: province, kota/kabupaten, kecamatan and kelurahan/desa, plus street and house number where Google has them. |
   | **LocationIQ** (OpenStreetMap) | `COMMERCE_LOCATIONIQ_KEY`, optional `COMMERCE_LOCATIONIQ_REGION` (`us1` default, `eu1`) | Free tier: 5,000 lookups a day, 2 a second. Fewer street names in Indonesia; region names come from OpenStreetMap. |
   | **Pelias** (self-hosted) | `COMMERCE_PELIAS_REVERSE_URL`, optional `COMMERCE_PELIAS_TOKEN` | A shop-controlled [Pelias](https://github.com/pelias/documentation/blob/master/README.md) instance or a trusted endpoint compatible with [Pelias reverse](https://github.com/pelias/documentation/blob/master/reverse.md), such as `https://geocoder.example.com/v1/reverse`. |
   | **Nominatim** (OpenStreetMap, free; the default when none of the above is set) | optional `COMMERCE_NOMINATIM_URL`, `COMMERCE_NOMINATIM_EMAIL`, `COMMERCE_NOMINATIM=false` to switch off | No key. The public server allows light use only: Commerce sends at most one request a second for the whole store, names the store and its contact, caches each position for a day and keeps the daily cap. Busy stores use Google/LocationIQ or a self-hosted Nominatim. Details: [addresses.md](addresses.md#address-lookup). |

   `COMMERCE_GEOCODING_DRIVER` (`google`, `locationiq`, `pelias`, `nominatim` or `none`) pins one provider;
   `none` turns the action off with keys still set. All of them are read through
   `commerce.address_autofill` (see [Configuration](configuration.md#address_autofill)).

   **Google:** in the [Google Cloud console](https://console.cloud.google.com/google/maps-apis/),
   enable the **Geocoding API** on a project with billing, create an API key and restrict it to
   the Geocoding API (an IP-address restriction to the web server is the safest). Google's
   monthly free usage for the Geocoding API is 10,000 requests at the time of writing; check
   [Google Maps Platform pricing](https://mapsplatform.google.com/pricing/) before going live.
   Set a quota or budget alert in the console as well.

   **LocationIQ:** sign up at [locationiq.com](https://my.locationiq.com/register), copy the access
   token from the dashboard and set `COMMERCE_LOCATIONIQ_KEY`. Set `COMMERCE_LOCATIONIQ_REGION=eu1`
   to use the EU data centre.

   **Spending limits (Google and LocationIQ):** `COMMERCE_GEOCODING_DAILY_LIMIT` caps uncached
   lookups per day for the whole store (default `300`, about 9,000 a month, under Google's free
   10,000; `0` removes the cap). Once it is reached the action answers like a failed lookup ("The
   address lookup failed…") until midnight in the store's time zone, and the shopper enters the
   address by hand. One answer per position rounded to four decimals (about 11 m) is cached for
   `COMMERCE_GEOCODING_CACHE_SECONDS` (default `86400`, one day; `0` disables it), and cached
   answers don't count against the cap. Commerce also keeps to the provider's per-second limit
   (Google 10, LocationIQ 2, shared by all shoppers) and stops asking for a minute after a quota
   error or a refused key. The per-account and per-IP limits below still apply. Check that the
   cache period fits your provider agreement: LocationIQ's free plan allows caching for up to 48
   hours; Google's terms restrict caching Geocoding API content, so set
   `COMMERCE_GEOCODING_CACHE_SECONDS=0` if your agreement doesn't allow a short cache.

   **Keys in the URL:** Google and LocationIQ take the key in the request's query string (their
   design). Commerce never logs, returns or rethrows the request URL, the provider's response or
   its error message, but any outgoing HTTP recorder you add (Telescope, an APM, a debugging
   proxy) would see the URL. Exclude these requests from such tools.

   **Attribution:** the address popup shows a small credit under the action when Google or
   LocationIQ is used (`data-commerce-location-credit`, `.commerce-location__credit`). With Google
   it reads "Address lookup by **Google Maps**" ("Pencarian alamat oleh **Google Maps**"):
   Google's [Geocoding API policies](https://developers.google.com/maps/documentation/geocoding/policies#attributions)
   require the text **Google Maps** (unaltered, untranslated, on one line, regular weight, 12–16 px,
   #5E5E5E or #1F1F1F) wherever its results are shown without a Google map. With LocationIQ it
   links "Search by LocationIQ.com" (their free plan's condition for commercial use, which asks
   for a prominent link; add one to the footer too if you rely on the free plan) and
   "© OpenStreetMap" (the data's ODbL licence). Themes may restyle the line within those rules
   (`--commerce-location-credit` sets its colour) but must not hide it.

3. Rebuild the config cache and run `php artisan commerce:publish-assets`. If the store serves a
   published copy of the storefront JavaScript or shipping-address partial, update those copies
   from Commerce while preserving local customizations. The native partial and script provide the
   button, status messages and field protection.
4. Serve checkout over HTTPS and configure the application's trusted proxy settings if the proxy
   terminates TLS. If your proxy sets a Permissions-Policy header, allow geolocation for the
   checkout page's own origin. HTTP loopback addresses are supported only for local and testing
   environments. An ordinary HTTP host cannot use browser geolocation. See the
   [W3C Geolocation specification](https://www.w3.org/TR/geolocation/).

The endpoint accepts JSON latitude and longitude in degrees and accuracy in metres. Raw device
coordinates travel in a CSRF-protected same-origin POST body. Checkout applies a limit of six
requests per minute per account and 30 per IP. The server sends the provider only rounded
coordinates and lookup parameters, with Pelias's optional credential in the request header (Google
and LocationIQ take their key in the query string; see above). Configure
the geocoder or proxy to exclude reverse lookup query strings and response bodies from access
logs. Exclude the checkout lookup request body and outgoing geocoder requests from any host-level
request recorder, APM, analytics or debugging tools. Commerce does not store the coordinates or
provider response. The confirmed shipping address is stored through regular checkout.

How the adapters judge a result:

- **Google** asks `https://maps.googleapis.com/maps/api/geocode/json` with `latlng`, `language=id`
  and the key (no `result_type`, so a position without a street still gets its region). It reads
  the first result that isn't a plus code, and takes missing region levels from broader results
  in the same city or regency. `administrative_area_level_1` to `_4` become province,
  kota/kabupaten, kecamatan ("Kecamatan Sukasari" or "Kec. Sukasari") and kelurahan/desa. The
  street (route + number, written "Jalan X No. 12" in Indonesia) is kept only from a `ROOFTOP` or
  `RANGE_INTERPOLATED` address within the device's accuracy, or a road's name alone from a
  `route` result; `APPROXIMATE` results and `partial_match` give regions only. `ZERO_RESULTS`
  means no suggestion; `OVER_QUERY_LIMIT`, `REQUEST_DENIED`, `INVALID_REQUEST` and other errors
  count as a failed lookup.
- **LocationIQ** asks `https://{region}.locationiq.com/v1/reverse` with `format=json`,
  `addressdetails=1`, `showdistance=1` and `accept-language=id`. It doesn't ask for
  `normalizeaddress=1`: that folds towns, villages and districts into one `city` value, losing
  the kecamatan and kelurahan. OpenStreetMap tags Indonesian areas inconsistently (a kecamatan
  appears as `town`, `suburb`, `district` or `municipality`; a kabupaten as `county` or
  `regency`, sometimes without "Kabupaten"), so each name is offered to checkout with the levels
  it may stand for (`Regions\Geocoding\GeocodedArea`) and checkout accepts it where it fits the
  region tree. The street and house number are kept only when the matched object is within the
  device's accuracy (20–100 m).
- **Pelias** queries up to five address or street candidates, within 20–100 m according to the
  reported accuracy, and requires a confidence score of at least 0.8.

All of them stop before contacting the provider if browser accuracy is worse than 100 m, round the
position (Google and LocationIQ to four decimals, Pelias to five), and use a four-second provider
timeout and a 64 KiB response limit; any failure is a "no suggestion" or "failed" answer, never an
error page. Checkout suggests only components the plausible results agree on. In Indonesia it
matches active province, city or regency, district and optional village names within their local
parent chain, ignoring "Provinsi", "Kota"/"Kota Administrasi", "Kabupaten"/"Kab.", "Kecamatan"/"Kec."
and "Kelurahan"/"Desa" prefixes where the name is otherwise unambiguous. It preserves explicit
municipality types and leaves unresolved names for manual selection. When a provider names the
kelurahan or desa but not its kecamatan, checkout takes the kecamatan from the one village of that
name in the city or regency (this needs imported villages). Abroad it maps recognized ISO
countries to the existing selector and fills city and state when the provider supplies compatible
values. Street name and postcode depend on a coherent locality. Unit, recipient, phone and other
delivery details are left to the shopper. The quality of the suggestions depends on local coverage.

### Test without a live service

Test from a local test store at `http://127.0.0.1` (with the site's actual port), or on an HTTPS test
origin. Confirm `window.isSecureContext` before enabling a Chromium DevTools **Sensors** location
override. Try a desktop viewport and a mobile viewport, set the override near `-6.87, 107.58`
with accuracy 12 m, then click the action in a new delivery address and grant permission. Enter a
recipient, phone and house number, apply the address and confirm that shipping rates refresh. To
test manual entry, deny permission or reload with JavaScript disabled and use the normal form.

Use Laravel's `Http::fake()` for provider tests (Commerce's own tests replay saved Google and
LocationIQ responses from `tests/Fixtures/geocoding`), or point the test store at a local fixture endpoint
on a different loopback port. For example, save this as `pelias-mock.php` and run
`php -S 127.0.0.1:8091 pelias-mock.php`. Set `COMMERCE_PELIAS_REVERSE_URL=http://127.0.0.1:8091/v1/reverse`
in the local store:

```php
<?php

declare(strict_types=1);

header('Content-Type: application/json');
echo json_encode(['features' => [['properties' => [
    'layer' => 'address', 'distance' => 0.008, 'confidence' => 0.9,
    'country_a' => 'IDN', 'region' => 'West Java', 'county' => 'Bandung City',
    'localadmin' => 'Sukasari', 'street' => 'Jalan Sarijadi', 'postalcode' => '40151',
]]]]);
```

Remove `localadmin` to exercise partial results, add a conflicting candidate to exercise ambiguity,
or delay the response and edit a field to check that checkout discards the stale suggestion. A 503
response exercises retry and manual entry. Use synthetic coordinates for the fixture because the
development server may write request access logs.

### Use a resolver from another package

A host or integration package can bind `Sunrice\Commerce\Contracts\ReverseGeocoder` in its
service provider. Its `available()` method controls whether checkout offers the action. Implement
`reverse(float $latitude, float $longitude, float $accuracy)` with WGS84 input and return a list of
plausible `Sunrice\Commerce\Regions\Geocoding\GeocodedAddress` candidates, an empty list when
there is no confident candidate, or `null` on service failure. Use ISO alpha-2 country codes and
return only address components supported by the provider. When the provider's levels are loose,
pass `areas` (a list of `GeocodedArea(names, levels)`) instead of the fixed Indonesian fields.
Checkout handles the local region matching. Implement `Contracts\AttributedReverseGeocoder` to show
a credit line under the action. Keep credentials server-side and treat both coordinates and provider responses as
transient data.

A future multilocation integration could share this reverse resolver for positions that shoppers
explicitly request. [Road distance shipping](shipping.md#road-distance-shipping) calculates its
rate from the confirmed postal address and the cart's shipping origin. It uses a separate routing
provider. A future free-shipping radius rule can use that route distance for a road-based cutoff,
or use a forward geocoder or other trusted source for destination coordinates if the rule measures
a straight-line radius. Re-evaluate the rule when the address or origin changes and when the
order is placed.

## Shipping and payment choice

- **Shipping** is asked when a line needs shipping and the Shipping module is on. Rates come from
  the matched zone, plus pickup rates from any zone; see [shipping.md](shipping.md).
  - In Online store and WhatsApp modes a rate must be chosen, and it must be one of the current
    rates. "We can't ship to this address yet." shows when an address gets no rates.
  - When checkout can quote delivery and has no valid selection, it selects the first available
    delivery rate in the store's configured order and includes it in the total. Store pickup
    requires the shopper to choose it.
  - For a quote request (Quotation mode, or **Request a quote instead**) the rate is optional: staff can set shipping in the quote.
  - Choosing a pickup rate (`pickup:…`) asks no address: the shipping and billing addresses are
    neither shown, validated, saved to the account nor stored on the order (`shipping_address` and
    `billing_address` are null; `CheckoutData::billingAddress()` is null for pickup, so taxes based
    on billing fall back to the store). Only the name and phone are required. A typed address stays
    on the cart so the delivery rates stay listed in case the customer switches back; while only
    pickup rates are listed (no address yet) a "Delivery to an address" choice brings the address
    form back. The pickup order stores the location in `meta.pickup`; the order page, admin,
    invoice ("Pickup at …") and WhatsApp message show it.
- **Payment** is chosen in Online store mode when the total is more than zero. The method must be
  available for the order (active, its module on, its rules met); see [payments.md](payments.md).
  The chosen method's fee is part of the totals. If a free cart gains a shipping charge, the
  checkout reveals the payment choice during the refresh without reloading the page.
- Orders with nothing to ship (digital products) skip both the address and shipping.

Customers apply and remove vouchers in checkout, before choosing a payment method, or earlier in the
cart's order summary; applied codes show as chips with what they take off, and a refused code as an
error under the field. See [pricing.md](pricing.md) and
[`commerce::cart`](blade-components.md#commercecart).

The storefront sends `_form=checkout` with a full form refresh so unchecked boxes are cleared.
A partial refresh without this marker keeps values that the request omits.

## The totals hash

The page carries a hidden `totals_hash`: `CalculationState::hash()`, a SHA-256 of the lines
(variant, quantity, unit price, discount, tax), the adjustments, the chosen rate and its cost,
and the totals. `checkout/refresh` returns a new one whenever the totals change.

When the order is placed, a fresh calculation must give the same hash. If anything changed since
the customer last saw the totals (a price, a sale ending, a voucher no longer valid, a shipping
rate, stock), the order is not placed: `Checkout\CheckoutChanged` is thrown with what changed
(from the calculation's notices), and checkout shows those changes and the new totals.

Staff code and tests can pass `null` as the hash to skip the check.

## Placing an order, step by step

`Checkout\Actions\PlaceOrder::handle(Cart $cart, CheckoutData $data, ?string $totalsHash, array $extra = [], array $client = [])`
does it all in one database transaction (retried up to three times), and returns a
`Checkout\PlacedOrder` (`order`, `response`, `created`).

1. **Lock the cart.** The cart row is locked. If it was already converted, or an order exists with
   its checkout token, that order is returned (`created: false`). A double submit gives one order.
2. **Paused?** With `general.pause_orders` on, `CheckoutRefused` is thrown with the pause message.
3. **Calculate.** A fresh calculation of the cart with the entered destination, rate and payment
   method.
4. **Validate.** `Checkout\CheckoutValidator` runs the rules: contact, a signed-in account, addresses, the
   rate among the current rates, an available payment method, the minimum order, terms, notes,
   dropshipper and extension fields. Field errors throw a `ValidationException`.
5. **Compare the hash.** A different hash throws `CheckoutChanged`.
6. **The customer.** The signed-in account's `Customer` is found or made; the address is saved if
   asked.
7. **Insert the order.** The number comes from `Orders\Numbering` (`order` or `quote`). The order
   gets its states, addresses, shipping method snapshot, totals, notes, dropshipper, extra fields
   and applied codes; then its lines (bundle components as child lines), adjustments (discounts,
   shipping discounts, fees, taxes by name) and a "placed" timeline line.
   - For a bank transfer with a unique code, the code is picked here and added to the total as a
     `unique_code` adjustment.
   - With a payment method, a `Payment` is created (`pending`, with the method's deadline) and the
     order's `expires_at` set.
8. **Reserve**, when the completion reserves stock (orders, not quotes), all or nothing:
   1. stock, through `Contracts\Inventory::reserve()`;
   2. flash sale quantities, by sale item id;
   3. voucher uses, in voucher id order;
   4. extension providers that implement `Pricing\Contracts\ReservesDiscounts` (`commit()`).

   Any failure throws `CheckoutRefused` and rolls the whole order back. What was reserved is
   recorded in the order's meta (`reserved.*`), so cancelling releases exactly that.
9. **Convert the cart.** The cart becomes `converted` with the order id.

After the commit:

10. **Events.** `QuoteRequested` for quotes, `OrderPlaced` for orders, and `OrderPaid` when it is
    already paid (a zero total). These send the "order received" and "new order" emails.
11. **Start the payment.** `Payments\Actions\StartPayment` hands the order to its method: it stores
    instructions on the payment, records an immediate payment, or returns a redirect. A failing
    gateway leaves the order Pending; the pay page offers another try.
12. **Respond.** A redirect start sends the customer to the gateway; otherwise the completion's
    `afterPlaced()` gives the URL.

The checkout controller turns `CheckoutChanged` and `CheckoutRefused` into a message on the
checkout page, forgets the cart cookie on success, and remembers the order key in the session.

## Quote requests

In Quotation mode every checkout sends the cart as a quote request. In Online store mode the store
can offer both: **Customers can also request a quote** (Settings → Checkout,
`checkout.quote_requests`: `off`, `everyone`, or `roles` with `checkout.quote_request_roles`)
adds a **Request a quote instead** button below **Place order**. The customer picks one; the same
cart becomes an order with payment, or a quote request. A quote request ignores the payment method,
payment fees and loyalty points, and doesn't need a shipping rate. `CheckoutMode::quoteOffered()`
says whether the current customer sees the button, and `quotesPossible()` whether quote requests
can come from checkout at all (it also shows **My Account → Quotes**).

A cart with a line on request (a product without a price, or prices hidden from the customer) is
always sent as a quote request: see [Price on request](catalog.md#price-on-request).

A quote request:

- it gets a quote number (`Q-{Y}{m}-{seq:4}` by default) and no order number;
- nothing is reserved and no payment is created;
- the customer is emailed "quote request received" and staff "new quote request";
- the thank-you page is the quote page, `/quote/{key}`.

Staff then price it and send it; the customer accepts or declines on the quote page. Accepting
reserves stock at the quoted prices and turns it into an order. See
[orders.md](orders.md#quotes).

## WhatsApp orders

In WhatsApp mode the order is recorded as Pending with payment "Arranged via WhatsApp"
(`payment_method` `whatsapp`, no payment row, no deadline). Stock is reserved.

After placing, the next WhatsApp number in rotation (`general.whatsapp.numbers`, random or
round-robin) is chosen, and a `https://wa.me/{number}?text=…` link is built from the per-language
`order_message` template. Placeholders: `{order_number}`, `{items}`, `{total}`, `{name}`,
`{phone}`, `{address}`, `{shipping}`, `{notes}`, `{url}`. The link is kept on the order
(`meta.whatsapp_url`), so reloading the order page doesn't switch to another number. The order
page opens it and also shows a button in case it didn't open.

Staff mark the order paid from the admin once payment is settled in the chat.

## Rate limits and spam protection

| Limiter | Limit | Used by |
| --- | --- | --- |
| `commerce-checkout` | 20 a minute per IP | `POST /checkout`, `POST /order/{key}/pay` |
| `commerce-checkout-location` | 6 a minute per account; 30 a minute per IP | `POST /checkout/location`, `POST /account/addresses/location` |
| `commerce-cart` | 120 a minute per shopper (their account, else their session) and IP; 600 a minute per IP | `POST /checkout/refresh`, returning from a payment page, adding, changing and removing cart lines, the wishlist and compare list, removing a voucher, cart points, account address changes, cancelling an order, returns, buying again, accepting or declining a quote, the cart JSON API |
| `commerce-voucher` | 10 a minute per cart and IP; 20 a minute per IP | Applying a voucher code |
| `commerce-confirm` | 10 an hour per order and IP; 30 an hour per IP | Submitting a payment confirmation |

See [payments.md](payments.md) for the confirmation form.

When the host configures Sunrice's captcha, checkout verifies the token on the final **Place
order** submission. Address changes, points updates and shipping recalculations leave the
token for that submission. The captcha is the panel's (`sunrice-admin.captcha`), which the
account package's forms use too.

## Extra fields and custom completions

Packages add fields with `Commerce::checkoutFieldsUsing()` (in the `contact`, `shipping` or
`extra` section). Values are validated with their `rules` and saved on the order in `fields`. A
package can also replace how a mode ends with `Commerce::registerCheckoutCompletion()`. See
[extending.md](extending.md#checkout).
