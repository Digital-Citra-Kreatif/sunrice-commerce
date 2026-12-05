{{--
    $data, $settings, $savedAddresses (the signed-in account's), $extraFields.
    Pickup asks no address: the address block (data-commerce-shipping-address) hides while a pickup rate is chosen,
    and so does the whole section (data-commerce-delivery-only) unless extension fields live in it. The inputs stay in
    the form so the courier rates stay listed; the server ignores them for pickup.
--}}
@php($L = \Sunrice\Commerce\Storefront\Layout::class)
@php($shippingFields = collect($extraFields)->where('section', 'shipping'))
<fieldset class="commerce-checkout__section" id="shipping" @if ($shippingFields->isEmpty()) data-commerce-delivery-only @if ($data->isPickup()) hidden @endif @endif>
    <legend>{{ __('commerce::checkout.sections.shipping') }}</legend>
    <div data-commerce-shipping-address @if ($data->isPickup()) hidden @endif>
            <label class="commerce-field" data-commerce-saved-address-picker @if ($savedAddresses->isEmpty()) hidden @endif><span>{{ __('commerce::checkout.saved_address') }}</span>
                <select name="address_id" data-commerce-saved-address>
                    <option value="" data-placeholder="{{ __('commerce::checkout.new_address') }}">{{ $data->get('shipping_address.label', __('commerce::checkout.new_address')) }}</option>
                    @foreach ($savedAddresses as $saved)
                        <option value="{{ $saved->id }}" data-address='@json($saved->toAddress())' @selected((int) $data->get('address_id') === $saved->id)>{{ $saved->label ?: $saved->line1 }} · {{ $saved->name }}</option>
                    @endforeach
                </select>
            </label>
            @if ($savedAddresses->isNotEmpty())
                <button type="submit" name="action" value="use_saved_address" class="commerce-button commerce-button--secondary" data-commerce-address-fallback>{{ __('commerce::checkout.address_picker.use_saved') }}</button>
            @endif
        <div class="commerce-checkout-address" data-commerce-address-card hidden>
            <address data-commerce-address-summary aria-live="polite" hidden></address>
            <button type="button" class="commerce-link commerce-checkout-address__add" data-commerce-open-address
                data-add-label="{{ __('commerce::checkout.address_picker.open') }}" data-change-label="{{ __('commerce::checkout.address_picker.edit') }}"
                aria-haspopup="dialog" aria-controls="checkout-address-dialog">{{ __('commerce::checkout.address_picker.open') }}</button>
        </div>
        <div data-commerce-address-editor @if ($errors->has('shipping_address') || $errors->has('shipping_address.*')) data-commerce-address-errors @endif
            data-phone-required="{{ $settings->get('checkout.require_phone', true) ? '1' : '0' }}"
            data-postal-required="{{ $settings->get('checkout.require_postal_code', false) ? '1' : '0' }}">
            @if ($locationAutofillUrl ?? null)
                <div data-commerce-location data-url="{{ $locationAutofillUrl }}" hidden>
                    <button type="button" class="commerce-link"
                        data-commerce-use-location>{{ __('commerce::checkout.location.action') }}</button>
                    <p class="commerce-muted" data-commerce-location-status role="status"
                        @foreach (['working', 'review', 'partial', 'ambiguous', 'denied', 'unavailable', 'timeout', 'failed', 'preserved'] as $message)
                            data-{{ $message }}="{{ __('commerce::checkout.location.'.$message) }}"
                        @endforeach
                    ></p>
                </div>
            @endif
            <label class="commerce-field">
                <span>{{ __('commerce::checkout.address_picker.label') }}</span>
                <input type="text" name="shipping_address[label]" value="{{ $data->get('shipping_address.label') }}"
                    placeholder="{{ __('commerce::checkout.address_picker.label_example') }}" maxlength="60" autocomplete="off" {{ commerce_field_error_attributes('shipping_address.label') }}>
                @include($L::view('partials.field-error'), ['name' => 'shipping_address.label'])
            </label>
            @include($L::view('partials.address-fields'), [
                'prefix' => 'shipping_address', 'address' => $data->shippingAddress() ?? ['name' => $data->get('name'), 'phone' => $data->phone()],
                'company' => false, 'line2' => (bool) $settings->get('checkout.address_line2', true),
            ])
                <label class="commerce-check"><input type="checkbox" name="save_address" value="1" @checked($data->get('save_address', ! $data->get('address_id')))> {{ __('commerce::checkout.save_address') }}</label>
        </div>
    </div>
    @foreach ($shippingFields as $field)
        @include($L::view('partials.checkout-field'), ['field' => $field])
    @endforeach
</fieldset>
