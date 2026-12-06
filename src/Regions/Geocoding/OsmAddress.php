<?php

declare(strict_types=1);

namespace Sunrice\Commerce\Regions\Geocoding;

use Sunrice\Commerce\Regions\Countries;

/**
 * Reads a Nominatim-format reverse result (OpenStreetMap data: Nominatim itself, LocationIQ) into a
 * GeocodedAddress. Indonesian area names are passed on loosely levelled (GeocodedArea), since OpenStreetMap tags a
 * kecamatan as `town`, `suburb`, `district` or `municipality` depending on the place.
 *
 * @internal
 */
final class OsmAddress
{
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

    /**
     * @param  array<mixed>  $result  one reverse result (with `address`)
     * @param  float  $radius  the device's accuracy in metres: a house number further away isn't the shopper's
     * @param  float|null  $distance  metres from the position to the matched object, when known
     */
    public static function parse(array $result, float $radius, ?float $distance): ?GeocodedAddress
    {
        $address = $result['address'] ?? null;
        if (! is_array($address)) {
            return null;
        }
        $country = Countries::alpha2(strtoupper(self::field($address, 'country_code', 2) ?? ''));
        if ($country === null) {
            return null;
        }

        // The street and house number belong to the matched object: only when it is within the device's accuracy.
        $near = $distance !== null && $distance >= 0 && $distance <= $radius;
        $road = self::field($address, 'road', 200) ?? self::field($address, 'pedestrian', 200);
        $number = $near ? self::field($address, 'house_number', 20) : null;
        $street = $road === null || ($distance !== null && ! $near) ? null : match (true) {
            $number === null => $road,
            $country === 'ID' => $road.' No. '.$number,
            in_array($country, self::NUMBER_FIRST, true) => $number.' '.$road,
            default => $road.' '.$number,
        };
        $postcode = self::field($address, 'postcode', 12);
        if ($postcode !== null && preg_match('/^[A-Za-z0-9 -]{3,12}$/', $postcode) !== 1) {
            $postcode = null;
        }

        if ($country === 'ID') {
            return new GeocodedAddress(
                country: 'ID',
                province: self::field($address, 'state'),
                street: $street,
                postalCode: $postcode,
                areas: self::areas($address),
            );
        }

        $city = null;
        foreach (['city', 'town', 'village', 'municipality', 'hamlet'] as $key) {
            $city ??= self::field($address, $key);
        }

        return new GeocodedAddress(
            country: $country,
            province: self::field($address, 'state'),
            municipality: $city,
            street: $street,
            postalCode: $postcode,
        );
    }

    /** Great-circle distance in metres. */
    public static function metres(float $lat1, float $lng1, float $lat2, float $lng2): float
    {
        $rad = M_PI / 180;
        $a = sin(($lat2 - $lat1) * $rad / 2) ** 2 + cos($lat1 * $rad) * cos($lat2 * $rad) * sin(($lng2 - $lng1) * $rad / 2) ** 2;

        return 6371000 * 2 * atan2(sqrt($a), sqrt(1 - $a));
    }

    /**
     * @param  array<mixed>  $address
     * @return list<GeocodedArea>
     */
    private static function areas(array $address): array
    {
        $areas = [];
        foreach (self::AREAS as $key => $levels) {
            $name = self::field($address, $key);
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

    /** @param array<mixed> $address */
    private static function field(array $address, string $key, int $max = 120): ?string
    {
        $value = $address[$key] ?? null;
        if (! is_string($value) || preg_match('/[\p{Cc}\p{Cf}]/u', $value) !== 0) {
            return null;
        }
        $value = trim($value);

        return $value !== '' && mb_strlen($value) <= $max ? $value : null;
    }
}
