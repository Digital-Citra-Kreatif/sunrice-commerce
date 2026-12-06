<?php

declare(strict_types=1);

namespace Sunrice\Commerce\Admin\Fields;

use Sunrice\Cms\Fields\Field;
use Sunrice\Cms\Fields\FieldType;
use Sunrice\Cms\Fields\Schema;
use Sunrice\Commerce\Admin\PickerOptions;
use Sunrice\Commerce\Regions\Region;

/**
 * Several values chosen from a searchable list, where a value the list
 * doesn't have can be added as typed: a list of strings.
 * config: options ([{value, label}] or strings), source (countries |
 * provinces | id_regions (provinces, then cities and regencies) | shipping_types | payment_methods | roles: options filled when the form is
 * drawn, by names only: a code shows as a muted `hint` only where two
 * names collide), creatable (default true), uppercase (values stored in capitals).
 * A comma-separated string is read as its parts.
 */
class ChoicesField extends FieldType
{
    public const SOURCES = ['countries', 'provinces', 'id_regions', 'shipping_types', 'payment_methods', 'roles'];

    public function type(): string
    {
        return 'commerce_choices';
    }

    /** @return list<mixed> */
    public function rules(Field $field): array
    {
        return [function (string $attribute, mixed $value, \Closure $fail): void {
            if ($value !== null && ! is_string($value) && ! is_array($value)) {
                $fail(__('validation.array', ['attribute' => $attribute]));
            }
        }];
    }

    public function nestedRules(Field $field, string $key, mixed $value): array
    {
        return is_array($value) ? ["{$key}.*" => ['nullable', 'string', 'max:100']] : [];
    }

    public function defaultValue(Field $field): mixed
    {
        return [];
    }

    /** @return list<string> */
    public function normalize(mixed $value, Field $field): mixed
    {
        $values = is_array($value) ? $value : explode(',', (string) $value);
        $values = array_filter(array_map(fn ($v) => trim((string) $v), $values), fn (string $v) => $v !== '');
        if ($field->config('uppercase', false)) {
            $values = array_map('strtoupper', $values);
        }

        return array_values(array_unique($values));
    }

    public function toAdmin(Field $field, Schema $schema): array
    {
        $config = ['creatable' => true, ...(array) $field->config];
        $source = $config['source'] ?? null;
        if (is_string($source) && in_array($source, self::SOURCES, true)) {
            $config['options'] = [...self::options($source), ...(array) ($config['options'] ?? [])];
        }

        return ['config' => $config] + parent::toAdmin($field, $schema);
    }

    /** @return list<array{value: string, label: string, hint?: string}> */
    public static function options(string $source): array
    {
        return match ($source) {
            'countries' => PickerOptions::countries(),
            'provinces' => PickerOptions::provinces(),
            'id_regions' => (function (): array {
                $regions = Region::query()->active()->whereIn('level', [Region::LEVELS['province'], Region::LEVELS['city']])->orderBy('level')->orderBy('name')->get(['code', 'name', 'level', 'parent_code']);
                $provinces = $regions->where('level', Region::LEVELS['province'])->pluck('name', 'code');

                return PickerOptions::distinct($regions->map(fn (Region $r) => ['value' => (string) $r->code, 'label' => $r->level === Region::LEVELS['province']
                    ? "{$r->name} ".__('(province)') : "{$r->name}, ".($provinces[$r->parent_code] ?? $r->parent_code)])->values()->all());
            })(),
            'shipping_types' => PickerOptions::shippingTypes(),
            'payment_methods' => PickerOptions::paymentMethods(),
            'roles' => PickerOptions::roles(),
            default => [],
        };
    }
}
