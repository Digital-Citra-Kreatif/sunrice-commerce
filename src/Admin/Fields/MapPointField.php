<?php

declare(strict_types=1);

namespace Sunrice\Commerce\Admin\Fields;

use Sunrice\Cms\Fields\Field;
use Sunrice\Cms\Fields\FieldType;
use Sunrice\Cms\Fields\Schema;
use Sunrice\Commerce\Storefront\MapPins;
use Sunrice\Commerce\Support\Coordinates;
use Sunrice\Commerce\Support\MapPin;

/**
 * A map point as "latitude, longitude" text (Support\Coordinates, as Google Maps copies it), typed or picked on
 * the same map shoppers use for their pins (commerce-map.js: Leaflet + OpenStreetMap, or Google Maps with a key).
 * The store address's pin is one: the shipping origin for couriers that price by distance.
 */
class MapPointField extends FieldType
{
    public function type(): string
    {
        return 'commerce_map_point';
    }

    /** @return list<mixed> */
    public function rules(Field $field): array
    {
        return ['nullable', 'string', 'max:60', function (string $attribute, mixed $value, \Closure $fail): void {
            if ($value === null || $value === '') {
                return;
            }
            $point = Coordinates::parse($value);
            if ($point === null || ! MapPin::valid($point['latitude'], $point['longitude'])) {
                $fail(__('Enter the point as latitude, longitude, e.g. -6.2297, 106.8166.'));
            }
        }];
    }

    public function normalize(mixed $value, Field $field): mixed
    {
        $point = Coordinates::parse($value);

        return $point === null ? null : MapPin::format((float) $point['latitude']).', '.MapPin::format((float) $point['longitude']);
    }

    public function toAdmin(Field $field, Schema $schema): array
    {
        $map = array_intersect_key(MapPins::options(), array_flip(['provider', 'script', 'leaflet', 'tiles', 'attribution', 'google_key']));

        return ['config' => ['map' => $map, ...(array) $field->config]] + parent::toAdmin($field, $schema);
    }
}
