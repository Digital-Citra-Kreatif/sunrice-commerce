{{-- $data (its email is the signed-in account's), $settings, $needsAddress, $extraFields. Name and phone: always without shipping, for pickup with it. --}}
@php($L = \Sunrice\Commerce\Storefront\Layout::class)
<fieldset class="commerce-checkout__section" id="contact">
    <legend>{{ __('commerce::checkout.sections.contact') }}</legend>
    {{-- The order goes to the account that is signed in: its address is shown, not asked. --}}
    <label class="commerce-field"><span>{{ __('commerce::checkout.fields.email') }}</span>
        <input type="email" name="email" value="{{ $data->email() }}" readonly autocomplete="email" {{ commerce_field_error_attributes('email') }}>
        @include($L::view('partials.field-error'), ['name' => 'email'])
    </label>
    @if ($needsAddress)
        {{-- Delivery takes the name and phone from the shipping address; pickup asks them here (data-commerce-pickup-contact). --}}
        <div data-commerce-pickup-contact @unless ($data->isPickup()) hidden @endunless>
            @include($L::view('partials.checkout-contact-fields'), ['contactDefaults' => $data->shippingAddress() ?? []])
        </div>
    @else
        @include($L::view('partials.checkout-contact-fields'))
    @endif
    @if ($settings->get('checkout.company_fields', false))
        <label class="commerce-field"><span>{{ __('commerce::checkout.fields.company') }}</span>
            <input type="text" name="fields[company]" value="{{ old('fields.company', $data->get('fields.company')) }}" autocomplete="organization" {{ commerce_field_error_attributes('fields.company') }}>
            @include($L::view('partials.field-error'), ['name' => 'fields.company'])
        </label>
        <label class="commerce-field"><span>{{ __('commerce::checkout.fields.tax_id') }}</span>
            <input type="text" name="fields[tax_id]" value="{{ old('fields.tax_id', $data->get('fields.tax_id')) }}" {{ commerce_field_error_attributes('fields.tax_id') }}>
            @include($L::view('partials.field-error'), ['name' => 'fields.tax_id'])
        </label>
    @endif
    @foreach (collect($extraFields)->where('section', 'contact') as $field)
        @include($L::view('partials.checkout-field'), ['field' => $field])
    @endforeach
</fieldset>
