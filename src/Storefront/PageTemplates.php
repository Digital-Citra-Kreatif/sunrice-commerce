<?php

declare(strict_types=1);

namespace Sunrice\Commerce\Storefront;

use Composer\InstalledVersions;
use Illuminate\Contracts\Http\Kernel;
use Illuminate\Contracts\View\View;
use Illuminate\Http\Request;
use Illuminate\Routing\Route;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Event;
use Illuminate\Support\Facades\Facade;
use InvalidArgumentException;
use Sunrice\Admin\Panel;
use Symfony\Component\HttpFoundation\Response;
use Throwable;

/**
 * Which Blade views render a page of the site, in the order they render:
 * the page renders as a signed-out visitor (the page cache left out),
 * and each view says where its file is (the app, a starter, a package)
 * and where a copy would go to change it (commerce_page_templates).
 *
 * @api
 */
final class PageTemplates
{
    /**
     * @return array{status: int, redirect: string|null, error: string|null, route: array{name: string|null, action: string|null}|null, layout: string,
     *     views: list<array{view: string, file: string|null, from: string, role: string, times: int, change: string}>}
     *
     * @throws InvalidArgumentException when the path isn't a public page of the site
     */
    public function for(string $path): array
    {
        $pathname = '/'.ltrim((string) parse_url($path, PHP_URL_PATH), '/');
        if (! self::public($pathname)) {
            throw new InvalidArgumentException('Only the site\'s public pages, not the panel\'s or developer tools.');
        }

        $query = parse_url($path, PHP_URL_QUERY);
        $uri = $pathname.(is_string($query) && $query !== '' ? '?'.$query : '');
        $root = config('app.url');
        $url = (is_string($root) ? rtrim($root, '/') : '').$uri;

        if (self::isActionRoute(Request::create($url, 'GET'))) {
            throw new InvalidArgumentException('Only the site\'s public pages, not download or action endpoints.');
        }

        $this->start();

        $panel = app(Panel::class);
        $guard = $panel->getGuard();
        $user = auth($guard)->user();
        $original = app('request');
        $config = ['session.driver' => config('session.driver'), 'responsecache.enabled' => config('responsecache.enabled')];
        $locale = app()->getLocale();
        config(['session.driver' => 'array', 'responsecache.enabled' => false]);
        app('auth')->forgetGuards();
        try {
            $response = app(Kernel::class)->handle(Request::create($url, 'GET'));
            $route = app('request')->route();
        } finally {
            $this->probing = false;
            config($config);
            app()->setLocale($locale);
            app('auth')->forgetGuards();
            app()->instance('request', $original);
            Facade::clearResolvedInstance('request');
            if ($user !== null) {
                auth($guard)->setUser($user);
                Auth::shouldUse($guard);
            }
        }

        $layout = Layout::name();

        return [
            'status' => $response->getStatusCode(),
            'redirect' => $response->headers->get('Location'),
            'error' => self::error($response),
            'route' => $route instanceof Route ? ['name' => $route->getName(), 'action' => $route->getActionName()] : null,
            'layout' => $layout,
            'views' => array_values(array_map(fn (array $v) => $this->describe($v['view'], $v['path'], $v['times'], $layout), $this->views)),
        ];
    }

    /** @var array<string, array{view: string, path: string|null, times: int}> the views of the page being probed */
    private array $views = [];

    private bool $probing = false;

    private bool $listening = false;

    /** Collect the views from now on: one listener for the app's life, collecting only while a page is probed. */
    private function start(): void
    {
        $this->views = [];
        $this->probing = true;
        if ($this->listening) {
            return;
        }
        $this->listening = true;
        Event::listen('composing: *', function (string $event, array $data): void {
            $view = $data[0] ?? null;
            if (! $this->probing || ! $view instanceof View) {
                return;
            }
            $name = $view->name();
            $this->views[$name] ??= ['view' => $name, 'path' => method_exists($view, 'getPath') ? (string) $view->getPath() : null, 'times' => 0];
            $this->views[$name]['times']++;
        });
    }

    /** @return array{view: string, file: string|null, from: string, role: string, times: int, change: string} */
    private function describe(string $view, ?string $path, int $times, string $layout): array
    {
        [$file, $from] = $path !== null && $path !== '' ? $this->locate($path) : [null, 'other'];
        $role = match (true) {
            $view === $layout || str_contains($view, 'layouts.') || str_ends_with($view, '.layout') || $view === 'layout' => 'layout',
            str_contains($view, 'components.') || str_starts_with($view, '__components::') => 'component',
            str_contains($view, 'partials.') || str_contains($view, '.partials') => 'partial',
            default => 'view',
        };

        return ['view' => $view, 'file' => $file, 'from' => $from, 'role' => $role, 'times' => $times, 'change' => self::change($view, $file, $from)];
    }

    /**
     * The file as the app sees it, and where it comes from: "app" (resources/views),
     * or the Composer package it's in (sunrice/commerce, a starter…), else "other".
     *
     * @return array{0: string, 1: string}
     */
    private function locate(string $path): array
    {
        $real = realpath($path) ?: $path;
        $views = (realpath(resource_path('views')) ?: resource_path('views')).'/';
        $base = (realpath(base_path()) ?: base_path()).'/';
        if (str_starts_with($real, $views)) {
            return [substr($real, strlen($base)), 'app'];
        }
        $package = null;
        $root = '';
        foreach ($this->packages() as $name => $installed) {
            if (str_starts_with($real, $installed.'/') && strlen($installed) > strlen($root)) {
                [$package, $root] = [$name, $installed];
            }
        }
        $file = str_starts_with($real, $base) ? substr($real, strlen($base)) : ($package !== null ? $package.': '.substr($real, strlen($root) + 1) : basename($real));

        return [$file, $package ?? 'other'];
    }

    /** @var array<string, string>|null installed Composer packages: name => real install path */
    private ?array $packages = null;

    /** @return array<string, string> */
    private function packages(): array
    {
        if ($this->packages !== null) {
            return $this->packages;
        }
        $this->packages = [];
        foreach (InstalledVersions::getInstalledPackages() as $name) {
            $path = InstalledVersions::getInstallPath($name);
            if (is_string($path) && ($real = realpath($path)) !== false && $real !== (realpath(base_path()) ?: base_path())) {
                $this->packages[$name] = $real;
            }
        }

        return $this->packages;
    }

    /** Where to change it. */
    private static function change(string $view, ?string $file, string $from): string
    {
        if ($from === 'app') {
            return str_starts_with((string) $file, 'resources/views/cms/')
                ? "The app's own template: edit {$file} (cms_write_template)."
                : "The app's own template: edit {$file}.";
        }
        if (str_starts_with($view, '__components::')) {
            return 'A compiled component: change the component it comes from.';
        }
        if (str_starts_with($view, 'commerce::storefront.')) {
            return 'A copy at resources/views/commerce/'.str_replace('.', '/', substr($view, strlen('commerce::storefront.'))).'.blade.php replaces it (keep its data-commerce-* hooks).';
        }
        if ($view === 'commerce::layouts.store') {
            return 'A copy at resources/views/commerce/layouts/store.blade.php replaces it, or set commerce.storefront.layout.';
        }
        if (str_contains($view, '::')) {
            [$namespace, $name] = explode('::', $view, 2);

            return "A copy at resources/views/vendor/{$namespace}/".str_replace('.', '/', $name).'.blade.php replaces it.';
        }

        return 'A view of the same name in the app replaces it: resources/views/'.str_replace('.', '/', $view).'.blade.php'
            .(str_starts_with($view, 'cms.') ? ' (cms_write_template).' : '.');
    }

    private static function error(Response $response): ?string
    {
        $exception = data_get($response, 'exception');
        if ($exception instanceof Throwable && $response->getStatusCode() >= 500) {
            report($exception);

            return 'Rendering failed ('.$response->getStatusCode().').';
        }

        return null;
    }

    /** Not the panel, the MCP endpoint or developer tools. */
    private static function public(string $path): bool
    {
        for ($i = 0; $i < 5 && ($decoded = rawurldecode($path)) !== $path; $i++) {
            $path = $decoded;
        }
        $path = '/'.implode('/', array_filter(explode('/', str_replace('\\', '/', $path)), fn (string $s): bool => $s !== '' && $s !== '.' && $s !== '..'));
        $mcp = config('sunrice-admin.ai.path', 'mcp');
        $private = ['/'.trim(app(Panel::class)->getPath(), '/'), '/'.trim(is_string($mcp) ? $mcp : 'mcp', '/'), '/telescope', '/horizon', '/pulse'];
        foreach ($private as $prefix) {
            if (strcasecmp($path, $prefix) === 0 || str_starts_with(strtolower($path), strtolower($prefix).'/')) {
                return false;
            }
        }

        return ! str_starts_with($path, '/_');
    }

    /** GET routes that mutate state (downloads, cart restore, outbound redirects, payment return). */
    private static function isActionRoute(Request $request): bool
    {
        try {
            $route = app('router')->getRoutes()->match($request);
        } catch (Throwable) {
            return false;
        }
        $name = preg_replace('/\.locale$/', '', (string) $route->getName());

        return in_array($name, [
            'commerce.download',
            'commerce.cart.restore',
            'commerce.go',
            'commerce.order.payment-return',
        ], true);
    }
}
