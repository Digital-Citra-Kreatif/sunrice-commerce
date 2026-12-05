<?php

declare(strict_types=1);

namespace Sunrice\Commerce\Regions\Geocoding;

/**
 * One plausible address. Supply only the components the provider can substantiate.
 * $areas (Indonesia): loosely levelled area names, used instead of the fixed region fields when given.
 */
final readonly class GeocodedAddress
{
    /** @param list<GeocodedArea> $areas */
    public function __construct(
        public string $country,
        public ?string $province = null,
        public ?string $municipality = null,
        public ?string $district = null,
        public ?string $village = null,
        public ?string $street = null,
        public ?string $postalCode = null,
        public array $areas = [],
    ) {}
}
