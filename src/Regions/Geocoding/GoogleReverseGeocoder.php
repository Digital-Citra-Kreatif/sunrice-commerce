<?php

declare(strict_types=1);

namespace Sunrice\Commerce\Regions\Geocoding;

use Illuminate\Support\Facades\Http;
use Psr\Http\Message\ResponseInterface;
use RuntimeException;
use SensitiveParameter;
use Sunrice\Commerce\Contracts\AttributedReverseGeocoder;
use Sunrice\Commerce\Regions\Countries;
use Throwable;

/**
 * Google Maps Geocoding API (reverse). The key travels in the query string (Google's design), so it lives only
 * in the environment and no URL, response, status message or exception leaves this class.
 */
final class GoogleReverseGeocoder implements AttributedReverseGeocoder
{
    private const ENDPOINT = 'https://maps.googleapis.com/maps/api/geocode/json';

    private const MAX_BYTES = 65536;

    /** Rounded to ~11 m: nearby lookups share a cached answer and Google never sees a finer position. */
    private const PRECISION = 4;

    /** Address components and the region levels each stands for in Indonesia. */
    private const AREAS = [
        'administrative_area_level_1' => ['province'],
        'administrative_area_level_2' => ['city'],
        'administrative_area_level_3' => ['district'],
        'administrative_area_level_4' => ['village'],
        'sublocality_level_1' => ['village'],
    ];

    /** Result types whose street number belongs to the position. */
    private const ADDRESS_TYPES = ['street_address', 'premise', 'subpremise'];

    /** Countries that write the house number before the street. */
    private const NUMBER_FIRST = ['AU', 'CA', 'FR', 'GB', 'IE', 'IN', 'MY', 'NZ', 'PH', 'SG', 'US', 'ZA'];

    public function __construct(private readonly LookupBudget $budget) {}

    public function available(): bool
    {
        return $this->key() !== null;
    }

    /** Geocoding results shown without a Google map need the "Google Maps" text attribution, unaltered and untranslated. */
    public function attribution(): array
    {
        return ['lead' => __('commerce::checkout.location.attribution_google'), 'links' => [
            ['label' => 'Google Maps', 'url' => null, 'translate' => false],
        ]];
    }

    public function reverse(
        #[SensitiveParameter] float $latitude,
        #[SensitiveParameter] float $longitude,
        #[SensitiveParameter] float $accuracy,
    ): ?array {
        $key = $this->key();
        if ($key === null) {
            return null;
        }
        if (! is_finite($latitude) || abs($latitude) > 90 || ! is_finite($longitude) || abs($longitude) > 180
            || ! is_finite($accuracy) || $accuracy < 0 || $accuracy > 100) {
            return [];
        }

        $latitude = round($latitude, self::PRECISION);
        $longitude = round($longitude, self::PRECISION);
        $radius = min(100.0, max(20.0, $accuracy));

        return $this->budget->spend('google', [$latitude, $longitude, (int) ceil($radius)], 10,
            fn () => $this->lookup($key, $latitude, $longitude, $radius));
    }

    /** @return array{list<GeocodedAddress>, bool}|null */
    private function lookup(#[SensitiveParameter] string $key,
        #[SensitiveParameter] float $latitude, #[SensitiveParameter] float $longitude, float $radius): ?array
    {
        try {
            $response = Http::acceptJson()->withHeader('Accept-Encoding', 'identity')->connectTimeout(2)->timeout(4)->withoutRedirecting()->withOptions([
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
            ])->get(self::ENDPOINT, [
                'latlng' => $latitude.','.$longitude,
                'language' => 'id',
                'key' => $key,
            ]);
            if (! $response->successful() || strlen($response->body()) > self::MAX_BYTES) {
                return null;
            }

            // error_message is never read: it can quote the request.
            switch ($response->json('status')) {
                case 'OK':
                    break;
                case 'ZERO_RESULTS':
                    return [[], true];
                case 'OVER_QUERY_LIMIT':
                case 'OVER_DAILY_LIMIT':
                case 'REQUEST_DENIED':
                    $this->budget->pause('google');

                    return null;
                default: // INVALID_REQUEST, UNKNOWN_ERROR, anything new
                    return null;
            }

            $results = $response->json('results');
            if (! is_array($results) || ! array_is_list($results) || count($results) > 20) {
                return null;
            }
            $match = $this->address($results, $latitude, $longitude, $radius);

            return [$match === null ? [] : [$match], true];
        } catch (Throwable) {
            // Transport and decoder exceptions carry the request URL, and with it the key and position.
            return null;
        }
    }

    /** @param list<mixed> $results */
    private function address(array $results, float $latitude, float $longitude, float $radius): ?GeocodedAddress
    {
        $results = array_values(array_filter($results, fn ($result) => is_array($result) && is_array($result['address_components'] ?? null)
            && ! in_array('plus_code', (array) ($result['types'] ?? []), true)));
        $primary = $results[0] ?? null;
        if ($primary === null) {
            return null;
        }
        $components = $this->components($primary);
        $country = Countries::alpha2($components['country']['short'] ?? '');
        if ($country === null) {
            return null;
        }

        // Fill the levels the most specific result lacks from broader results in the same city or regency.
        $municipality = $components['administrative_area_level_2']['long'] ?? null;
        foreach (array_slice($results, 1) as $result) {
            $more = $this->components($result);
            if (($more['country']['short'] ?? null) === $components['country']['short']
                && ($more['administrative_area_level_2']['long'] ?? null) === $municipality) {
                $components += $more;
            }
        }

        $street = $this->street($primary, $components, $country, $latitude, $longitude, $radius);
        $postcode = $this->limit($components['postal_code']['long'] ?? null, 12);
        $province = $components['administrative_area_level_1']['long'] ?? null;

        if ($country === 'ID') {
            $areas = [];
            foreach (self::AREAS as $type => $levels) {
                if (isset($components[$type])) {
                    $areas[] = new GeocodedArea(array_values(array_unique([$components[$type]['long'], $components[$type]['short']])), $levels);
                }
            }

            return new GeocodedAddress('ID', province: $province, street: $street, postalCode: $postcode, areas: $areas);
        }

        return new GeocodedAddress(
            country: $country,
            province: $province,
            municipality: $components['locality']['long'] ?? $components['postal_town']['long'] ?? $components['administrative_area_level_2']['long'] ?? null,
            street: $street,
            postalCode: $postcode,
        );
    }

    /**
     * Street and number only from a precise result: an exact or interpolated address within the device's
     * accuracy, or a road's name alone. Approximate results (a village, a district) give no street.
     *
     * @param  array<mixed>  $result
     * @param  array<string, array{long: string, short: string}>  $components
     */
    private function street(array $result, array $components, string $country, float $latitude, float $longitude, float $radius): ?string
    {
        if (($result['partial_match'] ?? false) === true) {
            return null;
        }
        $road = $this->limit($components['route']['long'] ?? null, 200);
        if ($road === null) {
            return null;
        }
        $types = (array) ($result['types'] ?? []);
        $precision = data_get($result, 'geometry.location_type');
        if (in_array('route', $types, true) && in_array($precision, ['GEOMETRIC_CENTER', 'RANGE_INTERPOLATED', 'ROOFTOP'], true)) {
            return $road;
        }
        if (! array_intersect(self::ADDRESS_TYPES, $types) || ! in_array($precision, ['ROOFTOP', 'RANGE_INTERPOLATED'], true)) {
            return null;
        }
        $lat = data_get($result, 'geometry.location.lat');
        $lng = data_get($result, 'geometry.location.lng');
        if ((! is_int($lat) && ! is_float($lat)) || (! is_int($lng) && ! is_float($lng))
            || $this->metres($latitude, $longitude, (float) $lat, (float) $lng) > $radius + 15) {
            return null;
        }
        $number = $this->limit($components['street_number']['long'] ?? null, 20);

        return match (true) {
            $number === null => $road,
            $country === 'ID' => $road.' No. '.$number,
            in_array($country, self::NUMBER_FIRST, true) => $number.' '.$road,
            default => $road.' '.$number,
        };
    }

    /**
     * @param  array<mixed>  $result
     * @return array<string, array{long: string, short: string}>
     */
    private function components(array $result): array
    {
        $components = [];
        foreach ((array) ($result['address_components'] ?? []) as $component) {
            $long = $this->limit(data_get($component, 'long_name'));
            $short = $this->limit(data_get($component, 'short_name')) ?? $long;
            if ($long === null || $short === null) {
                continue;
            }
            foreach ((array) data_get($component, 'types', []) as $type) {
                if (is_string($type) && $type !== 'political' && ! isset($components[$type])) {
                    $components[$type] = ['long' => $long, 'short' => $short];
                }
            }
        }

        return $components;
    }

    private function metres(float $lat1, float $lng1, float $lat2, float $lng2): float
    {
        $dLat = deg2rad($lat2 - $lat1);
        $dLng = deg2rad($lng2 - $lng1);
        $a = sin($dLat / 2) ** 2 + cos(deg2rad($lat1)) * cos(deg2rad($lat2)) * sin($dLng / 2) ** 2;

        return 6371000 * 2 * atan2(sqrt($a), sqrt(1 - $a));
    }

    private function key(): ?string
    {
        $key = config('commerce.address_autofill.google_key');

        return is_string($key) && preg_match('/^[A-Za-z0-9_-]{20,100}$/', $key) === 1 ? $key : null;
    }

    private function limit(mixed $value, int $max = 120): ?string
    {
        if (! is_string($value) || preg_match('/[\p{Cc}\p{Cf}]/u', $value) !== 0) {
            return null;
        }
        $value = trim($value);

        return $value !== '' && mb_strlen($value) <= $max ? $value : null;
    }
}
