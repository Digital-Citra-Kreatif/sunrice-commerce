<?php

declare(strict_types=1);

namespace Sunrice\Commerce\Support\Nulls;

use Sunrice\Commerce\Shipping\Contracts\RouteDistance;
use Sunrice\Commerce\Shipping\RouteDistanceUnavailable;
use Sunrice\Commerce\Support\Address;

final class NullRouteDistance implements RouteDistance
{
    public function meters(Address $origin, Address $destination): int
    {
        throw new RouteDistanceUnavailable('No route distance provider is configured.');
    }
}
