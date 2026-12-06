# Storefront performance

What Commerce does so a store's pages load fast on a phone, and the budget a theme should keep. The
starter themes' `docs/performance.md` (sunrice-commerce-starter) has the full checklist (fonts,
icons, images, server); this page is about the HTML Commerce renders.

## Contents

- [The HTML budget](#the-html-budget)
- [Compact HTML](#compact-html)
- [Deferred sections](#deferred-sections)
- [Product photos' alt text](#product-photos-alt-text)

## The HTML budget

Keep each page's HTML under **about 13 KB compressed** (brotli or gzip as the server sends it):

```bash
curl -s -H 'Accept-Encoding: gzip' https://shop.example/products/some-product | wc -c
```

Lighthouse's mobile test (and a real phone on a new connection) receives about 14.6 KB in the first
network round trip (10 TCP segments), headers and cookies included. A document larger than that
costs a whole extra round trip before the browser even sees the stylesheet: on Furnishop the product
page went from 99–100 to 97 when its HTML grew past it. A long description, many variants or a big
menu can push a page over, so leave headroom: the product page with the most variants and the
longest description is the one to measure.

Where the bytes go on a product page, and what to do:

| Part | What to do |
| --- | --- |
| Reviews, related products, upsells (below the fold) | Wrap them in `<x-commerce::deferred>` ([below](#deferred-sections)); the product page does since 0.6.36 |
| Description, specifications, price, the buy form | Keep them in the HTML: shoppers and search engines need them first |
| Inline `<style>`/`<script>` | Move them into the theme's CSS/JS files (cached across pages) |
| Template indentation | Strip it on the way out (Furnishop's `CompactHtml` middleware) |
| Utility classes repeated on every page (header, footer) | Give the element one class and set the styles in the theme's CSS |
| The JSON data attributes (`data-commerce-picker`, the buy bar's images) | Commerce writes them without escaped slashes and without entries that repeat the default |


## Compact HTML

Storefront pages are sent (and kept by the whole-page cache) smaller, rendered the same: `Http\Middleware\CompactHtml`
is the last middleware of the `web` group. It drops the templates' indentation, makes whitespace between a tag's
attributes one space, writes JSON in data attributes with plain quotes (`data-x='{"a":1}'` instead of
`data-x="{&quot;a&quot;:1}"`) and, in the `<body>`, drops the site's own scheme and host from `href`, `src`,
`srcset`, `action` and `poster` (`https://shop.test/cart` → `/cart`). Data attributes keep full addresses (scripts
share or copy them), and `<pre>`, `<textarea>`, `<script>`, `<style>` and the `<head>` (canonical, share tags) are
left as written. Only GET pages with status 200 and an HTML body are touched, never the admin. On a product page
this is ~0.3–0.5 KB compressed.

```php
// config/commerce.php — off: pages are sent as the templates print them.
'storefront' => ['compact_html' => env('COMMERCE_COMPACT_HTML', true)],
```

`CompactHtml::compact($html, 'https://shop.test')` is the same as a function, for HTML you send another way.

## Deferred sections

`<x-commerce::deferred name="…">` (since 0.6.36, pattern `deferred-sections`,
`commerce.storefront.deferred_sections`) leaves its slot out of the page's first HTML. The page has
an empty placeholder instead:

```html
<div class="commerce-deferred" data-commerce-deferred="reviews"
     data-commerce-deferred-url="https://shop.example/products/mug?deferred=1" id="reviews" aria-busy="true"></div>
```

`commerce.js` fetches `data-commerce-deferred-url` once, when any placeholder comes within ~1000px
of the screen (or at once when the address's `#hash` is a placeholder's `id`, e.g. `#reviews`), and
swaps every placeholder for its part. On `?deferred=1` the page renders each deferred part between
`<!--commerce:deferred:NAME-->` and `<!--/commerce:deferred-->`, and
`Http\Middleware\DeferredSections` answers with only those (`X-Robots-Tag: noindex, nofollow`). The
whole-page cache keeps that answer apart (`deferred` is one of its query parameters).

```blade
{{-- the product page --}}
<x-commerce::deferred name="reviews" id="reviews">
    <x-commerce::reviews :entry="$entry" />
</x-commerce::deferred>

<x-commerce::deferred name="recommendations">
    @include(\Sunrice\Commerce\Storefront\Layout::view('product.upsells'))
    @include(\Sunrice\Commerce\Storefront\Layout::view('product.related'))
</x-commerce::deferred>
```

- **In place instead:** when the pattern is off (`'deferred_sections' => false`), when the component
  has `data-commerce-disable="deferred-sections"`, and when the visitor just sent a form (the session
  holds errors, old input or a message: a review that failed validation shows its errors). An empty
  slot (no related products) renders nothing at all.
- **What not to defer:** anything search engines must read in the first HTML (title, description,
  specifications, prices) or anything above the fold. Reviews stay in the Product structured data
  (rating and the newest reviews), so rich results don't depend on the deferred list.
- **Scripts:** the part's `<script>` tags run when it's placed. Commerce sets up the part's
  dialogs and the All reviews link, then fires `commerce:deferred` on `document` (`detail.name`,
  `detail.nodes`); a theme script that sets up its own widgets in a part listens for it. Delegated
  handlers (wishlist and compare buttons, card swatches) need nothing.
- **Without JavaScript** the deferred parts don't show; the All reviews page (`reviews/{product}`)
  stays linked from the product's rating.

## Product photos' alt text

The gallery, the lightbox and the share image (`og:image:alt`) use `Catalog\ProductImageAlt`
(since 0.6.36): a photo's own alt text (Media library → alt, in the page's language) when it says
something; when it is empty or generic (the file name, `IMG_1234`, or only the product's category or
brand name) the product's title and the variant the photo shows ("Senja Sofa — Sage Linen"), else
its place ("Senja Sofa, image 2 of 4"); the first photo is the title alone. Product cards leave the
photo's alt empty (`alt=""`): the card's link is named by the title right below it, and naming the
photo too made screen readers say the name twice.
