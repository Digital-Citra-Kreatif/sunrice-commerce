<?php

declare(strict_types=1);

namespace Sunrice\Commerce\Shipping;

use Illuminate\Support\Arr;
use Illuminate\Support\Facades\Validator;
use Sunrice\Commerce\Settings\StoreSettings;
use Sunrice\Commerce\Shipping\Contracts\RouteDistance;
use Sunrice\Commerce\Support\Address;
use Sunrice\Commerce\Support\AddressRules;
use Sunrice\Commerce\Support\Coordinates;

/** Project inputs to routing fields and reuse the result for each pair within the request. */
final class RouteDistances
{
    private const POSTAL = ['line1', 'line2', 'country', 'state', 'province', 'city', 'district', 'village', 'postal_code'];

    private const REGION_CODES = ['province_code', 'city_code', 'district_code', 'village_code'];

    /** @var array<string, int|null> */
    private array $distances = [];

    public function __construct(private RouteDistance $provider, private StoreSettings $settings) {}

    public function forDelivery(Address $origin, Address $destination): ?int
    {
        $point = Coordinates::parse($origin->get('latitude').','.$origin->get('longitude'));
        if ($point === null && $origin->get('line1') === null) {
            return null;
        }

        $origin = Address::fromArray([...Arr::only($origin->toArray(), [...self::POSTAL, ...self::REGION_CODES]), ...($point ?? [])]);
        $input = Arr::only($destination->toArray(), [...self::POSTAL, ...self::REGION_CODES]);
        $key = hash('sha256', serialize([$origin, $input]));

        if (! array_key_exists($key, $this->distances)) {
            $this->distances[$key] = $this->lookup($origin, $input);
        }

        return $this->distances[$key];
    }

    /** @param array<string, string|null> $input */
    private function lookup(Address $origin, array $input): ?int
    {
        $rules = AddressRules::rules('', [
            'village' => (bool) $this->settings->get('checkout.village_level', false),
            'postal_code' => (bool) $this->settings->get('checkout.require_postal_code', false),
        ]);
        $validator = Validator::make($input, Arr::except($rules, ['name', 'phone', 'company', 'notes']));
        $validator->after(fn ($validator) => AddressRules::after($validator, ''));
        if ($validator->fails()) {
            return null;
        }

        $originFields = Arr::only($origin->toArray(), [...self::POSTAL, 'latitude', 'longitude']);
        if ($origin->isIndonesian() && $origin->get('latitude') === null && $origin->regionCodes() !== []) {
            // Store settings save region codes. Resolve their names for the postal waypoint.
            $resolved = AddressRules::normalize($origin->toArray())->toArray();
            $originFields = array_replace($originFields, array_filter(Arr::only($resolved, self::POSTAL)));
        }
        $destination = Address::fromArray(Arr::only(AddressRules::normalize($input)->toArray(), self::POSTAL));
        try {
            $meters = $this->provider->meters(Address::fromArray($originFields), $destination);
        } catch (RouteDistanceUnavailable) {
            return null;
        }

        return $meters >= 0 ? $meters : null;
    }
}
