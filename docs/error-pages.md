# Error pages

Commerce gives every store designed error pages for the storefront: a missing page, an expired form, too many
tries, a crash or maintenance each get a friendly page in the store's language instead of Laravel's plain
"404 | Not Found".

| Status | When | Page | What it shows |
|---|---|---|---|
| 403 | `abort(403)`, a refused policy | In the store layout | "This page is private", Shop all, Home, Go back |
| 404 | An unknown address, a product or page that doesn't exist, `abort(404)`, a model not found | In the store layout | "We can't find that page", a product search box, Shop all, Home, up to 6 of the menu's main categories |
| 419 | A form sent with an expired CSRF token (the page was open too long) | In the store layout | "Your session expired", Try again (back to the page the form was on, for a fresh token), Home |
| 429 | A rate limit (`throttle`, `ThrottleRequestsException`) | In the store layout | "Too many tries", "Please wait N seconds…" from `Retry-After`, Try again, Home |
| 500 | Any uncaught exception (with `APP_DEBUG=false`) | Self-contained | "Something went wrong on our side", Home, the store's WhatsApp, phone and email |
| 503 | `php artisan down`, `abort(503)` | Self-contained | "We'll be right back", the store's contact details, reloads itself |

Every one answers with its real status code, `X-Robots-Tag: noindex`, `<meta name="robots" content="noindex">`,
`Cache-Control: no-store, private`, no canonical or hreflang links, and is never kept by the whole-page cache
(the CMS keeps only plain 200 pages). English and Indonesian copy ships in `commerce::storefront.errors.*`.

## Which requests get them

Only storefront pages. These keep their own answers:

- **JSON requests** (`Accept: application/json`, `fetch` with `X-Requested-With`): Laravel's JSON error, so
  `commerce.js`, the cart and checkout scripts see `{"message": …}` as before.
- **The admin panel** (`/admin` or your panel path): the panel's own Error page.
- **The store's API and webhooks** (`commerce/api/…`, `commerce/webhooks/…`) and anything under `api/`.
- **A 500 while `APP_DEBUG=true`**: Laravel's page with the stack trace, so developers still see the error.
- **Other statuses** (400, 401, 405…): Laravel's default.

## Full layout and self-contained pages

403, 404, 419 and 429 extend the store layout (`commerce.storefront.layout`, the theme's header and footer), so
the shopper can carry on browsing. If the layout itself fails while rendering one (the database went away
halfway), the same status is answered with the self-contained page instead.

500 and 503 are **self-contained**: one HTML file with a small inline `<style>` (with the CSP nonce when there
is one), no layout, no theme CSS or JavaScript, no session, no database query and no view composer, so they
still show when the database, the session store or a theme partial is what failed. They read:

- the store's name, email, phone and WhatsApp link from a copy in the cache (`ErrorPages::STORE_KEY`), which
  every 403/404/419/429 page refreshes and Settings → Store clears on save;
- with nothing cached (or the cache down too): `config('app.name')` and no contact block.

## Maintenance mode

`php artisan down` works out of the box: while the app is down every storefront request gets the 503 page.
To serve it without booting Laravel at all, pre-render it:

```bash
php artisan down --render="commerce::storefront.errors.503" --retry=60 --secret="let-me-in"
# A theme's own copy:  --render="commerce.errors.503"
php artisan up
```

Rendered from the command line, the page reads the store's details from the settings, uses the main language
and reloads itself after `--retry` seconds (15–300, default 60). Open `/let-me-in` once to browse the store
while it is down.

## Configuration

```php
// config/commerce.php
'storefront' => [
    'error_pages' => [
        'enabled' => env('COMMERCE_ERROR_PAGES', true), // false: Laravel's own pages everywhere
        'categories' => 6,                              // menu categories on the 404 page; 0 for none
    ],
],
```

An app's own `resources/views/errors/404.blade.php` (Laravel's convention, any path in `view.paths`, also
`errors/4xx`) still wins over Commerce's page for that status.

## Restyle or replace them (themes)

The pages are store views resolved with `Layout::view()`, so the override ladder of [Theming](theming.md#the-override-ladder)
applies. Copy only what you change into the app or the theme's view path:

| View | Used for |
|---|---|
| `commerce/errors/404.blade.php` (also `403`, `419`, `429`) | The whole page in the layout. Each extends `Layout::name()` and includes `errors.page`. |
| `commerce/errors/page.blade.php` | The shared body of 403/404/419/429: code, title, text, search box, actions, categories. |
| `commerce/errors/500.blade.php`, `503.blade.php` | The self-contained pages. Each includes `errors.minimal`. |
| `commerce/errors/minimal.blade.php` | The self-contained page's HTML and inline style (also the fallback when the layout fails). |

Each view gets `$error` from `Storefront\ErrorPages::data()`, and computes it itself when rendered without one
(`@php($error ??= \Sunrice\Commerce\Storefront\ErrorPages::data(404))`):

| Key | Value |
|---|---|
| `status` | The status code. |
| `title`, `message` | The translated heading and line (`commerce::storefront.errors.{status}.title` / `.text`). |
| `home_url` | The home page in the current language. |
| `shop_url`, `search_url` | The shop's listing page (the search box sends `?q=` there); `null` on 500/503. |
| `back_url` | The page the visitor came from on this site (403, 419, 429), else `null`. |
| `retry_after` | Seconds from the `Retry-After` header (429, 503), else `null`. |
| `categories` | 404 only: `[['label' => 'Living', 'url' => …], …]`, the mega menu's top items (cached), without a theme's "Shop all" item. |
| `store` | `['name' => …, 'email' => …, 'phone' => …, 'whatsapp' => 'https://wa.me/62…']` (nulls when unknown). |

A theme's 500/503 copy must stay self-contained: no `@extends`, no components, no `asset()` files that need
the database, no `auth()`/`session()` calls. Static files are fine (a self-hosted font from `public/`):

```blade
{{-- resources/views/commerce/errors/minimal.blade.php in a theme --}}
@php($store = $error['store'])
<!DOCTYPE html>
<html lang="{{ app()->getLocale() }}">
<head>
    <meta name="robots" content="noindex">
    <title>{{ $error['title'] }} | {{ $store['name'] }}</title>
    <style nonce="{{ \Sunrice\Commerce\Storefront\ErrorPages::nonce() }}">
        @font-face { font-family: Inter; src: url("/vendor/my-theme/fonts/inter.woff2") format("woff2"); }
        body { font-family: Inter, system-ui, sans-serif; }
    </style>
</head>
<body>…</body>
</html>
```

CSS classes on the layout pages (restyle in the theme's stylesheet): `.commerce-error` (with
`.commerce-error--{status}` and `data-commerce-error="{status}"`), `__code`, `__title`, `__text`, `__wait`,
`__search` (a `.commerce-search` form), `__actions` (`.commerce-button`s), `__categories`, `__label` and the
`.commerce-chips` / `.commerce-chip` list.

## PHP API

`Sunrice\Commerce\Storefront\ErrorPages` (`@api`):

| Method | Does |
|---|---|
| `render(Throwable, Request): ?Response` | The store's page for an exception, or `null` to leave it to Laravel (registered as a `renderable` on Laravel's exception handler). |
| `status(Throwable): ?int` | The status a store page is shown for. |
| `storefront(Request): bool` | Whether the request gets store pages (not JSON, panel, API or webhooks). |
| `data(int $status, ?Throwable, ?bool $live)` | The view data above; `live: false` reads only config and the cache. |
| `store(bool $live)`, `forgetStore()` | The kept store details. |
| `categories()`, `shopUrl()`, `homeUrl()`, `backUrl()`, `nonce()` | The pieces `data()` uses. |

The request attribute `commerce.error_page` holds the status while one is rendered; `Seo\StoreSeo` reads it to
drop the canonical and hreflang links and keep only the site's own structured data.
