<?php

declare(strict_types=1);

namespace Sunrice\Commerce\Checkout;

use Sunrice\Commerce\Cart\Models\Cart;
use Sunrice\Commerce\Pricing\CalculationState;
use Sunrice\Commerce\Settings\StoreSettings;
use Sunrice\Commerce\Support\AddressRules;
use Sunrice\Commerce\Support\MapPin;

/**
 * What the customer entered at checkout, kept on the cart
 * (commerce_carts.checkout) so a reload keeps it. Passwords are never
 * stored here.
 */
final class CheckoutData
{
    public const KEYS = [
        'email', 'phone', 'name', 'shipping_address', 'billing_same', 'billing_address', 'shipping_rate', 'payment_method',
        'notes', 'dropship', 'terms', 'fields', 'save_address', 'address_id', 'use_points', 'points_amount',
    ];

    /** @param  array<string, mixed>  $values */
    public function __construct(public readonly array $values = []) {}

    public static function fromCart(?Cart $cart): self
    {
        return new self((array) $cart?->checkout);
    }

    /**
     * Posted checkout input, cleaned (addresses normalized with region
     * names), laid over what was stored.
     *
     * @param  array<string, mixed>  $input
     */
    public function merge(array $input): self
    {
        $values = $this->values;
        foreach (self::KEYS as $key) {
            if (! array_key_exists($key, $input)) {
                continue;
            }
            $value = $input[$key];
            $values[$key] = match ($key) {
                'shipping_address' => is_array($value) ? self::normalizeShippingAddress($value) : null,
                'billing_address' => is_array($value) ? AddressRules::normalize($value)->toArray() : null,
                'billing_same', 'terms', 'save_address', 'use_points' => filter_var($value, FILTER_VALIDATE_BOOLEAN),
                'email' => is_string($value) ? mb_strtolower(trim($value)) : null,
                'dropship' => is_array($value) ? $value : [],
                'fields' => self::sanitizeFields($value),
                'address_id' => is_numeric($value) ? (int) $value : null,
                // Points typed with thousands separators ("150.000") or plain; empty: as many as allowed.
                'points_amount' => is_scalar($value) && ($digits = preg_replace('/\D+/', '', (string) $value)) !== '' ? min((int) $digits, PHP_INT_MAX >> 8) : null,
                default => is_scalar($value) ? trim((string) $value) : null,
            };
        }
        // Checkboxes that are absent from a full form post are unticked.
        if (($input['_form'] ?? null) === 'checkout') {
            foreach (['billing_same', 'terms', 'save_address'] as $flag) {
                $values[$flag] = filter_var($input[$flag] ?? false, FILTER_VALIDATE_BOOLEAN);
            }
            if (! array_key_exists('payment_method', $input)) {
                $values['payment_method'] = null;
            }
            $values['dropship'] = (array) ($input['dropship'] ?? []);
        }

        return new self($values);
    }

    /** @param  array<string, mixed>  $input
     * @return array<string, string|null>
     */
    private static function normalizeShippingAddress(array $input): array
    {
        $address = AddressRules::normalize($input)->toArray();
        $label = is_string($input['label'] ?? null) ? trim($input['label']) : '';
        if ($label !== '') {
            $address['label'] = $label;
        }

        return $address;
    }

    public function get(string $key, mixed $default = null): mixed
    {
        $value = data_get($this->values, $key);

        return $value === null || $value === '' ? $default : $value;
    }

    public function email(): ?string
    {
        return $this->get('email');
    }

    public function phone(): ?string
    {
        return $this->get('phone');
    }

    /** @return array<string, string|null>|null */
    public function shippingAddress(): ?array
    {
        $address = $this->get('shipping_address');

        if (! is_array($address)) {
            return null;
        }
        unset($address['label']);

        return array_filter($address) !== [] ? $address : null;
    }

    /**
     * Whether a whole shipping address was entered: a street and its place (the district in Indonesia, the city
     * abroad). The form always sends its country, and the recipient's name and phone come from the contact
     * details, so those alone are no address yet.
     */
    public function hasShippingAddress(): bool
    {
        $address = $this->shippingAddress();
        if ($address === null || ! filled($address['line1'] ?? null)) {
            return false;
        }

        return ($address['country'] ?? 'ID') === 'ID' ? filled($address['district_code'] ?? null) : filled($address['city'] ?? null);
    }

    public function billingSame(): bool
    {
        return (bool) $this->get('billing_same', true);
    }

    /**
     * The billing address: the shipping address unless another was given; none for pickup, which asks no address.
     *
     * @return array<string, string|null>|null
     */
    public function billingAddress(): ?array
    {
        if ($this->isPickup()) {
            return null;
        }
        if ($this->billingSame()) {
            $address = $this->shippingAddress();

            // The map pin is for the courier, not the invoice.
            return $address === null ? null : MapPin::without($address);
        }
        $address = $this->get('billing_address');

        return is_array($address) && array_filter($address) !== [] ? MapPin::without($address) : null;
    }

    public function shippingRate(): ?string
    {
        return $this->get('shipping_rate');
    }

    public function paymentMethod(): ?string
    {
        return $this->get('payment_method');
    }

    public function isPickup(): bool
    {
        return str_starts_with((string) $this->shippingRate(), 'pickup:');
    }

    /** @return array{enabled: bool, name: string|null, phone: string|null} */
    public function dropship(): array
    {
        $d = (array) $this->get('dropship', []);

        return ['enabled' => filter_var($d['enabled'] ?? false, FILTER_VALIDATE_BOOLEAN), 'name' => $d['name'] ?? null, 'phone' => $d['phone'] ?? null];
    }

    /** @return array<string, mixed> */
    public function fields(): array
    {
        return self::sanitizeFields($this->get('fields', []));
    }

    /**
     * Only declared checkout extension field handles (and optional company fields) are persisted on placed orders.
     *
     * @return array<string, mixed>
     */
    public function allowedFields(CalculationState $state): array
    {
        $allowed = array_map(
            fn (array $field): string => (string) $field['handle'],
            app(CheckoutFields::class)->for($this, $state),
        );
        if ((bool) app(StoreSettings::class)->get('checkout.company_fields', false)) {
            $allowed[] = 'company';
            $allowed[] = 'tax_id';
        }

        return array_intersect_key($this->fields(), array_flip(array_unique($allowed)));
    }

    /** @return array<string, string|int|float|bool|null> */
    private static function sanitizeFields(mixed $raw): array
    {
        if (! is_array($raw)) {
            return [];
        }
        $clean = [];
        foreach ($raw as $key => $value) {
            if (! is_string($key) || preg_match('/^[A-Za-z0-9_.-]{1,64}$/', $key) !== 1) {
                continue;
            }
            if (is_bool($value) || is_int($value) || is_float($value) || $value === null) {
                $clean[$key] = $value;
            } elseif (is_string($value)) {
                $clean[$key] = mb_substr(trim($value), 0, 2000);
            }
            if (count($clean) >= 50) {
                break;
            }
        }

        return $clean;
    }

    /**
     * The pricing context changes this data implies: destination (none
     * for pickup), billing address, chosen rate and payment method, email
     * and phone, and whether to redeem points.
     *
     * @return array<string, mixed>
     */
    public function context(): array
    {
        $shipping = $this->shippingAddress();
        $destination = $this->isPickup() ? null : $shipping;

        return array_filter([
            'destination' => $destination,
            'deliveryDestination' => $this->isPickup() ? $shipping : null,
            'billingAddress' => $this->billingAddress(),
            'shippingRate' => $this->shippingRate(),
            'paymentMethod' => $this->paymentMethod(),
            'email' => $this->email(),
            'phone' => $destination['phone'] ?? $this->phone(),
            'usePoints' => (bool) $this->get('use_points', false),
            'pointsAmount' => is_int($amount = $this->get('points_amount')) ? $amount : null,
        ], fn ($v) => $v !== null);
    }

    /** @return array<string, mixed> */
    public function toArray(): array
    {
        return $this->values;
    }
}
