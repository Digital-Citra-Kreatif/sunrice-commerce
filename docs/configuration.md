# Configuration

Commerce has two kinds of settings:

- **Config** (`config/commerce.php`): how the package is wired into your app — paths, disks,
  limits. Developers set these; they live in the code.
- **Store settings** (Settings → Store in the admin): how the store behaves — name, currency,
  checkout, taxes, payments, shipping, emails. The owner changes them; they live in the database.
  `defaults` in the config file gives their starting values.

Read either in code: `config('commerce.cart.cookie')`, `Commerce::settings()->get('checkout.minimum_order')`.

## Contents

- [Config keys](#config-keys)
- [Store settings sections](#store-settings-sections)
- [Number formats](#number-formats)

## Config keys

Publish the file with `php artisan vendor:publish --tag=commerce-config` (the installer does).

### timezone

| Key | Default | |
| --- | --- | --- |
| `timezone` | `null` (`COMMERCE_TIMEZONE`) | The store's time zone: what shoppers and staff read and type (storefront labels, emails, invoices, admin lists and inputs, report days, the nightly stats run). Null is `app.timezone`. Dates stay stored in `app.timezone`, so changing it converts no data; run `php artisan commerce:stats --rebuild` and `cache:clear` afterwards. Indonesian zones read WIB / WITA / WIT. See [Time zones](time-zones.md) |

### catalog

| Key | Default | |
| --- | --- | --- |
| `catalog.collections` | `['products']` | Sunrice collections whose entries are products |
| `catalog.field` | `product` | The handle of the Product data field in their blueprint |
| `catalog.description_field` | `description` | The products blueprint's description field, which a product import's `description` column fills |
| `catalog.category_taxonomy` | `product_categories` | Feeds category pages and filters |
| `catalog.tag_taxonomy` | `product_tags` | |
| `catalog.brand_taxonomy` | `brands` | Brand pages and the brands index |
| `catalog.search_synonyms` | `[]` | Groups of words the shop search treats as the same: `[['kursi', 'chair'], ['sofa', 'couch']]`. Typing any word of a group finds products holding any other. Since 0.6.8. |
| `catalog.attribute_taxonomies` | `[]` | Extra taxonomies offered as variant option values and filters |
| `catalog.inquiry_form` | `product_inquiry` | The Sunrice form behind "Ask about this product" |
| `catalog.size_guide_presentation` | `accordion` | Default for size guides that use the storefront setting. Set to `popup` to open them in a dialog. |
| `catalog.max_options` | `3` | Options per variable product |
| `catalog.max_variants` | `100` | Variants per product |
| `catalog.bundle_cross_links` | `true` | A product's page lists the bundles that hold it, "Buy it as a set and save" (`product.bundles`, [catalog.md](catalog.md#bundles)). Since 0.6.46. |
| `catalog.filter_urls` | see [Filter addresses](catalog.md#filter-addresses) | Listing filter addresses: `slugs` (`true`), `separator` (`,`), `params` (names by key: `['in_stock' => 'stock']`), `redirect` (`true`: 301 old and untidy addresses to the clean one), `noindex_from` (`2` filter values), `indexable` (`[]`: keys whose single-value pages stay indexable) |

### storefront

| Key | Default | |
| --- | --- | --- |
| `storefront.paths.*` | `cart`, `checkout`, `order`, `confirm-payment`, `quote`, `wishlist`, `compare`, `brands`, `flash-sale`, `downloads`, `go`, `commerce/api`, `commerce/webhooks` | URL segments of the store's pages (translated paths per language come from Sunrice). The account address is the account package's (`sunrice-account.paths.prefix`, or Settings → Accounts) |
| `storefront.layout` | `cms.layout` | The layout store pages extend. If missing, Commerce uses the published minimal layout or its bundled copy. |
| `storefront.error_pages.enabled` | `true` (`COMMERCE_ERROR_PAGES`) | The store's error pages for 403, 404, 419, 429, 500 and 503 on store pages; `false` leaves them to Laravel. See [Error pages](error-pages.md). |
| `storefront.error_pages.categories` | `6` | How many of the menu's main categories the 404 page links; `0` for none. |
| `storefront.skin` | `null` | Optional CSS file relative to `public/`. Loads after the base storefront stylesheet. |
| `storefront.card_price` | `null` | How product cards show a product whose variants cost different amounts: `range`, `from` ("From Rp99.000") or `null` for the store setting `catalog.price_range`. |
| `storefront.list_view` | see docs | The list view's rows (0.6.86, calmer since 0.6.92): `excerpt_fields`, `excerpt_length` (120), `specifications_field` + `lead_time_labels` (lead time), `max_swatches` (5). See [listing-list-view.md](listing-list-view.md). |
| `storefront.bottom_nav.enabled` | `true` | Render `<x-commerce::bottom-nav>`: `false` renders nothing, in Commerce's minimal store layout and wherever a theme places it. |
| `storefront.bottom_nav.items` | `home`, `shop`, `wishlist`, `cart`, `account` | The bottom navigation's items in order: built-in keys or `['label' => …, 'url' => …, 'icon' => …]`. |
| `storefront.buy_bar` | `true` | The floating buy bar on product pages. |
| `storefront.mini_cart_drawer` | `true` | The cart drawer the header bag link opens. `false`: the link goes to the cart page. |
| `storefront.filter_drawer` | `true` | Listing filters as a drawer on small screens. `false`: in the page above the products. |
| `storefront.mini_cart_drawer_side` | `right` | The side the cart drawer slides in from: `right` or `left` (the filter drawer's is `storefront.filters.drawer_side`). |
| `storefront.live_filters` | `true` | Filters, sort, views and pages update in place. `false`: normal page loads. |
| `storefront.listing_pagination` | `infinite` | How product listings go past their first page: `infinite` (the next page loads as the shopper nears the end), `load_more` (a "Load more products" button) or `pages` (numbered links). The server always renders the numbered `?page=N` links too. Env `COMMERCE_LISTING_PAGINATION`; per listing with `Commerce::listingPagination()` or `<x-commerce::products pagination="…">`. See [listing-pagination.md](listing-pagination.md). Since 0.6.26. |
| `storefront.infinite_max_auto_pages` | `3` | Infinite scroll loads this many pages by itself, then shows the Load more button so the footer stays reachable; `0`: no limit. Env `COMMERCE_INFINITE_MAX_AUTO_PAGES`. Since 0.6.26. |
| `storefront.account_home` | `'orders'` | Where My Account (`/account`) opens: the key of a page on its menu (`'orders'`, `'wishlist'`, `'addresses'`, `'profile'`, `'points'` or an extension's page; one that isn't on the menu falls back to Orders), or `'overview'` / `null` for the account package's dashboard. While My Account opens elsewhere, the empty dashboard ("My account") leaves the menu unless something adds cards to it (`Account::dashboardCard()`); it stays reachable at `/account/overview`. Since 0.6.11. |
| `storefront.gallery_lightbox` | `true` | The full-screen photo viewer. `false`: a photo links to its full-size file. |
| `storefront.mega_menu.*` | enabled, categories, depth 3, 8 links per column, `full`, 4 columns | `<x-commerce::mega-menu>`: `enabled`, `source`, `menu`, `taxonomy`, `roots`, `exclude`, `plain`, `depth`, `limit`, `order`, `hide_empty`, `counts`, `images`, `image_field`, `image_size`, `shop_all`, `layout`, `columns`, `interactive`, `cache`, `cache_key`, `modifier`. See [Blade components](blade-components.md#commercemega-menu). |
| `storefront.gallery_counter` | `true` | Show the "2 / 5" photo counter on the product gallery. |
| `storefront.gallery_video_position` | `1` | Where the product video sits in the gallery (`COMMERCE_GALLERY_VIDEO_POSITION`): `1` after the cover photo, `0` first, `-1` last. |
| `storefront.add_toast` | `true` | The toast after Add to cart, wishlist and compare. `false`: announced to screen readers only; errors still show. |
| `storefront.toast_position` | `'top'` | Where the add-to-cart and wishlist toasts show: `'top'` (under the header) or `'bottom'` (16px above the tallest of the bottom navigation or buy bar, `--commerce-sticky-space`, and a theme's own bottom bar, whose height goes in `--commerce-toast-bottom-offset`; since 0.6.3 the larger one, not the sum). Other toasts are always at the bottom, at the same offset (since 0.6.5; before, error toasts sat at the plain bottom, over a theme's own bar). Since 0.6.1. |
| `storefront.live_search` | `true` | The live match count under the shop search, with the first matching products and a "Did you mean" link. |
| `storefront.live_search_products` | `4` | How many matching products (photo, name, price) the live search lists under the search box, up to 8; `0`: only the count. Since 0.6.8. |
| `storefront.live_search_min_chars` | `3` (`COMMERCE_LIVE_SEARCH_MIN_CHARS`) | How many characters (trimmed, counted as characters) a query needs before the live search fetches anything; below it the list closes, and the endpoint answers an empty result without a lookup. At least 1. Applies to SKUs and other digits too. The shop's search page itself takes any query. A published `config/commerce.php` without the key gets the default. Since 0.6.23. |
| `storefront.quantity_stepper` | `true` | The − and + buttons around quantity inputs. |
| `storefront.cart_vouchers` | `true` | The voucher field in the cart page's order summary; `false` leaves it to checkout. |
| `storefront.voucher_offers` | `true` | "See store vouchers (N)" under the cart's and checkout's voucher field (each listed voucher tried on the cart) and the best-voucher suggestion ([pricing.md](pricing.md#store-vouchers-in-the-cart-and-checkout)). |
| `storefront.voucher_offers_max` | `8` | How many listed vouchers that list tries on the cart (each is a whole price calculation). |
| `storefront.discount_progress` | `cart` and `checkout` `true` | "Spend Rp… more to get 10% off" ([`<x-commerce::discount-progress>`](blade-components.md#commercediscount-progress)) in the cart's and the checkout's summary. |
| `storefront.voucher_links` | `true` | `?voucher=CODE` on any page applies the code (or keeps it until the bag can take it) and tells the shopper in a toast. |
| `storefront.reviews_dialog` | `true` | On product pages with more reviews than they show, "See all reviews (N)" opens the All reviews dialog (10 a page, Previous and Next, loaded from `GET reviews/{product}/list`); `false`: the link goes to the reviews page `reviews/{product}` (pattern `reviews-dialog`). Since 0.6.6. |
| `storefront.deferred_sections` | `true` | Parts of a page wrapped in `<x-commerce::deferred>` (the product page's reviews, upsells and related products) leave the first HTML and load when the shopper scrolls near them; `false`: they're in the page (pattern `deferred-sections`, [performance.md](performance.md#deferred-sections)). Since 0.6.36. |
| `storefront.compact_html` | `true` (`COMMERCE_COMPACT_HTML`) | Storefront pages are sent and kept smaller, rendered the same: no template indentation, tidy tags, the site's own links relative in the body, JSON attributes in plain quotes ([performance.md](performance.md#compact-html)). Since 0.6.67. |
| `storefront.points_earn` | `true` | "Earn N points" on product pages and "You'll earn N points" under the cart and checkout totals, while the `loyalty` module is on and Shop → Loyalty → Expiry & display → Show "Earn N points" is on (pattern `points-earn`; see [pricing.md](pricing.md#what-shoppers-see)). Since 0.6.42. |
| `storefront.account_address_dialog` | `true` | In My Account → Addresses, Add address and Edit open the same popup as checkout's address (title, close button, the form scrolling between a fixed title and Cancel / Save address; full screen on phones) and save in place: errors show under their fields in the popup, a save swaps the address list and shows a toast. `false`: the links go to the page's address form (`?add=1`, `?edit={id}`) (pattern `address-dialog`). Since 0.6.13. |
| `storefront.bulk_pricing` | `true` | Bulk prices follow the shopper: on the product page the quantity ladder marks the row the quantity (plus what the bag holds) reaches, the price shows that unit price and a note says what the next step needs; cart and drawer lines show their bulk saving and the next step ([pricing.md](pricing.md#bulk-prices-on-the-storefront)). `false`: a plain table, cart lines without the note (pattern `bulk-pricing`). Since 0.6.37. |
| `storefront.bulk_hint` | `true` | Product cards of products with bulk prices or pricing rules for the visitor say so ("Buy more, save up to 10%", `partials.bulk-hint`). `false`: no hint (pattern `bulk-hint`). Since 0.6.37. |
| `storefront.bundle_picker` | `true` | On a bundle's page, picking a component's variant (the chairs' finish) updates the set's price, its saving and each component's worth in place, and turns Add to cart off for a sold-out combination; `false`: the choices still post with Add to cart and the bag prices them (pattern `bundle-picker`, [catalog.md](catalog.md#bundles)). Since 0.6.46. |
| `storefront.map_pins` | `true` (`COMMERCE_MAP_PINS`) | Map pins on delivery addresses: Use my location keeps the point and Set pin on map opens a lazily loaded map in checkout's and My Account's address popups (pattern `map-pin`, [addresses.md](addresses.md#map-pins)). Since 0.6.70. |
| `storefront.order_points` | `true` (`COMMERCE_ORDER_POINTS`) | The Loyalty points card on the order page, thank-you page and My Account → order: points earned (or to earn), used, given and taken back (pattern `order-points`, [theming.md](theming.md#order-points)). Since 0.6.141. |
| `storefront.order_shipments` | `true` (`COMMERCE_ORDER_SHIPMENTS`) | The Shipments section on the order page and My Account → order: each parcel with courier, tracking, carrier update, dates and items (pattern `order-shipments`, [theming.md](theming.md#order-points)). Since 0.6.141. |
| `storefront.cart_in_place` | `true` | On the cart page a line's quantity change and Remove are saved in the background and the lines and summary are swapped in place, without a reload or a jump; `false`: normal form posts that reload the cart at the line (pattern `cart-in-place`). |
| `storefront.free_shipping_progress` | `cart` and `mini_cart` `true`, `checkout` and `buy_bar` `false` | Where the [free-shipping progress](blade-components.md#commercefree-shipping-progress) shows: the cart's order summary, the mini-cart drawer, the checkout summary and the product page's sticky buy bar. |
| `storefront.vouchers_slot` | `product.after_price` | The storefront slot product pages list [store vouchers](pricing.md#store-vouchers-on-product-pages) in; `null` to leave them out and place `<x-commerce::vouchers>` yourself. |
| `storefront.filters.open_sections` | `3` | How many filter sections start open. Sections with a filter in use always do. |
| `storefront.filters.instant` | `true` | On wide screens, apply a filter change at once (with `commerce.js`) and hide the Apply button. |
| `storefront.filters.drawer_side` | `right` | The side the small-screen filter drawer slides in from: `right` or `left`. |

Each storefront UI pattern can also be turned off on part of a page with
`data-commerce-disable="buy-bar add-toast …"` on `<body>` or any element around it. See
[storefront UI patterns](theming.md#storefront-ui-patterns) and
[build your own](theming.md#build-your-own).

### seo

| Key | Default | Meaning |
| --- | --- | --- |
| `seo.enabled` | `true` (`COMMERCE_SEO`) | The store's [SEO defaults](seo.md) on top of the CMS's: product and listing titles, descriptions, `product:*` share tags, the Product, ItemList and breadcrumb structured data, robots on private and filtered pages, product photos and the brands page in the sitemap. `false`: only the CMS's tags (and the old standalone Product script). Since 0.6.23. |
| `seo.canonical_term_urls` | `true` (`COMMERCE_CANONICAL_TERM_URLS`) | One address per category, brand and tag page: the taxonomy's shared page (`/products/category/sofas`); the CMS's copies in the products collection (`/products/product-categories/sofas`) and its index pages 301 there and leave the sitemap ([SEO](seo.md#one-address-per-category-brand-and-tag)). `false`: the CMS's pages as they are. Since 0.6.28. |
| `seo.country` | `'ID'` (`COMMERCE_SEO_COUNTRY`) | Where the store's return policy applies, for the Product's `hasMerchantReturnPolicy` (only with the Returns module on and `checkout.returns_days` above 0). |

### address_autofill

| Key | Default | |
| --- | --- | --- |
| `address_autofill.driver` | `COMMERCE_GEOCODING_DRIVER` or `null` | `google`, `locationiq`, `pelias`, `nominatim` or `none`. Empty picks the first configured provider in that order (Nominatim last, as the free fallback). |
| `address_autofill.google_key` | `COMMERCE_GOOGLE_GEOCODING_KEY` or `null` | Google Maps Geocoding API key (recommended provider). |
| `address_autofill.locationiq_key` | `COMMERCE_LOCATIONIQ_KEY` or `null` | LocationIQ access token. |
| `address_autofill.locationiq_region` | `COMMERCE_LOCATIONIQ_REGION` or `us1` | LocationIQ data centre (`us1`, `eu1`). |
| `address_autofill.pelias_url` | `COMMERCE_PELIAS_REVERSE_URL` or `null` | Full HTTPS Pelias reverse endpoint. |
| `address_autofill.pelias_token` | `COMMERCE_PELIAS_TOKEN` or `null` | Optional server-side bearer token for the configured endpoint. |
| `address_autofill.nominatim` | `COMMERCE_NOMINATIM` or `true` | The free OpenStreetMap fallback, used only when no provider above is configured and the store has a real contact email. |
| `address_autofill.nominatim_url` | `COMMERCE_NOMINATIM_URL` or `https://nominatim.openstreetmap.org/reverse` | HTTPS reverse endpoint (a self-hosted Nominatim for busy stores). |
| `address_autofill.nominatim_email` | `COMMERCE_NOMINATIM_EMAIL` or `null` | Contact sent with each request (usage policy); empty uses `mail.from.address`. |
| `address_autofill.daily_limit` | `COMMERCE_GEOCODING_DAILY_LIMIT` or `300` | Google, LocationIQ and Nominatim: uncached lookups per day for the whole store; `0` = no cap. |
| `address_autofill.cache_seconds` | `COMMERCE_GEOCODING_CACHE_SECONDS` or `86400` | Google, LocationIQ and Nominatim: how long one answer per rounded position is reused; `0` = no cache. |

Without any provider (Nominatim switched off or no contact email) "Use my location" only sets the map pin while
pins are on, else it stays hidden. A store whose published `config/commerce.php`
predates these keys gets them filled in from the environment (0.6.18).

See [Use my location](checkout.md#use-my-location) for setup and testing.

### maps

The map-pin picker's provider ([addresses.md](addresses.md#maps-provider)). Since 0.6.70.

| Key | Default | |
| --- | --- | --- |
| `maps.google_key` | `COMMERCE_GOOGLE_MAPS_KEY` or `null` | A browser key for the Maps JavaScript API, restricted to the store's domain; set: Google Maps instead of Leaflet. May be the geocoding key if that key allows it. |
| `maps.tiles` | `COMMERCE_MAP_TILES` or OpenStreetMap's | Leaflet's tile URL template. OpenStreetMap's own tiles suit light use only. |
| `maps.attribution` | `COMMERCE_MAP_ATTRIBUTION` or © OpenStreetMap contributors | The tiles' credit (HTML), shown on the map. |
| `maps.indonesia_bounds` | `COMMERCE_MAP_INDONESIA_BOUNDS` or `true` | Indonesian addresses only take pins inside Indonesia. |

### store-portal

A fresh install publishes these values to `config/commerce/store-portal.php`. Application
`sunrice-account.portals.store` config takes precedence. See [Storefront signup](accounts.md#storefront-signup).

| Key | Fresh store | |
| --- | --- | --- |
| `store-portal.registrationForm` | `true` | Allow signup through the registration form. |
| `store-portal.registrationByCode` | `false` | Allow an emailed code to create an account. |
| `store-portal.registrationByGoogle` | `false` | Allow Google sign-in to create an account. |

### cart

| Key | Default | |
| --- | --- | --- |
| `cart.cookie` | `commerce_cart` | The guest cart cookie |
| `cart.lifetime_days` | `30` | How long the cookie lives |
| `cart.prune_days` | `30` | Abandoned carts older than this are deleted by `commerce:prune` |
| `cart.max_lines` | `500` | Distinct products (variants) a cart can hold; more of one already in it is always fine. `0` for no limit |
| `cart.per_page` | `25` | Lines per cart page (`?page=2`); the totals are always the whole cart's |
| `cart.preview_lines` | `10` | Lines the cart drawer and the checkout summary list before "and 3 more" |

### wishlist

| Key | Default | |
| --- | --- | --- |
| `wishlist.default_sort` | `recent` (`COMMERCE_WISHLIST_DEFAULT_SORT`) | The wishlist's order when the shopper hasn't chosen one: `recent` (newest added first), `oldest`, `price`, `-price`, `name` or `available`; an unknown value means `recent` ([Wishlist and compare](catalog.md#wishlist-and-compare)). Since 0.6.22. |

### cache

| Key | Default | |
| --- | --- | --- |
| `cache.product_pages_ttl` | `300` (`COMMERCE_PRODUCT_PAGES_TTL`) | With Sunrice's full-page cache on: seconds product, shop and product term pages are kept for anonymous visitors; `0` leaves them out ([Full-page cache](templates.md#full-page-cache)) |

### marketing

| Key | Default | |
| --- | --- | --- |
| `marketing.path` | `mail` | Path of the open, click and unsubscribe links |
| `marketing.queue` | `null` (`COMMERCE_MARKETING_QUEUE`) | Queue for the marketing jobs |
| `marketing.mailer` | `null` (`COMMERCE_MARKETING_MAILER`) | Mailer for marketing emails; null is the default |
| `marketing.batch_size` | `50` | Emails per queued job |
| `marketing.per_minute` | `0` (`COMMERCE_MARKETING_PER_MINUTE`) | Spread batches to about this many emails a minute; 0 for no limit |
| `marketing.track` | `true` | Count opens |
| `marketing.keep_days` | `365` | Recipient rows older than this are pruned |
| `marketing.timezone` | `null` (`COMMERCE_MARKETING_TIMEZONE`) | Default clock of new automations' quiet hours; null is the store's (`timezone`) |
| `marketing.quiet_hours` | `enabled` true, `21:00`–`08:00` | Quiet hours new automations start with |
| `marketing.frequency_cap` | 3 `emails` in 7 `days` | Frequency cap new automations start with (0 turns it off) |
| `marketing.attribution_days` | `7` | An order this many days after a click counts as the email's; 0 turns it off |
| `marketing.late_grace_minutes` | `60` (`COMMERCE_CAMPAIGN_LATE_GRACE_MINUTES`) | How late a scheduled campaign may still be sent after a scheduler/queue outage; later it is marked missed and staff are told. 0: only on time; null: always ([marketing.md](marketing.md#late-and-missed-campaigns)) |

See [marketing.md](marketing.md#sending-queue-batches-and-limits).

### downloads

| Key | Default | |
| --- | --- | --- |
| `downloads.disk` | `local` | Where digital product files are stored (keep it private) |
| `downloads.attachment_max_mb` | `10` | Files up to this size can be attached to emails |
| `downloads.max_upload_mb` | `512` | Largest upload in the product editor |

### webhooks

| Key | Default | |
| --- | --- | --- |
| `webhooks.timeout` | `10` | Seconds an endpoint has to answer a delivery |
| `webhooks.keep_days` | `30` | Days the delivery log is kept (`commerce:prune`) |
| `webhooks.keep_calls_days` | `90` | Days calls from payment providers are kept (`commerce:prune`); unverified ones that matched no payment, a day |
| `webhooks.disable_after` | `20` | Failed deliveries in a row after which an endpoint is switched off |
| `webhooks.allow_private` | `false` | Allow `http://` and local or private addresses as endpoints (development only) |

See [webhooks.md](webhooks.md).

### payments

| Key | Default | |
| --- | --- | --- |
| `payments.session_expiry_queue` | `null` (`COMMERCE_SESSION_EXPIRY_QUEUE`) | Optional queue for overdue [hosted checkout sessions](payments.md#hosted-checkout-sessions). Leave unset for inline processing. |
| `payments.proof_disk` | `local` | Where payment proofs are stored (private) |
| `payments.proof_max_kb` | `5120` | Largest proof upload |
| `payments.proof_retention_days` | `365` | Proofs older than this are deleted by `commerce:prune` |
| `payments.banks` | BCA, Mandiri, BNI, BRI, BSI, CIMB Niaga, Permata, Danamon, BTN, Jago | Banks offered for bank transfer accounts and confirmations (`key => name`) |
| `payments.recheck.enabled` | `true` (`COMMERCE_PAYMENT_RECHECK`) | Ask gateways again about unpaid payments in case a webhook was missed ([payments.md](payments.md#missed-notifications)) |
| `payments.recheck.intervals` | `[2, 5, 10, 20, 30, 60]` | Minutes before the first ask and between the next ones (the last repeats) |
| `payments.recheck.max_hours` | `72` | Stop asking about a payment without a deadline after this |

### shipping

| Key | Default | |
| --- | --- | --- |
| `shipping.volumetric_divisor` | `6000` | L×W×H (cm) ÷ this = volumetric weight (kg) |
| `shipping.google_routes.api_key` | `COMMERCE_GOOGLE_ROUTES_API_KEY` | Server credential for the opt-in [road distance method](shipping.md#road-distance-shipping). |
| `shipping.couriers.*` | JNE, J&T, SiCepat, AnterAja, POS, Ninja, Lion, ID Express, GoSend, Grab | Courier presets for shipments: `key => ['name' => …, 'tracking_url' => '…{tracking}…']` |

### documents

| Key | Default | |
| --- | --- | --- |
| `documents.batch_size` | `25` | Bulk packing slips are rendered this many orders at a time into one PDF ([documents.md](documents.md#in-the-admin)) |

### downloads

| Key | Default | |
| --- | --- | --- |
| `downloads.disk` | `local` | Disk for digital product uploads. Use private storage outside the public web root. |
| `downloads.max_upload_mb` | `512` | Maximum digital file upload size in MB |
| `downloads.attachment_max_mb` | `10` | Maximum digital file size in MB for email attachments |

See [Digital products](catalog.md#digital-products) for how files are served and links are shared.

### analytics and privacy

| Key | Default | |
| --- | --- | --- |
| `analytics.track_views` | `true` | Count product page views (no personal data) |
| `analytics.bot_user_agents` | `bot`, `crawl`, `spider`, … | Visits whose user agent contains one of these aren't counted |
| `analytics.search_log.enabled` | `true` (`COMMERCE_SEARCH_LOG`) | Count what shoppers search for (Reports → Searches; [analytics.md](analytics.md#searches)) |
| `analytics.search_log.keep_days` | `365` (`COMMERCE_SEARCH_LOG_KEEP_DAYS`) | Days of searches kept; `commerce:prune` deletes older days |
| `analytics.search_log.max_term_length` | `80` | Characters of a search that are stored (100 at most) |
| `tracking.enabled` | `true` (`COMMERCE_TRACKING`) | Shopping events in the GA4 format for `window.dataLayer` and `commerce:track` ([tracking.md](tracking.md)); `false`: none at all. Settings → Tracking wins. Since 0.6.64. |
| `tracking.ga4_id` | `null` (`COMMERCE_GA4_ID`) | Google Analytics 4 measurement ID (`G-…`); empty: off |
| `tracking.gtm_id` | `null` (`COMMERCE_GTM_ID`) | Google Tag Manager container (`GTM-…`); empty: off |
| `tracking.meta_pixel_id` | `null` (`COMMERCE_META_PIXEL_ID`) | Meta Pixel ID (digits); empty: off |
| `tracking.tiktok_pixel_id` | `null` (`COMMERCE_TIKTOK_PIXEL_ID`) | TikTok Pixel ID; empty: off |
| `tracking.require_consent` | `false` (`COMMERCE_TRACKING_CONSENT`) | Google Consent Mode v2 denied (Meta revoked, TikTok held) until a cookie banner calls `commerceConsent.update()` ([tracking.md](tracking.md#consent)) |
| `privacy.ip_retention_days` | `365` | IP addresses (and user agents) on orders, download logs and payment confirmations are cleared after this many days by `commerce:prune` |

### defaults

`defaults.<section>.<key>` are the starting values of the store settings below, for example
`defaults.general.currency.code` (`IDR`) or `defaults.checkout.quote_valid_days` (`14`). Values the
owner saved in the admin win.

## Store settings sections

Each section is a page under Settings → Store with its own permission
(`commerce.settings.<section>`). Extensions add sections ([extending.md](extending.md#settings-sections)).

| Section | Keys |
| --- | --- |
| `general` (General) | `name`, `logo`, `brand_color`, `email`, `phone`, `tax_id`, `address` (`line1`, `line2`, `region`, `postal_code`, `coordinates`), `ship_from_store`, `origin` (the same, with `name` and `phone`), `selling_mode` (`shop`, `quote`, `whatsapp`, `catalog`), `pause_orders`, `pause_message`, `whatsapp` (`numbers`, `rotation`, `product_message`, `order_message`), `currency` (`code`, `symbol`, `position`, `space`, `thousands`, `decimal`, `decimals`), `weight_unit`, `dimension_unit` |

Weights are always stored in grams and sizes in millimetres. `weight_unit` (`g`, `kg`) and
`dimension_unit` (`mm`, `cm`, `m`) only set how they are shown and typed: in the product editor
and on the storefront compare table (`Support\Units`). Changing them converts nothing. The product
CSV's `weight` column stays in grams.
| `tracking` (Tracking) | `enabled`, `ga4_id`, `gtm_id`, `meta_pixel_id`, `tiktok_pixel_id`, `require_consent` ([tracking.md](tracking.md)) |
| `features` (Features) | One switch per module — see [features.md](features.md) |
| `catalog` (Catalog) | `price_visibility`, `price_visibility_roles`, `call_to_action`, `show_stock`, `low_stock_threshold`, `hide_out_of_stock`, `new_badge_days`, `price_range`, `attribute_taxonomies`, `compare_max`, `compare_fields`, `reviews_approval`, `reviews_on_product` (reviews shown on the product page, 1–50, default `5`), `store_vouchers` (`product`, `product_and_cards`, `off`), `store_vouchers_card_limit`, `seo_product_title` (`product_category`, `product`), `seo_descriptions`, `seo_noindex_out_of_stock` ([SEO](seo.md#store-settings)) |
| `digital` (Digital products; catalog permission) | `delivery`, `grant_on`, `download_limit`, `expiry_days` |
| `checkout` (Checkout) | `quote_requests`, `quote_request_roles`, `require_phone`, `company_fields`, `address_line2`, `require_postal_code`, `village_level`, `order_notes`, `dropshipper`, `minimum_order`, `terms_page`, `free_shipping_combines`, `auto_vouchers` ([vouchers applied automatically](pricing.md#vouchers-applied-automatically)), `customer_cancel`, `order_number_format`, `order_number_reset`, `quote_number_format`, `quote_number_reset`, `quote_valid_days`, `auto_complete_shipped`, `auto_complete_digital` |
| `payments` (Payments page) | `methods.<key>` (each method's settings, `active`, `title`…), `order` — see [payments.md](payments.md) |
| `shipping` (Shipping page) | Zones and methods are database records — see [shipping.md](shipping.md) |
| `taxes` (Taxes) | `prices_include_tax`, `display_prices`, `based_on`, `classes`; rates on their own page |
| `emails` (Emails page) | `<key>` per email: enabled, subject, text — see [emails.md](emails.md) |
| `documents` (Documents) | `invoice_number_format`, `invoice_number_reset`, `invoice_assigned_on`, `customer_invoice_download`, `customer_invoice_before_payment`, `footer` |
| `analytics` | `track_views` (overrides the config key) |

Saving a section dispatches `StoreSettingsSaved` and is recorded in the activity log. Some values
are locked once orders exist (the currency).

## Number formats

Order, quote and invoice numbers use a format with placeholders:

| Placeholder | |
| --- | --- |
| `{Y}`, `{y}` | Year (2026, 26) |
| `{m}`, `{d}` | Month, day |
| `{seq}`, `{seq:N}` | The counter, padded to N digits |

The counter restarts `daily`, `monthly`, `yearly` or `never` (`*_number_reset`). A format needs
`{seq}` and is at most 60 characters. Developers can replace order numbering entirely with
`Commerce::orderNumberUsing()`.
