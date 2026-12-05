<?php

declare(strict_types=1);

namespace Sunrice\Commerce\Storefront;

use Illuminate\Auth\AuthenticationException;
use Illuminate\Contracts\Debug\ExceptionHandler;
use Illuminate\Contracts\Support\Responsable;
use Illuminate\Foundation\Exceptions\Handler;
use Illuminate\Http\Exceptions\HttpResponseException;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\ViewErrorBag;
use Illuminate\Validation\ValidationException;
use Sunrice\Admin\Panel;
use Sunrice\Cms\Models\Collection;
use Sunrice\Cms\Settings\SiteSettings;
use Sunrice\Cms\Support\Locales;
use Sunrice\Commerce\Settings\StoreSettings;
use Symfony\Component\HttpFoundation\Response;
use Symfony\Component\HttpKernel\Exception\HttpExceptionInterface;
use Throwable;

/**
 * The store's error pages (docs/error-pages.md): 403, 404, 419 and 429 in
 * the store's layout, 500 and 503 as self-contained pages that read no
 * database, session or view composer (only the cache, with safe
 * fallbacks), so they still show while the thing that failed is down.
 *
 * Only storefront pages: the admin panel (its own Error page), JSON and
 * API requests (commerce/api, commerce/webhooks, api/…) keep their own
 * answers, a 500 with APP_DEBUG keeps the framework's page with the stack
 * trace, and an app's own resources/views/errors/{status}.blade.php
 * (Laravel's convention, any view path) still wins.
 *
 * Views: Layout::view('errors.{status}'), so a theme overrides one with
 * resources/views/commerce/errors/404.blade.php. Each gets `$error`
 * (data()), works without it too (`php artisan down
 * --render="commerce::storefront.errors.503"` renders it with no request).
 *
 * @api
 */
final class ErrorPages
{
    /** The statuses with a store page. */
    public const STATUSES = [403, 404, 419, 429, 500, 503];

    /** The statuses whose page reads nothing that could fail again. */
    public const SELF_CONTAINED = [500, 503];

    /** Request attribute: the status of the error page being shown. */
    public const ATTRIBUTE = 'commerce.error_page';

    /** Cache key of the store's name and contact details (store()). */
    public const STORE_KEY = 'commerce:error-pages:store';

    public static function register(): void
    {
        app()->afterResolving(ExceptionHandler::class, function (mixed $handler): void {
            if ($handler instanceof Handler) {
                $handler->renderable(fn (Throwable $e, Request $request): ?Response => self::render($e, $request));
            }
        });
    }

    public static function enabled(): bool
    {
        return filter_var(config('commerce.storefront.error_pages.enabled', true), FILTER_VALIDATE_BOOL);
    }

    /** The store's page for this error, or null to leave it to the framework (or the panel). */
    public static function render(Throwable $e, Request $request): ?Response
    {
        $status = self::status($e);
        if ($status === null || ! self::enabled() || ! self::storefront($request) || self::appHasOwn($status)) {
            return null;
        }
        $request->attributes->set(self::ATTRIBUTE, $status);
        $request->attributes->set('commerce.noindex', true);
        $headers = [
            ...($e instanceof HttpExceptionInterface ? $e->getHeaders() : []),
            'Cache-Control' => 'no-store, private',
            'X-Robots-Tag' => 'noindex',
        ];
        $data = ['errors' => new ViewErrorBag, 'exception' => $e];
        $data['error'] = self::data($status, $e);

        try {
            return response()->view(Layout::view('errors.'.$status), $data, $status, $headers);
        } catch (Throwable $failed) {
            if (in_array($status, self::SELF_CONTAINED, true)) {
                report($failed);

                return null;
            }
        }

        // The layout failed (the database went away mid-page…): the self-contained page with the same status.
        try {
            return response()->view(Layout::view('errors.minimal'), ['error' => self::data($status, $e, live: false)], $status, $headers);
        } catch (Throwable) {
            return null;
        }
    }

    /** The status a store page is shown for, or null. */
    public static function status(Throwable $e): ?int
    {
        if ($e instanceof HttpExceptionInterface) {
            $status = $e->getStatusCode();

            return in_array($status, self::STATUSES, true) ? $status : null;
        }
        // The framework's redirects (to sign in, back with errors) and responses of their own.
        if ($e instanceof AuthenticationException || $e instanceof ValidationException || $e instanceof HttpResponseException || $e instanceof Responsable) {
            return null;
        }

        return config('app.debug') === true ? null : 500;
    }

    /** A storefront page: not JSON, not the panel, not the store's API or webhooks. */
    public static function storefront(Request $request): bool
    {
        if ($request->expectsJson()) {
            return false;
        }
        $prefixes = ['api', (string) config('commerce.storefront.paths.api', 'commerce/api'), (string) config('commerce.storefront.paths.webhooks', 'commerce/webhooks')];
        try {
            if (app()->bound(Panel::class)) {
                $prefixes[] = app(Panel::class)->getPath();
            }
        } catch (Throwable) {
            $prefixes[] = 'admin';
        }
        foreach (array_filter(array_map(fn (string $path): string => trim($path, '/'), $prefixes)) as $path) {
            if ($request->is($path) || $request->is($path.'/*')) {
                return false;
            }
        }

        return true;
    }

    /** The app has its own errors/{status} (or errors/4xx) view, Laravel's convention: that one wins. */
    public static function appHasOwn(int $status): bool
    {
        foreach ((array) config('view.paths', []) as $path) {
            foreach ([$status, intdiv($status, 100).'xx'] as $name) {
                if (is_string($path) && is_file(rtrim($path, '/')."/errors/{$name}.blade.php")) {
                    return true;
                }
            }
        }

        return false;
    }

    /**
     * What the error views show. `live` false (500, 503, the layout's
     * fallback) reads only config and the cache.
     *
     * @return array{status: int, title: string, message: string, home_url: string, shop_url: string|null, search_url: string|null, back_url: string|null, retry_after: int|null, categories: list<array{label: string, url: string}>, store: array{name: string, email: string|null, phone: string|null, whatsapp: string|null}}
     */
    public static function data(int $status, ?Throwable $e = null, ?bool $live = null): array
    {
        $live ??= ! in_array($status, self::SELF_CONTAINED, true);
        $retry = $e instanceof HttpExceptionInterface ? ($e->getHeaders()['Retry-After'] ?? null) : null;
        $key = in_array($status, self::STATUSES, true) ? $status : 500;

        return [
            'status' => $status,
            'title' => self::text("errors.{$key}.title"),
            'message' => self::text("errors.{$key}.text"),
            'home_url' => self::homeUrl(),
            'shop_url' => $live ? self::shopUrl() : null,
            'search_url' => $live ? self::shopUrl() : null,
            'back_url' => in_array($status, [403, 419, 429], true) ? self::backUrl() : null,
            'retry_after' => is_numeric($retry) ? max(1, (int) $retry) : null,
            'categories' => $live && $status === 404 ? self::categories() : [],
            'store' => self::store($live),
        ];
    }

    /** The home page in the current language. */
    public static function homeUrl(): string
    {
        try {
            return url(Locales::prefix(app()->getLocale()) ?: '/');
        } catch (Throwable) {
            return url('/');
        }
    }

    /** The shop's listing page (also where the search box goes), or null. */
    public static function shopUrl(): ?string
    {
        try {
            $handle = (string) (config('commerce.catalog.collections', ['products'])[0] ?? 'products');

            return Collection::query()->where('handle', $handle)->first()?->listingUrl(app()->getLocale());
        } catch (Throwable) {
            return null;
        }
    }

    /** The page the visitor came from on this site (419: the form again with a new token), or null. */
    public static function backUrl(): ?string
    {
        $request = request();
        $previous = $request->headers->get('referer');
        // Sites that send Referrer-Policy: no-referrer: the last page the session saw (GET pages only).
        if ((! is_string($previous) || $previous === '') && $request->hasSession()) {
            try {
                $previous = $request->session()->previousUrl();
            } catch (Throwable) {
                $previous = null;
            }
        }
        if (! is_string($previous) || $previous === '' || parse_url($previous, PHP_URL_HOST) !== request()->getHost() || $previous === request()->fullUrl()) {
            return null;
        }

        return $previous;
    }

    /**
     * The menu's main categories (the mega menu's top items, cached), up to
     * commerce.storefront.error_pages.categories; none when that's 0 or the
     * menu can't be read.
     *
     * @return list<array{label: string, url: string}>
     */
    public static function categories(): array
    {
        $limit = max(0, (int) config('commerce.storefront.error_pages.categories', 6));
        if ($limit === 0) {
            return [];
        }
        try {
            $menu = app(MegaMenu::class);
            $items = [];
            foreach ($menu->tree() as $item) {
                // A theme's own "Shop all" item: the page already links the shop.
                if ($item['url'] === null || in_array($item['key'], ['shop-all', 'shop'], true)) {
                    continue;
                }
                $items[] = ['label' => $item['label'], 'url' => $item['url']];
                if (count($items) >= $limit) {
                    break;
                }
            }

            return $items;
        } catch (Throwable) {
            return [];
        }
    }

    /**
     * The store's name, email, phone and WhatsApp link for the error
     * pages. `live` reads the settings (and keeps a copy in the cache for a
     * day); otherwise only that copy, else the app name.
     *
     * @return array{name: string, email: string|null, phone: string|null, whatsapp: string|null}
     */
    public static function store(bool $live = false): array
    {
        if ($live) {
            try {
                $settings = app(StoreSettings::class);
                $site = app(SiteSettings::class);
                $numbers = app(WhatsApp::class)->numbers();
                $store = [
                    'name' => commerce_store_name(),
                    'email' => self::filled($settings->get('general.email')),
                    'phone' => self::filled($settings->get('general.phone')) ?? self::filled($site->telephone),
                    'whatsapp' => $numbers !== [] ? 'https://wa.me/'.WhatsApp::normalize((string) $numbers[0]) : null,
                ];
                try {
                    if (Cache::get(self::STORE_KEY) !== $store) {
                        Cache::put(self::STORE_KEY, $store, now()->addDay());
                    }
                } catch (Throwable) {
                }

                return $store;
            } catch (Throwable) {
            }
        }
        try {
            $cached = Cache::get(self::STORE_KEY);
            if (is_array($cached) && is_string($cached['name'] ?? null)) {
                /** @var array{name: string, email: string|null, phone: string|null, whatsapp: string|null} $cached */
                return $cached;
            }
        } catch (Throwable) {
        }

        return ['name' => (string) (config('app.name') ?: 'Store'), 'email' => null, 'phone' => null, 'whatsapp' => null];
    }

    /** Forget the kept store details (Settings → Store saved). */
    public static function forgetStore(): void
    {
        try {
            Cache::forget(self::STORE_KEY);
        } catch (Throwable) {
        }
    }

    /** A Content-Security-Policy nonce for the self-contained pages' inline style, or '' when there is none. */
    public static function nonce(): string
    {
        try {
            return function_exists('cms_nonce') ? cms_nonce() : '';
        } catch (Throwable) {
            return '';
        }
    }

    private static function text(string $key): string
    {
        return (string) __('commerce::storefront.'.$key);
    }

    private static function filled(mixed $value): ?string
    {
        return is_string($value) && trim($value) !== '' ? trim($value) : null;
    }
}
