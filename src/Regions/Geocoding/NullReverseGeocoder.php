<?php

declare(strict_types=1);

namespace Sunrice\Commerce\Regions\Geocoding;

use SensitiveParameter;
use Sunrice\Commerce\Contracts\ReverseGeocoder;

final class NullReverseGeocoder implements ReverseGeocoder
{
    public function available(): bool
    {
        return false;
    }

    public function reverse(
        #[SensitiveParameter] float $latitude,
        #[SensitiveParameter] float $longitude,
        #[SensitiveParameter] float $accuracy,
    ): ?array {
        return null;
    }
}
