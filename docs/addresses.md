# Addresses and map pins

How a delivery address is stored (see [checkout.md](checkout.md#addresses) for the fields, validation and the
address popup) and how a shopper adds a **map pin** to it, so couriers that price by distance (instant and
same-day: GoSend, GrabExpress, Lalamove, Borzo, Paxel…) can quote and find the door.

- [Map pins](#map-pins)
- [What the shopper sees](#what-the-shopper-sees)
- [What staff see](#what-staff-see)
- [The store's pin](#the-stores-pin)
- [Maps provider](#maps-provider)
- [Privacy](#privacy)
- [For developers](#for-developers)

## Map pins

A pin is a point (latitude and longitude, WGS84, 7 decimals) and where it came from:

| `pin_source` | Set by |
| --- | --- |
| `gps` | **Use my location**: the browser's position (only when it is within 100 m), kept as well as the address text it filled |
| `map` | The shopper moved the pin on the map (drag, tap or arrow keys) and pressed **Use this pin** |
| `geocoded` | The map opened on the shopper's typed address and they pressed **Use this pin** without moving it |

Saved addresses keep it in `commerce_addresses.latitude` / `longitude` (`decimal(10,7)`, nullable) and
`pin_source`; an order keeps it in its `shipping_address` snapshot (the same three keys), never in the billing
address. Every address path (`AddressRules::normalize()`) cleans it with `Support\MapPin::clean()`: both numbers
finite and in range, not `0,0`, and for an Indonesian address inside Indonesia's bounding box
(`commerce.maps.indonesia_bounds`, on by default); anything else drops the whole pin. Typed (posted) pins are
validated with the address (`MapPin::rules()`, the message `commerce::validation.map_pin`).

A pin is **never guessed or added by the store**: it exists only after the shopper's own action (Use my location,
Use this pin), and the address form says so: "Your pin is saved so couriers can find you." It goes away when:

- the shopper presses **Remove pin**;
- the shopper rewrites the address (another country, city or district, or the street line changed by more than a
  third of its letters); filling in a blank part, fixing a typo or adding "Blok C" keeps it. commerce.js does this
  as they type ("Pin removed: the address changed.") and the server checks again on save
  (`MapPin::changedSubstantially()`), so an old page or a form without JavaScript can't keep a stale pin;
- staff move the order's address in the admin (a correction keeps it);
- the account is deleted or anonymized (see [Privacy](#privacy)).

## What the shopper sees

In checkout's address popup and My Account's address popup, under the address fields:

- a pin icon and a status line: "No map pin yet." or "Your pin is saved so couriers can find you.";
- **Set pin on map** (or **Adjust pin**) and **Remove pin**;
- **Use my location** above the fields fills the address (with a geocoder, see
  [checkout.md](checkout.md#use-my-location)) and sets the pin. Without a geocoder it is still offered while pins
  are on: it then only sets the pin ("Pin set at your location. Check the address fields.").

**Set pin on map** opens a map panel in place (its height is reserved, nothing below jumps): centred on the pin,
else on the typed address or its city (looked up with the store's geocoder, `POST account/addresses/locate`), else
on the store's pin. The shopper drags the pin, taps the map, or focuses the map and moves the pin with the arrow
keys (Shift: further), then presses **Use this pin** (off until the pin is moved when the map only shows the store
or the whole country). The checkout address card shows "Pin on the map" under the address. Works with touch at
390px; the map is a 320px (max 52% of the screen) panel inside the popup.

The pin travels with the address: choosing a saved address at checkout brings its pin; the order and the shipping
quote get it, so Biteship and other distance couriers list their instant/same-day services only when both the
store and the shopper have a pin (otherwise only the regular couriers, without a message).

## What staff see

The order page's **Addresses** card shows **Open in Google Maps** under the shipping address when it has a pin,
with where it came from ("Pin from the customer's location", "Pin placed by the customer", "Pin from the address,
confirmed by the customer"). `order.shipping_pin` (`url`, `source`) in the page's props.

## The store's pin

Settings → Store → General → store address (or the separate shipping origin) → **Map pin**: type
"latitude, longitude" or **Pick on map** (the same map), saved as text (`general.address.coordinates`,
`Support\Coordinates`). The admin panel's Content-Security-Policy is widened for that map only by what it needs
(`MapPins::adminCspSources()`: the tile server's origin, or Google Maps' hosts). It is the shipping origin's point (`ShippingOrigins::store()`), Biteship's origin when
`BITESHIP_ORIGIN_LATITUDE`/`LONGITUDE` aren't set, and where the shopper's map opens when nothing better is known.

## Maps provider

Nothing about maps reaches product or listing pages: they carry no pin markup and commerce.js holds only a small
loader. On a page with an address form that offers pins (checkout, My Account → Addresses) commerce.js adds
`commerce-map.js` from the theme folder (`public/vendor/commerce/theme`, ~3 KB gzip: the pin row's behaviour), and
that file loads the map library only when the shopper opens the map.

| Setting | Env | Default |
| --- | --- | --- |
| `storefront.map_pins` | `COMMERCE_MAP_PINS` | `true` (the switch; pattern `map-pin`) |
| `maps.google_key` | `COMMERCE_GOOGLE_MAPS_KEY` | empty: Leaflet |
| `maps.tiles` | `COMMERCE_MAP_TILES` | `https://tile.openstreetmap.org/{z}/{x}/{y}.png` |
| `maps.attribution` | `COMMERCE_MAP_ATTRIBUTION` | © OpenStreetMap contributors (HTML) |
| `maps.indonesia_bounds` | `COMMERCE_MAP_INDONESIA_BOUNDS` | `true` |

- **Leaflet + OpenStreetMap (default).** Leaflet 1.9.4 (BSD-2, `leaflet.LICENSE.txt`) is self-hosted in the theme
  (`leaflet.js`, `leaflet.css`). The credit stays on the map. OpenStreetMap's tile servers are for light use
  ([tile usage policy](https://operations.osmfoundation.org/policies/tiles/)): the map fetches only the tiles on
  screen (`keepBuffer: 1`, no prefetching), sends the store's origin as referrer even on pages with
  `Referrer-Policy: no-referrer`, and only loads when a shopper opens it. A busy store should point `maps.tiles`
  at a tile provider (MapTiler, Stadia, Thunderforest…) and set its credit in `maps.attribution`.
- **Google Maps.** Set `COMMERCE_GOOGLE_MAPS_KEY` to a browser key with the Maps JavaScript API, restricted to the
  store's domain (HTTP referrers). It is separate from the server-side `COMMERCE_GOOGLE_GEOCODING_KEY` (Use my
  location, the map's starting point); one key can serve both if it allows both APIs and both kinds of request, but a
  key restricted to the server's IP won't load the map. Run `php artisan config:cache` after changing either.

## Privacy

A pin says where someone lives, to the metre. Sunrice Commerce treats it as personal data:

- **Only with the shopper's action**, with the note above, and removable at any time.
- **Never in logs, analytics or tracking**: the coordinates are `#[SensitiveParameter]` in the code that handles them,
  geocoder errors are swallowed without reporting, the GA4/Meta events and the `commerce_track` cookie carry no
  address, and "Use my location"'s lookup still keeps nothing on the server (the browser holds the point until the
  shopper saves the address). Answers of the map's starting-point lookup are cached under a keyed hash of the
  address text.
- **Never in cached HTML**: pins appear only on checkout and My Account pages (signed-in, personal, never kept by the
  page cache) and in the admin.
- **Shared only with the courier** that needs it (Biteship's rate and order requests) and with staff.
- **Deleted with the person**: deleting a user (Administration → Users) clears the pins of their saved addresses and
  of their past orders' snapshots (the address text stays, per the deletion policy in
  [accounts.md](accounts.md)); anonymizing a customer deletes their addresses and order address snapshots.

## For developers

- `Support\MapPin`: `rules($prefix)`, `valid($lat, $lng, $country)`, `clean($address)`, `without($address)`,
  `has($address)`, `changedSubstantially($before, $after)`, `googleMapsUrl($lat, $lng)`, `format($degrees)`.
- `Storefront\MapPins`: `enabled()`, `provider()`, `options()` (the picker's `data-map` JSON), `googleKey()`,
  `adminCspSources()`.
- `partials.address-pin` (`$prefix`, `$address`): the hidden `{prefix}[latitude]`, `[longitude]`, `[pin_source]`
  inputs and the pin row; hooks `data-commerce-pin`, `data-commerce-pin-field`, `-status`, `-open`, `-remove`,
  `-panel`, `-help`, `-map`, `-use`, `-cancel`. Classes `.commerce-pin*`, `.commerce-pin__marker`; tokens
  `--commerce-pin-map-height`, `--commerce-pin-radius`, `--commerce-pin-color`, `--commerce-pin-icon`.
- `window.CommerceMap.create(element, options)` (commerce-map.js): `{ point(), moved(), destroy() }`, for a theme's
  own picker; the admin's `commerce_map_point` field uses it too. `window.CommerceMap.pin(scope, box, options)` runs
  a pin row; `window.CommerceMap.pinMoved(before, after)` is the "address rewritten" rule.
- A theme overriding the checkout or account address form keeps `@include(… 'partials.address-pin' …)` after the
  address fields, or the store has no pins there.
