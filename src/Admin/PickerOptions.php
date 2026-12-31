<?php

declare(strict_types=1);

namespace Sunrice\Commerce\Admin;

use Spatie\Permission\Models\Role;
use Sunrice\Commerce\Payments\PaymentManager;
use Sunrice\Commerce\Regions\Countries;
use Sunrice\Commerce\Regions\Region;
use Sunrice\Commerce\Shipping\Models\ShippingMethod;
use Sunrice\Commerce\Shipping\ShippingTypes;

/**
 * The options of the admin's pickers, by the names staff know: the store's
 * own payment and shipping titles, role names as people read them, places
 * without their codes. A stored code shows only as a muted `hint`, and only
 * where two options would otherwise read the same (see distinct()).
 */
class PickerOptions
{
    /**
     * Gives options whose labels collide (case-insensitive) their value as
     * a hint, so staff can still tell them apart.
     *
     * @param  list<array{value: string, label: string, hint?: string}>  $options
     * @return list<array{value: string, label: string, hint?: string}>
     */
    public static function distinct(array $options): array
    {
        $seen = [];
        foreach ($options as $option) {
            $key = mb_strtolower(trim($option['label'].' '.($option['hint'] ?? '')));
            $seen[$key] = ($seen[$key] ?? 0) + 1;
        }

        return array_map(function (array $option) use ($seen): array {
            $key = mb_strtolower(trim($option['label'].' '.($option['hint'] ?? '')));
            if ($seen[$key] > 1) {
                $option['hint'] = isset($option['hint']) && $option['hint'] !== '' ? "{$option['hint']} · {$option['value']}" : $option['value'];
            }

            return $option;
        }, $options);
    }

    /** A role's name as people read it: "shop-manager" reads "Shop manager"; a name with capitals or spaces stays. */
    public static function roleName(string $name): string
    {
        return preg_match('/^[a-z0-9]+(?:[-_][a-z0-9]+)*$/', $name) === 1 ? ucfirst(str_replace(['-', '_'], ' ', $name)) : $name;
    }

    /**
     * A stored key (tax class, reason…) as words: "zero_rated" reads "Zero rated".
     */
    public static function words(string $key): string
    {
        return self::roleName($key);
    }

    /**
     * @param  list<string>|null  $only  limit to these role names
     * @return list<array{value: string, label: string, hint?: string}>
     */
    public static function roles(?array $only = null): array
    {
        $names = Role::query()->when($only !== null, fn ($q) => $q->whereIn('name', $only))->orderBy('name')->pluck('name')
            ->map(fn ($name) => (string) $name)->all();
        $options = array_map(fn (string $name) => ['value' => $name, 'label' => self::roleName($name)], $names);
        usort($options, fn (array $a, array $b) => strcasecmp($a['label'], $b['label']));

        return self::distinct($options);
    }

    /**
     * The payment methods by the titles shoppers see at checkout.
     *
     * @param  array<string, string|null>  $extra  method key => title for methods no longer installed (e.g. from past orders)
     * @return list<array{value: string, label: string, hint?: string}>
     */
    public static function paymentMethods(array $extra = []): array
    {
        $options = [];
        foreach (app(PaymentManager::class)->all() as $key => $method) {
            $options[$key] = ['value' => (string) $key, 'label' => PaymentManager::titleOf($method) ?: $method->label()];
        }
        foreach ($extra as $key => $title) {
            $options[$key] ??= ['value' => (string) $key, 'label' => filled($title) ? (string) $title : self::words((string) $key)];
        }

        return self::distinct(array_values($options));
    }

    /**
     * Shipping method types (what vouchers and payment methods match on), named by
     * the store's own methods of that type ("Collect from the Dago showroom"),
     * with the kind as a muted hint; types the store hasn't set up come last.
     *
     * @return list<array{value: string, label: string, hint?: string}>
     */
    public static function shippingTypes(): array
    {
        $titles = [];
        foreach (ShippingMethod::query()->orderBy('position')->orderBy('id')->get() as $method) {
            $title = trim($method->titleFor());
            if ($title !== '' && ! in_array($title, $titles[$method->type] ?? [], true)) {
                $titles[$method->type][] = $title;
            }
        }
        $used = [];
        $unused = [];
        foreach (app(ShippingTypes::class)->options() as $key => $label) {
            if (isset($titles[$key])) {
                $name = implode(', ', $titles[$key]);
                $used[] = ['value' => (string) $key, 'label' => $name] + (mb_strtolower($name) !== mb_strtolower($label) ? ['hint' => $label] : []);
            } else {
                $unused[] = ['value' => (string) $key, 'label' => $label, 'hint' => __('Not set up')];
            }
        }

        return self::distinct([...$used, ...$unused]);
    }

    /** @return list<array{value: string, label: string, hint?: string}> */
    public static function countries(): array
    {
        return self::distinct(Countries::options());
    }

    /** @return list<array{value: string, label: string, hint?: string}> */
    public static function provinces(): array
    {
        return self::distinct(Region::query()->active()->where('level', Region::LEVELS['province'])->orderBy('name')->get(['code', 'name'])
            ->map(fn (Region $r) => ['value' => (string) $r->code, 'label' => (string) $r->name])->values()->all());
    }

    /**
     * Where an order came from, as staff say it.
     */
    public static function channel(?string $channel): string
    {
        return match ($channel) {
            null, '' => '',
            'storefront' => __('Online store'),
            'admin' => __('Staff'),
            'quote' => __('Price quote'),
            'whatsapp' => 'WhatsApp',
            'mcp' => __('AI assistant'),
            'api' => 'API',
            default => self::words($channel),
        };
    }

    /** @return list<array{value: string, label: string}> */
    public static function channels(): array
    {
        return array_map(fn (string $c) => ['value' => $c, 'label' => self::channel($c)], ['storefront', 'admin', 'whatsapp', 'mcp', 'api']);
    }
}
