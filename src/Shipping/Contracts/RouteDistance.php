<?php

declare(strict_types=1);

namespace Sunrice\Commerce\Shipping\Contracts;

use Sunrice\Commerce\Shipping\RouteDistanceUnavailable;
use Sunrice\Commerce\Support\Address;

/** The road distance between two routing addresses, in nonnegative integer meters. */
interface RouteDistance
{
    /**
     * Commerce passes postal fields and may include a trusted map point for the origin.
     *
     * @throws RouteDistanceUnavailable
     */
    public function meters(Address $origin, Address $destination): int;
}
