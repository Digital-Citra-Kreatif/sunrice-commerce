<?php

declare(strict_types=1);

namespace Sunrice\Commerce\Customers\Actions;

use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Validator;
use Illuminate\Support\Str;
use Sunrice\Commerce\Checkout\CheckoutData;
use Sunrice\Commerce\Customers\Models\Address;
use Sunrice\Commerce\Customers\Models\Customer;
use Sunrice\Commerce\Settings\StoreSettings;
use Sunrice\Commerce\Support\AddressRules;
use Sunrice\Commerce\Support\MapPin;
use Sunrice\Commerce\Support\ValidationMessages;

/** Creates or updates an address-book entry (region chain validated); handles the defaults. */
class SaveAddress
{
    /** The checkout's shipping address saved to the address book: a new entry, or `$address` edited in place. */
    public function fromCheckout(Customer $customer, CheckoutData $data, ?Address $address = null, bool $pinConfirmed = false): Address
    {
        $input = $data->get('shipping_address', []);
        $input['pin_confirmed'] = $pinConfirmed;
        $label = trim((string) ($input['label'] ?? ''));
        $input['label'] = $label !== '' ? $label : ($address !== null && filled($address->label) ? $address->label
            : mb_substr(Str::squish((string) ($input['line1'] ?? '')), 0, 60));
        if ($address !== null) {
            // An edit keeps the entry's defaults.
            $input['default_shipping'] = $address->default_shipping;
            $input['default_billing'] = $address->default_billing;
        }
        $settings = app(StoreSettings::class);

        return $this->handle($customer, $input, $address, requirements: [
            'phone' => (bool) $settings->get('checkout.require_phone', true),
            'postal_code' => (bool) $settings->get('checkout.require_postal_code', false),
            'village' => (bool) $settings->get('checkout.village_level', false),
        ], reuse: $address === null);
    }

    /**
     * @param  array<string, mixed>  $input
     * @param  array{phone?: bool, postal_code?: bool, village?: bool}  $requirements
     */
    public function handle(Customer $customer, array $input, ?Address $address = null, array $requirements = [], bool $reuse = false): Address
    {
        abort_if($address !== null && $address->customer_id !== $customer->id, 404);
        $validator = Validator::make(['address' => $input], [
            ...AddressRules::rules('address', $requirements),
            'address.label' => ['nullable', 'string', 'max:60'],
            'address.default_shipping' => ['nullable', 'boolean'],
            'address.default_billing' => ['nullable', 'boolean'],
        ], ValidationMessages::all());
        $validator->after(fn ($v) => AddressRules::after($v, 'address'));
        $validator->validate();

        $normalized = AddressRules::normalize($input)->toArray();
        $values = [
            ...array_intersect_key($normalized, array_flip(['name', 'phone', 'company', 'country', 'province_code', 'city_code', 'district_code', 'village_code',
                'province', 'city', 'district', 'village', 'state', 'postal_code', 'line1', 'line2', 'notes', ...MapPin::KEYS])),
            'label' => $input['label'] ?? null,
        ];
        // The pin the address already had, sent back unchanged with text that now describes another place (a form
        // without JavaScript, an old page): it no longer marks this address — unless the shopper ticked "Address and
        // pin are correct" on the map preview (pin_confirmed).
        if ($address !== null && $address->hasPin() && MapPin::has($values) && empty($input['pin_confirmed'])
            && MapPin::format((float) $values['latitude']) === MapPin::format((float) $address->latitude)
            && MapPin::format((float) $values['longitude']) === MapPin::format((float) $address->longitude)
            && MapPin::changedSubstantially($address->toAddress(), $values)) {
            $values = MapPin::without($values);
        }

        return DB::transaction(function () use ($customer, $address, $input, $values, $reuse): Address {
            // One save per customer at a time, locked before any plain read: two first addresses saved together
            // would both find an empty address book and both become the default.
            Customer::query()->whereKey($customer->id)->lockForUpdate()->firstOrFail();
            if ($reuse) {
                $existing = $customer->addresses()->where($values)->orderBy('id')->first();
                if ($existing !== null) {
                    return $existing;
                }
            }
            // The defaults may have moved since the caller read it; a stale flag would count as unchanged and not be written.
            $address?->refresh();

            $first = $customer->addresses()->doesntExist();
            foreach (['default_shipping', 'default_billing'] as $flag) {
                $values[$flag] = $first || (bool) ($input[$flag] ?? false);
                if ($values[$flag] && ! $first) {
                    // By id: an update by customer_id also locks the gap after the customer's addresses, where other
                    // customers' first addresses go (with none to update, two of them deadlocked on MySQL).
                    $ids = $customer->addresses()->where($flag, true)->when($address !== null, fn ($q) => $q->whereKeyNot($address->id))->pluck('id');
                    if ($ids->isNotEmpty()) {
                        Address::query()->whereKey($ids->all())->update([$flag => false]);
                    }
                }
            }
            $address ??= new Address(['customer_id' => $customer->id]);
            $address->fill($values)->save();

            return $address;
        });
    }
}
