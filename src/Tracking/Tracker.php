<?php

declare(strict_types=1);

namespace Sunrice\Commerce\Tracking;

use Closure;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Str;
use Symfony\Component\HttpFoundation\Cookie;
use Symfony\Component\HttpFoundation\Response;
use Throwable;

/**
 * The events this request produced on the server (add_to_cart, purchase,
 * login…), handed to commerce.js (docs/tracking.md):
 *
 * - a JSON answer to commerce.js (an add, a cart change, the wishlist) gets
 *   them in its `track` key;
 * - any other answer (a page, a redirect after a form post) keeps them in
 *   the cache keyed by the session id and sets the `commerce_track` cookie
 *   (no data in it, only "1"); commerce.js sees it on the next page, even one
 *   from the full-page cache, and fetches them once from GET /commerce/api/track/events
 *   without writing back to the session.
 *
 * Scoped to the request (Octane-safe). Recording is a no-op while tracking
 * is off (TrackingSettings::enabled()) or outside an HTTP request.
 */
class Tracker
{
    public const COOKIE = 'commerce_track';

    public const SESSION = 'commerce.tracking.pending';

    public const SESSION_KEY = 'commerce.tracking.key';

    public const CACHE_PREFIX = 'commerce:tracking:pending:';

    /** Most events kept for the next page: a long-lost tab must not grow the queue. */
    public const MAX_PENDING = 20;

    /** @var list<array<string, mixed>> */
    protected array $events = [];

    public function __construct(protected TrackingSettings $settings) {}

    /** @param  array<string, mixed>|null  $event */
    public function record(?array $event): void
    {
        if ($event !== null && $this->active()) {
            $this->events[] = $event;
        }
    }

    /**
     * Records the event built by $build, only while tracking is on (the payload isn't
     * built otherwise) and never breaking what the shopper is doing.
     *
     * @param  Closure(): (array<string, mixed>|null)  $build
     */
    public function recordUsing(Closure $build): void
    {
        if (! $this->active()) {
            return;
        }
        try {
            $this->record($build());
        } catch (Throwable $e) {
            report($e);
        }
    }

    /**
     * Records an event built later, when commerce.js fetches it (track/events) or a JSON answer
     * carries it: a page or a placed order then costs no queries per line. $marker is
     * ['later' => 'cart', 'event' => 'view_cart'|'begin_checkout'] or ['later' => 'order'|'quote', 'id' => order id].
     *
     * @param  array<string, mixed>  $marker
     */
    public function later(array $marker): void
    {
        if ($this->active()) {
            $this->events[] = $marker;
        }
    }

    /** @return list<array<string, mixed>> */
    public function recorded(): array
    {
        return $this->events;
    }

    public function active(): bool
    {
        return (! app()->runningInConsole() || app()->runningUnitTests())
            && app()->bound('request') && request()->hasSession() && $this->settings->enabled();
    }

    /**
     * The events waiting for the next page (in cache, keyed by session id), emptied.
     *
     * @return list<array<string, mixed>>
     */
    public function pullPending(Request $request): array
    {
        $key = $this->pendingKey($request);
        $pending = $key !== null ? Cache::pull($key, []) : [];

        return $this->resolve(is_array($pending) ? array_values(array_filter($pending, 'is_array')) : []);
    }

    /**
     * Events with the deferred ones (later()) built now.
     *
     * @param  list<array<string, mixed>>  $events
     * @return list<array<string, mixed>>
     */
    public function resolve(array $events): array
    {
        $out = [];
        foreach ($events as $event) {
            if (! isset($event['later'])) {
                $out[] = $event;

                continue;
            }
            try {
                array_push($out, ...app(Events::class)->deferred($event));
            } catch (Throwable $e) {
                report($e);
            }
        }

        return $out;
    }

    /** Hands this request's events to commerce.js: in a JSON answer's `track`, else through the cache and the cookie. */
    public function deliver(Request $request, Response $response): Response
    {
        if ($this->events === []) {
            return $response;
        }
        $events = $this->events;
        $this->events = [];
        if ($response instanceof JsonResponse && $request->expectsJson()) {
            $data = $response->getData(true);
            if (is_array($data) && ! array_is_list($data)) {
                $data['track'] = [...(is_array($data['track'] ?? null) ? $data['track'] : []), ...$this->resolve($events)];
                $response->setData($data);

                return $response;
            }
        }
        $key = $this->pendingKey($request, create: true);
        if ($key === null) {
            return $response;
        }
        $pending = Cache::get($key, []);
        $pending = array_slice([...(is_array($pending) ? $pending : []), ...$events], -self::MAX_PENDING);
        Cache::put($key, $pending, 600);
        $response->headers->setCookie(Cookie::create(self::COOKIE, '1', time() + 600, '/', null, $request->isSecure(), false, false, Cookie::SAMESITE_LAX));

        return $response;
    }

    private function pendingKey(Request $request, bool $create = false): ?string
    {
        if (! $request->hasSession()) {
            return null;
        }
        $token = $request->session()->get(self::SESSION_KEY);
        if (! is_string($token) || $token === '') {
            if (! $create) {
                return null;
            }
            $token = Str::random(32);
            $request->session()->put(self::SESSION_KEY, $token);
        }

        return self::CACHE_PREFIX.$token;
    }
}
