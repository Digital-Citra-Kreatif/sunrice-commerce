<?php

declare(strict_types=1);

namespace Sunrice\Commerce\Support;

use SensitiveParameter;

/**
 * A delivery address's map pin: latitude and longitude (WGS84, 7 decimals) and where the shopper got it,
 * `gps` ("Use my location"), `map` (placed on the map) or `geocoded` (the map's suggestion for the typed address,
 * accepted with "Use this pin"). A pin is only ever set by the shopper's own action and is personal data: it is
 * never logged, sent to analytics or kept in cached pages (docs/addresses.md#map-pins).
 *
 * @api
 */
final class MapPin
{
    public const array SOURCES = ['gps', 'map', 'geocoded'];

    /** The address keys a pin uses. */
    public const array KEYS = ['latitude', 'longitude', 'pin_source'];

    /** Indonesia's bounding box (with a little sea around it): south, west, north, east. */
    public const array INDONESIA = [-11.5, 94.5, 6.5, 141.5];

    /**
     * Validation rules for a pin under an address prefix ("shipping_address.").
     *
     * @return array<string, array<int, mixed>>
     */
    public static function rules(string $prefix): array
    {
        $p = $prefix === '' ? '' : rtrim($prefix, '.').'.';

        return [
            "{$p}latitude" => ['nullable', "required_with:{$p}longitude", 'numeric', 'between:-90,90'],
            "{$p}longitude" => ['nullable', "required_with:{$p}latitude", 'numeric', 'between:-180,180'],
            "{$p}pin_source" => ['nullable', 'string', 'in:'.implode(',', self::SOURCES)],
        ];
    }

    /** Whether a point is a real place on the map (finite, in range) and, for an Indonesian address, in Indonesia. */
    public static function valid(#[SensitiveParameter] mixed $latitude, #[SensitiveParameter] mixed $longitude, ?string $country = null): bool
    {
        $lat = self::number($latitude);
        $lng = self::number($longitude);
        if ($lat === null || $lng === null || abs($lat) > 90 || abs($lng) > 180 || ($lat == 0.0 && $lng == 0.0)) {
            return false;
        }
        if (strtoupper((string) $country) === 'ID' && (bool) config('commerce.maps.indonesia_bounds', true)) {
            [$south, $west, $north, $east] = self::INDONESIA;

            return $lat >= $south && $lat <= $north && $lng >= $west && $lng <= $east;
        }

        return true;
    }

    /**
     * The address with its pin cleaned: both numbers rounded to 7 decimals as text and a known source, or no pin
     * at all (an incomplete, malformed or out-of-range pin is dropped, never half kept).
     *
     * @param  array<string, mixed>  $address
     * @return array<string, mixed>
     */
    public static function clean(#[SensitiveParameter] array $address): array
    {
        $lat = $address['latitude'] ?? null;
        $lng = $address['longitude'] ?? null;
        if (! self::valid($lat, $lng, is_string($address['country'] ?? null) ? $address['country'] : null)) {
            return self::without($address);
        }
        $source = $address['pin_source'] ?? null;

        return [
            ...$address,
            'latitude' => self::format((float) self::number($lat)),
            'longitude' => self::format((float) self::number($lng)),
            'pin_source' => is_string($source) && in_array($source, self::SOURCES, true) ? $source : null,
        ];
    }

    /**
     * @param  array<string, mixed>  $address
     * @return array<string, mixed> the address without a pin
     */
    public static function without(array $address): array
    {
        return array_replace($address, ['latitude' => null, 'longitude' => null, 'pin_source' => null]);
    }

    /** @param  array<string, mixed>|null  $address */
    public static function has(#[SensitiveParameter] ?array $address): bool
    {
        return $address !== null && self::valid($address['latitude'] ?? null, $address['longitude'] ?? null);
    }

    /**
     * Whether an edit changed the address enough that its pin no longer belongs to it: another country, city or
     * district, or a street line rewritten (not just a typo fixed or a house number added). commerce.js asks the
     * same question while the shopper types (pinMoved()).
     *
     * @param  array<string, mixed>  $before
     * @param  array<string, mixed>  $after
     */
    public static function changedSubstantially(array $before, array $after): bool
    {
        $text = fn (array $a, string $key): string => mb_strtolower(trim((string) ($a[$key] ?? '')));
        if (strtoupper($text($before, 'country') ?: 'id') !== strtoupper($text($after, 'country') ?: 'id')) {
            return true;
        }
        foreach (['city_code', 'district_code', 'city'] as $key) {
            if ($text($before, $key) !== '' && $text($before, $key) !== $text($after, $key)) {
                return true;
            }
        }

        return self::streetRewritten($text($before, 'line1'), $text($after, 'line1'));
    }

    /** The street line changed by more than a third of its letters (at least 4); filling it in or adding to it ("Blok C") is no rewrite. */
    public static function streetRewritten(string $before, string $after): bool
    {
        $clean = fn (string $s): string => trim((string) preg_replace('/[^\p{L}\p{N}]+/u', ' ', mb_strtolower($s)));
        $a = $clean($before);
        $b = $clean($after);
        if ($a === '' || $a === $b || str_contains($b, $a)) {
            return false;
        }
        $longest = max(mb_strlen($a), mb_strlen($b));

        return self::distance($a, $b) > max(3, (int) floor($longest / 3));
    }

    /** "Open in Google Maps" for staff (and couriers they share it with). */
    public static function googleMapsUrl(#[SensitiveParameter] string|float $latitude, #[SensitiveParameter] string|float $longitude): string
    {
        return 'https://www.google.com/maps/search/?api=1&query='.rawurlencode(self::format((float) $latitude).','.self::format((float) $longitude));
    }

    public static function format(#[SensitiveParameter] float $degrees): string
    {
        $text = rtrim(rtrim(number_format($degrees, 7, '.', ''), '0'), '.');

        return $text === '-0' ? '0' : $text;
    }

    private static function number(#[SensitiveParameter] mixed $value): ?float
    {
        if (is_string($value)) {
            $value = trim($value);
            if (! preg_match('/^-?\d{1,3}(\.\d{1,15})?$/', $value)) {
                return null;
            }
            $value = (float) $value;
        }
        if (is_int($value)) {
            $value = (float) $value;
        }

        return is_float($value) && is_finite($value) ? $value : null;
    }

    /** Levenshtein on characters (multibyte-safe), for short street lines. */
    private static function distance(string $a, string $b): int
    {
        $x = mb_str_split($a);
        $y = mb_str_split($b);
        $previous = range(0, count($y));
        foreach ($x as $i => $cx) {
            $current = [$i + 1];
            foreach ($y as $j => $cy) {
                $current[$j + 1] = min($previous[$j + 1] + 1, $current[$j] + 1, $previous[$j] + ($cx === $cy ? 0 : 1));
            }
            $previous = $current;
        }

        return (int) end($previous);
    }
}
