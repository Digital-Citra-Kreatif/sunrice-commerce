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
 * LocationIQ's Nominatim-compatible reverse API (OpenStreetMap data). The key travels in the query string
 * (LocationIQ's design), so it lives only in the environment and no URL, response or exception leaves here.
 */
final class LocationIqReverseGeocoder implements AttributedReverseGeocoder
{
    public function __construct(private readonly LookupBudget $budget) {}

    private const MAX_BYTES = 65536;

    /** Rounded to ~11 m: nearby lookups share a cached answer and the provider never sees a finer position. */
    private const PRECISION = 4;

    /** Area keys and the region levels each can stand for in Indonesia's OpenStreetMap data. */
    private const AREAS = [
        'state' => ['province'],
        'region' => ['province'],
        'city' => ['province', 'city'],
        'county' => ['city'],
        'regency' => ['city'],
        'state_district' => ['city'],
        'city_district' => ['city', 'district'],
        'municipality' => ['district'],
        'town' => ['district'],
        'district' => ['district'],
        'subdistrict' => ['district'],
        'borough' => ['district'],
        'suburb' => ['district', 'village'],
        'village' => ['village'],
        'quarter' => ['village'],
        'neighbourhood' => ['village'],
        'hamlet' => ['village'],
    ];

    /** Countries that write the house number before the street. */
    private const NUMBER_FIRST = ['AU', 'CA', 'FR', 'GB', 'IE', 'IN', 'MY', 'NZ', 'PH', 'SG', 'US', 'ZA'];

    public function available(): bool
    {
        return $this->key() !== null && $this->host() !== null;
    }

    /** LocationIQ's free plan asks for a "Search by LocationIQ.com" link; the data is OpenStreetMap's (ODbL). */
    public function attribution(): array
    {
        return ['lead' => null, 'links' => [
            ['label' => 'Search by LocationIQ.com', 'url' => 'https://locationiq.com', 'translate' => false],
            ['label' => '© OpenStreetMap', 'url' => 'https://www.openstreetmap.org/copyright', 'translate' => false],
        ]];
    }

    public function reverse(
        #[SensitiveParameter] float $latitude,
        #[SensitiveParameter] float $longitude,
        #[SensitiveParameter] float $accuracy,
    ): ?array {
        $key = $this->key();
        $host = $this->host();
        if ($key === null || $host === null) {
            return null;
        }
        if (! is_finite($latitude) || abs($latitude) > 90 || ! is_finite($longitude) || abs($longitude) > 180
            || ! is_finite($accuracy) || $accuracy < 0 || $accuracy > 100) {
            return [];
        }

        $latitude = round($latitude, self::PRECISION);
        $longitude = round($longitude, self::PRECISION);
        $radius = min(100.0, max(20.0, $accuracy));

        return $this->budget->spend('locationiq', [$host, $latitude, $longitude, (int) ceil($radius)], 2,
            fn () => $this->lookup($host, $key, $latitude, $longitude, $radius));
    }

    /** @return array{list<GeocodedAddress>, bool}|null */
    private function lookup(string $host, #[SensitiveParameter] string $key,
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
            ])->get('https://'.$host.'/v1/reverse', [
                'key' => $key,
                'lat' => $latitude,
                'lon' => $longitude,
                'format' => 'json',
                'addressdetails' => 1,
                'showdistance' => 1,
                'accept-language' => 'id',
            ]);

            if (in_array($response->status(), [401, 403, 429], true)) {
                // Over the daily or per-second quota, or a refused key.
                $this->budget->pause('locationiq');

                return null;
            }
            if (strlen($response->body()) > self::MAX_BYTES) {
                return null;
            }
            if ($response->status() === 404 && is_string($response->json('error'))) {
                // "Unable to geocode": nothing here (sea, unmapped land).
                return [[], true];
            }
            if (! $response->successful() || ! is_array($response->json())) {
                return null;
            }

            $match = $this->address($response->json(), $radius);

            return [$match === null ? [] : [$match], true];
        } catch (Throwable) {
            // Transport and decoder exceptions carry the request URL, and with it the key and position.
            return null;
        }
    }

    /** @param array<mixed> $result */
    private function address(array $result, float $radius): ?GeocodedAddress
    {
        $address = $result['address'] ?? null;
        if (! is_array($address)) {
            return null;
        }
        $country = Countries::alpha2(strtoupper($this->field($address, 'country_code', 2) ?? ''));
        if ($country === null) {
            return null;
        }

        // The street and house number belong to the matched object: only when it is within the device's accuracy.
        $distance = $result['distance'] ?? null;
        $near = (is_int($distance) || is_float($distance)) && $distance >= 0 && $distance <= $radius;
        $road = $this->field($address, 'road', 200) ?? $this->field($address, 'pedestrian', 200);
        $number = $near ? $this->field($address, 'house_number', 20) : null;
        $street = $road === null || ($distance !== null && ! $near) ? null : match (true) {
            $number === null => $road,
            $country === 'ID' => $road.' No. '.$number,
            in_array($country, self::NUMBER_FIRST, true) => $number.' '.$road,
            default => $road.' '.$number,
        };
        $postcode = $this->field($address, 'postcode', 12);

        if ($country === 'ID') {
            return new GeocodedAddress(
                country: 'ID',
                province: $this->field($address, 'state'),
                street: $street,
                postalCode: $postcode,
                areas: $this->areas($address),
            );
        }

        $city = null;
        foreach (['city', 'town', 'village', 'municipality', 'hamlet'] as $key) {
            $city ??= $this->field($address, $key);
        }

        return new GeocodedAddress(
            country: $country,
            province: $this->field($address, 'state'),
            municipality: $city,
            street: $street,
            postalCode: $postcode,
        );
    }

    /**
     * @param  array<mixed>  $address
     * @return list<GeocodedArea>
     */
    private function areas(array $address): array
    {
        $areas = [];
        foreach (self::AREAS as $key => $levels) {
            $name = $this->field($address, $key);
            if ($name === null) {
                continue;
            }
            $names = [$name];
            // OpenStreetMap often drops "Kota"/"Kabupaten": a county is a regency, a city a kota.
            if (in_array($key, ['county', 'regency', 'city'], true) && preg_match('/^(kota|kabupaten|kab\.?|daerah|provinsi)\s/iu', $name) !== 1) {
                array_unshift($names, ($key === 'city' ? 'Kota ' : 'Kabupaten ').$name);
            }
            $areas[] = new GeocodedArea($names, $levels);
        }

        return $areas;
    }

    private function key(): ?string
    {
        $key = config('commerce.address_autofill.locationiq_key');

        return is_string($key) && preg_match('/^[A-Za-z0-9._-]{8,128}$/', $key) === 1 ? $key : null;
    }

    /** us1 (default) or eu1: the data centre's host. */
    private function host(): ?string
    {
        $region = config('commerce.address_autofill.locationiq_region') ?: 'us1';

        return is_string($region) && preg_match('/^[a-z]{2}[0-9]$/', $region) === 1 ? $region.'.locationiq.com' : null;
    }

    /** @param array<mixed> $address */
    private function field(array $address, string $key, int $max = 120): ?string
    {
        $value = $address[$key] ?? null;
        if (! is_string($value) || preg_match('/[\p{Cc}\p{Cf}]/u', $value) !== 0) {
            return null;
        }
        $value = trim($value);

        return $value !== '' && mb_strlen($value) <= $max ? $value : null;
    }
}
