<?php

declare(strict_types=1);

namespace Sunrice\Commerce\Storefront;

use Illuminate\Support\Facades\Route;
use Sunrice\Commerce\Checkout\CheckoutMode;
use Sunrice\Commerce\Shipping\ShippingOrigins;
use Sunrice\Commerce\Support\MapPin;

/**
 * Map pins on delivery addresses (docs/addresses.md#map-pins): whether address forms offer them, and what the
 * lazily loaded picker (commerce-map.js) needs: the map provider (Leaflet with OpenStreetMap tiles from the
 * theme folder, or Google Maps with a browser key), and where to open when nothing better is known (the store's
 * pin). Nothing here is loaded on product or listing pages: only address forms print it, and the scripts load
 * when the shopper opens the map.
 *
 * @api
 */
final class MapPins
{
    public static function enabled(): bool
    {
        return Patterns::enabled('map-pin') && app(CheckoutMode::class)->shipping();
    }

    public static function provider(): string
    {
        return self::googleKey() !== null ? 'google' : 'leaflet';
    }

    /**
     * Whether the inline map credits OpenStreetMap itself (Leaflet tiles whose attribution names it), so an address
     * form that shows the map needn't repeat an OpenStreetMap credit for address data (partials.address-location).
     */
    public static function creditsOpenStreetMap(): bool
    {
        return self::enabled() && self::provider() === 'leaflet'
            && str_contains(strip_tags((string) config('commerce.maps.attribution')), 'OpenStreetMap');
    }

    /**
     * The picker's settings, printed as data-map on the address form's pin block.
     *
     * @return array<string, mixed>
     */
    public static function options(): array
    {
        $theme = ThemeAssets::DIRECTORY;
        $asset = function (string $file) use ($theme): string {
            $path = public_path("{$theme}/{$file}");

            return asset("{$theme}/{$file}").(is_file($path) ? '?v='.filemtime($path) : '');
        };
        $store = ShippingOrigins::store();
        $centre = MapPin::valid($store->get('latitude'), $store->get('longitude'))
            ? [(float) $store->get('latitude'), (float) $store->get('longitude')] : null;

        return array_filter([
            'provider' => self::provider(),
            'script' => $asset('commerce-map.js'),
            'leaflet' => self::provider() === 'leaflet' ? ['js' => $asset('leaflet.js'), 'css' => $asset('leaflet.css')] : null,
            'tiles' => self::provider() === 'leaflet' ? (string) config('commerce.maps.tiles') : null,
            'attribution' => self::provider() === 'leaflet' ? (string) config('commerce.maps.attribution') : null,
            'google_key' => self::googleKey(),
            'centre' => $centre,
            'locate' => Route::has('commerce.account.addresses.locate') ? StorefrontRoutes::url('commerce.account.addresses.locate', absolute: false) : null,
        ], fn ($value) => $value !== null);
    }

    /**
     * What the admin panel's Content-Security-Policy must allow for the store-pin map (Settings → General): the tile
     * server's images, or Google Maps' script, images and requests. Added to sunrice-admin.security.csp.sources.
     *
     * @return array<string, list<string>>
     */
    public static function adminCspSources(): array
    {
        $tiles = str_replace('{s}', '*', (string) config('commerce.maps.tiles'));
        // The order screen's pin picture uses these tiles with either provider.
        $tileHost = preg_match('#^(https://[A-Za-z0-9*.-]+(?::\d+)?)/#', $tiles, $m) === 1 ? [$m[1]] : [];
        if (self::googleKey() !== null) {
            return [
                'script-src' => ['https://maps.googleapis.com'],
                'img-src' => ['https://*.googleapis.com', 'https://*.gstatic.com', 'https://*.google.com', 'https://*.ggpht.com', ...$tileHost],
                'connect-src' => ['https://*.googleapis.com', 'https://*.google.com'],
                'style-src' => ['https://fonts.googleapis.com'],
                'font-src' => ['https://fonts.gstatic.com'],
            ];
        }

        return $tileHost !== [] ? ['img-src' => $tileHost] : [];
    }

    /**
     * A static picture of a pin for order pages and the admin order (partials.pin-thumbnail, the admin's order
     * screen): 3×2 map tiles at street zoom around the point, positioned so the point sits in the middle of the box
     * (CSS: left/top = 50% minus the offsets). Same maths as CommerceMap.thumbnail() in commerce-map.js. Tiles from
     * commerce.maps.tiles (with {s} → a), credited. Null when the tiles have no {z}/{x}/{y} template.
     *
     * @return array{tiles: list<array{url: string, left: int, top: int}>, offset_x: int, offset_y: int, attribution: string, url: string}|null
     */
    public static function thumbnail(#[\SensitiveParameter] float $latitude, #[\SensitiveParameter] float $longitude, int $zoom = 16): ?array
    {
        $template = (string) config('commerce.maps.tiles');
        if (! str_contains($template, '{z}') || ! str_contains($template, '{x}') || ! str_contains($template, '{y}')
            || ! str_starts_with($template, 'https://') || ! MapPin::valid($latitude, $longitude)) {
            return null;
        }
        $scale = 256 * 2 ** $zoom;
        $rad = deg2rad($latitude);
        $x = ($longitude + 180) / 360 * $scale;
        $y = (1 - log(tan($rad) + 1 / cos($rad)) / M_PI) / 2 * $scale;
        $tx = (int) floor($x / 256);
        $ty = (int) floor($y / 256);
        $top = $y - $ty * 256 < 128 ? $ty - 1 : $ty;
        $tiles = [];
        for ($row = 0; $row < 2; $row++) {
            for ($col = 0; $col < 3; $col++) {
                $tiles[] = [
                    'url' => str_replace(['{s}', '{z}', '{x}', '{y}', '{r}'], ['a', (string) $zoom, (string) ($tx - 1 + $col), (string) ($top + $row), ''], $template),
                    'left' => $col * 256,
                    'top' => $row * 256,
                ];
            }
        }

        return [
            'tiles' => $tiles,
            'offset_x' => (int) round($x - ($tx - 1) * 256),
            'offset_y' => (int) round($y - $top * 256),
            'attribution' => trim(html_entity_decode(strip_tags((string) config('commerce.maps.attribution')), ENT_QUOTES | ENT_HTML5)),
            'url' => MapPin::googleMapsUrl($latitude, $longitude),
        ];
    }

    public static function googleKey(): ?string
    {
        $key = config('commerce.maps.google_key');

        return is_string($key) && preg_match('/^[A-Za-z0-9_-]{20,100}$/', $key) === 1 ? $key : null;
    }
}
