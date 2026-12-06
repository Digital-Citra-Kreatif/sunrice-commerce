<?php

declare(strict_types=1);

namespace Sunrice\Commerce\Regions\Geocoding;

use Illuminate\Support\Facades\Http;
use Psr\Http\Message\ResponseInterface;
use RuntimeException;
use SensitiveParameter;
use Sunrice\Commerce\Contracts\AttributedReverseGeocoder;
use Throwable;

/**
 * OpenStreetMap's Nominatim (reverse), the free last fallback for "Use my location" when the store configured no
 * other provider (docs/addresses.md#address-lookup). The public server (nominatim.openstreetmap.org) is run by
 * volunteers for light use: https://operations.osmfoundation.org/policies/nominatim/ — so every request names the
 * store (User-Agent + contact email), at most ONE request per second leaves the whole store (a shared limiter, not
 * per worker), each rounded position (~11 m) is answered from the cache for a day, and the store-wide daily cap
 * (address_autofill.daily_limit) applies. Busy stores use Google/LocationIQ or a self-hosted Nominatim
 * (COMMERCE_NOMINATIM_URL). Results carry the ODbL credit "© OpenStreetMap contributors" under the button.
 */
final class NominatimReverseGeocoder implements AttributedReverseGeocoder
{
    public const DEFAULT_URL = 'https://nominatim.openstreetmap.org/reverse';

    private const MAX_BYTES = 65536;

    /** Rounded to ~11 m: nearby lookups share a cached answer and the server never sees a finer position. */
    private const PRECISION = 4;

    /** Street level: buildings and house numbers where OpenStreetMap has them. */
    private const ZOOM = 18;

    public function __construct(private readonly LookupBudget $budget) {}

    public function available(): bool
    {
        return self::enabled() && self::endpoint() !== null && self::contact() !== null;
    }

    public function attribution(): array
    {
        return ['lead' => null, 'links' => [
            ['label' => __('commerce::checkout.location.attribution_osm'), 'url' => 'https://www.openstreetmap.org/copyright', 'translate' => true],
        ]];
    }

    public function reverse(
        #[SensitiveParameter] float $latitude,
        #[SensitiveParameter] float $longitude,
        #[SensitiveParameter] float $accuracy,
    ): ?array {
        $endpoint = self::endpoint();
        $contact = self::contact();
        if (! self::enabled() || $endpoint === null || $contact === null) {
            return null;
        }
        if (! is_finite($latitude) || abs($latitude) > 90 || ! is_finite($longitude) || abs($longitude) > 180
            || ! is_finite($accuracy) || $accuracy < 0 || $accuracy > 100) {
            return [];
        }

        $latitude = round($latitude, self::PRECISION);
        $longitude = round($longitude, self::PRECISION);
        $radius = min(100.0, max(20.0, $accuracy));

        return $this->budget->spend('nominatim', [$endpoint, $latitude, $longitude, (int) ceil($radius)], 1,
            fn () => $this->lookup($endpoint, $contact, $latitude, $longitude, $radius));
    }

    /** Off with COMMERCE_NOMINATIM=false (or COMMERCE_GEOCODING_DRIVER=none). */
    public static function enabled(): bool
    {
        return (bool) config('commerce.address_autofill.nominatim', true);
    }

    /** The reverse endpoint: the public server by default, or a self-hosted Nominatim (https only). */
    public static function endpoint(): ?string
    {
        $url = config('commerce.address_autofill.nominatim_url') ?: self::DEFAULT_URL;

        return is_string($url) && str_starts_with($url, 'https://') && filter_var($url, FILTER_VALIDATE_URL) !== false ? rtrim($url, '/') : null;
    }

    /**
     * The contact the usage policy asks for: COMMERCE_NOMINATIM_EMAIL, else the store's mail "from" address.
     * Placeholder addresses (example.com, .test, localhost) don't count: without a real contact the driver stays off.
     */
    public static function contact(): ?string
    {
        foreach ([config('commerce.address_autofill.nominatim_email'), config('mail.from.address')] as $email) {
            if (is_string($email) && filter_var($email, FILTER_VALIDATE_EMAIL) !== false
                && preg_match('/@(?:[^@]*\.)?(?:example\.(?:com|org|net)|[^@]+\.(?:test|example|invalid|localhost|local))$|@localhost$/i', $email) !== 1) {
                return $email;
            }
        }

        return null;
    }

    /** "Sunrice Commerce (shop.example.id)": names the store, as the policy requires; no default library agent. */
    public static function userAgent(): string
    {
        $host = parse_url((string) config('app.url'), PHP_URL_HOST);

        return 'SunriceCommerce/1.0 ('.(is_string($host) && $host !== '' ? $host : 'store').'; +https://github.com/Digital-Citra-Kreatif/sunrice-commerce)';
    }

    /** @return array{list<GeocodedAddress>, bool}|null */
    private function lookup(string $endpoint, string $contact,
        #[SensitiveParameter] float $latitude, #[SensitiveParameter] float $longitude, float $radius): ?array
    {
        try {
            $response = Http::acceptJson()->withUserAgent(self::userAgent())->withHeader('Accept-Encoding', 'identity')
                ->connectTimeout(2)->timeout(4)->withoutRedirecting()->withOptions([
                    'decode_content' => false,
                    'on_headers' => static function (ResponseInterface $response): void {
                        if ((float) $response->getHeaderLine('Content-Length') > self::MAX_BYTES) {
                            throw new RuntimeException('Geocoder response too large');
                        }
                    },
                    'progress' => static function (int $total, int $downloaded): void {
                        if ($downloaded > self::MAX_BYTES) {
                            throw new RuntimeException('Geocoder response too large');
                        }
                    },
                ])->get($endpoint, [
                    'lat' => $latitude,
                    'lon' => $longitude,
                    'format' => 'jsonv2',
                    'addressdetails' => 1,
                    'zoom' => self::ZOOM,
                    'accept-language' => 'id',
                    'email' => $contact,
                ]);

            if (in_array($response->status(), [403, 429], true)) {
                // Blocked or over the usage policy: stop asking for a minute.
                $this->budget->pause('nominatim');

                return null;
            }
            if (strlen($response->body()) > self::MAX_BYTES || ! $response->successful() || ! is_array($response->json())) {
                return null;
            }
            $json = $response->json();
            if (is_string($json['error'] ?? null)) {
                // "Unable to geocode": nothing here (sea, unmapped land).
                return [[], true];
            }

            // A house number only when the matched building is within the device's accuracy.
            $lat = $json['lat'] ?? null;
            $lng = $json['lon'] ?? null;
            $distance = is_numeric($lat) && is_numeric($lng) && isset($json['address']['house_number'])
                ? OsmAddress::metres($latitude, $longitude, (float) $lat, (float) $lng) : null;
            $match = OsmAddress::parse($json, $radius, $distance);

            return [$match === null ? [] : [$match], true];
        } catch (Throwable) {
            // Transport and decoder exceptions carry the request URL, and with it the position.
            return null;
        }
    }
}
