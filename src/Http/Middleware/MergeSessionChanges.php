<?php

declare(strict_types=1);

namespace Sunrice\Commerce\Http\Middleware;

use Closure;
use Illuminate\Contracts\Session\Session;
use Illuminate\Http\Request;
use Illuminate\Session\SessionManager;
use Illuminate\Support\Arr;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\Date;
use Symfony\Component\HttpFoundation\Cookie;
use Symfony\Component\HttpFoundation\Response;

/**
 * Drop-in replacement for StartSession on background-capable mutating routes
 * (cart items, vouchers, cart flyout).
 *
 * Laravel's StartSession unconditionally writes its full in-memory session
 * snapshot back at the end of every request. When a background cart XHR runs
 * concurrently with a navigation such as GET /checkout → /account/login, that
 * unconditional write overwrites `account.intended` or flash data with the
 * stale pre-checkout snapshot (even after the browser aborts the fetch, because
 * PHP does not notice a closed socket until response bytes are flushed after
 * session save).
 *
 * This middleware keeps full session support (CSRF validation, guest cart
 * identity, pending voucher links, non-JS redirect flash data, tracking keys)
 * without session locking:
 * - brand-new or regenerated sessions save normally and set the session cookie;
 * - existing sessions with no persistent changes skip saving altogether;
 * - existing sessions with persistent changes reload the latest session from
 *   the handler, apply only this request's diff, and save the merged state.
 */
class MergeSessionChanges
{
    public function __construct(protected SessionManager $manager) {}

    public function handle(Request $request, Closure $next): Response
    {
        if (($this->manager->getSessionConfig()['driver'] ?? null) === null) {
            return $next($request);
        }

        $session = $this->manager->driver();
        $cookieId = $request->cookies->get($session->getName());
        $hasCookie = is_string($cookieId) && $cookieId !== '';

        if ($hasCookie) {
            $session->flush();
            $session->setId($cookieId);
        } else {
            $session->setId(null);
        }

        $session->setRequestOnHandler($request);
        $session->start();
        $request->setLaravelSession($session);

        $beforeId = $session->getId();
        // Every saved Laravel session carries `_flash` (written by Store::ageFlashData()).
        // Missing `_flash` with an existing cookie means the session expired or did not exist.
        $isNew = ! $hasCookie || $beforeId !== $cookieId || ! $session->has('_flash');
        $before = $session->all();

        $response = $next($request);

        if ($request->isPrecognitive()) {
            return $response;
        }

        if ($isNew || $session->getId() !== $beforeId) {
            $session->save();
            $this->addCookieToResponse($response, $session);

            return $response;
        }

        $after = $session->all();
        [$put, $forget, $newFlashKeys] = self::persistentDiff($before, $after);

        if ($put === [] && $forget === [] && $newFlashKeys === []) {
            return $response;
        }

        // Reload the latest session from storage so concurrent writes (e.g. `account.intended`)
        // made while this request ran are preserved when applying our changes.
        $session->flush();
        $session->setId($beforeId);
        $session->setRequestOnHandler($request);
        $session->start();

        if ($request->expectsJson()) {
            // Keep flash data queued for the next page navigation intact across background JSON writes.
            $freshOld = self::stringList($session->get('_flash.old', []));
            if ($freshOld !== []) {
                $session->keep($freshOld);
            }
        }

        foreach ($forget as $path) {
            $session->forget($path);
        }

        foreach ($put as $path => $value) {
            $session->put($path, $value);
        }

        foreach ($newFlashKeys as $key) {
            $session->flash($key, Arr::get($after, $key));
        }

        $session->save();
        $this->addCookieToResponse($response, $session);

        return $response;
    }

    /**
     * @param  array<string, mixed>  $before
     * @param  array<string, mixed>  $after
     * @return array{0: array<string, mixed>, 1: list<string>, 2: list<string>}
     */
    private static function persistentDiff(array $before, array $after): array
    {
        $beforeFlashOld = self::stringList(Arr::get($before, '_flash.old', []));
        $beforeFlashNew = self::stringList(Arr::get($before, '_flash.new', []));
        $afterFlashOld = self::stringList(Arr::get($after, '_flash.old', []));
        $afterFlashNew = self::stringList(Arr::get($after, '_flash.new', []));

        // Keys written with session()->now() appear in `_flash.old` only and are not meant to persist.
        $nowKeys = array_values(array_diff($afterFlashOld, $beforeFlashOld, $afterFlashNew));
        $newFlashKeys = array_values(array_diff($afterFlashNew, $beforeFlashNew));

        $beforeClean = $before;
        $afterClean = $after;
        unset($beforeClean['_flash'], $afterClean['_flash']);

        foreach ($nowKeys as $nowKey) {
            if (Arr::has($beforeClean, $nowKey)) {
                Arr::set($afterClean, $nowKey, Arr::get($beforeClean, $nowKey));
            } else {
                Arr::forget($afterClean, $nowKey);
                self::pruneEmptyParents($afterClean, $beforeClean, $nowKey);
            }
        }

        [$put, $forget] = self::diff($beforeClean, $afterClean);

        return [$put, $forget, $newFlashKeys];
    }

    /**
     * @param  array<array-key, mixed>  $before
     * @param  array<array-key, mixed>  $after
     * @return array{0: array<string, mixed>, 1: list<string>}
     */
    private static function diff(array $before, array $after, string $prefix = ''): array
    {
        $put = [];
        $forget = [];

        foreach ($after as $key => $afterVal) {
            $path = $prefix === '' ? (string) $key : $prefix.'.'.$key;
            if (! array_key_exists($key, $before)) {
                $put[$path] = $afterVal;

                continue;
            }

            $beforeVal = $before[$key];
            if (self::sameValue($beforeVal, $afterVal)) {
                continue;
            }

            if (is_array($beforeVal) && is_array($afterVal)
                && ($beforeVal === [] || ! array_is_list($beforeVal))
                && ($afterVal === [] || ! array_is_list($afterVal))) {
                [$childPut, $childForget] = self::diff($beforeVal, $afterVal, $path);
                $put = [...$put, ...$childPut];
                $forget = [...$forget, ...$childForget];

                continue;
            }

            $put[$path] = $afterVal;
        }

        foreach ($before as $key => $_) {
            if (! array_key_exists($key, $after)) {
                $forget[] = $prefix === '' ? (string) $key : $prefix.'.'.$key;
            }
        }

        return [$put, $forget];
    }

    /**
     * @param  array<array-key, mixed>  $after
     * @param  array<array-key, mixed>  $before
     */
    private static function pruneEmptyParents(array &$after, array $before, string $key): void
    {
        while (($dot = strrpos($key, '.')) !== false) {
            $key = substr($key, 0, $dot);
            if (Arr::get($after, $key) === [] && ! Arr::has($before, $key)) {
                Arr::forget($after, $key);
            } else {
                break;
            }
        }
    }

    private static function sameValue(mixed $a, mixed $b): bool
    {
        if (is_object($a) && is_object($b)) {
            return serialize($a) === serialize($b);
        }

        return $a === $b;
    }

    /** @return list<string> */
    private static function stringList(mixed $value): array
    {
        return is_array($value) ? array_values(array_filter($value, 'is_string')) : [];
    }

    protected function addCookieToResponse(Response $response, Session $session): void
    {
        $config = $this->manager->getSessionConfig();
        if (! in_array($config['driver'] ?? null, [null, 'array'], true)) {
            $expiration = ($config['expire_on_close'] ?? false)
                ? 0
                : Date::instance(Carbon::now()->addSeconds(((int) ($config['lifetime'] ?? 120)) * 60));

            $response->headers->setCookie(new Cookie(
                $session->getName(),
                $session->getId(),
                $expiration,
                $config['path'] ?? '/',
                $config['domain'] ?? null,
                $config['secure'] ?? false,
                $config['http_only'] ?? true,
                false,
                $config['same_site'] ?? null,
                $config['partitioned'] ?? false,
            ));
        }
    }
}
