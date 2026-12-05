# Listing pagination

How product listings go past their first page: **infinite scroll** (the default), a **Load more**
button, or **numbered pages**. One setting for the store, overridable per listing in PHP or in a
template. Since 0.6.24.

## Contents

- [What shoppers see](#what-shoppers-see)
- [Which listings](#which-listings)
- [Choosing the mode](#choosing-the-mode)
  - [Config](#config)
  - [Per listing in PHP](#per-listing-in-php)
  - [Per template](#per-template)
  - [Per request](#per-request)
  - [On part of a page](#on-part-of-a-page)
- [How it works](#how-it-works)
- [SEO](#seo)
- [Back button, reload and shared links](#back-button-reload-and-shared-links)
- [Accessibility](#accessibility)
- [Events](#events)
- [Theming](#theming)
- [Theme templates that override the products partial](#theme-templates-that-override-the-products-partial)
- [Caveats](#caveats)
- [Other paginated pages](#other-paginated-pages)

## What shoppers see

| Mode | Config value | Behaviour |
| --- | --- | --- |
| Infinite scroll | `infinite` (default) | The next page's products load by themselves when the shopper is about 600px from the end of the grid. After `infinite_max_auto_pages` pages (default 3) a **Load more products** button takes over, so the footer can be reached. |
| Load more | `load_more` | A **Load more products** button under the grid, with "Showing 24 of 48 products" above it. Each press appends the next page. |
| Numbered pages | `pages` | The page links (Previous · 1 2 3 · Next), as before 0.6.24. With live filters on, a page loads in place. |

In the first two modes the listing's count ("Showing 1–24 of 48 products", `.commerce-products__count`)
grows as pages are added, the address bar follows (`?page=2`, then `?page=3`, with the filters and
sort kept), and a small spinner shows while a page loads. If a page fails to load, the shopper sees
"Couldn't load more products." with a **Try again** button. The last page ends it: no button, and
the progress reads "Showing 48 of 48 products".

## Which listings

The product grid of `<x-commerce::products>` when it paginates (`paginate` is on, the default), so:
the shop page and search results (`?q=`), category, brand and tag pages, other product collection
listings, and any template that places a paginated `<x-commerce::products>` or includes
`partials.listing`.

Not affected:

- fixed product blocks (`:paginate="false"`: home page sections, related products, cross-sells);
- the listing's **table view** (`?view=table`), which keeps numbered pages;
- the flash sale page and the wishlist, which show all their products on one page;
- the cart, My Account → Orders and Quotes, and the reviews page: see
  [Other paginated pages](#other-paginated-pages).

## Choosing the mode

The first answer wins:

1. the template's own choice: `<x-commerce::products pagination="…">`, or `pagination` passed to
   `partials.listing`;
2. the request attribute `commerce.listing_pagination`;
3. resolvers registered with `Commerce::listingPagination()`, the latest registered first; a resolver
   returning `null` passes;
4. config `commerce.storefront.listing_pagination`;
5. `infinite`.

Values are `infinite`, `load_more` and `pages`. Commerce also accepts `load-more`, `numbered` and
`scroll` (and `false` in config for `pages`); anything else counts as not set.

### Config

```php
// config/commerce.php
'storefront' => [
    'listing_pagination' => env('COMMERCE_LISTING_PAGINATION', 'infinite'), // 'infinite', 'load_more' or 'pages'
    'infinite_max_auto_pages' => (int) env('COMMERCE_INFINITE_MAX_AUTO_PAGES', 3), // 0: no limit
],
```

```dotenv
COMMERCE_LISTING_PAGINATION=load_more
```

A store with a published `config/commerce.php` that lacks these keys gets the defaults (`infinite`, 3).
Run `php artisan config:cache` after changing `.env` on a server with cached config.

A theme's service provider can set its own default:

```php
public function boot(): void
{
    config(['commerce.storefront.listing_pagination' => 'load_more']);
}
```

### Per listing in PHP

`Commerce::listingPagination()` takes a closure that gets a `Sunrice\Commerce\Storefront\Listing`
and returns a mode or `null`. Register it in a service provider's `boot()`:

```php
use Sunrice\Commerce\Facades\Commerce;
use Sunrice\Commerce\Storefront\Listing;

// Search results as numbered pages, everything else as configured.
Commerce::listingPagination(fn (Listing $listing) => $listing->isSearch() ? 'pages' : null);

// Load more on brand pages and on one category.
Commerce::listingPagination(function (Listing $listing): ?string {
    if ($listing->isBrand()) {
        return 'load_more';
    }

    return $listing->isCategory() && $listing->term?->slug === 'sale' ? 'load_more' : null;
});
```

What a `Listing` tells:

| Property or method | |
| --- | --- |
| `type` | `shop`, `category`, `brand`, `tag`, `search`, `collection` (another product collection's listing) or `products` (a paginated grid elsewhere) — the `Listing::SHOP` … constants |
| `isSearch()`, `isShop()`, `isCategory()`, `isBrand()`, `isTag()`, `is(...$types)` | Shortcuts for `type` |
| `search` | What was searched (`?q=`), or `null` |
| `term` | The category, brand or tag page's `TermTranslation`, or `null` |
| `collection` | The collection handle of a listing page, or `null` |
| `query` | The listing's `Catalog\ProductQuery` |

The kind is read from the CMS page being shown (`Sunrice\Cms\Site\Page::current()`); `?q=` makes any
listing a search. A template can name it with `listing="category"` on `<x-commerce::products>`
(or `listingType` passed to `partials.listing`).

The resolver runs while the page renders, so the answer is part of the HTML the whole-page cache
keeps: decide from the listing, not from the visitor.

### Per template

```blade
{{-- One grid with a Load more button, whatever the store's default. --}}
<x-commerce::products :query="$query" :limit="12" pagination="load_more" />

{{-- A listing (filters, sort, grid) with numbered pages. --}}
@include(\Sunrice\Commerce\Storefront\Layout::view('partials.listing'), [
    'query' => $query,
    'without' => 'brand',
    'pagination' => 'pages',
])
```

### Per request

A middleware or controller can choose for the current request, before the page renders:

```php
use Sunrice\Commerce\Storefront\ListingPagination;

$request->attributes->set(ListingPagination::ATTRIBUTE, 'pages'); // 'commerce.listing_pagination'
```

In code, `app(ListingPagination::class)->resolve($listing, $explicit)` gives the mode the same way
Commerce does; `ListingPagination::configured()` gives the store default and
`ListingPagination::maxAutoPages()` the automatic page limit.

### On part of a page

`data-commerce-disable="listing-pagination"` on `<html>`, `<body>` or any element around a listing
turns the enhancement off there: `commerce.js` hides the pager and the numbered links show. This
is a script-side switch (the server still renders the pager markup); to render none, choose
`pages` in config, PHP or the template.

## How it works

Progressive enhancement, with the numbered pages underneath:

1. **The server renders a real page.** Every mode renders the grid for `?page=N` and the numbered
   page links (`<nav class="commerce-pagination" data-commerce-pages>`). For `infinite` and
   `load_more`, `partials.listing-pager` adds the pager after them: a **Load more products** link to
   the next page (`<a href="?page=2" rel="next">`), the progress line, the loading and error
   states (hidden) and a live region; past page 1 it adds a **Show previous products** link to the
   page before (`rel="prev"`) above the grid.
2. **CSS shows the pager instead of the numbers** while scripting is on
   (`@media (scripting: enabled)`), so nothing moves when `commerce.js` arrives. Without scripting,
   both show. If `commerce.js` fails to load, the Load more link still works as a link to page 2.
3. **`commerce.js` loads pages in place.** It fetches the next page's address with
   `&fragment=products` and appends its cards to the grid.
   - Infinite scroll uses an `IntersectionObserver` on the pager with a 600px margin, so the next
     page is requested before the shopper reaches the end. After `infinite_max_auto_pages`
     automatic pages it stops and shows the button; a press on the button loads one more page,
     and scrolling on loads nothing more.
   - A page is requested once: a second press, or a scroll while it loads, waits for the same
     request. Products already in the grid are not added again (matched by
     `data-commerce-card-key`, else by the card's first link path), so a catalog change between
     requests doesn't duplicate a card.
   - At the last page, the observer stops and the button goes.
   - A failed request (network, timeout after 15 seconds, any non-200 answer such as the 404 past
     the last page) shows the error with **Try again**; infinite scroll waits for it.
   - When the shopper changes filters or the sort (live filters), the request on its way is aborted
     and the new results get their own pager.
4. **`?fragment=products`** is handled by `Http\Middleware\ListingFragment` on the site's pages: it
   takes the parameter off the request (so the page renders exactly as `?page=N`, and the
   whole-page cache keeps and serves it under that address), then cuts the response down to what
   `partials.listing-pager` marks with `<!--commerce:listing-page-->` … `<!--/commerce:listing-page-->`:
   the count, the grid, the page links and the pager, about a third of the full page. The answer
   carries `X-Commerce-Fragment: products` and `X-Robots-Tag: noindex, follow`. A page without the
   marks is sent whole, and `commerce.js` reads that too.
5. **Images in new cards** are the same markup as on the first page: `loading="lazy"`, `width` and
   `height` (and `srcset` where the theme's card has it), so they load as they come near and don't
   shift the layout.

## SEO

- Crawlers get plain pages. Every `?page=N` is a normal, server-rendered page with its products and
  the numbered links; the Load more and Show previous links are ordinary `<a href>`s with
  `rel="next"` / `rel="prev"`. Links stay in the HTML even while CSS hides the numbers.
- `?fragment=products` answers are `noindex` and are never linked; the page's own links never carry
  the parameter.
- The address shoppers see while scrolling (`?page=3`) is a real page, so sharing or bookmarking it
  lands on the products they were looking at.
- Each `?page=N` keeps its own canonical (the listing's address with `?page=` past the first page),
  title ("Sofas (page 2) | Store") and `ItemList` of the products on that page, from Commerce's SEO
  defaults ([seo.md](seo.md#listing-pages)); listing pagination doesn't change the `<head>`. Filtered
  addresses keep their usual `noindex` rules ([seo.md](seo.md#private-filtered-and-search-pages),
  [catalog.md](catalog.md#filter-addresses)).

## Back button, reload and shared links

- **Back to the listing from a product.** Browsers with the back/forward cache restore the page as
  it was. Otherwise, the address is the deepest page loaded (`?page=3`): the page renders it, and
  `commerce.js` loads pages 1 and 2 again above it and scrolls to the product the shopper was
  looking at. It remembers this per listing and filters, for the browser tab (`sessionStorage`, key
  `commerce-pager:<path>?<filters>`), saved after each page and when leaving the page.
- **Reload** does the same.
- **A shared or bookmarked `?page=3`** (a plain visit, not Back) shows page 3 with **Show previous
  products** above it, which loads page 2 in place, then page 1, keeping the screen still.
- With live filters, Back between filter states reloads that state's page (the earlier pages are
  not reloaded in that case; Show previous products offers them).
- The address always moves with `history.replaceState`, so loading pages never adds history
  entries: Back leaves the listing.

## Accessibility

- Each load is announced in the pager's live region (`role="status"`, `aria-live="polite"`):
  "Loaded 12 more products. Showing 24 of 48 products". Restoring pages after Back is not announced.
- **Load more** moves focus to the first new product's link (without scrolling), so keyboard and
  screen-reader users continue where the new products start. Infinite scroll never moves focus.
- The grid has `aria-busy="true"` while a page loads.
- Infinite scroll stops after `infinite_max_auto_pages` pages, so tabbing through the products
  reaches the button and then the footer. Set `infinite_max_auto_pages` to `0` only on stores
  without important footer content.
- The spinner slows down with `prefers-reduced-motion`; new cards fade in only without it.
- The buttons are real links and buttons with visible text (44px tap targets with Commerce's
  button styles).

## Events

| Event | Sent on | `detail` | When |
| --- | --- | --- | --- |
| `commerce:listing-page-loaded` | `.commerce-products`, bubbles | `page`, `count` (products added), `url` (the page's address), `mode`, `direction` (`next` or `previous`), `trigger` (`auto`, `button` or `restore`) | After a page's products are added |
| `commerce:cards-added` | `.commerce-products`, bubbles | `cards` (the new elements), `page`, `direction` | Just before `commerce:listing-page-loaded`, for scripts that enhance cards |

```js
// Analytics: a virtual page view per loaded page.
document.addEventListener('commerce:listing-page-loaded', (event) => {
    if (event.detail.trigger === 'restore') return;
    window.gtag?.('event', 'page_view', { page_location: event.detail.url });
});

// A theme script that sets up each card (prefer delegated handlers, which need nothing).
document.addEventListener('commerce:cards-added', (event) => {
    event.detail.cards.forEach((card) => setUpMyCard(card));
});
```

Commerce's own card behaviour (wishlist and compare buttons, add to cart, voucher badges) uses
delegated handlers and works on added cards as is. Prefer `document.addEventListener('click', …)`
with `event.target.closest(…)` in theme scripts too.

## Theming

Markup is `partials.listing-pager`; copy it to `resources/views/commerce/partials/listing-pager.blade.php`
to change it ([templates.md](templates.md#publishing-templates); `php artisan commerce:overrides` flags
the copy when Commerce changes the original). Classes:

| Class | |
| --- | --- |
| `.commerce-pager` | The pager under the grid; `--infinite` or `--load-more` |
| `.commerce-pager--previous` | The Show previous products block above the grid |
| `.commerce-pager__progress` | "Showing 24 of 48 products" (shown above the button) |
| `.commerce-pager__button`, `.commerce-pager__more` | The Load more link (`commerce-button commerce-button--secondary`) |
| `.commerce-pager__loading`, `.commerce-pager__spinner` | The loading line and its spinner |
| `.commerce-pager__error`, `.commerce-pager__retry` | The error line and Try again |
| `.commerce-card--appended` | Added cards (a short fade in) |

State attributes on `[data-commerce-pager]`: `data-commerce-pager-auto` while infinite scroll loads by
itself (the button is `visibility: hidden` meanwhile, keeping its space), `data-commerce-pager-done`
at the last page; `[hidden]` on everything `commerce.js` shows and hides; `aria-busy` on the grid.

Tokens:

| Token | Default | |
| --- | --- | --- |
| `--commerce-pager-margin` | `40px 0 0` | Space above the pager |
| `--commerce-pager-gap` | `12px` | Between progress, button and states |
| `--commerce-pager-min-height` | `96px` | Reserved height, so the page doesn't jump between button, spinner and error |
| `--commerce-pager-previous-margin` | `0 0 24px` | Around Show previous products |
| `--commerce-pager-button-width` | `220px` | The button's minimum width |
| `--commerce-pager-progress-color` | `--commerce-muted` | The progress line |
| `--commerce-pager-spinner-color`, `--commerce-pager-spinner-track` | `--commerce-fg`, `--commerce-line` | The spinner |
| `--commerce-pager-error-color` | `--commerce-fg` | The error line |
| `--commerce-pager-card-in` | a 0.3s fade | The added cards' animation; `none` to turn it off |

Hooks `commerce.js` reads (keep them in an override): `data-commerce-pager` (the mode) with its
`data-page`, `data-last-page`, `data-per-page`, `data-total`, `data-url`, `data-next-url`,
`data-previous-url`, `data-auto-pages` and `data-label-*` (the translated texts, with `:shown`,
`:range` and `:count` placeholders); `data-commerce-pager-more`, `-progress`, `-loading`, `-error`,
`-retry`, `-status`, `data-commerce-pager-previous` and `-previous-link`; the grid's
`data-commerce-products-grid` (else the first `.commerce-grid` in `.commerce-products`); the count,
`data-commerce-products-count` or `.commerce-products__count`, anywhere in the listing's results;
and `data-commerce-pages` on the numbered links. Texts are in `commerce::storefront.listing`
(`load_more`, `load_previous`, `loading_more`, `load_failed`, `retry`, `progress`, `loaded`,
`loaded_previous`).

## Theme templates that override the products partial

A theme's own `partials.products` keeps working: it shows numbered pages until it includes the
pager. To get infinite scroll and Load more, include the partial twice and mark the grid:

```blade
@if ($paginate)
    @include($L::view('partials.listing-pager'), ['position' => 'start'])
@endif
<div class="my-grid" data-commerce-products-grid>
    @foreach ($products as $entry)
        @include($L::view('partials.product-card'), ['entry' => $entry])
    @endforeach
</div>
@if ($paginate)
    {{-- The numbered links and the pager (replaces your own <nav class="commerce-pagination">). --}}
    @include($L::view('partials.listing-pager'), ['position' => 'end'])
@endif
```

`$pagination` (the mode) is set by `<x-commerce::products>`; both includes must sit inside the
`.commerce-products` element. A count elsewhere in the listing (a toolbar) is kept up to date when it
has the `commerce-products__count` class or `data-commerce-products-count`.

## Caveats

- **Footer reach.** Infinite scroll without a limit makes the footer hard to reach; keep
  `infinite_max_auto_pages` above 0 unless the footer holds nothing shoppers need.
- **Very long listings.** Each page adds its cards to the page; after many pages the page gets
  heavy on slow phones. The automatic limit and the button keep this in the shopper's hands.
- **Scroll position on Back** depends on `sessionStorage` (off in some private modes): without it,
  Back shows the deepest page with Show previous products.
- **Live filters off** (`live_filters` = `false`): pages still load in place; a filter or sort change
  is a normal page load, starting at page 1.
- **Custom grids** that aren't direct product cards (a banner tile inside the grid) are added as they
  come from the page; give such tiles a `data-commerce-card-key` if the same tile repeats on every
  page and should appear once.
- **Disabling the script entirely** (a theme that doesn't load `commerce.js`): the pager's links work
  as plain page links; set `pages` to show the numbered links instead.

## Other paginated pages

These keep numbered pages (`partials.pagination`) and aren't affected by this setting:

| Page | Paging |
| --- | --- |
| Cart page lines | Numbered pages of lines (`partials.cart`, `cart.items`), for very large carts |
| My Account → Orders, Quotes | Numbered pages (`account.orders`, `account.quotes`), filters kept |
| Reviews page `reviews/{product}` | Numbered pages, 10 a page; the All reviews dialog has Previous and Next ([theming.md](theming.md#all-reviews-dialog)) |
