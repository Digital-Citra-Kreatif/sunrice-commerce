<?php

declare(strict_types=1);

namespace Sunrice\Commerce\Regions\Geocoding;

/**
 * An area name whose administrative level the provider doesn't pin down (OpenStreetMap/Nominatim tags
 * an Indonesian kecamatan as `town`, `suburb`, `district` or `municipality` depending on the place).
 * Checkout tries it only at the listed levels and accepts it where it matches the local region tree.
 */
final readonly class GeocodedArea
{
    /**
     * @param  list<string>  $names  spellings to try, most specific first ("Kabupaten Bogor", "Bogor")
     * @param  list<'province'|'city'|'district'|'village'>  $levels
     */
    public function __construct(
        public array $names,
        public array $levels,
    ) {}
}
