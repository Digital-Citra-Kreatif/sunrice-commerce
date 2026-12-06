<?php

declare(strict_types=1);

namespace Sunrice\Commerce\Regions\Geocoding;

use Closure;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\RateLimiter;
use SensitiveParameter;
use Sunrice\Commerce\Support\StoreTime;
use Throwable;

/**
 * Shared spending rules for the hosted reverse geocoders: one answer per rounded position is cached
 * (commerce.address_autofill.cache_seconds), and only uncached lookups count against the store-wide daily
 * cap (daily_limit), the provider's per-second limit and a one-minute pause after a quota or key error.
 */
final class LookupBudget
{
    /**
     * @param  string  $provider  'google' or 'locationiq'
     * @param  list<float|int|string>  $position  rounded coordinates and anything else that changes the answer
     * @param  Closure(): (array{0: list<GeocodedAddress>, 1: bool}|null)  $lookup  [answer, cacheable], or null on failure
     * @return list<GeocodedAddress>|null
     */
    public function spend(string $provider, #[SensitiveParameter] array $position, int $perSecond, Closure $lookup): ?array
    {
        // Keyed hash: the cache key can't be turned back into a position without the app key.
        $key = "commerce:geocoder:$provider:".hash_hmac('sha256', implode('|', $position), $this->secret());
        $seconds = $this->cacheSeconds();
        try {
            $cached = $seconds > 0 ? Cache::get($key) : null;
            if (is_string($cached) && ($answer = $this->decode($cached)) !== null) {
                return $answer;
            }
        } catch (Throwable) {
            // A broken cache entry or store is a miss.
        }

        if ($this->paused($provider) || ! $this->slot($provider, $perSecond) || ! $this->withinDailyLimit()) {
            return null;
        }

        $result = $lookup();
        if ($result === null) {
            return null;
        }
        [$answer, $cacheable] = $result;
        if ($cacheable && $seconds > 0) {
            try {
                Cache::put($key, $this->encode($answer), $seconds);
            } catch (Throwable) {
                // Not cached: the next lookup asks again.
            }
        }

        return $answer;
    }

    /** Whether one more uncached lookup may go to the provider now (not paused, within its per-second and the daily limit). */
    public function attempt(string $provider, int $perSecond): bool
    {
        return ! $this->paused($provider) && $this->slot($provider, $perSecond) && $this->withinDailyLimit();
    }

    /** Stop asking the provider for a minute (quota exceeded, key refused). */
    public function pause(string $provider): void
    {
        Cache::put("commerce:geocoder:$provider:paused", true, 60);
    }

    private function paused(string $provider): bool
    {
        return Cache::has("commerce:geocoder:$provider:paused");
    }

    /** Counts this lookup against today's store-wide cap; false once the cap is reached. */
    private function withinDailyLimit(): bool
    {
        $limit = config('commerce.address_autofill.daily_limit');
        $limit = is_numeric($limit) ? (int) $limit : 300;
        if ($limit <= 0) {
            return true;
        }
        $key = 'commerce:geocoder:day:'.StoreTime::today();
        Cache::add($key, 0, now()->endOfDay()->addHour());

        return (int) Cache::increment($key) <= $limit;
    }

    private function slot(string $provider, int $perSecond): bool
    {
        foreach ([0, 600] as $wait) {
            if ($wait > 0) {
                usleep($wait * 1000);
            }
            if (RateLimiter::attempt("commerce:geocoder:$provider:second", $perSecond, static fn () => true, 1)) {
                return true;
            }
        }

        return false;
    }

    private function cacheSeconds(): int
    {
        $seconds = config('commerce.address_autofill.cache_seconds');

        return is_numeric($seconds) ? max(0, (int) $seconds) : 86400;
    }

    /** @param list<GeocodedAddress> $matches */
    private function encode(array $matches): string
    {
        return json_encode(array_map(fn (GeocodedAddress $match) => [
            ...array_diff_key(get_object_vars($match), ['areas' => true]),
            'areas' => array_map(fn (GeocodedArea $area) => get_object_vars($area), $match->areas),
        ], $matches), JSON_THROW_ON_ERROR);
    }

    /** @return list<GeocodedAddress>|null */
    private function decode(string $cached): ?array
    {
        $rows = json_decode($cached, true);
        if (! is_array($rows) || ! array_is_list($rows)) {
            return null;
        }
        $matches = [];
        foreach ($rows as $row) {
            if (! is_array($row) || ! is_string($row['country'] ?? null) || ! is_array($row['areas'] ?? null)) {
                return null;
            }
            $areas = [];
            foreach ($row['areas'] as $area) {
                if (! is_array($area) || ! is_array($area['names'] ?? null) || ! is_array($area['levels'] ?? null)) {
                    return null;
                }
                $areas[] = new GeocodedArea(
                    array_values(array_filter($area['names'], 'is_string')),
                    array_values(array_intersect(['province', 'city', 'district', 'village'], $area['levels'])),
                );
            }
            $text = fn (string $key): ?string => is_string($row[$key] ?? null) ? $row[$key] : null;
            $matches[] = new GeocodedAddress($row['country'], $text('province'), $text('municipality'), $text('district'),
                $text('village'), $text('street'), $text('postalCode'), $areas);
        }

        return $matches;
    }

    private function secret(): string
    {
        $secret = config('app.key');

        return is_string($secret) && $secret !== '' ? $secret : 'commerce-geocoder';
    }
}
