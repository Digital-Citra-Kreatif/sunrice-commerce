# Tracking (GA4, Google Tag Manager, Meta Pixel, TikTok)

Sunrice Commerce describes what shoppers do as standard **GA4 ecommerce events**. They go to
`window.dataLayer` (which Google Tag Manager reads) and to a `commerce:track` DOM event on `document`
(for any other script). Optional connectors for GA4, Google Tag Manager, Meta Pixel and TikTok Pixel
stay **off until an ID is entered**. With no ID set, store pages get no tracking script at all.

- [Connect a service](#connect-a-service)
- [Events](#events)
- [Items](#items)
- [Consent](#consent)
- [Listening in a theme](#listening-in-a-theme)
- [How the events reach the page](#how-the-events-reach-the-page)
- [Configuration](#configuration)

## Connect a service

Open **Settings → Tracking** in the admin and fill in one or more IDs. Leave a field empty to keep that
service off.

| Field | Looks like | What it does |
|---|---|---|
| Google Analytics 4 measurement ID | `G-XXXXXXXXXX` | Loads gtag.js and sends every event below to GA4. GA4 → Admin → Data streams → your web stream. |
| Google Tag Manager container | `GTM-XXXXXXX` | Loads your container. It reads the events from the data layer, so build tags on them there (trigger: Custom event, e.g. `purchase`; variables: Data Layer `ecommerce`). |
| Meta Pixel ID | `123456789012345` (digits) | Loads the Meta Pixel: PageView, ViewContent, AddToCart, AddToWishlist, InitiateCheckout, AddPaymentInfo, Purchase, Search, Lead, CompleteRegistration. |
| TikTok Pixel ID | `C0XXXXXXXXXXXXXXXXXX` | Loads the TikTok Pixel with the same events (CompletePayment for a purchase, SubmitForm for a lead). |

If GA4 already runs inside your Tag Manager container, set only the container: setting both counts
every event twice in GA4.

**Send shopping events** (on by default) switches the whole layer. Off: no `data-commerce-track`
address, no events, no connectors, nothing in the page.

An ID is checked against its format when saved (`G-`, `GTM-`, digits for Meta). The connectors' script
and connection origins (googletagmanager.com, google-analytics.com, connect.facebook.net,
analytics.tiktok.com) are added to the site's Content-Security-Policy sources only while their ID is
set.

## Events

Every event has GA4's `event` name and an `event_id` (Meta and TikTok get it as their deduplication
id). Shopping events carry `ecommerce` with `currency`, `value` and `items`; the others put their
parameters at the top level. Amounts are in the currency's major unit (IDR: whole rupiah).

| Event | When | Extra parameters |
|---|---|---|
| `view_item_list` | Product cards are shown (listing, search, related, home sections), once per card; cards added by infinite scroll too | `item_list_id`, `item_list_name` (the section's heading or `data-commerce-list`) |
| `select_item` | A product card is clicked | `item_list_id`, `item_list_name` |
| `view_item` | A product page opens (the variant it opens on) | |
| `view_promotion` / `select_promotion` | A flash sale on the product page, or any element marked `data-promotion-name`, is shown / clicked | `promotion_id`, `promotion_name`, `creative_name`, `creative_slot` |
| `search` | A page with search results (`?q=`) | `search_term` |
| `add_to_cart` / `remove_from_cart` | A product is added, a quantity changed, a line removed (on the page or by form) | The units added or removed |
| `add_to_wishlist` | A product is saved | |
| `view_cart` | The cart page | `coupon` (applied voucher codes) |
| `begin_checkout` | The checkout page, once per cart content (reloads and refreshes don't repeat it) | `coupon` |
| `add_shipping_info` | An order is placed | `shipping_tier` (the method's name, or `Pickup`) |
| `add_payment_info` | An order is placed | `payment_type` (the method's name) |
| `purchase` | An order is placed — **once per order** (`event_id` = `purchase.<order number>`) | `transaction_id` (the order number), `shipping`, `tax`, `coupon` |
| `generate_lead` | A quote request or a WhatsApp order (with `currency`/`value`), a WhatsApp chat link, a form marked `data-commerce-lead` | `lead_source`: `quote`, `whatsapp_order`, `whatsapp`, or the attribute's value |
| `login` / `sign_up` | A shopper signs in / creates an account | `method`: `email_code`, `password`, `google` |

`value` is the goods after discounts, without shipping and tax (GA4's convention); `purchase` adds
`shipping` and `tax` separately. Orders staff create in the admin and payments confirmed later (bank
transfer marked paid) send nothing: the purchase is counted when the shopper places the order.

No event carries a name, email, phone number or address.

A sample `purchase`:

```js
{
  event: 'purchase',
  event_id: 'purchase.ORD-1042',
  ecommerce: {
    transaction_id: 'ORD-1042', currency: 'IDR', value: 2150000, shipping: 0, tax: 0, coupon: 'WELCOME10',
    items: [{
      item_id: 'V12', item_group_id: 'P4', item_name: 'Aruna Dining Chair', item_brand: 'Furnishop',
      item_category: 'Dining', item_category2: 'Chairs', item_variant: 'Natural Teak',
      price: 1075000, discount: 120000, quantity: 2, index: 0, coupon: 'WELCOME10'
    }]
  }
}
```

## Items

- `item_id` is `V` + the variant id (the same id as the product feed, so Meta's `content_ids` match a
  catalog built from it); `item_group_id` is `P` + the product id.
- `item_name`, `item_brand` and `item_category` … `item_category5` (top level first) are in the store's
  main language, so reports don't split by the shopper's language.
- `price` is the unit price this shopper pays; `discount` the saving against the regular price per
  unit. In `purchase` the price is after the line's share of order discounts.
- **A bundle is one item**: its own variant id, name and price, with `item_category` `Bundle`. Its
  components are never sent as separate items.

## Consent

Turn on **Ask for consent first** (Settings → Tracking → Privacy) when your cookie banner must decide.
Then:

- Google Consent Mode v2 starts with everything `denied` (`ad_storage`, `ad_user_data`,
  `ad_personalization`, `analytics_storage`); GA4/GTM send only cookieless pings.
- Meta Pixel starts revoked and TikTok held.
- `document` gets a `commerce:consent-required` event once the page is ready, while no choice is
  saved, so your banner can open.

Your banner records the choice with:

```js
window.commerceConsent.update({ analytics: true, ads: false });
```

The choice is kept in `localStorage` (`commerce_consent`) and applied on later pages before any tag
loads; `commerce:consent` fires with it. Events still go to the data layer either way: the tags
decide what they may send.

## Listening in a theme

```js
document.addEventListener('commerce:track', function (event) {
    var e = event.detail; // { event, event_id, ecommerce?: { currency, value, items, … }, … }
    if (e.event === 'purchase') {
        // e.ecommerce.transaction_id, e.ecommerce.value …
    }
});
```

Mark extra markup in a theme without any script:

```blade
{{-- A home banner: view_promotion when the page shows it, select_promotion when it's clicked. --}}
<a href="/products/category/dining" data-promotion-name="Year-end dining" data-promotion-id="hero-1"
   data-creative-name="Hero slide 1" data-creative-slot="home_hero">…</a>

{{-- The list name of a section's product cards (default: the section's heading). --}}
<section data-commerce-list="Bestsellers">…</section>

{{-- A form that counts as a lead (generate_lead with lead_source "contact"). --}}
<form method="POST" action="/contact" data-commerce-lead="contact">…</form>
```

Product cards are found by `.commerce-card`, `[data-commerce-card]`, `[data-fs-card]` or an `article`
in a `[data-commerce-products-grid]`; their first link names the product. A theme card that is none of
these adds `data-commerce-card`.

## How the events reach the page

Pages carry no tracking data, so the whole-page cache and the HTML budget are untouched:

- commerce.js's script tag gets `data-commerce-track="/commerce/api/track"` while tracking is on.
- **Catalog events** (`view_item`, `view_item_list`, `select_item`, promotions) are built in the
  browser from `GET /commerce/api/track/items?p=<product ids>&v=<variant ids>&s=<page slugs>` (48 at
  most; cached privately for 5 minutes, since prices can depend on the shopper).
- **Server events** are recorded by `Tracking\Tracker` while the request runs (`Tracking\Events` builds
  them). A JSON answer to commerce.js (cart add, quantity, wishlist) carries them in its `track` key.
  Any other answer (the cart and checkout pages, a redirect after a form post or after placing an
  order) keeps them in the cache (keyed by a per-session token) and sets the `commerce_track`
  cookie (value `1`, no data); commerce.js sees it on the next page and fetches them once from
  `GET /commerce/api/track/events` without writing back to the session.
  So a purchase is sent once, even if the order page is reloaded or opened again.

Record your own server event from a store or package:

```php
use Sunrice\Commerce\Tracking\Tracker;

app(Tracker::class)->recordUsing(fn () => [
    'event' => 'generate_lead',
    'lead_source' => 'showroom_booking',
]);
```

`recordUsing()` does nothing while tracking is off and never breaks the request (errors are reported).

## Configuration

Settings → Tracking wins over config; an empty field there falls back to `config/commerce.php`:

```php
'tracking' => [
    'enabled' => (bool) env('COMMERCE_TRACKING', true),
    'ga4_id' => env('COMMERCE_GA4_ID'),
    'gtm_id' => env('COMMERCE_GTM_ID'),
    'meta_pixel_id' => env('COMMERCE_META_PIXEL_ID'),
    'tiktok_pixel_id' => env('COMMERCE_TIKTOK_PIXEL_ID'),
    'require_consent' => (bool) env('COMMERCE_TRACKING_CONSENT', false),
],
```

Keep staging's IDs empty so test orders never reach the live GA4 property or ad accounts. To check
events without any connector, open the browser console on the store and read `window.dataLayer`.
