<?php

declare(strict_types=1);

use Illuminate\Http\Client\Request;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\Http;
use Sunrice\Commerce\Contracts\ReverseGeocoder;
use Sunrice\Commerce\Regions\Geocoding\NominatimReverseGeocoder;
use Sunrice\Commerce\Regions\Geocoding\NullReverseGeocoder;
use Sunrice\Commerce\Regions\RegionImporter;
use Sunrice\Commerce\Settings\StoreSettings;

// The free OpenStreetMap fallback for "Use my location" (docs/addresses.md#address-lookup), replayed from a real
// Nominatim answer for the Furnishop showroom pin in Dago, Bandung.
beforeEach(function () {
    Http::preventStrayRequests();
    $this->mug = checkoutStore();
    (new RegionImporter(dirname(__DIR__, 2).'/Fixtures/regions-geocoding'))->import(4);
    app(StoreSettings::class)->saveSection('checkout', ['village_level' => true]);
    buyer();
    cartWith([[$this->mug, 1]]);
});

function nominatimFixture(string $name): array
{
    return json_decode((string) file_get_contents(dirname(__DIR__, 2)."/Fixtures/geocoding/nominatim/$name.json"), true, flags: JSON_THROW_ON_ERROR);
}

function useNominatim(?string $email = 'toko@furnishop.id'): void
{
    config(['commerce.address_autofill.nominatim_email' => $email, 'app.url' => 'https://furnishop.id']);
    app()->forgetInstance(ReverseGeocoder::class);
}

const DAGO = ['latitude' => -6.8925552, 'longitude' => 107.6135454];

it('is the last fallback: on only without another provider and with a real contact email', function () {
    $bound = fn () => get_class(app()->make(ReverseGeocoder::class));
    // The test app's mail address is a placeholder (hello@example.com): no contact, no Nominatim.
    expect($bound())->toBe(NullReverseGeocoder::class);

    useNominatim();
    expect($bound())->toBe(NominatimReverseGeocoder::class);
    config(['commerce.address_autofill.locationiq_key' => 'pk.testtesttesttest0123456789']);
    expect($bound())->not->toBe(NominatimReverseGeocoder::class);
    config(['commerce.address_autofill.locationiq_key' => null, 'commerce.address_autofill.nominatim' => false]);
    expect($bound())->toBe(NullReverseGeocoder::class);
    config(['commerce.address_autofill.nominatim' => true, 'commerce.address_autofill.driver' => 'none']);
    expect($bound())->toBe(NullReverseGeocoder::class);
    config(['commerce.address_autofill.driver' => 'nominatim', 'commerce.address_autofill.nominatim_url' => 'http://insecure.example/reverse']);
    expect($bound())->toBe(NullReverseGeocoder::class);
    config(['commerce.address_autofill.nominatim_url' => null, 'commerce.address_autofill.nominatim_email' => 'shop@toko.test']);
    expect($bound())->toBe(NullReverseGeocoder::class);
});

it('fills street, kelurahan, kecamatan, city, province and postcode from a Bandung answer, asking politely', function () {
    useNominatim();
    Http::fake(['nominatim.openstreetmap.org/*' => Http::response(nominatimFixture('kota-bandung-dago'))]);

    $response = $this->withCredentials()->postJson('http://localhost/en/checkout/location', [...DAGO, 'accuracy' => 15])
        ->assertOk()->assertJsonPath('status', 'review')->assertDontSee('toko@furnishop.id');
    expect($response->json('fields'))->toBe([
        'country' => 'ID', 'province_code' => '32', 'city_code' => '32.73', 'district_code' => '32.73.02', 'village_code' => '32.73.02.1002',
        'line1' => 'Jalan Ir. H. Djuanda', 'postal_code' => '40132',
    ])->and($response->json('regions'))->toBe([
        'province' => 'Jawa Barat', 'city' => 'Kota Bandung', 'district' => 'Coblong', 'village' => 'Lebak Gede',
    ]);

    Http::assertSent(function (Request $request) {
        parse_str((string) parse_url($request->url(), PHP_URL_QUERY), $query);

        return str_starts_with($request->url(), 'https://nominatim.openstreetmap.org/reverse?')
            && str_starts_with($request->header('User-Agent')[0] ?? '', 'SunriceCommerce/1.0 (furnishop.id;')
            && $query === ['lat' => '-6.8926', 'lon' => '107.6135', 'format' => 'jsonv2', 'addressdetails' => '1', 'zoom' => '18',
                'accept-language' => 'id', 'email' => 'toko@furnishop.id'];
    });
    // The ODbL credit sits under the button while this driver is used.
    $this->get('http://localhost/en/checkout')->assertOk()->assertSee('Address data © OpenStreetMap contributors')
        ->assertSee('href="https://www.openstreetmap.org/copyright"', false);
});

it('takes the postcode from the region data when OpenStreetMap has none, also when the form stops at the kecamatan', function () {
    useNominatim();
    $noVillage = nominatimFixture('no-postcode');
    unset($noVillage['address']['suburb']);
    Http::fake(['nominatim.openstreetmap.org/*' => Http::sequence()
        ->push(nominatimFixture('no-postcode'))->push(nominatimFixture('no-postcode'))->push($noVillage)]);

    $this->withCredentials()->postJson('http://localhost/en/checkout/location', [...DAGO, 'accuracy' => 15])
        ->assertOk()->assertJsonPath('fields.village_code', '32.73.02.1002')->assertJsonPath('fields.postal_code', '40132');

    app(StoreSettings::class)->saveSection('checkout', ['village_level' => false]);
    Cache::flush();
    $this->travel(2)->seconds();
    $this->withCredentials()->postJson('http://localhost/en/checkout/location', [...DAGO, 'accuracy' => 15])
        ->assertOk()->assertJsonPath('status', 'review')->assertJsonMissingPath('fields.village_code')
        ->assertJsonPath('fields.district_code', '32.73.02')->assertJsonPath('fields.postal_code', '40132');

    // Without a kelurahan the kecamatan's villages disagree (40131–40135): no postcode is guessed.
    Cache::flush();
    $this->travel(2)->seconds();
    $this->withCredentials()->postJson('http://localhost/en/checkout/location', [...DAGO, 'accuracy' => 15])
        ->assertOk()->assertJsonPath('fields.district_code', '32.73.02')->assertJsonMissingPath('fields.postal_code');
});

it('sends at most one request a second for the whole store, answers repeats from the cache, and keeps the daily cap', function () {
    useNominatim();
    config(['commerce.address_autofill.daily_limit' => 2]);
    Http::fake(['nominatim.openstreetmap.org/*' => Http::response(nominatimFixture('kota-bandung-dago'))]);
    $geocoder = app(NominatimReverseGeocoder::class);

    expect($geocoder->reverse(-6.8925552, 107.6135454, 15))->toHaveCount(1)
        // Same rounded position: the cache answers, nothing is sent.
        ->and($geocoder->reverse(-6.89256, 107.61354, 15))->toHaveCount(1)
        // Another position within the same second waits briefly, then gives up rather than exceed 1/s.
        ->and($geocoder->reverse(-6.9000, 107.6100, 15))->toBeNull();
    Http::assertSentCount(1);

    $this->travel(2)->seconds();
    expect($geocoder->reverse(-6.9000, 107.6100, 15))->toHaveCount(1);
    $this->travel(2)->seconds();
    // Third uncached lookup today: over the daily cap.
    expect($geocoder->reverse(-6.9100, 107.6100, 15))->toBeNull();
    Http::assertSentCount(2);
});

it('pauses after the server refuses (403/429) and never leaks the position on failures', function () {
    useNominatim();
    Http::fake(['nominatim.openstreetmap.org/*' => Http::sequence()->push('Too many', 429)->push(nominatimFixture('kota-bandung-dago'))]);

    $this->withCredentials()->postJson('http://localhost/en/checkout/location', [...DAGO, 'accuracy' => 15])
        ->assertStatus(503)->assertExactJson(['status' => 'failed']);
    $this->travel(2)->seconds();
    $this->withCredentials()->postJson('http://localhost/en/checkout/location', ['latitude' => -6.9, 'longitude' => 107.6, 'accuracy' => 15])
        ->assertStatus(503);
    Http::assertSentCount(1);
});

it('without any address lookup the button still sets the pin, and the lookup URL is absent', function () {
    $page = $this->get('http://localhost/en/checkout')->assertOk();
    $page->assertSee('data-commerce-use-location', false)->assertDontSee('data-commerce-location-credit', false);
    expect($page->getContent())->not->toMatch('/data-commerce-location data-url=/');
    $this->withCredentials()->postJson('http://localhost/en/checkout/location', [...DAGO, 'accuracy' => 15])->assertNotFound();
});
