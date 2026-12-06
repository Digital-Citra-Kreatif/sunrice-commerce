<?php

declare(strict_types=1);

namespace Sunrice\Commerce\Regions\Geocoding;

use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\Http;
use Psr\Http\Message\ResponseInterface;
use RuntimeException;
use SensitiveParameter;
use Throwable;

/**
 * Where to open the map-pin picker: the typed address looked up (forward geocoding) with the provider that
 * "Use my location" uses (commerce.address_autofill: Google, LocationIQ, Pelias or Nominatim), else its city. Only the
 * shopper's own address text is sent; answers are cached under a keyed hash and count against the same daily
 * cap. Without a provider there's no lookup: the map opens on the pin, else the store's pin.
 *
 * @internal
 */
class AddressLocator
{
    private const MAX_BYTES = 65536;

    public function __construct(private readonly LookupBudget $budget) {}

    public function provider(): ?string
    {
        $driver = config('commerce.address_autofill.driver');
        foreach (['google', 'locationiq', 'pelias', 'nominatim'] as $provider) {
            if ((! is_string($driver) || $driver === '' || $driver === $provider) && $this->configured($provider)) {
                return $provider;
            }
        }

        return null;
    }

    /**
     * @param  list<string>  $queries  most precise first ("street, district, city, province, Indonesia", then "city, province, Indonesia")
     * @return array{latitude: float, longitude: float, precision: int}|null precision: the index of the query that matched
     */
    public function locate(#[SensitiveParameter] array $queries, string $country = 'ID'): ?array
    {
        $provider = $this->provider();
        if ($provider === null) {
            return null;
        }
        foreach ($queries as $precision => $query) {
            $query = trim($query);
            if ($query === '' || mb_strlen($query) > 300) {
                continue;
            }
            $key = "commerce:geocoder:$provider:forward:".hash_hmac('sha256', mb_strtolower($country.'|'.$query), $this->secret());
            $cached = Cache::get($key);
            if (is_array($cached)) {
                $point = $cached;
            } else {
                if (! $this->budget->attempt($provider, match ($provider) {
                    'google' => 10, 'nominatim' => 1, default => 2
                })) {
                    return null;
                }
                try {
                    $point = $this->lookup($provider, $query, $country);
                } catch (Throwable) {
                    return null;   // never reported: the message can hold the address or the key
                }
                if ($point === null) {
                    return null;
                }
                Cache::put($key, $point, max(60, (int) config('commerce.address_autofill.cache_seconds', 86400)));
            }
            if (isset($point['latitude'], $point['longitude'])) {
                return ['latitude' => (float) $point['latitude'], 'longitude' => (float) $point['longitude'], 'precision' => $precision];
            }
        }

        return null;
    }

    /** @return array{latitude?: float, longitude?: float}|null [] for no match, null on failure */
    private function lookup(string $provider, #[SensitiveParameter] string $query, string $country): ?array
    {
        $http = Http::acceptJson()->withHeader('Accept-Encoding', 'identity')->connectTimeout(2)->timeout(4)->withoutRedirecting()->withOptions([
            'decode_content' => false,
            'on_headers' => static function (ResponseInterface $response): void {
                if ((float) $response->getHeaderLine('Content-Length') > self::MAX_BYTES) {
                    throw new RuntimeException('Geocoder response too large');
                }
            },
        ]);
        $country = strtolower($country);
        switch ($provider) {
            case 'google':
                $response = $http->get('https://maps.googleapis.com/maps/api/geocode/json', [
                    'address' => $query, 'components' => 'country:'.strtoupper($country), 'language' => 'id', 'key' => config('commerce.address_autofill.google_key'),
                ]);
                $status = $response->json('status');
                if ($status === 'ZERO_RESULTS') {
                    return [];
                }
                if (! $response->successful() || $status !== 'OK') {
                    if (in_array($status, ['OVER_QUERY_LIMIT', 'OVER_DAILY_LIMIT', 'REQUEST_DENIED'], true)) {
                        $this->budget->pause('google');
                    }

                    return null;
                }

                return $this->point($response->json('results.0.geometry.location.lat'), $response->json('results.0.geometry.location.lng'));
            case 'locationiq':
                $region = config('commerce.address_autofill.locationiq_region') ?: 'us1';
                $response = $http->get('https://'.$region.'.locationiq.com/v1/search', [
                    'q' => $query, 'countrycodes' => $country, 'format' => 'json', 'limit' => 1, 'key' => config('commerce.address_autofill.locationiq_key'),
                ]);
                if ($response->status() === 404) {
                    return [];
                }
                if (! $response->successful()) {
                    if (in_array($response->status(), [401, 403, 429], true)) {
                        $this->budget->pause('locationiq');
                    }

                    return null;
                }

                return $this->point($response->json('0.lat'), $response->json('0.lon'));
            case 'nominatim':
                $response = $http->withUserAgent(NominatimReverseGeocoder::userAgent())->get(
                    (string) preg_replace('#/reverse$#', '/search', (string) NominatimReverseGeocoder::endpoint()), [
                        'q' => $query, 'countrycodes' => $country, 'format' => 'jsonv2', 'limit' => 1, 'accept-language' => 'id',
                        'email' => NominatimReverseGeocoder::contact(),
                    ]);
                if (in_array($response->status(), [403, 429], true)) {
                    $this->budget->pause('nominatim');

                    return null;
                }
                if (! $response->successful()) {
                    return null;
                }

                return $this->point($response->json('0.lat'), $response->json('0.lon'));
            default:
                $endpoint = (string) preg_replace('#/reverse$#', '/search', rtrim((string) config('commerce.address_autofill.pelias_url'), '/'));
                $request = $http;
                $token = config('commerce.address_autofill.pelias_token');
                if (is_string($token) && $token !== '') {
                    $request = $request->withToken($token);
                }
                $response = $request->get($endpoint, ['text' => $query, 'boundary.country' => strtoupper($country), 'size' => 1]);
                if (! $response->successful()) {
                    return null;
                }
                $coordinates = $response->json('features.0.geometry.coordinates');

                return is_array($coordinates) ? $this->point($coordinates[1] ?? null, $coordinates[0] ?? null) : [];
        }
    }

    /** @return array{latitude?: float, longitude?: float} */
    private function point(#[SensitiveParameter] mixed $lat, #[SensitiveParameter] mixed $lng): array
    {
        $lat = is_numeric($lat) ? (float) $lat : null;
        $lng = is_numeric($lng) ? (float) $lng : null;

        return $lat !== null && $lng !== null && abs($lat) <= 90 && abs($lng) <= 180 ? ['latitude' => $lat, 'longitude' => $lng] : [];
    }

    private function configured(string $provider): bool
    {
        return match ($provider) {
            'google' => is_string($k = config('commerce.address_autofill.google_key')) && preg_match('/^[A-Za-z0-9_-]{20,100}$/', $k) === 1,
            'locationiq' => is_string($k = config('commerce.address_autofill.locationiq_key')) && preg_match('/^[A-Za-z0-9._-]{8,128}$/', $k) === 1,
            'nominatim' => NominatimReverseGeocoder::enabled() && NominatimReverseGeocoder::endpoint() !== null && NominatimReverseGeocoder::contact() !== null,
            default => is_string($u = config('commerce.address_autofill.pelias_url')) && str_starts_with($u, 'https://') && filter_var($u, FILTER_VALIDATE_URL) !== false,
        };
    }

    private function secret(): string
    {
        $secret = config('app.key');

        return is_string($secret) && $secret !== '' ? $secret : 'commerce-geocoder';
    }
}
