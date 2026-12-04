<?php

declare(strict_types=1);

namespace Sunrice\Commerce\Shipping;

use Illuminate\Http\Client\ConnectionException;
use Illuminate\Support\Facades\Http;
use Sunrice\Commerce\Regions\Countries;
use Sunrice\Commerce\Shipping\Contracts\RouteDistance;
use Sunrice\Commerce\Support\Address;

final class GoogleRoutes implements RouteDistance
{
    public const ENDPOINT = 'https://routes.googleapis.com/directions/v2:computeRoutes';

    private const ADDRESS_TYPES = ['street_address', 'premise', 'subpremise', 'plus_code', 'point_of_interest', 'establishment'];

    public function __construct(#[\SensitiveParameter] private string $key) {}

    public function meters(Address $origin, Address $destination): int
    {
        $waypoints = ['origin' => $this->waypoint($origin), 'destination' => $this->waypoint($destination)];
        $fields = ['routes.distanceMeters'];
        foreach ($waypoints as $name => $waypoint) {
            if (isset($waypoint['address'])) {
                $fields[] = "geocodingResults.$name.geocoderStatus.code";
                $fields[] = "geocodingResults.$name.partialMatch";
                $fields[] = "geocodingResults.$name.type";
            }
        }

        try {
            $response = Http::acceptJson()->withoutRedirecting()->connectTimeout(1)->timeout(3)->withHeaders([
                'X-Goog-Api-Key' => $this->key,
                'X-Goog-FieldMask' => implode(',', $fields),
            ])->post(self::ENDPOINT, [...$waypoints, 'travelMode' => 'DRIVE', 'routingPreference' => 'TRAFFIC_UNAWARE']);
        } catch (ConnectionException) {
            throw new RouteDistanceUnavailable('The route distance request could not connect or timed out.');
        }
        if (! $response->successful()) {
            throw new RouteDistanceUnavailable('The route distance provider rejected the request.');
        }

        $meters = $response->json('routes.0.distanceMeters');
        if (! is_int($meters) || $meters < 0) {
            throw new RouteDistanceUnavailable('The route distance provider returned no valid distance.');
        }

        foreach ($waypoints as $name => $waypoint) {
            if (isset($waypoint['address']) && ! $this->preciseMatch($response->json("geocodingResults.$name"))) {
                throw new RouteDistanceUnavailable('A routing address could not be matched precisely.');
            }
        }

        return $meters;
    }

    /** @return array{address: string}|array{location: array{latLng: array{latitude: float, longitude: float}}} */
    private function waypoint(Address $address): array
    {
        if ($address->get('latitude') !== null && $address->get('longitude') !== null) {
            return ['location' => ['latLng' => ['latitude' => (float) $address->get('latitude'), 'longitude' => (float) $address->get('longitude')]]];
        }

        $region = $address->isIndonesian() ? ['village', 'district', 'city', 'province'] : ['city', 'state'];
        $parts = array_map($address->get(...), ['line1', 'line2', ...$region, 'postal_code']);

        return ['address' => implode(', ', [...array_filter($parts), Countries::name($address->country(), 'en')])];
    }

    private function preciseMatch(mixed $result): bool
    {
        return is_array($result)
            && ($result['partialMatch'] ?? false) === false
            && data_get($result, 'geocoderStatus.code', 0) === 0
            && is_array($result['type'] ?? null)
            && array_any($result['type'], fn ($type) => in_array($type, self::ADDRESS_TYPES, true));
    }
}
