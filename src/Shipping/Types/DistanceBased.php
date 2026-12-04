<?php

declare(strict_types=1);

namespace Sunrice\Commerce\Shipping\Types;

use Sunrice\Commerce\Shipping\Contracts\ShippingMethodType;
use Sunrice\Commerce\Shipping\Models\ShippingMethod;
use Sunrice\Commerce\Shipping\RouteDistances;
use Sunrice\Commerce\Shipping\ShippingRate;
use Sunrice\Commerce\Shipping\ShippingRequest;
use Sunrice\Commerce\Support\MoneyFormatter;

final class DistanceBased implements ShippingMethodType
{
    public function __construct(private RouteDistances $distances, private MoneyFormatter $money) {}

    public static function key(): string
    {
        return 'distance';
    }

    public function label(): string
    {
        return __('commerce::shipping.distance.type');
    }

    public function settingsSchema(): array
    {
        return [
            ['handle' => 'price_per_km', 'type' => 'commerce_money', 'label' => __('commerce::shipping.distance.price_per_km'), 'required' => true],
            ['handle' => 'base_fee', 'type' => 'commerce_money', 'label' => __('commerce::shipping.distance.base_fee')],
            ['handle' => 'minimum_fee', 'type' => 'commerce_money', 'label' => __('commerce::shipping.distance.minimum_fee'), 'instructions' => __('commerce::shipping.distance.minimum_help')],
            ['handle' => 'max_distance_km', 'type' => 'text', 'translatable' => false, 'label' => __('commerce::shipping.distance.max_distance'), 'instructions' => __('commerce::shipping.distance.max_help')],
        ];
    }

    public function settingsRules(): array
    {
        return ['max_distance_km' => [function (string $attribute, mixed $value, \Closure $fail): void {
            if ($value !== null && $value !== '' && self::maximumMeters($value) === null) {
                $fail(__('commerce::shipping.distance.invalid_max'));
            }
        }]];
    }

    public function rates(ShippingRequest $request, ShippingMethod $method): array
    {
        $price = $method->setting('price_per_km');
        $base = $method->setting('base_fee') ?? 0;
        $minimum = $method->setting('minimum_fee') ?? 0;
        $configuredMaximum = $method->setting('max_distance_km');
        $maximum = self::maximumMeters($configuredMaximum);

        if (! is_int($price) || $price < 0 || ! is_int($base) || $base < 0 || ! is_int($minimum) || $minimum < 0
            || ($configuredMaximum !== null && $configuredMaximum !== '' && $maximum === null) || $request->destination === null) {
            return [];
        }
        $meters = $this->distances->forDelivery($request->origin, $request->destination);
        if ($meters === null || ($maximum !== null && $meters > $maximum)) {
            return [];
        }
        $cost = self::cost($price, $base, $meters);
        if ($cost === null) {
            return [];
        }

        $label = __('commerce::shipping.distance.rate', ['title' => $method->titleFor(), 'price' => $this->money->format($price)]);

        return [ShippingRate::for($method, max($minimum, $cost), label: $label)];
    }

    private static function maximumMeters(mixed $km): ?int
    {
        if ((! is_string($km) && ! is_int($km)) || ! preg_match('/\A(\d+)(?:\.(\d{1,3}))?\z/', (string) $km, $parts)) {
            return null;
        }
        $meters = filter_var(ltrim($parts[1].str_pad($parts[2] ?? '', 3, '0'), '0'), FILTER_VALIDATE_INT, ['options' => ['min_range' => 1]]);

        return $meters === false ? null : $meters;
    }

    /** Split the calculation so fractional kilometers round half up without float math or overflow. */
    private static function cost(int $price, int $base, int $meters): ?int
    {
        $remainder = $meters % 1000;
        $fraction = intdiv($price, 1000) * $remainder + intdiv(($price % 1000) * $remainder + 500, 1000);
        $whole = intdiv($meters, 1000);
        $room = PHP_INT_MAX - $base - $fraction;
        if ($room < 0 || ($whole > 0 && $price > intdiv($room, $whole))) {
            return null;
        }

        return $base + $whole * $price + $fraction;
    }
}
