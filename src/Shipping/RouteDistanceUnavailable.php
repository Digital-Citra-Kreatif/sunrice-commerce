<?php

declare(strict_types=1);

namespace Sunrice\Commerce\Shipping;

use RuntimeException;

/** The provider could not produce a usable road distance. Keep messages free of request data. */
final class RouteDistanceUnavailable extends RuntimeException {}
