# SEO

A store is search-engine ready without setup. Commerce builds on the CMS's SEO (each entry's and
term's **Search and sharing** card, Settings → Site and Settings → SEO, `<x-sunrice-cms::seo />`,
the sitemap) and fills in what a shop needs, through the CMS's hooks (`Cms::seoUsing()`,
`Cms::structuredDataUsing()`, `Cms::sitemapImagesUsing()`, `Cms::sitemapUrlsUsing()`,
`Cms::sitemapEntriesUsing()`, `Cms::taxonomyUrlUsing()`, Sunrice CMS 0.8.5+). Every layout that prints `<x-sunrice-cms::seo />` in its `<head>` gets it: the store's
own layout, the starters' and yours. `Seo\StoreSeo` does the work; `commerce.seo.enabled` turns it
off.

What an entry's or term's own SEO card says always wins. Everything below only fills in what it
leaves empty.

## Contents

- [Product pages](#product-pages)
- [Listing pages](#listing-pages)
- [One address per category, brand and tag](#one-address-per-category-brand-and-tag)
- [Private, filtered and search pages](#private-filtered-and-search-pages)
- [Sitemap and robots.txt](#sitemap-and-robotstxt)
- [Store settings](#store-settings)
- [Where to edit what](#where-to-edit-what)
- [In code](#in-code)

## Product pages

- **Title**: "Senja Sofa — Sofas | Furnishop": the product, its most specific category (one with a
  parent first) and the site name with its separator (Settings → SEO). When that passes 60
  characters the category is left out ("Senja Sofa | Furnishop"). Words: `commerce::seo.product_title`.
- **Description**: the product's summary (`excerpt`, else its description) as plain text, cut at a
  word to 155 characters with "…". Without either: the name and brand, the price and the category
  in a sentence ("Mug by Kriya. Rp 1.250.000. Dapur at Furnishop.").
- **Canonical**: the product's address. `?variant=`, `utm_*` and other parameters point to it.
- **Share cards**: `og:type` `product`, the first gallery photo at full size with
  `og:image:width`, `og:image:height` and its alt text (when the product has no share image of its
  own and the site's default would be used), `twitter:card` `summary_large_image`, and
  `product:price:amount`, `product:price:currency`, `product:availability` (`in stock`,
  `out of stock`, `available for order`), `product:condition`, `product:brand`,
  `product:retailer_item_id` (the SKU of a simple product). No price while prices are hidden.
- **Structured data** (in the CMS's one JSON-LD graph, never a second script): the page is an
  `ItemPage` whose `mainEntity` is a `Product` (`@id` the page's address with `#product`):
  `name`, `description`, `image` (up to 10 gallery photos), `sku` and `gtin8/12/13/14` (a numeric
  barcode) for a simple product, `brand`, `category`, and
  - `offers`: an `Offer` (`price`, `priceCurrency`, `availability` `InStock`, `OutOfStock` or
    `BackOrder`, `itemCondition`, `url`, the site's publisher as `seller`, `priceValidUntil` while a
    flash sale runs, `hasMerchantReturnPolicy` with the Returns module on) or, when variants cost
    different amounts, an `AggregateOffer` (`lowPrice`, `highPrice`, `offerCount`). None while
    prices are hidden.
  - `aggregateRating` and up to five newest approved `review`s, only when the product has approved
    reviews.
  - No Product at all when it would have neither offers nor a rating: Google rejects such a node.
  - The breadcrumbs gain the category: Home › Products › Sofas › Senja Sofa.
- **Sold out**: `OutOfStock` in the structured data; the page stays indexed unless the store asks
  otherwise (below), so it keeps its ranking for when stock returns.

## Listing pages

The shop (`/products`), category, brand and tag pages:

- **Title**: the CMS's ("Sofas | Furnishop", "Sofas (page 2) | Furnishop" past the first page).
- **Description**, when the term or listing has none: "Shop 12 Sofas products at Furnishop.
  Including Senja Sofa, Dago Corner Sofa and Laut Sofa." (`commerce::seo.listing`,
  `commerce::seo.shop`, `commerce::seo.including`). A category's own description field is used
  first (Settings → SEO maps it).
- **Share image**: the term's image (category `image`, brand `logo`), else the first product's
  photo.
- **Canonical**: the listing's address, with `?page=` past the first page; sorting, view and other
  parameters point to it.
- **Structured data**: an `ItemList` of the products on the page (position, URL, name;
  `numberOfItems` the whole listing's count) as the `CollectionPage`'s `mainEntity`; the breadcrumbs
  gain the shop page and the parent categories (Home › Products › Living Room › Sofas).

Commerce reads the products from the listing's own query as it loads them (`Seo\ListedProducts`,
filled by `ProductQuery::fromRequest(…)->paginate()`), so the head costs no extra query per card.

## One address per category, brand and tag

The CMS gives a taxonomy's terms a shared page (the taxonomy's route: `/products/category/sofas`,
`/brands/kriya`, `/products/tag/new-arrival`, the store's listings) and, for each collection the
taxonomy is ticked for, a copy listing that collection's entries (`/products/product-categories/sofas`,
`/products/brands/kriya`) plus index pages (`/products/brands`). For the store's category, tag and
brand taxonomies (`commerce.catalog.category_taxonomy`, `tag_taxonomy`, `brand_taxonomy`) Commerce
claims the shared page (`Seo\TermAddresses`, through `Cms::taxonomyUrlUsing()`), so each has one
address:

- every link to a term (`$term->url()`, `Term::url($locale, 'products')`, menus, breadcrumbs, the
  product page's category), its canonical and hreflang links, and the sitemap (once) use the
  shared page;
- the copies answer with a **301** to it, keeping the query string (`?utm_source=…`) but the CMS's
  `page`;
- the index pages go to the taxonomy's shared index page when it has one, else the brands page
  (`/brands`, brands with the Brands module on), else the shop listing.

A taxonomy without a shared page keeps its first collection's page as the one address. Other
taxonomies (a blog's categories) keep all their pages. Turn it off with
`commerce.seo.canonical_term_urls` (`COMMERCE_CANONICAL_TERM_URLS=false`).

## Private, filtered and search pages

| Page | Robots | Also |
| --- | --- | --- |
| Cart, checkout, order, payment, My Account, wishlist, compare | `noindex, nofollow` (meta and `X-Robots-Tag`) | `Cache-Control: private, no-store` |
| A listing with two or more filters (`commerce.catalog.filter_urls.noindex_from`) | `noindex, follow` (meta and header) | canonical to the unfiltered listing |
| A listing with one filter | indexable only for taxonomies in `commerce.catalog.filter_urls.indexable`; otherwise canonical to the listing | |
| Sorted listings (`?sort=`) | indexable | canonical to the listing |
| Search results (`/search`, `/products?q=`) | `noindex` (the CMS's) | |
| A product, with **Hide sold-out products from search engines** on, while sold out | `noindex, follow` | |

A site hidden from search engines (Settings → SEO, `SUNRICE_NOINDEX`) stays `noindex, nofollow`
everywhere; Commerce never loosens it. A staging host's own `X-Robots-Tag` header (set by the web
server) is left alone.

## Sitemap and robots.txt

`/sitemap.xml` is the CMS's: every live product (with `lastmod`), category and brand page, the shop
listing, and the pages of other collections, without drafts and without pages whose SEO card says
**Hide from search engines**. Commerce adds:

- each product's gallery photos as `<image:image>` (up to 20 per product; two queries per 500
  products while the sitemap is built, then kept until content changes);
- the brands page (`/brands`), with the Brands module on.

Commerce leaves out:

- the collection copies of category, brand and tag pages ([one address](#one-address-per-category-brand-and-tag));
- sold-out products while **Hide sold-out products from search engines** is on (their pages say
  `noindex`): products with no variant in stock or on backorder (`commerce_products.in_stock`,
  through `Cms::sitemapEntriesUsing()`). The kept sitemap is built again when a product sells out
  or comes back, and when the setting changes.

Cart, checkout, account, wishlist, compare and order pages are never in it.

`robots.txt` is a file in your app's `public/` folder (the web server serves it before Laravel), so
Commerce doesn't write it. A good one for a store:

```text
User-agent: *
Disallow: /cart
Disallow: /checkout
Disallow: /account
Disallow: /wishlist
Disallow: /compare
Disallow: /order/
Disallow: /commerce/api/

Sitemap: https://example.com/sitemap.xml
```

Don't disallow `/search` or filtered listings: search engines must be able to read their
`noindex` to drop them.

## Store settings

Settings → Store → Catalog → **Search and sharing** (`catalog.*`, permission
`commerce.settings.catalog`):

| Setting | Key | Default |
| --- | --- | --- |
| Product titles in search results | `seo_product_title`: `product_category` ("Product — Category \| Store") or `product` ("Product \| Store") | `product_category` |
| Write descriptions for pages without one | `seo_descriptions` | on |
| Hide sold-out products from search engines | `seo_noindex_out_of_stock` | off |

## Where to edit what

| What | Where |
| --- | --- |
| One product's title, description, share image, noindex, canonical | The product's **Search and sharing** card (per language, with drafts) |
| A category's or brand's | The term's **Search and sharing** card; its description and image fields fill in otherwise (Settings → SEO → fields) |
| The shop listing's | Its listing page's **Search and sharing** card |
| Site name, separator, default description and share image, X account, the organization in structured data, hiding the whole site | Settings → Site and Settings → SEO (the CMS) |
| Product title pattern, written descriptions, sold-out noindex | Settings → Store → Catalog → Search and sharing |
| Words of written titles and descriptions | `lang/vendor/commerce/{locale}/seo.php` |
| The default share image of the whole site | Settings → SEO → share image: 1200×630 px works everywhere |

## In code

- `Seo\StoreSeo::describe($text)`: a description for a page of your own route (the brands and flash
  sale pages use it), printed when the page has none of its own.
- `Seo\ProductSchema` (`node($view, $url, $description)`, `meta($view)`, `terms($view)`,
  `images($view)`): what the product page uses, for your own templates or feeds.
  `ProductView::structuredData()` returns the Product with `@context`, on its own.
- `partials.structured-data` prints nothing while `commerce.seo.enabled` is on (the Product is in the
  CMS's graph); templates that include it keep working.
- Add or change nodes and tags with the CMS's hooks in your service provider: see the CMS's
  [SEO from plugins](https://github.com/Digital-Citra-Kreatif/sunrice/blob/main/packages/cms/docs/site.md#seo-from-plugins).
  Your hooks run after Commerce's when registered later.
