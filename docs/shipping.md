# Shipping

Shipping prices come from zones and their methods. A zone says where (countries, and in Indonesia
provinces, cities and districts); its methods say how much (free, flat, by weight, road distance, pickup, or a
carrier's live rates from an extension). Shipments record what was sent and how to track it.

## Contents

- [Setting up](#setting-up)
- [Zones and how they match](#zones-and-how-they-match)
- [Methods](#methods)
- [Method types](#method-types)
- [Road distance shipping](#road-distance-shipping)
- [Rates and the rate id](#rates-and-the-rate-id)
- [Digital-only orders](#digital-only-orders)
- [Shipping discounts](#shipping-discounts)
- [Couriers and tracking links](#couriers-and-tracking-links)
- [Shipments and tracking](#shipments-and-tracking)
- [Extension couriers](#extension-couriers)

## Setting up

1. Switch on the Shipping module (`shipping`, Settings → Store → Features).
2. Set the store address in Settings → Store → General: it is the shipping origin. If orders
   ship from somewhere else (a warehouse), switch off **Ship from the store address** and fill in
   **Shipping origin** (`general.origin`). Invoices keep the store address. Either address takes
   an optional **Map pin** (picked on a map, or typed as "-6.2297, 106.8166", as Google Maps copies it), which
   becomes the address's `latitude` and `longitude` for couriers that price by distance. Shoppers' addresses get
   theirs from Use my location or the map ([addresses.md](addresses.md)); instant couriers need both.
3. Import regions if you ship within Indonesia (`php artisan commerce:regions:import`, see
   [regions.md](regions.md)).
4. In Settings → Store → Shipping (`commerce.settings.shipping`) add zones, then methods to each
   zone. Use the arrows to order zones and, inside a zone, methods.

Examples: free shipping everywhere is one "everywhere else" zone with a free method; a price per
province is one zone per province (or group of provinces) with a flat method each.

## Zones and how they match

A zone has a name, an **Everywhere else** switch and regions. A region is a country, or in
Indonesia a province, city/regency or district, and covers everything inside it.

`Shipping\ZoneMatcher::match(Address $destination)` checks zones in order:

1. Skip "everywhere else" zones (the first one is kept as the fallback).
2. A zone matches when one of its regions has the destination's country and:
   - no region code (the whole country), or
   - a code equal to one of the address's codes (village, district, city, province), or a code the
     address's codes sit under (`32.73` matches `32.73.01` and `32.73.01.1001`).
3. The first matching zone wins; otherwise the "everywhere else" zone; otherwise none, and
   checkout shows "We can't ship to this address yet."

Region codes are prefixes of each other, so a zone for province `32` catches every address in
West Java, and a zone for `32.73` placed above it catches Bandung first.
The Shipping settings page warns when an earlier zone already covers all or some of a later
zone's configured regions. Move the specific zone above the broader zone to give it priority.
Pickup methods and the fallback zone still follow the rules below.

## Methods

Each method belongs to a zone and has:

| Field | |
| --- | --- |
| Title, per language | Required in the main language. |
| Estimated delivery, per language | For example "2–3 days". |
| Active | |
| The type's settings | See below. |
| Only from a subtotal of (`min_subtotal`) | The cart subtotal after discounts. |
| Only up to a subtotal of (`max_subtotal`) | `0` or empty: no limit. |
| Only up to a weight of (`max_weight`, kg) | The actual weight of what ships. `0` or empty: no limit. |

`Shipping\ShippingManager` offers the matched zone's active methods that pass these rules. Local
pickup methods of every zone are offered too, even before an address is entered, after the
zone's own methods.

## Method types

| Type | Key | Settings | Cost |
| --- | --- | --- | --- |
| Free shipping | `free` | `requires`: `always`, `min_subtotal` (with `min_subtotal`, after discounts) or `voucher` | `0`, when the condition holds; otherwise no rate |
| Flat rate | `flat` | `cost` per order, `per_item` | `cost + per_item × units shipped` |
| By weight | `weight` | `mode`: `per_kg` or `table`; see below | |
| Road distance | `distance` | `price_per_km`, optional `base_fee`, `minimum_fee` and `max_distance_km` | Base fee plus proportional road distance charge, subject to the minimum and maximum settings |
| Local pickup | `pickup` | `cost` (usually free), `locations` (name, address, instructions; 1 to 30) | One rate per location |

**By weight** uses the weight of the lines that ship (variant weights in grams).

- `per_kg`: `price_per_kg` × the charged kg. The charged kg is the whole kg, plus one when the rest
  is more than `tolerance` grams, and at least `min_weight` kg (1 when not set).

  | Weight | Tolerance 300 g | Charged |
  | --- | --- | --- |
  | 1.30 kg | 300 g over 1 kg | 1 kg |
  | 1.31 kg | 310 g over 1 kg | 2 kg |
  | 0.25 kg | 250 g, within the tolerance; minimum 1 kg | 1 kg |

- `table`: rows of "up to X kg costs Y"; the first row the weight fits is used. A package heavier
  than the last row gets no rate.
- `volumetric` on: the larger of the actual and volumetric weight is charged. Volumetric weight is
  L × W × H (cm) ÷ `divisor` per unit, with the divisor from the method or
  `config('commerce.shipping.volumetric_divisor')` (6000).

**Local pickup** needs no address: choosing it hides the shipping and billing address at checkout
(only the name and phone are asked, and the location's instructions show under the rate), the
order keeps no shipping or billing address, and the location is saved in the order's `meta.pickup`. The order
still counts as something to fulfil.

## Road distance shipping

In **Settings → Store → Shipping**, open the delivery zone and add an active **Road distance**
method. Set the checkout title in the languages your store uses and enter the **Price per
kilometer** in your store currency. **Base fee** and **Minimum shipping fee** default to zero.
Leave **Maximum delivery distance** blank for unlimited distance, or enter a positive number of
kilometers with a decimal point and up to three decimal places. For example, `12.375` means
12,375 meters. The cutoff is inclusive. Zone matching, subtotal and weight conditions apply as
usual.

Commerce charges `max(minimum_fee, base_fee + round_half_up(price_per_km × meters / 1000))`.
Amounts are integer minor units. The distance component is rounded once to the nearest minor
unit, with halves rounded up. With `Rp2.500/km`, a `Rp5.000` base, a `Rp8.000` minimum and
a `12.375 km` limit, a 500 m route costs `Rp8.000` and a 2,375 m route costs `Rp10.938`.
A 12,375 m route costs `Rp35.938`. At 12,376 m the method is unavailable. A route returned with
an explicit zero distance uses the higher of the base and minimum fees.

Commerce routes from the same shipping origin used by other methods, including a fulfillment
branch supplied through [`Commerce::shippingOriginUsing()`](extending.md#shipping-origins).
The origin can use its configured map point or its postal address. The destination comes from the
shopper's active delivery address in checkout. A complete manually entered address works with
location permission off. GPS and reverse geocoding (Google, LocationIQ or Pelias) can help fill in an address where
available. This method measures a driving route between two locations. A delivery radius measures
straight-line distance.

### Google Routes setup

1. Enable **Routes API** and billing in Google Cloud. Set `COMMERCE_GOOGLE_ROUTES_API_KEY`
   in the host's server environment, or set `commerce.shipping.google_routes.api_key` via server
   config. For an existing published config, add the key if needed and refresh Laravel's config
   cache after changing it.
2. Restrict the key to Routes API and the server's egress IP addresses. Keep it out of browser
   configuration and outgoing request logs. [Google API security guidance](https://developers.google.com/maps/api-security-best-practices).
3. Commerce calls **Compute Routes** over HTTPS with `DRIVE` and `TRAFFIC_UNAWARE`.
   Google resolves postal waypoints inside this request. Compute Routes billing is per request
   and depends on the features used. Google provides quota controls in Cloud Console.
   [Compute Routes REST reference](https://developers.google.com/maps/documentation/routes/reference/rest/v2/TopLevel/computeRoutes),
   [address waypoints](https://developers.google.com/maps/documentation/routes/specify_location),
   [usage and billing](https://developers.google.com/maps/documentation/routes/usage-and-billing).

The adapter sends routing fields only. It declines partial and broad postal matches, missing
distances and failed routes. Google can route a valid address only where its data supports a
specific match. If the key is missing, a request fails or the route exceeds the cutoff, checkout
omits the method and keeps other eligible rates. Placement recalculates and validates the chosen
rate using the current address, origin and settings.

Commerce reuses distance lookups only within the current request. It keeps the shipping charge
with the order and discards the route response and distance. Review Google's data-handling and
public policy requirements when enabling the adapter.
[Routes API policies](https://developers.google.com/maps/documentation/routes/policies).

### Provider contract and local verification

Host apps can bind `Sunrice\Commerce\Shipping\Contracts\RouteDistance` to their own driving
route provider in a Laravel service provider. Implement `meters(Address $origin, Address $destination): int`
to return nonnegative integer meters and throw `Shipping\RouteDistanceUnavailable` for unavailable
routes, using exception messages that contain no request data. The address values carry postal
fields and may carry a trusted origin map point.

Run `vendor/bin/pest tests/Feature/Shipping/DistanceShippingTest.php tests/Feature/Shipping/GoogleRoutesTest.php tests/Feature/Admin/ShippingAdminTest.php`
for local verification. These tests use the native admin and checkout endpoints with a fake
provider or HTTP fixtures and exercise placement, cutoff behavior and fallback rates.

## Rates and the rate id

A `Shipping\ShippingRate` has an id of the form `type:methodId:service`:

| Id | |
| --- | --- |
| `flat:3:default` | Flat method 3 |
| `weight:7:default` | By-weight method 7 |
| `distance:8:default` | Road-distance method 8 |
| `pickup:9:loc0` | Pickup method 9, its first location |
| `biteship:12:jne_reg` | An extension type with its own services |

Because the type comes first, vouchers and payment methods can be limited to method types from the
id alone. As an array a rate has `id`, `method` (the type), `method_id`, `service`, `label`,
`cost`, `eta` and `meta`. The order stores the chosen one in `shipping_method` (plus `title`).

At checkout the chosen id must be one of the rates quoted for the current cart and address; see
[checkout.md](checkout.md#shipping-and-payment-choice).

## Digital-only orders

A line needs shipping when its variant (or product) requires shipping. When no line does:

- checkout asks for no address and no shipping method;
- the order's fulfilment status is Not required;
- with `checkout.auto_complete_digital` on (default), it is completed as soon as it is paid.

Mixed carts ship the physical lines; the package only counts lines that ship.

## Shipping discounts

Shipping discounts run after shipping is priced (stage 60) and only when something ships.

- **Free-shipping vouchers** take off the shipping cost, capped by the voucher's value when it has
  one. A voucher limited to shipping method types doesn't apply to other rates. A free method set to
  "A free-shipping voucher is used" appears when such a voucher is applied.
- Vouchers can also be limited to **destinations** (a country, province or city).

See [pricing.md](pricing.md). Extensions add their own with
`Commerce::registerShippingDiscountProvider()` ([extending.md](extending.md#pricing)).

Shoppers see how close they are to free shipping in the cart and the mini-cart drawer:
[`<x-commerce::free-shipping-progress>`](blade-components.md#commercefree-shipping-progress) reads
the free methods' minimum subtotals (zone by zone, naming a zone's regions) and the free-shipping
vouchers they can use, so the bar follows these settings without a number in a template.

## Couriers and tracking links

Courier presets give shipments a name and a tracking URL with `{tracking}` replaced by the
tracking number:

```php
// config/commerce.php
'shipping' => [
    'couriers' => [
        'jne' => ['name' => 'JNE', 'tracking_url' => 'https://www.jne.co.id/tracking-package?awb={tracking}'],
        // jnt, sicepat, anteraja, pos, ninja, lion, idexpress, gosend, grab
    ],
],
```

The bundled presets are JNE, J&T Express, SiCepat, AnterAja, POS Indonesia, Ninja Xpress and
Lion Parcel with tracking links, and ID Express, GoSend and GrabExpress without. Add your own in
the config, or from a package:

```php
Commerce::registerCourier('rpx', 'RPX', 'https://www.rpx.co.id/track/{tracking}');
```

A shipment with a free-text courier name has no tracking link.

### Managing couriers in the admin

**Settings → Store → Shipping → Edit couriers** lists every preset. There you can rename one,
change or clear its tracking link, switch it off, remove it, reorder the list and add your own.
Each courier has a **Code**, the key stored on its shipments, made from the name when left empty.
The saved list is stored under `couriers.list` in the store settings, and the presets from code
(the config and `registerCourier()`) are only the starting list:

- A preset from code that you remove stays removed (`couriers.removed`).
- A preset a package adds later joins the end of the list.
- A courier you switch off isn't offered for new shipments. Its existing shipments keep their
  name and tracking link, and the order page still offers it when you edit those shipments.

`Couriers::all()` returns every preset with `active`; `Couriers::offered()` returns only the ones
switched on.

## Shipments and tracking

Staff with `commerce.shipments.manage` add shipments on the order page, for orders that are
Processing, Completed or On hold and have something to ship:

- courier (a preset or free text), service, tracking number, cost;
- the items and quantities in this parcel; several parcels are fine (Partially shipped, then
  Shipped).

The customer is emailed "order shipped" with the tracking link and sees it on the order page.
With `checkout.auto_complete_shipped` on, a paid order is completed once it is fully shipped.

A shipment's status is `shipped`, `in_transit`, `delivered`, `returned` or `cancelled`. Staff mark
it delivered (`ShipmentDelivered`).

`Shipping\ShipmentTracker` runs in `commerce:tick`. For open shipments (`shipped` or
`in_transit`) with a tracking number, shipped in the last 60 days, whose order's shipping method
type implements `TracksShipments`, it asks for tracking at most once an hour per parcel (up to 50
a tick). The status and history go in the shipment's `meta.tracking`; a parcel with history moves
to `in_transit`; a delivered one is marked delivered.

See [orders.md](orders.md#shipments) for the actions behind this.

## Extension couriers

Carrier packages register method types that ask the carrier's API for live rates, optional
tracking and booking, and courier presets:

```php
Commerce::registerShippingMethodType(BiteshipRates::class);
```

Rates of extension types are cached for ten minutes per request. Packages map region codes to
their own location ids in `commerce_region_mappings` (see [regions.md](regions.md)). See
[extending.md](extending.md#shipping).
