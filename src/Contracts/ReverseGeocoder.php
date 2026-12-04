<?php

declare(strict_types=1);

namespace Sunrice\Commerce\Contracts;

use SensitiveParameter;
use Sunrice\Commerce\Regions\Geocoding\GeocodedAddress;

interface ReverseGeocoder
{
    public function available(): bool;

    /**
     * Return nearby plausible matches for a WGS84 position and browser accuracy in metres.
     * An empty list means no confident match. Null means the service is unavailable.
     *
     * @return list<GeocodedAddress>|null
     */
    public function reverse(
        #[SensitiveParameter] float $latitude,
        #[SensitiveParameter] float $longitude,
        #[SensitiveParameter] float $accuracy,
    ): ?array;
}
