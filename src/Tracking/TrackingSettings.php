<?php

declare(strict_types=1);

namespace Sunrice\Commerce\Tracking;

use Illuminate\Support\Facades\Route;
use Illuminate\Support\Str;
use Sunrice\Commerce\Settings\StoreSettings;
use Sunrice\Commerce\Storefront\StorefrontRoutes;

/**
 * What tracking is switched on (docs/tracking.md): config('commerce.tracking')
 * with Settings → Tracking laid over it (a value set there wins; an empty
 * field falls back to config/env). Connectors are off until their ID is set:
 * with none, the store pages get no script at all.
 */
final class TrackingSettings
{
    public const PATTERNS = [
        'ga4_id' => '/^G-[A-Z0-9]{4,20}$/',
        'gtm_id' => '/^GTM-[A-Z0-9]{4,12}$/',
        'meta_pixel_id' => '/^[0-9]{6,20}$/',
        'tiktok_pixel_id' => '/^[A-Z0-9]{8,30}$/',
    ];

    /** Script and connection origins each connector needs in a Content-Security-Policy. */
    public const SOURCES = [
        'ga4_id' => ['script-src' => ['https://www.googletagmanager.com'], 'connect-src' => ['https://*.google-analytics.com', 'https://*.analytics.google.com', 'https://www.googletagmanager.com'], 'img-src' => ['https://*.google-analytics.com', 'https://www.googletagmanager.com']],
        'gtm_id' => ['script-src' => ['https://www.googletagmanager.com'], 'connect-src' => ['https://*.google-analytics.com', 'https://*.analytics.google.com', 'https://www.googletagmanager.com'], 'img-src' => ['https://*.google-analytics.com', 'https://www.googletagmanager.com'], 'frame-src' => ['https://www.googletagmanager.com']],
        'meta_pixel_id' => ['script-src' => ['https://connect.facebook.net'], 'connect-src' => ['https://www.facebook.com', 'https://connect.facebook.net'], 'img-src' => ['https://www.facebook.com'], 'frame-src' => ['https://www.facebook.com']],
        'tiktok_pixel_id' => ['script-src' => ['https://analytics.tiktok.com'], 'connect-src' => ['https://analytics.tiktok.com'], 'img-src' => ['https://analytics.tiktok.com']],
    ];

    public function __construct(private readonly StoreSettings $settings) {}

    /** Whether shopping events are sent to the data layer at all. */
    public function enabled(): bool
    {
        return (bool) $this->value('enabled', true);
    }

    /** commerce.js's tracking API address (data-commerce-track), or null while tracking is off. */
    public function apiUrl(): ?string
    {
        return $this->enabled() && Route::has('commerce.api.track.items')
            ? Str::beforeLast(StorefrontRoutes::url('commerce.api.track.items', absolute: false), '/items')
            : null;
    }

    public function requireConsent(): bool
    {
        return (bool) $this->value('require_consent', false);
    }

    /**
     * The connectors with a valid ID, e.g. ['ga4_id' => 'G-ABC123'].
     *
     * @return array<string, string>
     */
    public function connectors(): array
    {
        if (! $this->enabled()) {
            return [];
        }
        $ids = [];
        foreach (self::PATTERNS as $key => $pattern) {
            $id = strtoupper(trim((string) $this->value($key, '')));
            if ($id !== '' && preg_match($pattern, $id) === 1) {
                $ids[$key] = $id;
            }
        }

        return $ids;
    }

    /**
     * The CSP sources the configured connectors need, per directive.
     *
     * @return array<string, list<string>>
     */
    public function cspSources(): array
    {
        $sources = [];
        foreach (array_keys($this->connectors()) as $key) {
            foreach (self::SOURCES[$key] as $directive => $origins) {
                $sources[$directive] = array_values(array_unique([...($sources[$directive] ?? []), ...$origins]));
            }
        }

        return $sources;
    }

    private function value(string $key, mixed $default): mixed
    {
        $stored = $this->settings->get("tracking.{$key}");
        if ($stored !== null && $stored !== '') {
            return $stored;
        }

        return config("commerce.tracking.{$key}", $default) ?? $default;
    }
}
