<?php

declare(strict_types=1);

namespace Sunrice\Commerce\Customers\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Sunrice\Commerce\Support\MapPin;

/**
 * A saved address of a customer (address book).
 *
 * @property int $id
 * @property int $customer_id
 * @property string|null $label
 * @property string $name
 * @property string|null $phone
 * @property string|null $company
 * @property string $country
 * @property string|null $province_code
 * @property string|null $city_code
 * @property string|null $district_code
 * @property string|null $village_code
 * @property string|null $province
 * @property string|null $city
 * @property string|null $district
 * @property string|null $village
 * @property string|null $state
 * @property string|null $postal_code
 * @property string $line1
 * @property string|null $line2
 * @property string|null $notes
 * @property string|null $latitude map pin (Support\MapPin), 7 decimals
 * @property string|null $longitude
 * @property string|null $pin_source gps, map or geocoded
 * @property bool $default_shipping
 * @property bool $default_billing
 */
class Address extends Model
{
    protected $table = 'commerce_addresses';

    protected $guarded = [];

    protected $casts = ['default_shipping' => 'boolean', 'default_billing' => 'boolean', 'latitude' => 'decimal:7', 'longitude' => 'decimal:7'];

    /** @return BelongsTo<Customer, $this> */
    public function customer(): BelongsTo
    {
        return $this->belongsTo(Customer::class);
    }

    /** @return array<string, mixed> the address as checkout data (with its map pin, for the shopper's own pages only) */
    public function toAddress(): array
    {
        $address = $this->only(['name', 'phone', 'company', 'country', 'province_code', 'city_code', 'district_code', 'village_code',
            'province', 'city', 'district', 'village', 'state', 'postal_code', 'line1', 'line2', 'notes']);

        return [...$address, ...array_intersect_key(MapPin::clean([...$address, ...$this->only(MapPin::KEYS)]), array_flip(MapPin::KEYS))];
    }

    public function hasPin(): bool
    {
        return $this->latitude !== null && $this->longitude !== null;
    }
}
