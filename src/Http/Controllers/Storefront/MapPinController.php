<?php

declare(strict_types=1);

namespace Sunrice\Commerce\Http\Controllers\Storefront;

use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use SensitiveParameter;
use Sunrice\Commerce\Customers\CurrentCustomer;
use Sunrice\Commerce\Regions\Countries;
use Sunrice\Commerce\Regions\Geocoding\AddressLocator;
use Sunrice\Commerce\Regions\Region;
use Sunrice\Commerce\Storefront\MapPins;

/**
 * Where the map-pin picker opens for a typed address (a signed-in shopper's address form): the address
 * itself, else its city, looked up with the store's geocoder. {status: address|city|none, latitude, longitude}.
 */
final class MapPinController
{
    public function locate(#[SensitiveParameter] Request $request, AddressLocator $locator): JsonResponse
    {
        if (! MapPins::enabled() || app(CurrentCustomer::class)->get() === null || ! $request->isJson()) {
            return $this->result(['status' => 'none'], 404);
        }
        $text = function (string $key, int $max = 190) use ($request): string {
            $value = $request->json($key);

            return is_string($value) && preg_match('/[\p{Cc}\p{Cf}]/u', $value) !== 1 ? mb_substr(trim($value), 0, $max) : '';
        };
        $country = strtoupper($text('country', 2)) ?: 'ID';
        if (! Countries::exists($country)) {
            return $this->result(['status' => 'none'], 422);
        }
        $names = [];
        foreach (['district_code', 'city_code', 'province_code'] as $field) {
            $code = $text($field, 13);
            $names[$field] = $country === 'ID' && $code !== '' ? (string) Region::query()->whereKey($code)->value('name') : '';
        }
        $countryName = Countries::name($country, 'en');
        $city = $country === 'ID' ? $names['city_code'] : $text('city', 120);
        $region = $country === 'ID' ? $names['province_code'] : $text('state', 120);
        $street = $text('line1');
        $queries = [
            $street !== '' && $city !== '' ? implode(', ', array_filter([$street, $names['district_code'], $city, $region, $countryName])) : '',
            $city !== '' ? implode(', ', array_filter([$names['district_code'], $city, $region, $countryName])) : '',
        ];
        $point = $locator->locate($queries, $country);
        if ($point === null) {
            return $this->result(['status' => 'none']);
        }

        return $this->result([
            'status' => $point['precision'] === 0 ? 'address' : 'city',
            'latitude' => round($point['latitude'], 7),
            'longitude' => round($point['longitude'], 7),
        ]);
    }

    /** @param  array<string, mixed>  $body */
    private function result(array $body, int $status = 200): JsonResponse
    {
        return response()->json($body, $status, ['Cache-Control' => 'no-store']);
    }
}
