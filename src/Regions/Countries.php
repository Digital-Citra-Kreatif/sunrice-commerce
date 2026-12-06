<?php

declare(strict_types=1);

namespace Sunrice\Commerce\Regions;

/** ISO 3166-1 alpha-2 countries with English and Indonesian names. */
final class Countries
{
    /** @var array<string, array{en: string, id: string}>|null */
    protected static ?array $all = null;

    /** @return array<string, array{en: string, id: string}> */
    public static function all(): array
    {
        return self::$all ??= require __DIR__.'/../../resources/data/countries.php';
    }

    public static function exists(string $code): bool
    {
        return isset(self::all()[strtoupper($code)]);
    }

    public static function alpha2(string $code): ?string
    {
        $code = strtoupper($code);
        if (strlen($code) === 3) {
            $codes = require __DIR__.'/../../resources/data/country-alpha3.php';
            $code = $codes[$code] ?? '';
        }

        return self::exists($code) ? $code : null;
    }

    public static function name(string $code, ?string $locale = null): string
    {
        $country = self::all()[strtoupper($code)] ?? null;
        if ($country === null) {
            return strtoupper($code);
        }

        return ($locale ?? app()->getLocale()) === 'id' ? $country['id'] : $country['en'];
    }

    /**
     * Withdrawn ISO 3166-1 codes still in the data (old addresses keep their names) but not offered:
     * they named a country twice in every select ("Germany" for DD and DE, "Serbia" three times…).
     */
    public const WITHDRAWN = ['AN', 'BU', 'CS', 'DD', 'DY', 'FX', 'HV', 'NH', 'RH', 'SU', 'TP', 'UK', 'VD', 'YD', 'YU', 'ZR'];

    /** @return array<int, array{value: string, label: string}> sorted by name, for selects (current codes only) */
    public static function options(?string $locale = null): array
    {
        $options = [];
        foreach (array_diff(array_keys(self::all()), self::WITHDRAWN) as $code) {
            $options[] = ['value' => $code, 'label' => self::name($code, $locale)];
        }
        usort($options, fn (array $a, array $b) => strcmp($a['label'], $b['label']));

        return $options;
    }
}
