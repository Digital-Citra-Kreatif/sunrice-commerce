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

    public static function googleKey(): ?string
    {
        $key = config('commerce.maps.google_key');

        return is_string($key) && preg_match('/^[A-Za-z0-9_-]{20,100}$/', $key) === 1 ? $key : null;
    }
}
