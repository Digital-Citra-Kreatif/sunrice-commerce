<?php

declare(strict_types=1);

use Illuminate\Http\Client\ConnectionException;
use Illuminate\Http\Client\Request;
use Illuminate\Support\Facades\Http;
use Sunrice\Commerce\CommerceServiceProvider;
use Sunrice\Commerce\Contracts\ReverseGeocoder;
use Sunrice\Commerce\Regions\Geocoding\GoogleReverseGeocoder;
use Sunrice\Commerce\Regions\Geocoding\LocationIqReverseGeocoder;
use Sunrice\Commerce\Regions\Geocoding\NullReverseGeocoder;
use Sunrice\Commerce\Regions\Geocoding\PeliasReverseGeocoder;
use Sunrice\Commerce\Regions\RegionImporter;
use Sunrice\Commerce\Settings\StoreSettings;

const GOOGLE_TEST_KEY = 'AIzaSyTESTtestTESTtestTESTtest12345';
const LOCATIONIQ_TEST_KEY = 'pk.testtesttesttest0123456789';

beforeEach(function () {
    Http::preventStrayRequests();
    $this->mug = checkoutStore();
    // Real region data for the cities in the saved provider responses.
    (new RegionImporter(dirname(__DIR__, 2).'/Fixtures/regions-geocoding'))->import(4);
    app(StoreSettings::class)->saveSection('checkout', ['village_level' => true]);
    buyer();
    cartWith([[$this->mug, 1]]);
});

function geocoderFixture(string $provider, string $name): array
{
    return json_decode((string) file_get_contents(dirname(__DIR__, 2)."/Fixtures/geocoding/$provider/$name.json"), true, flags: JSON_THROW_ON_ERROR);
}

function useGoogle(): void
{
    config(['commerce.address_autofill.google_key' => GOOGLE_TEST_KEY]);
    app()->forgetInstance(ReverseGeocoder::class);
}

function useLocationIq(?string $region = null): void
{
    config(['commerce.address_autofill.locationiq_key' => LOCATIONIQ_TEST_KEY, 'commerce.address_autofill.locationiq_region' => $region]);
    app()->forgetInstance(ReverseGeocoder::class);
}

it('picks the configured provider: Google first, then LocationIQ, then Pelias; a driver pins one', function () {
    $bound = fn () => get_class(app()->make(ReverseGeocoder::class));
    expect($bound())->toBe(NullReverseGeocoder::class);

    config(['commerce.address_autofill.pelias_url' => 'https://pelias.example.test/v1/reverse']);
    expect($bound())->toBe(PeliasReverseGeocoder::class);
    config(['commerce.address_autofill.locationiq_key' => LOCATIONIQ_TEST_KEY]);
    expect($bound())->toBe(LocationIqReverseGeocoder::class);
    config(['commerce.address_autofill.google_key' => GOOGLE_TEST_KEY]);
    expect($bound())->toBe(GoogleReverseGeocoder::class);

    config(['commerce.address_autofill.driver' => 'locationiq']);
    expect($bound())->toBe(LocationIqReverseGeocoder::class);
    config(['commerce.address_autofill.driver' => 'none']);
    expect($bound())->toBe(NullReverseGeocoder::class);
    config(['commerce.address_autofill.driver' => 'google', 'commerce.address_autofill.google_key' => 'short']);
    expect($bound())->toBe(NullReverseGeocoder::class);
});

it('shows the provider credit under the action only for Google and LocationIQ', function () {
    config(['commerce.storefront.map_pins' => false]);
    $this->get('http://localhost/checkout')->assertOk()->assertDontSee('data-commerce-use-location', false);

    useGoogle();
    $this->get('http://localhost/checkout')->assertOk()
        ->assertSee('Pencarian alamat oleh')
        ->assertSee('<span class="commerce-location__brand"  translate="no" >Google Maps</span>', false);
    $this->get('http://localhost/en/account/addresses')->assertOk()
        ->assertSee('Address lookup by')->assertSee('data-commerce-location-credit', false);

    config(['commerce.address_autofill.driver' => 'locationiq']);
    useLocationIq();
    $this->get('http://localhost/checkout')->assertOk()
        ->assertSee('Search by LocationIQ.com')->assertSee('href="https://locationiq.com"', false)
        ->assertDontSee('Google Maps');

    config(['commerce.address_autofill.driver' => 'pelias', 'commerce.address_autofill.pelias_url' => 'https://pelias.example.test/v1/reverse']);
    app()->forgetInstance(ReverseGeocoder::class);
    $this->get('http://localhost/checkout')->assertOk()
        ->assertSee('data-commerce-use-location', false)->assertDontSee('data-commerce-location-credit', false);
});

it('maps Google results to the Indonesian region chain and street', function (string $fixture, array $position, string $status, array $fields) {
    useGoogle();
    Http::fake(['maps.googleapis.com/*' => Http::response(geocoderFixture('google', $fixture))]);

    $response = $this->withCredentials()->postJson('http://localhost/en/checkout/location', [...$position, 'accuracy' => 12])
        ->assertOk()->assertJsonPath('status', $status)->assertDontSee(GOOGLE_TEST_KEY);
    expect($response->json('fields'))->toBe($fields);

    Http::assertSent(function (Request $request) use ($position) {
        parse_str((string) parse_url($request->url(), PHP_URL_QUERY), $query);

        return str_starts_with($request->url(), 'https://maps.googleapis.com/maps/api/geocode/json?')
            && $query === ['latlng' => $position['latitude'].','.$position['longitude'], 'language' => 'id', 'key' => GOOGLE_TEST_KEY];
    });
})->with([
    'Kota Bandung, rooftop address' => ['kota-bandung', ['latitude' => -6.9032, 'longitude' => 107.6187], 'review', [
        'country' => 'ID', 'province_code' => '32', 'city_code' => '32.73', 'district_code' => '32.73.09', 'village_code' => '32.73.09.1003',
        'line1' => 'Jalan Diponegoro No. 22', 'postal_code' => '40115',
    ]],
    'Jakarta Selatan, approximate: regions only' => ['jakarta-selatan', ['latitude' => -6.2615, 'longitude' => 106.8106], 'partial', [
        'country' => 'ID', 'province_code' => '31', 'city_code' => '31.74', 'district_code' => '31.74.07', 'village_code' => '31.74.07.1010',
        'postal_code' => '12150',
    ]],
    'Kabupaten Bandung village from a broader result' => ['kabupaten-bandung', ['latitude' => -7.0253, 'longitude' => 107.5197], 'review', [
        'country' => 'ID', 'province_code' => '32', 'city_code' => '32.04', 'district_code' => '32.04.37', 'village_code' => '32.04.37.2011',
        'line1' => 'Jalan Raya Soreang - Banjaran', 'postal_code' => '40912',
    ]],
    'abroad' => ['singapore', ['latitude' => 1.284, 'longitude' => 103.851], 'review', [
        'country' => 'SG', 'city' => 'Singapura', 'line1' => '1 Raffles Place', 'postal_code' => '048616',
    ]],
]);

it('keeps a Google address number only when the result is precise and close', function () {
    useGoogle();
    $google = geocoderFixture('google', 'kota-bandung');
    $far = $google;
    $far['results'][1]['geometry']['location'] = ['lat' => -6.9052, 'lng' => 107.6187];
    $partial = $google;
    $partial['results'][1]['partial_match'] = true;
    Http::fake(['maps.googleapis.com/*' => Http::sequence()->push($far)->push($partial)]);

    $geocoder = app(GoogleReverseGeocoder::class);
    expect($geocoder->reverse(-6.9032, 107.6187, 12)[0]->street)->toBeNull()
        ->and($geocoder->reverse(-6.9033, 107.6187, 12)[0]->street)->toBeNull();
});

it('fails closed on Google error statuses without exposing the key, and pauses after a refused key or quota', function () {
    useGoogle();
    Http::fake(['maps.googleapis.com/*' => Http::sequence()
        ->push(geocoderFixture('google', 'zero-results'))
        ->push(geocoderFixture('google', 'invalid-request'))
        ->push('Service Unavailable', 503)
        ->push(str_repeat('x', 65537))
        ->push(geocoderFixture('google', 'request-denied'))]);
    $geocoder = app(GoogleReverseGeocoder::class);

    expect($geocoder->reverse(-6.90, 107.60, 12))->toBe([])
        ->and($geocoder->reverse(-6.91, 107.60, 12))->toBeNull()
        ->and($geocoder->reverse(-6.92, 107.60, 12))->toBeNull()
        ->and($geocoder->reverse(-6.93, 107.60, 12))->toBeNull();

    $this->withCredentials()->postJson('http://localhost/checkout/location', ['latitude' => -6.94, 'longitude' => 107.6, 'accuracy' => 12])
        ->assertStatus(503)->assertExactJson(['status' => 'failed']);
    // Paused for a minute: no further requests.
    expect($geocoder->reverse(-6.95, 107.60, 12))->toBeNull();
    Http::assertSentCount(5);
});

it('pauses on Google OVER_QUERY_LIMIT and never lets a transport exception carry the key out', function () {
    useGoogle();
    Http::fake(['maps.googleapis.com/*' => Http::sequence()
        ->pushResponse(Http::response(geocoderFixture('google', 'over-query-limit')))]);
    expect(app(GoogleReverseGeocoder::class)->reverse(-6.90, 107.60, 12))->toBeNull();
    expect(app(GoogleReverseGeocoder::class)->reverse(-6.91, 107.60, 12))->toBeNull();
    Http::assertSentCount(1);

    cache()->flush();
    Http::fake(fn (Request $request) => throw new ConnectionException('cURL error 28 for '.$request->url()));
    $this->withCredentials()->postJson('http://localhost/checkout/location', ['latitude' => -6.9, 'longitude' => 107.6, 'accuracy' => 12])
        ->assertStatus(503)->assertExactJson(['status' => 'failed'])->assertDontSee(GOOGLE_TEST_KEY);
});

it('caches one answer per rounded position and stops at the store-wide daily cap', function () {
    useGoogle();
    config(['commerce.address_autofill.daily_limit' => 2]);
    Http::fake(['maps.googleapis.com/*' => Http::response(geocoderFixture('google', 'kota-bandung'))]);
    $geocoder = app(GoogleReverseGeocoder::class);

    expect($geocoder->reverse(-6.90321, 107.61872, 12))->toHaveCount(1)
        ->and($geocoder->reverse(-6.90318, 107.61866, 12)[0]->street)->toBe('Jalan Diponegoro No. 22');
    Http::assertSentCount(1);

    expect($geocoder->reverse(-6.91, 107.61, 12))->toHaveCount(1);
    // The cap is reached: a new position gets no lookup, a cached one still answers.
    expect($geocoder->reverse(-6.92, 107.61, 12))->toBeNull()
        ->and($geocoder->reverse(-6.9032, 107.6187, 12))->toHaveCount(1);
    Http::assertSentCount(2);

    $this->withCredentials()->postJson('http://localhost/checkout/location', ['latitude' => -6.93, 'longitude' => 107.61, 'accuracy' => 12])
        ->assertStatus(503)->assertExactJson(['status' => 'failed']);
    Http::assertSentCount(2);
});

it('maps LocationIQ (OpenStreetMap) areas to the Indonesian region chain', function (string $fixture, string $status, array $fields) {
    useLocationIq();
    Http::fake(['us1.locationiq.com/*' => Http::response(geocoderFixture('locationiq', $fixture))]);

    $response = $this->withCredentials()->postJson('http://localhost/en/checkout/location', ['latitude' => -6.9032, 'longitude' => 107.6187, 'accuracy' => 20])
        ->assertOk()->assertJsonPath('status', $status)->assertDontSee(LOCATIONIQ_TEST_KEY);
    expect($response->json('fields'))->toBe($fields);
})->with([
    'Kota Bandung, house number' => ['kota-bandung', 'review', [
        'country' => 'ID', 'province_code' => '32', 'city_code' => '32.73', 'district_code' => '32.73.09', 'village_code' => '32.73.09.1003',
        'line1' => 'Jalan Diponegoro No. 22', 'postal_code' => '40115',
    ]],
    'Jakarta Selatan, kecamatan recovered from the kelurahan' => ['jakarta-selatan', 'partial', [
        'country' => 'ID', 'province_code' => '31', 'city_code' => '31.74', 'district_code' => '31.74.07', 'village_code' => '31.74.07.1010',
        'postal_code' => '12150',
    ]],
    'Kabupaten Bandung, desa without kecamatan' => ['kabupaten-bandung', 'partial', [
        'country' => 'ID', 'province_code' => '32', 'city_code' => '32.04', 'district_code' => '32.04.37', 'village_code' => '32.04.37.2011',
        'postal_code' => '40912',
    ]],
    'unqualified county is the regency' => ['kabupaten-bogor', 'partial', [
        'country' => 'ID', 'province_code' => '32', 'city_code' => '32.01', 'district_code' => '32.01.30', 'village_code' => '32.01.30.2005',
        'postal_code' => '16680',
    ]],
    'regency and kecamatan of the same name' => ['kabupaten-sleman', 'review', [
        'country' => 'ID', 'province_code' => '34', 'city_code' => '34.04', 'district_code' => '34.04.13', 'village_code' => '34.04.13.2003',
        'line1' => 'Jalan Parasamya', 'postal_code' => '55511',
    ]],
    'unqualified city is the kota' => ['kota-bekasi', 'review', [
        'country' => 'ID', 'province_code' => '32', 'city_code' => '32.75', 'district_code' => '32.75.02', 'village_code' => '32.75.02.1005',
        'line1' => 'Jalan Melur 5', 'postal_code' => '17136',
    ]],
    'abroad' => ['singapore', 'review', [
        'country' => 'SG', 'city' => 'Singapura', 'line1' => '1 Raffles Place', 'postal_code' => '048616',
    ]],
]);

it('asks LocationIQ with rounded coordinates on the configured data centre and fails closed', function () {
    useLocationIq('eu1');
    Http::fake(['eu1.locationiq.com/*' => Http::sequence()
        ->push(geocoderFixture('locationiq', 'no-result'), 404)
        ->push('{"error":"Rate Limited Second"}', 429)]);
    $geocoder = app(LocationIqReverseGeocoder::class);

    expect($geocoder->reverse(-6.903249, 107.618712, 12))->toBe([])
        ->and($geocoder->reverse(-6.95, 107.6, 12))->toBeNull()
        ->and($geocoder->reverse(-6.96, 107.6, 12))->toBeNull()
        ->and($geocoder->reverse(-6.9, 107.6, 101))->toBe([]);
    Http::assertSentCount(2);
    Http::assertSent(function (Request $request) {
        parse_str((string) parse_url($request->url(), PHP_URL_QUERY), $query);

        return str_starts_with($request->url(), 'https://eu1.locationiq.com/v1/reverse?') && $query === [
            'key' => LOCATIONIQ_TEST_KEY, 'lat' => '-6.9032', 'lon' => '107.6187', 'format' => 'json',
            'addressdetails' => '1', 'showdistance' => '1', 'accept-language' => 'id',
        ];
    });

    config(['commerce.address_autofill.locationiq_region' => 'https://evil.example']);
    expect($geocoder->available())->toBeFalse();
});

it('drops a LocationIQ street that lies beyond the device accuracy, and oversized responses', function () {
    useLocationIq();
    $far = geocoderFixture('locationiq', 'kota-bandung');
    $far['distance'] = 140.0;
    Http::fake(['us1.locationiq.com/*' => Http::sequence()->push($far)->push(str_repeat('x', 65537))]);
    $geocoder = app(LocationIqReverseGeocoder::class);

    $match = $geocoder->reverse(-6.9032, 107.6187, 30)[0];
    expect($match->street)->toBeNull()->and($match->areas)->not->toBeEmpty()
        ->and($geocoder->reverse(-6.91, 107.6187, 30))->toBeNull();
});

it('fills the provider keys into an address_autofill block published before 0.6.17', function () {
    config(['commerce.address_autofill' => ['pelias_url' => null, 'pelias_token' => null]]);
    $_ENV['COMMERCE_GOOGLE_GEOCODING_KEY'] = $_SERVER['COMMERCE_GOOGLE_GEOCODING_KEY'] = GOOGLE_TEST_KEY;
    try {
        $provider = app()->getProvider(CommerceServiceProvider::class);
        (fn () => $this->fillAddressAutofillConfig())->call($provider);
    } finally {
        unset($_ENV['COMMERCE_GOOGLE_GEOCODING_KEY'], $_SERVER['COMMERCE_GOOGLE_GEOCODING_KEY']);
    }

    expect(config('commerce.address_autofill'))->toMatchArray([
        'pelias_url' => null, 'google_key' => GOOGLE_TEST_KEY, 'locationiq_region' => 'us1', 'daily_limit' => 300, 'cache_seconds' => 86400,
    ]);
    app()->forgetInstance(ReverseGeocoder::class);
    expect(app(ReverseGeocoder::class))->toBeInstanceOf(GoogleReverseGeocoder::class);
});
