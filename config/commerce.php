<?php

declare(strict_types=1);
use Sunrice\Commerce\Catalog\ProductRow;

return [

    /*
    |--------------------------------------------------------------------------
    | Store time zone
    |--------------------------------------------------------------------------
    |
    | The zone shoppers and staff read and type times in: storefront labels
    | ("Ends 13 Dec, 22:00 WIB"), emails, invoices, admin lists and date
    | inputs, report days and presets, the daily stats run. Dates are still
    | stored in app.timezone (UTC by default), so changing this needs no data
    | conversion; run `php artisan commerce:stats --rebuild` afterwards, as
    | report days are store dates. Null: app.timezone. See docs/time-zones.md.
    |
    */

    'timezone' => env('COMMERCE_TIMEZONE'),

    /*
    |--------------------------------------------------------------------------
    | Catalog
    |--------------------------------------------------------------------------
    |
    | Which Sunrice structure holds the store. Products are entries of these
    | collections; their commerce data lives in the `field` handle of the
    | product blueprint. Category, tag and brand taxonomies feed filters and
    | term pages; attribute taxonomies (e.g. "colors") can be used as global
    | product options.
    |
    */

    'catalog' => [
        'collections' => ['products'],
        'field' => 'product',
        // The products blueprint's description field, which a product import's `description` column fills.
        'description_field' => 'description',
        'category_taxonomy' => 'product_categories',
        'tag_taxonomy' => 'product_tags',
        'brand_taxonomy' => 'brands',
        'attribute_taxonomies' => [],
        'inquiry_form' => 'product_inquiry',
        'size_guide_presentation' => 'accordion',
        'max_options' => 3,
        'max_variants' => 100,
        // A product's page lists the bundles that hold it ("Buy it as a set and save", product.bundles).
        'bundle_cross_links' => true,
        // Listing filter addresses (Catalog\FilterUrls): ?brand=acme,nusa&color=oak&in_stock=1.
        // `slugs`: terms by slug (false: by id). `separator`: between a filter's values (one
        // character, not a letter, digit, - or _). `params`: query parameter names by key:
        // category, brand, tag, min_price, max_price, in_stock, on_sale, sort, or an attribute
        // taxonomy's handle (default: the handle in the singular, dashed: colors → color).
        // `redirect`: 301 old addresses (brand[]=14, attr[colors][]=18) and untidy ones to the
        // clean form. `noindex_from`: how many filter values make a listing noindex,follow (0:
        // never). `indexable`: keys whose single-value pages stay indexable, canonical to themselves.
        // Words the shop search treats as the same, in groups: [['kursi', 'chair'], ['sofa', 'couch']].
        // A shopper typing any word of a group finds products holding any other (Catalog\ProductSearch).
        'search_synonyms' => [],
        'filter_urls' => [
            'slugs' => true,
            'separator' => ',',
            'params' => [],
            'redirect' => true,
            'noindex_from' => 2,
            'indexable' => [],
        ],
    ],

    /*
    |--------------------------------------------------------------------------
    | Storefront
    |--------------------------------------------------------------------------
    |
    | URL paths of the store pages (without a language prefix; other languages
    | get Sunrice's /{locale} prefix). `layout` is the site layout store pages
    | extend: by default the CMS's site layout, resources/views/cms/layout
    | (its starter templates' or a Commerce starter's); when it doesn't exist,
    | commerce's minimal layout is used.
    |
    */

    'storefront' => [
        'paths' => [
            'cart' => 'cart',
            'checkout' => 'checkout',
            'order' => 'order',
            'confirm_payment' => 'confirm-payment',
            'quote' => 'quote',
            'wishlist' => 'wishlist',
            'compare' => 'compare',
            'reviews' => 'reviews',
            'stock_alerts' => 'stock-alerts',
            'feeds' => 'feeds',
            'brands' => 'brands',
            'flash_sale' => 'flash-sale',
            'downloads' => 'downloads',
            'go' => 'go',
            'api' => 'commerce/api',
            'webhooks' => 'commerce/webhooks',
        ],
        'layout' => 'cms.layout',
        // The store's error pages (docs/error-pages.md): 403, 404, 419 and 429 in the layout, 500 and 503
        // self-contained. Not for the admin panel, JSON or API requests. `categories`: how many of the
        // menu's main categories the 404 page links (0: none).
        'error_pages' => [
            'enabled' => (bool) env('COMMERCE_ERROR_PAGES', true),
            'categories' => 6,
        ],
        'skin' => null, // Optional public-relative CSS file, loaded after the theme stylesheet.
        // How product cards show a product whose variants cost different amounts:
        // 'range' (Rp 10.000 – Rp 25.000), 'from' (From Rp 10.000), or null to follow
        // the store setting Catalog → Price of variable products (catalog.price_range).
        'card_price' => null,
        // The listing's list view (?view=table) rows, Catalog\ProductRow (0.6.86, calmer since 0.6.92,
        // docs/listing-list-view.md): the one-line description's fields (first with text wins) and
        // length, the specifications field and the labels that make one of its rows the lead time
        // (shown instead of the stock line), and the swatches shown before "+N".
        'list_view' => [
            'excerpt_fields' => ['excerpt', 'summary', 'short_description', 'description'],
            'excerpt_length' => 120,
            'specifications_field' => 'specifications',
            'lead_time_labels' => ProductRow::LEAD_TIME_LABELS,
            'max_swatches' => 5,
            // A product whose variants cost different amounts (0.6.94): 'from' (From Rp 10.000, like
            // product cards), 'range', or null to follow card_price above.
            'price' => 'from',
        ],
        // Storefront UI patterns Commerce ships. Each can be switched off here (no markup, no
        // script work, no space kept for it), restyled, rearranged or replaced with your own:
        // see docs/theming.md#build-your-own. To turn one off on some pages only, add
        // data-commerce-disable="buy-bar add-toast …" to <body> or any element around it.
        //
        // The mobile bottom navigation (<x-commerce::bottom-nav />): its items in order.
        // Built in: home, shop, wishlist, cart, account; or ['label' => …, 'url' => …, 'icon' => …].
        // wishlist, cart and account show only while their feature is on. `enabled` false
        // renders nothing, in Commerce's own store layout and wherever a theme places it.
        'bottom_nav' => [
            'enabled' => true,
            'items' => ['home', 'shop', 'wishlist', 'cart', 'account'],
        ],
        // The floating buy bar on product pages once the buy form scrolls out of view.
        'buy_bar' => true,
        // The cart drawer the header bag link opens; false: the link goes to the cart page.
        'mini_cart_drawer' => true,
        // The listing filters as a drawer on small screens; false: shown in the page above the products.
        'filter_drawer' => true,
        // The side the cart drawer slides in from: 'right' or 'left' (the filter drawer's is
        // filters.drawer_side; a theme's menu drawer takes data-commerce-drawer-side="left").
        'mini_cart_drawer_side' => 'right',
        // Listing filters, sort and pages update in place; false: each is a normal page load.
        'live_filters' => true,
        // How product listings (shop, categories, brands, tags, search) go past their first page:
        // 'infinite' (the next page loads as the shopper nears the end), 'load_more' (a "Load more
        // products" button) or 'pages' (numbered page links). The server always renders the numbered
        // ?page=N links too (crawlers, no JavaScript); per listing in code: Commerce::listingPagination()
        // or <x-commerce::products pagination="load_more">. See docs/listing-pagination.md.
        'listing_pagination' => env('COMMERCE_LISTING_PAGINATION', 'infinite'),
        // Infinite scroll loads this many pages by itself, then shows the Load more button so the
        // footer stays reachable; 0: no limit.
        'infinite_max_auto_pages' => (int) env('COMMERCE_INFINITE_MAX_AUTO_PAGES', 3),
        // Where My Account (/account) opens: the key of a page on its menu ('orders', 'wishlist',
        // 'addresses', 'profile', 'points' or an extension's), falling back to Orders; 'overview' or
        // null: the account package's dashboard. While it opens elsewhere, the dashboard ("My account")
        // stays off the menu unless something adds cards to it.
        'account_home' => 'orders',
        // The full-screen photo viewer on the product gallery; false: a photo links to its full size.
        'gallery_lightbox' => true,
        // <x-commerce::mega-menu>: the category menu for a theme's header (docs/blade-components.md).
        // `enabled` false renders nothing (and so commerce.js has nothing to drive); component props
        // override each of these. Storefront\MegaMenu builds the data, cached per language.
        'mega_menu' => [
            'enabled' => true,
            'source' => 'categories',   // or 'menu': the CMS menu named in `menu`, enriched with its categories
            'menu' => null,
            'taxonomy' => null,         // null: commerce.catalog.category_taxonomy
            'roots' => null,            // top items: term ids or slugs in this order (null: the top categories)
            'exclude' => [],            // term ids or slugs left out, with what's below them
            'plain' => [],              // top items shown as a plain link, without a panel
            'depth' => 3,               // 1: top items only, 2: + columns, 3: + the columns' links
            'limit' => 8,               // links per column ("N more" links to the rest)
            'order' => 'manual',        // manual (the CMS order), name, count
            'hide_empty' => false,      // leave out categories without products
            'counts' => false,          // show product counts
            'images' => false,          // each column's category image
            'image_field' => 'image',
            'image_size' => 'medium',
            'shop_all' => true,         // a "Shop all …" link per panel and column
            'layout' => 'full',         // full (a full-width panel) or dropdown (under its item)
            'columns' => 4,
            'interactive' => true,      // false: no commerce.js behaviour, CSS :hover / :focus-within only
            'cache' => true,            // true (the CMS cache's ttl), seconds, or false
            'cache_key' => null,        // change it after changing a MegaMenu::modifyQueryUsing() hook
            'modifier' => null,         // an invokable class: (array $items, array $options) => ?array
        ],
        // The "2 / 5" photo counter on the product gallery.
        'gallery_counter' => true,
        // Where a product's video sits in its gallery: 1 after the cover photo, 0 first, -1 last.
        'gallery_video_position' => (int) env('COMMERCE_GALLERY_VIDEO_POSITION', 1),
        // The toast after Add to cart, wishlist and compare; false: screen readers still hear it.
        'add_toast' => true,
        // Where the add-to-cart and wishlist toasts show: 'top' (under the header) or 'bottom' (just
        // above the bottom navigation or buy bar; a theme's own bottom bar adds its height with
        // --commerce-toast-bottom-offset). Other toasts are always at the bottom.
        'toast_position' => 'top',
        // The live "12 products" count under the shop's search box while typing.
        'live_search' => true,
        // How many matching products the live search lists under the search box (photo, name,
        // price), up to 8; 0: only the count.
        'live_search_products' => 4,
        // How many characters (trimmed) a search needs before the live search asks for results; fewer
        // close the list and nothing is fetched (the endpoint answers nothing below it too). At least 1.
        'live_search_min_chars' => (int) env('COMMERCE_LIVE_SEARCH_MIN_CHARS', 3),
        // The − and + buttons around quantity inputs.
        'quantity_stepper' => true,
        // The storefront slot product pages list store vouchers in (<x-commerce::vouchers>);
        // null to leave it out and place the component in your own templates.
        'vouchers_slot' => 'product.after_price',
        // The listing's filter panel (<x-commerce::product-filter>). `open_sections`: how many
        // sections start open (sections with an active filter always do). `instant`: on wide
        // screens a change applies at once (with commerce.js) and the Apply button hides.
        // `drawer_side`: where the small-screen filter drawer slides in from, 'right' or 'left'.
        'filters' => [
            'open_sections' => 3,
            'instant' => true,
            'drawer_side' => 'right',
        ],
        // The voucher field in the cart page's order summary (codes also apply at checkout).
        'cart_vouchers' => true,
        // Under the cart's and checkout's voucher field: "See store vouchers (3)" opens the vouchers listed to
        // shoppers that this visitor can use, each tried on the cart (applied / Use + what it saves / why not),
        // the best one marked, and a "Save Rp… with CODE" suggestion when none is applied. Each voucher tried
        // is a full price calculation: `voucher_offers_max` caps how many (docs/pricing.md#store-vouchers-in-the-cart).
        'voucher_offers' => true,
        'voucher_offers_max' => 8,
        // "Spend Rp… more to get 10% off" (an automatic discount's minimum spend or the next spend tier):
        // the cart's order summary (cart.summary_before_totals) and the checkout summary.
        'discount_progress' => [
            'cart' => true,
            'checkout' => true,
        ],
        // Links that apply a code: any storefront page opened with ?voucher=CODE (emails, WhatsApp, ads)
        // applies it to the bag, or keeps it until something is added, with a notice; false: ignored.
        'voucher_links' => true,
        // On the cart page, a line's quantity change and Remove are saved in the background and the
        // lines and order summary are swapped in place (the page doesn't reload or jump); false: each
        // is a normal form post that reloads the cart at the line.
        'cart_in_place' => true,
        // On product pages, "See all reviews (23)" opens the reviews in a dialog, 10 a page, with Previous
        // and Next; false: the link goes to the reviews page (/reviews/{product}).
        'reviews_dialog' => true,
        // Parts of a page far below the fold wrapped in <x-commerce::deferred> (the product page's reviews,
        // upsells and related products) leave the first HTML and load when the visitor scrolls near them,
        // so the page fits the first network round trip (docs/performance.md); false: they're in the page.
        'deferred_sections' => true,
        // 0.6.67: storefront pages are sent smaller, rendered the same (Http\Middleware\CompactHtml): no template
        // indentation, tidy tags, the site's own links without its host, JSON attributes in plain quotes.
        'compact_html' => env('COMMERCE_COMPACT_HTML', true),
        // My Account → Addresses: Add address and Edit open the same popup as checkout's address and save in
        // place; false: they go to the page's address form.
        'account_address_dialog' => true,
        // 0.6.37: bulk prices are shown as they apply. On the product page the quantity ladder marks the row
        // the quantity reaches, the price shows that unit price and a line says what the next step needs
        // ("Add 2 more to pay Rp1.755.000 each"); cart lines show their bulk saving and the same nudge.
        // false: a plain table of the steps, and cart lines show only their price.
        'bulk_pricing' => true,
        // 0.6.37: product cards of products with bulk prices say so ("Buy more, save up to 10%").
        'bulk_hint' => true,
        // A bundle's product page: picking a component's variant (the chairs' finish) updates the set's price,
        // its saving and each component's worth in place; false: the choices still post with Add to cart and
        // the bag prices them.
        'bundle_picker' => true,
        // Map pins on delivery addresses (checkout and My Account's address popup; docs/addresses.md#map-pins):
        // "Use my location" keeps the point and "Set pin on map" opens a lazily loaded map. The provider is
        // under commerce.maps.
        'map_pins' => (bool) env('COMMERCE_MAP_PINS', true),
        // 0.6.141: the order pages' Loyalty points card (partials.order-points; loyalty module): "You earned 858 points
        // from this transaction" (or will, once completed), the points the order used, and any given or taken back.
        'order_points' => (bool) env('COMMERCE_ORDER_POINTS', true),
        // 0.6.141: the order page's and My Account → order's Shipments section (order.shipments, partials.order-shipments):
        // each parcel with courier, tracking, carrier update, dates and its items. Off for a theme that shows its own.
        'order_shipments' => (bool) env('COMMERCE_ORDER_SHIPMENTS', true),
        // Where <x-commerce::free-shipping-progress> shows ("Add Rp… more for free shipping"), from the
        // store's free shipping methods and free-shipping vouchers: the cart's order summary (the
        // cart.summary_before_totals slot), the mini-cart drawer's footer, the checkout summary and
        // the product page's sticky buy bar (the product.buy_bar slot).
        'free_shipping_progress' => [
            'cart' => true,
            'mini_cart' => true,
            'checkout' => false,
            'buy_bar' => false,
        ],
    ],

    // "Use my location" reverse geocoder (server-side). driver: google, locationiq, pelias or none; null picks the
    // first configured one in that order. Without a configured provider the button stays hidden.
    // Search and sharing (Seo\StoreSeo, docs/seo.md): titles, descriptions, share cards, structured
    // data and sitemap images for the store's pages, on top of the CMS's SEO. The store's choices are
    // in Settings → Store → Catalog → Search and sharing.
    'seo' => [
        'enabled' => (bool) env('COMMERCE_SEO', true),
        // Where the store's return policy applies (schema.org MerchantReturnPolicy, with the Returns module on).
        'country' => env('COMMERCE_SEO_COUNTRY', 'ID'),
        // One address per category, brand and tag page: the taxonomy's shared page (/products/category/sofas);
        // the CMS's copies in the collection (/products/product-categories/sofas) and index pages 301 there (Seo\TermAddresses).
        'canonical_term_urls' => (bool) env('COMMERCE_CANONICAL_TERM_URLS', true),
    ],

    'address_autofill' => [
        'driver' => env('COMMERCE_GEOCODING_DRIVER'),
        'google_key' => env('COMMERCE_GOOGLE_GEOCODING_KEY'),
        'locationiq_key' => env('COMMERCE_LOCATIONIQ_KEY'),
        'locationiq_region' => env('COMMERCE_LOCATIONIQ_REGION', 'us1'),
        'pelias_url' => env('COMMERCE_PELIAS_REVERSE_URL'),
        'pelias_token' => env('COMMERCE_PELIAS_TOKEN'),
        // OpenStreetMap's Nominatim: the free last fallback, used only when none of the above is configured (and the
        // store has a real contact email). The public server allows light use only (max 1 request/second for the
        // whole store, enforced here, plus the cache and daily cap below); busy stores use Google/LocationIQ or a
        // self-hosted Nominatim (https URL of its /reverse). COMMERCE_NOMINATIM=false switches it off.
        'nominatim' => (bool) env('COMMERCE_NOMINATIM', true),
        'nominatim_url' => env('COMMERCE_NOMINATIM_URL', 'https://nominatim.openstreetmap.org/reverse'),
        // The contact the usage policy requires (sent as `email`); empty = the mail "from" address.
        'nominatim_email' => env('COMMERCE_NOMINATIM_EMAIL'),
        // Hosted lookups (Google, LocationIQ, Nominatim): uncached lookups per day for the whole store (0 = no cap),
        // and how long one answer per rounded position (~11 m) is reused.
        'daily_limit' => (int) env('COMMERCE_GEOCODING_DAILY_LIMIT', 300),
        'cache_seconds' => (int) env('COMMERCE_GEOCODING_CACHE_SECONDS', 86400),
    ],

    // Map pins on delivery addresses (docs/addresses.md#map-pins; switch: storefront.map_pins): shoppers can keep the point from "Use my
    // location" or set one on a map, so couriers that price by distance (instant/same-day) can quote and find
    // them. The map loads only when the shopper opens it: Leaflet (self-hosted in the theme) with OpenStreetMap
    // tiles, or the Google Maps JavaScript API once google_key is set (a browser key restricted to the store's
    // domain; it may be the geocoding key if that key allows the Maps JavaScript API from your domain).
    'maps' => [
        'google_key' => env('COMMERCE_GOOGLE_MAPS_KEY'),
        // Leaflet's tiles and their credit (HTML). OpenStreetMap's own tiles suit light use only
        // (https://operations.osmfoundation.org/policies/tiles/); busy stores use a tile provider.
        'tiles' => env('COMMERCE_MAP_TILES', 'https://tile.openstreetmap.org/{z}/{x}/{y}.png'),
        'attribution' => env('COMMERCE_MAP_ATTRIBUTION', '&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap</a> contributors'),
        // Indonesian addresses only take pins inside Indonesia's bounding box.
        'indonesia_bounds' => (bool) env('COMMERCE_MAP_INDONESIA_BOUNDS', true),
    ],

    /*
    |--------------------------------------------------------------------------
    | Cart
    |--------------------------------------------------------------------------
    */

    'cart' => [
        'cookie' => 'commerce_cart',
        'lifetime_days' => 30,
        // Untouched carts are marked abandoned after this many days, and
        // deleted after the same number of days again.
        'prune_days' => 30,
        // Distinct lines a cart can hold (more of a line already in it is
        // always fine; 0 for no limit; bulk buyers mix many products, so the
        // default is generous), lines per cart page, and lines the drawer
        // and the checkout summary list before "and 3 more".
        'max_lines' => 500,
        'per_page' => 25,
        'preview_lines' => 10,
    ],

    /*
    |--------------------------------------------------------------------------
    | Wishlist
    |--------------------------------------------------------------------------
    |
    | The wishlist page's order when the shopper hasn't picked one (?sort=):
    | recent (newest added first), oldest, price, -price, name or available
    | (in stock first). Price sorts fall back to recent while prices are hidden.
    |
    */

    'wishlist' => [
        'default_sort' => env('COMMERCE_WISHLIST_DEFAULT_SORT', 'recent'),
    ],

    /*
    |--------------------------------------------------------------------------
    | Full-page cache
    |--------------------------------------------------------------------------
    |
    | With Sunrice's full-page cache on, product, shop and product term pages
    | are cached for visitors without a cart, wishlist, comparison or
    | account, for this many seconds. Selling out, running low, coming back
    | and price changes clear them at once; stock counts shown on the page
    | and pricing rules that start or end on a schedule catch up within it.
    | 0 leaves these pages out of the cache.
    |
    */

    'cache' => [
        'product_pages_ttl' => (int) env('COMMERCE_PRODUCT_PAGES_TTL', 300),
    ],

    /*
    |--------------------------------------------------------------------------
    | Marketing emails
    |--------------------------------------------------------------------------
    |
    | Campaigns and automations (the marketing module). They are sent by
    | queued jobs, in batches; set per_minute to stay under your mail
    | provider's sending limit, and mailer to send them through another
    | mailer than transactional email. Tracking and unsubscribe links live
    | under path. Sent-email rows older than keep_days are pruned (the
    | campaigns keep their totals).
    |
    */

    'marketing' => [
        'path' => 'mail',
        'queue' => env('COMMERCE_MARKETING_QUEUE'),
        'mailer' => env('COMMERCE_MARKETING_MAILER'),
        'batch_size' => 50,
        'per_minute' => (int) env('COMMERCE_MARKETING_PER_MINUTE', 0),
        'track' => true,
        'keep_days' => 365,
        // Automations: the clock quiet hours are read on (null: the store's, commerce.timezone), and the
        // quiet hours and frequency cap new automations start with (each one can change them).
        'timezone' => env('COMMERCE_MARKETING_TIMEZONE'),
        'quiet_hours' => ['enabled' => true, 'start' => '21:00', 'end' => '08:00'],
        'frequency_cap' => ['emails' => 3, 'days' => 7],
        // An order within this many days of clicking a marketing email counts as its conversion.
        'attribution_days' => 7,
        // A scheduled campaign the scheduler or queue reaches late (an outage) is still sent when it is at
        // most this many minutes late; later than that it is marked "Missed", not sent, and staff are told.
        // 0: only on time (the scheduler's own minute or two); null: always sent, however late.
        'late_grace_minutes' => is_numeric(env('COMMERCE_CAMPAIGN_LATE_GRACE_MINUTES', 60)) ? (int) env('COMMERCE_CAMPAIGN_LATE_GRACE_MINUTES', 60) : null,
    ],

    /*
    |--------------------------------------------------------------------------
    | Digital downloads
    |--------------------------------------------------------------------------
    |
    | Files of digital products are stored on a private disk and only ever
    | served through download tokens.
    |
    */

    'downloads' => [
        'disk' => 'local',
        'attachment_max_mb' => 10,
        'max_upload_mb' => 512,
    ],

    /*
    |--------------------------------------------------------------------------
    | Webhooks
    |--------------------------------------------------------------------------
    |
    | Outgoing webhooks (Settings → Webhooks): how long a delivery may take,
    | how long the delivery log is kept, and after how many failed deliveries
    | in a row an endpoint is switched off. Endpoints must be public HTTPS
    | URLs, on port 443 or one from 1024 up; allow_private lets them be local
    | or private addresses (only for development). keep_calls_days: how long
    | calls payment providers made to the store are kept (unverified ones
    | that matched no payment: a day).
    |
    */

    'webhooks' => [
        'timeout' => 10,
        'keep_days' => 30,
        'keep_calls_days' => 90,
        'disable_after' => 20,
        'allow_private' => false,
    ],

    /*
    |--------------------------------------------------------------------------
    | Payments
    |--------------------------------------------------------------------------
    |
    | Payment proofs customers upload with a transfer confirmation (private
    | disk, size limit in KB, deleted after the retention period).
    |
    */

    'payments' => [
        // Optional worker queue for overdue hosted checkouts. Inline by default.
        'session_expiry_queue' => env('COMMERCE_SESSION_EXPIRY_QUEUE'),
        'proof_disk' => 'local',
        'proof_max_kb' => 5120,
        'proof_retention_days' => 365,
        'banks' => [
            'bca' => 'BCA',
            'mandiri' => 'Bank Mandiri',
            'bni' => 'BNI',
            'bri' => 'BRI',
            'bsi' => 'BSI',
            'cimb' => 'CIMB Niaga',
            'permata' => 'PermataBank',
            'danamon' => 'Danamon',
            'btn' => 'BTN',
            'jago' => 'Bank Jago',
        ],
        // Safety net for missed payment notifications (Payments\PaymentRecheck, run by commerce:tick): unpaid gateway
        // payments are asked about again while they wait — minutes between asks (the last repeats), stopping at the
        // payment's deadline or after max_hours. docs/payments.md#missed-notifications
        'recheck' => [
            'enabled' => (bool) env('COMMERCE_PAYMENT_RECHECK', true),
            'intervals' => [2, 5, 10, 20, 30, 60],
            'max_hours' => 72,
        ],
    ],

    /*
    |--------------------------------------------------------------------------
    | Shipping
    |--------------------------------------------------------------------------
    |
    | Courier presets for shipments: name and tracking URL ({tracking} is
    | replaced with the tracking number). Packages and apps add their own
    | with Commerce::registerCourier().
    |
    */

    'shipping' => [
        'volumetric_divisor' => 6000,
        'google_routes' => [
            'api_key' => env('COMMERCE_GOOGLE_ROUTES_API_KEY'),
        ],
        'couriers' => [
            'jne' => ['name' => 'JNE', 'tracking_url' => 'https://www.jne.co.id/tracking-package?awb={tracking}'],
            'jnt' => ['name' => 'J&T Express', 'tracking_url' => 'https://jet.co.id/track?awb={tracking}'],
            'sicepat' => ['name' => 'SiCepat', 'tracking_url' => 'https://www.sicepat.com/checkAwb?awb={tracking}'],
            'anteraja' => ['name' => 'AnterAja', 'tracking_url' => 'https://anteraja.id/tracking/{tracking}'],
            'pos' => ['name' => 'POS Indonesia', 'tracking_url' => 'https://www.posindonesia.co.id/id/tracking?barcode={tracking}'],
            'ninja' => ['name' => 'Ninja Xpress', 'tracking_url' => 'https://www.ninjaxpress.co/id-id/tracking?id={tracking}'],
            'lion' => ['name' => 'Lion Parcel', 'tracking_url' => 'https://lionparcel.com/track/stt?q={tracking}'],
            'idexpress' => ['name' => 'ID Express', 'tracking_url' => null],
            'gosend' => ['name' => 'GoSend', 'tracking_url' => null],
            'grab' => ['name' => 'GrabExpress', 'tracking_url' => null],
        ],
    ],

    /*
    |--------------------------------------------------------------------------
    | Documents
    |--------------------------------------------------------------------------
    |
    | Bulk documents (packing slips of up to 200 orders) are rendered this
    | many orders at a time into one PDF, so memory stays flat however many
    | orders are printed. Lower it if a batch runs out of memory.
    |
    */

    'documents' => [
        'batch_size' => 25,
    ],

    /*
    |--------------------------------------------------------------------------
    | Analytics
    |--------------------------------------------------------------------------
    */

    'analytics' => [
        'track_views' => true,
        // Visits whose user agent contains one of these are not counted.
        'bot_user_agents' => ['bot', 'crawl', 'spider', 'slurp', 'facebookexternalhit', 'preview', 'curl', 'wget', 'python', 'headless'],
        // What shoppers search for (Reports → Searches): one counter per day, language and term, no
        // personal data. Terms are cut to max_term_length characters; commerce:prune deletes days
        // older than keep_days.
        'search_log' => [
            'enabled' => (bool) env('COMMERCE_SEARCH_LOG', true),
            'keep_days' => (int) env('COMMERCE_SEARCH_LOG_KEEP_DAYS', 365),
            'max_term_length' => 80,
            // Searches counted per visitor address an hour (the beacon has no token); 0 = no limit.
            'per_visitor_hourly' => (int) env('COMMERCE_SEARCH_LOG_PER_HOUR', 60),
        ],
    ],

    /*
    |--------------------------------------------------------------------------
    | Tracking (docs/tracking.md)
    |--------------------------------------------------------------------------
    |
    | Shopping events in the GA4 ecommerce schema (view_item, add_to_cart,
    | purchase…), pushed to window.dataLayer and sent as `commerce:track` DOM
    | events by commerce.js. No personal data. The connectors (GA4, Google Tag
    | Manager, Meta Pixel, TikTok Pixel) stay off until an ID is set, here or
    | in Settings → Tracking (which wins); with none set no script is added.
    |
    */

    'tracking' => [
        // The data layer and commerce:track events (false: none at all).
        'enabled' => (bool) env('COMMERCE_TRACKING', true),
        'ga4_id' => env('COMMERCE_GA4_ID'),              // G-XXXXXXXXXX
        'gtm_id' => env('COMMERCE_GTM_ID'),              // GTM-XXXXXXX
        'meta_pixel_id' => env('COMMERCE_META_PIXEL_ID'), // digits
        'tiktok_pixel_id' => env('COMMERCE_TIKTOK_PIXEL_ID'),
        // Google Consent Mode v2 with everything denied until a banner calls commerceConsent.update().
        'require_consent' => (bool) env('COMMERCE_TRACKING_CONSENT', false),
    ],

    /*
    |--------------------------------------------------------------------------
    | Privacy
    |--------------------------------------------------------------------------
    */

    'privacy' => [
        // IP addresses (and user agents) on orders, download logs and payment
        // confirmations are cleared after this many days (commerce:prune).
        'ip_retention_days' => 365,
    ],

    /*
    |--------------------------------------------------------------------------
    | Store settings defaults
    |--------------------------------------------------------------------------
    |
    | Defaults of the settings edited in Settings → Store. Saved values
    | override these (stored in Sunrice's settings table, key "commerce").
    |
    */

    'defaults' => [
        'general' => [
            'name' => null,
            'email' => null,
            'phone' => null,
            'logo' => null,
            'brand_color' => null,
            'address' => [],
            'ship_from_store' => true,
            'origin' => [],
            'tax_id' => null,
            'selling_mode' => 'shop',
            'pause_orders' => false,
            'pause_message' => null,
            'whatsapp' => [
                'numbers' => [],
                'rotation' => 'random',
                'product_message' => [],
                'order_message' => [],
            ],
            'currency' => [
                'code' => 'IDR',
                'symbol' => 'Rp',
                'position' => 'left',
                'space' => false,
                'thousands' => '.',
                'decimal' => ',',
                'decimals' => 0,
            ],
            'weight_unit' => 'kg',
            'dimension_unit' => 'cm',
        ],
        'features' => [],
        'catalog' => [
            'price_visibility' => 'everyone',
            'price_visibility_roles' => [],
            'default_purchase_mode' => 'cart',
            'specifications' => [],
            'faq' => [],
            'size_guide_visibility' => 'hide',
            'size_guide' => null,
            'category_defaults' => [],
            'brand_defaults' => [],
            'call_to_action' => 'inquiry',
            'show_stock' => 'low',
            'low_stock_threshold' => 5,
            'hide_out_of_stock' => false,
            'new_badge_days' => 14,
            'continue_shopping_mode' => 'auto',
            'continue_shopping_target' => 'entry',
            'continue_shopping_page' => null,
            'continue_shopping_collection' => null,
            'compare_max' => 4,
            'compare_fields' => [],
            'reviews_approval' => 'manual',
            'reviews_on_product' => 5,
            'price_range' => 'range',
            'attribute_taxonomies' => [],
            'store_vouchers' => 'product',
            'store_vouchers_card_limit' => 2,
            // Search and sharing (Seo\StoreSeo): product titles "Product — Category | Store" or
            // "Product | Store", descriptions written when a page has none, noindex while sold out.
            'seo_product_title' => 'product_category',
            'seo_descriptions' => true,
            'seo_noindex_out_of_stock' => false,
        ],
        'checkout' => [
            'quote_requests' => 'off',
            'quote_request_roles' => [],
            'require_phone' => true,
            'company_fields' => false,
            'address_line2' => true,
            'require_postal_code' => false,
            'village_level' => false,
            'minimum_order' => 0,
            'order_notes' => true,
            'dropshipper' => false,
            'terms_page' => null,
            'free_shipping_combines' => true,
            // AutoVouchers: the listed codes that save the shopper the most apply by themselves.
            'auto_vouchers' => true,
            'customer_cancel' => true,
            'balance_reminder_days' => 2,
            'confirmation_reminder_hours' => 24,
            'returns_days' => 14,
            'order_number_format' => 'ORD-{Y}{m}{d}-{seq:4}',
            'order_number_reset' => 'daily',
            'quote_number_format' => 'Q-{Y}{m}-{seq:4}',
            'quote_number_reset' => 'monthly',
            'quote_valid_days' => 14,
            'auto_complete_shipped' => false,
            'auto_complete_digital' => true,
        ],
        'taxes' => [
            'prices_include_tax' => true,
            'display_prices' => 'incl',
            'based_on' => 'shipping',
            'classes' => ['standard'],
        ],
        'documents' => [
            'invoice_number_format' => 'INV/{Y}/{m}/{seq:4}',
            'invoice_number_reset' => 'monthly',
            'invoice_assigned_on' => 'placed',
            'customer_invoice_download' => true,
            'customer_invoice_before_payment' => true,
            'footer' => null,
        ],
        'digital' => [
            'delivery' => ['link', 'account'],
            'grant_on' => 'paid',
            'download_limit' => null,
            'expiry_days' => null,
        ],
        'payments' => [
            'methods' => [],
            'order' => [],
        ],
        'emails' => [],
        'analytics' => [],
        // Loyalty points (Settings → Loyalty); the code falls back to the same values for a published config without them.
        'loyalty' => [
            'expiry_reminder_days' => 14,
            'show_on_product' => true,
            'bonus_review_verified' => true,
        ],
    ],
];
