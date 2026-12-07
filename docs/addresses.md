# Addresses and map pins

How a delivery address is stored (see [checkout.md](checkout.md#addresses) for the fields, validation and the
address popup) and how a shopper adds a **map pin** to it, so couriers that price by distance (instant and
same-day: GoSend, GrabExpress, Lalamove, Borzo, Paxel…) can quote and find the door.

- [Map pins](#map-pins)
- [What the shopper sees](#what-the-shopper-sees)
- [Address lookup (Use my location)](#address-lookup)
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
| `map` | The shopper moved the pin on the map preview (tap, drag or arrow keys) |
| `geocoded` | The pin was placed on the shopper's typed address (shown on the map) and they confirmed it ("Address and pin are correct" or **Move pin**) |

Saved addresses keep it in `commerce_addresses.latitude` / `longitude` (`decimal(10,7)`, nullable) and
`pin_source`; an order keeps it in its `shipping_address` snapshot (the same three keys), never in the billing
address. Every address path (`AddressRules::normalize()`) cleans it with `Support\MapPin::clean()`: both numbers
finite and in range, not `0,0`, and for an Indonesian address inside Indonesia's bounding box
(`commerce.maps.indonesia_bounds`, on by default); anything else drops the whole pin. Typed (posted) pins are
validated with the address (`MapPin::rules()`, the message `commerce::validation.map_pin`).

A pin is **never saved without the shopper's action** (Use my location, a tap/drag on the map, Move pin, or ticking
"Address and pin are correct" under a pin shown from their typed address). It goes away when:

- the shopper presses **Remove pin**;
- the shopper rewrites the address (another country, city or district, or the street line changed by more than a
  third of its letters) **and** doesn't confirm the pin: the popup offers "Move pin to this address?" and, when the
  pin's own area differs, a warning; a pin sent back unchanged with rewritten text is dropped on save
  (`MapPin::changedSubstantially()`) unless the shopper ticked "Address and pin are correct" (`{prefix}[pin_confirmed]`),
  so an old page or a form without JavaScript can't keep a stale pin;
- staff move the order's address in the admin (a correction keeps it);
- the account is deleted or anonymized (see [Privacy](#privacy)).

## What the shopper sees

The pin is **visible**, so shopper, store and courier look at the same point. At the top of checkout's address popup
and My Account's address popup:

1. **Use my location**: a full-width soft button (44px, location icon) with one left-aligned helper line ("Fills in
   your address from where you are"; without an address lookup "Puts the map pin where you are"). While it works the
   button is disabled (`aria-busy`) and reads "Finding your location…" with a spinner in place of the icon — nothing
   below it moves. Then one honest line under it:
   - the address was filled in: "Address filled in from your location — please check it." (or "Part of your
     address was filled in…" when only some fields could be matched);
   - only the pin could be set (no lookup configured, the lookup failed, timed out or found nothing): "Pin saved.
     Please type your address below." and the first empty address field gets the focus;
   - blocked / no position / too slow: a compact alert (warning icon, text, **Try again**) that says what to do —
     "Location is blocked for this site. Allow it in your browser’s site settings, or move the pin on the map.",
     "Your device couldn’t tell where you are…", "Couldn’t find you quickly. Try again, or move the pin on the map."
     (without a map: "…or type your address."). It clears when the shopper types in the address or moves the pin.
     When the Permissions API already says the site is blocked, the alert shows at once, without Try again, and
     clears by itself once the shopper allows location again.
   - **How the position is found** (0.6.88): first a quick fix (`enableHighAccuracy: false`, a fix up to 5 minutes
     old accepted, 10 s) — Wi-Fi/cell positioning that phones answer within a second or two indoors. Only if that
     fails, the precise (GPS) fix (`enableHighAccuracy: true`, 15 s). With the permission already granted both are
     asked at once (first answer wins); otherwise one after the other, so the browser asks for permission once. A
     quick fix that is too rough for a pin (> 100 m) still fills in the address; a precise fix that arrives later
     sets the pin in the background, unless the shopper moved the pin first. Before, only GPS was asked with no cached
     fix and an 8 s limit, which often ran out indoors ("Finding your location took too long"). The address lookup
     itself has its own limits (server: 2 s connect / 4 s; browser: 6.5 s, then the pin is kept).
   - The button is not shown at all where it can't work: a page that isn't secure (http), a browser without the
     geolocation API, or a page whose `Permissions-Policy` blocks geolocation.
2. **An inline map preview** (160px, full width, height reserved so nothing jumps), right under the button, always
   there once the popup is open. Its scripts (Leaflet or Google Maps, and the tiles) load when the popup opens —
   never on product or listing pages. It shows the pin; **a tap on the map or a drag of the pin moves it directly**
   (no separate "set pin" step); arrow keys move it when the map has focus. **Expand map** makes it taller
   (min(420px, 60% of the screen)) for fine placing on phones. Without a pin it opens on the typed address (or its
   city), shows a pin there — not saved until the shopper confirms or moves it — with the note "Check the pin is at
   your door. Tap the map or drag the pin to move it." With nothing to go on: "Tap the map at your door to set
   the pin."
3. **Keeping pin and address together**:
   - when the address comes from Use my location, the pin is that location;
   - when the shopper rewrites the address and a geocoder is configured: "Move pin to this address? Move pin"
     (offered when the address's spot is more than 100 m from the pin);
   - when the pin's own kecamatan or city (a reverse lookup of the pin, cached per position) isn't the address's:
     a visible warning "The pin is in Coblong, but your address says Sukajadi." with **Move pin to the address**
     and **The pin is right**. Saving is refused (in the popup) until one is chosen or either is fixed.
4. **"Address and pin are correct"**: one checkbox above the popup's buttons, shown for a **new** address with a
   pin (and for a rewritten one); it must be ticked to save. Ticking it under a pin shown from the typed address
   saves that pin. Once shown it stays in the popup, ticked or not (it can be unticked); moving the pin unticks it,
   rewriting the address unticks it, small corrections keep it. The tick is remembered for the same pin and address
   when the popup is closed and opened again, after a failed save and after checkout recalculates, and comes back
   ticked with validation errors (`old()` input). (Before 0.6.88 ticking it under a guessed pin on a saved address
   hid the box again and its tick was not sent.)

The checkout address card shows the pin as a small static map (lazy tiles) under the address; the shopper's order
page (and My Account → Orders) shows the same picture with **Open in Google Maps**.

The pin travels with the address: choosing a saved address at checkout brings its pin; the order and the shipping
quote get it, so Biteship and other distance couriers list their instant/same-day services only when both the
store and the shopper have a pin (otherwise only the regular couriers, without a message).

## Address lookup

"Use my location" turns the position into address fields with a reverse geocoder (`commerce.address_autofill`).
The first configured provider wins: Google (`COMMERCE_GOOGLE_GEOCODING_KEY`), LocationIQ (`COMMERCE_LOCATIONIQ_KEY`),
Pelias (`COMMERCE_PELIAS_REVERSE_URL`), then **Nominatim (OpenStreetMap), free, on by default when none of the
others is configured**. `COMMERCE_GEOCODING_DRIVER` pins one (`google`, `locationiq`, `pelias`, `nominatim`) or
`none` turns lookups off.

| Setting | Env | Default |
| --- | --- | --- |
| `address_autofill.nominatim` | `COMMERCE_NOMINATIM` | `true` (the fallback's switch) |
| `address_autofill.nominatim_url` | `COMMERCE_NOMINATIM_URL` | `https://nominatim.openstreetmap.org/reverse` (https only; a self-hosted server's `/reverse`) |
| `address_autofill.nominatim_email` | `COMMERCE_NOMINATIM_EMAIL` | empty: the mail "from" address |
| `address_autofill.daily_limit` | `COMMERCE_GEOCODING_DAILY_LIMIT` | `300` uncached lookups a day, store-wide |
| `address_autofill.cache_seconds` | `COMMERCE_GEOCODING_CACHE_SECONDS` | `86400` per rounded position (~11 m) |

**Nominatim's public server is run by volunteers for light use**
([usage policy](https://operations.osmfoundation.org/policies/nominatim/)), and Commerce keeps to it: every
request names the store (User-Agent `SunriceCommerce/1.0 (<store host>; …)` plus the contact `email`; without a real
contact — placeholders like `hello@example.com` or `.test` don't count — the driver stays off), **at most one request
per second for the whole store** (a shared limiter in the cache store, across PHP workers; a second lookup within
the same second waits ~0.6 s, then gives up and the shopper gets "Pin saved. Please type your address below."),
each rounded position is answered from the cache for a day, the daily cap applies, a 403/429 pauses lookups for a
minute, requests ask for street level (`zoom=18`) in Indonesian (`accept-language=id`). The credit "Address data ©
OpenStreetMap contributors" shows under the button while this driver is used — except while the inline map
(OpenStreetMap tiles, whose own credit names OpenStreetMap) is on screen: then the line is marked
`data-map-credited` and hidden, so the credit isn't shown twice (it comes back if the map can't load). **A busy store should use Google or
LocationIQ (keys), or run its own Nominatim** and set `COMMERCE_NOMINATIM_URL` to it.

The answer is mapped into Commerce's own region data so the dropdowns are really selected: street + house number
(the number only when the matched building is within the position's accuracy), kelurahan/desa, kecamatan,
city/regency and province, matched level by level down the region tree (names compared without
"Kota"/"Kabupaten"/"Kecamatan"/"Kelurahan"/"Desa" prefixes, case or diacritics; OpenStreetMap's loosely levelled
names — a kecamatan tagged `suburb` or `town` — are tried at each level they can stand for). The postcode comes from
the provider when it has one, else from the region data: the matched kelurahan's postcode, or the single postcode
all kelurahan of the matched kecamatan share (none is guessed when they differ). This applies to every provider.

## What staff see

The order page's **Addresses** card shows the pin as a small static map under the shipping address (tiles from
`maps.tiles`; the admin CSP allows that host) and **Open in Google Maps** (to share with the courier), with where it
came from ("Pin from the customer's location", "Pin placed by the customer", "Pin from the address, confirmed by
the customer"). `order.shipping_pin` (`url`, `source`, `thumbnail`) in the page's props.

## The store's pin

Settings → Store → General → store address (or the separate shipping origin) → **Map pin**: type
"latitude, longitude" or **Pick on map** (the same map), saved as text (`general.address.coordinates`,
`Support\Coordinates`). The admin panel's Content-Security-Policy is widened for that map only by what it needs
(`MapPins::adminCspSources()`: the tile server's origin, or Google Maps' hosts). It is the shipping origin's point (`ShippingOrigins::store()`), Biteship's origin when
`BITESHIP_ORIGIN_LATITUDE`/`LONGITUDE` aren't set, and where the shopper's map opens when nothing better is known.

## Maps provider

Nothing about maps reaches product or listing pages: they carry no pin markup and commerce.js holds only a small
loader. On a page with an address form that offers pins (checkout, My Account → Addresses) commerce.js adds
`commerce-map.js` from the theme folder (`public/vendor/commerce/theme`, ~5 KB gzip: the inline map's behaviour),
and that file loads the map library and tiles only when the address popup opens.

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
- **Never in cached HTML**: pins appear only on checkout, My Account and order pages (`commerce.*` routes, never kept
  by the page cache) and in the admin. The static pictures request map tiles around the point from the tile server,
  as the interactive map does.
- **Shared only with the courier** that needs it (Biteship's rate and order requests) and with staff.
- **Deleted with the person**: deleting a user (Administration → Users) clears the pins of their saved addresses and
  of their past orders' snapshots (the address text stays, per the deletion policy in
  [accounts.md](accounts.md)); anonymizing a customer deletes their addresses and order address snapshots.

## For developers

- `Support\MapPin`: `rules($prefix)`, `valid($lat, $lng, $country)`, `clean($address)`, `without($address)`,
  `has($address)`, `changedSubstantially($before, $after)`, `googleMapsUrl($lat, $lng)`, `format($degrees)`.
- `Storefront\MapPins`: `enabled()`, `provider()`, `options()` (the map's `data-map` JSON), `googleKey()`,
  `adminCspSources()`, `thumbnail($lat, $lng)` (tiles + offsets for a static picture).
- `partials.address-pin` (`$prefix`, `$address`; `'part' => 'confirm'` for the checkbox): the hidden
  `{prefix}[latitude]`, `[longitude]`, `[pin_source]` inputs and the inline map; hooks `data-commerce-pin`,
  `data-commerce-pin-field`, `-preview`, `-map`, `-expand`, `-row`, `-note`, `-remove`, `-offer`, `-move`,
  `-warning`, `-warning-text`, `-fix`, `-keep`, `-confirm`. Classes `.commerce-pin*`, `.commerce-pin__marker`,
  `.commerce-pin-thumb*`; tokens `--commerce-pin-map-height` (160px), `--commerce-pin-map-height-expanded`,
  `--commerce-pin-thumb-height`, `--commerce-pin-radius`, `--commerce-pin-color`.
- `partials.pin-thumbnail` (`$address`: an order's shipping snapshot): the static picture + Open in Google Maps.
- `partials.address-location` (`$url`, `$pins`, `$prefix`): Use my location; `.commerce-location`,
  `.commerce-location__button` (tokens `--commerce-location-bg`, `-fg`, `-border`, `-radius`, `-bg-hover`), state in
  `data-state` (working / done / pinned / error) and the message key in `data-message`. Since 0.6.88 the button label
  is `[data-commerce-location-label]` (`data-busy` = the working text) and the status line holds
  `[data-commerce-location-text]` + a `[data-commerce-location-retry]` button (`.commerce-location__text`,
  `.commerce-location__retry`); a theme copy of the partial without them keeps working (the line gets the text, no
  Try again). Copy the new partial to get the alert. `--commerce-location-alert-icon` (a mask image) sets the icon.
- `window.CommerceMap.create(element, options)` (commerce-map.js): `{ point(), moved(), place(), clear(), resize(),
  destroy() }`, for a theme's own picker; the admin's `commerce_map_point` field uses it too.
  `window.CommerceMap.pin(scope, box, options)` runs the inline map (`problem()` before saving: '' or a message);
  `window.CommerceMap.thumbnail(element, lat, lng, config)`; `window.CommerceMap.pinMoved(before, after)` is the
  "address rewritten" rule.
- A theme overriding the checkout or account address form keeps `@include(… 'partials.address-pin' …)` right after
  `partials.address-location` and the `'part' => 'confirm'` include above its buttons, or the store has no pins
  there. A theme overriding `order/sidebar` adds `@include(… 'partials.pin-thumbnail', ['address' =>
  $order->shipping_address])` under the shipping address.
