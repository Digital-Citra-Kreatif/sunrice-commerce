<?php

declare(strict_types=1);

use Illuminate\Http\Client\Request;
use Illuminate\Support\Facades\Http;
use Sunrice\Commerce\Shipping\Contracts\RouteDistance;
use Sunrice\Commerce\Shipping\GoogleRoutes;
use Sunrice\Commerce\Shipping\RouteDistanceUnavailable;
use Sunrice\Commerce\Support\Address;
use Sunrice\Commerce\Support\Nulls\NullRouteDistance;

beforeEach(function () {
    Http::preventStrayRequests();
    config(['commerce.shipping.google_routes.api_key' => 'fixture-key']);
    $this->origin = Address::fromArray([
        'country' => 'US', 'line1' => '100 Market St', 'line2' => 'Suite 200', 'city' => 'San Francisco', 'state' => 'CA', 'postal_code' => '94105',
        'name' => 'Private name', 'phone' => '123456', 'notes' => 'Private note',
    ]);
    $this->destination = Address::fromArray([
        'country' => 'ID', 'line1' => 'Jl. Contoh 17', 'line2' => 'Blok B', 'village' => 'Sukarasa', 'district' => 'Sukasari',
        'city' => 'Bandung', 'province' => 'Jawa Barat', 'postal_code' => '40152',
    ]);
});

function routeFixture(int $meters): array
{
    return ['routes' => [['distanceMeters' => $meters]], 'geocodingResults' => [
        'origin' => ['type' => ['premise']],
        'destination' => ['geocoderStatus' => ['code' => 0], 'type' => ['street_address'], 'partialMatch' => false],
    ]];
}

it('sends structured postal addresses and only the fields needed to validate a distance', function () {
    Http::fake([GoogleRoutes::ENDPOINT => Http::response(routeFixture(2375))]);

    expect(app(RouteDistance::class)->meters($this->origin, $this->destination))->toBe(2375);
    Http::assertSentCount(1);
    Http::assertSent(fn (Request $request) => $request->url() === GoogleRoutes::ENDPOINT
        && $request->method() === 'POST'
        && $request->hasHeader('X-Goog-Api-Key', 'fixture-key')
        && $request->hasHeader('X-Goog-FieldMask', 'routes.distanceMeters,geocodingResults.origin.geocoderStatus.code,geocodingResults.origin.partialMatch,geocodingResults.origin.type,geocodingResults.destination.geocoderStatus.code,geocodingResults.destination.partialMatch,geocodingResults.destination.type')
        && $request->data() === [
            'origin' => ['address' => '100 Market St, Suite 200, San Francisco, CA, 94105, United States'],
            'destination' => ['address' => 'Jl. Contoh 17, Blok B, Sukarasa, Sukasari, Bandung, Jawa Barat, 40152, Indonesia'],
            'travelMode' => 'DRIVE', 'routingPreference' => 'TRAFFIC_UNAWARE',
        ]);
});

it('uses a trusted origin point and accepts an explicit zero-distance route', function () {
    $fixture = routeFixture(0);
    unset($fixture['geocodingResults']['origin']);
    Http::fake([GoogleRoutes::ENDPOINT => Http::response($fixture)]);
    $origin = Address::fromArray(['latitude' => '-6.91', 'longitude' => '107.62']);

    expect(app(RouteDistance::class)->meters($origin, $this->destination))->toBe(0);
    Http::assertSent(fn (Request $request) => $request['origin'] === ['location' => ['latLng' => ['latitude' => -6.91, 'longitude' => 107.62]]]
        && ! str_contains($request->header('X-Goog-FieldMask')[0], 'geocodingResults.origin'));
});

it('raises a data-free typed failure when the provider cannot quote', function (Closure $response) {
    Http::fake([GoogleRoutes::ENDPOINT => $response()]);

    expect(fn () => app(RouteDistance::class)->meters($this->origin, $this->destination))->toThrow(RouteDistanceUnavailable::class);
})->with([
    'timeout' => fn () => Http::failedConnection('fixture connection timeout'),
    'non-success status' => fn () => Http::response('private provider error', 429),
    'no route' => fn () => Http::response(['routes' => []]),
    'invalid json' => fn () => Http::response('not json'),
    'missing meters' => fn () => Http::response(['routes' => [[]]]),
    'string meters' => fn () => Http::response(['routes' => [['distanceMeters' => '1250']]]),
    'negative distance' => fn () => Http::response(routeFixture(-1)),
    'partial address' => fn () => Http::response(array_replace_recursive(routeFixture(1250), ['geocodingResults' => ['destination' => ['partialMatch' => true]]])),
    'street-level match' => fn () => Http::response(array_replace_recursive(routeFixture(1250), ['geocodingResults' => ['destination' => ['type' => ['route']]]])),
    'geocoder failure' => fn () => Http::response(array_replace_recursive(routeFixture(1250), ['geocodingResults' => ['destination' => ['geocoderStatus' => ['code' => 3]]]])),
]);

it('is disabled without a server key', function () {
    config(['commerce.shipping.google_routes.api_key' => null]);
    Http::fake();

    expect(app(RouteDistance::class))->toBeInstanceOf(NullRouteDistance::class);
    expect(fn () => app(RouteDistance::class)->meters($this->origin, $this->destination))->toThrow(RouteDistanceUnavailable::class);
    Http::assertNothingSent();
});
