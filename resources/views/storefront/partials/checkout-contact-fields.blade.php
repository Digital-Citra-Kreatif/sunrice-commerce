<label class="commerce-field"><span>{{ __('commerce::checkout.fields.name') }} *</span>
    <input type="text" name="name" value="{{ old('name', $data->get('name', $contactDefaults['name'] ?? null)) }}" required autocomplete="name" {{ commerce_field_error_attributes('name') }}>
    @include(\Sunrice\Commerce\Storefront\Layout::view('partials.field-error'), ['name' => 'name'])
</label>
<label class="commerce-field"><span>{{ __('commerce::checkout.fields.phone') }} @if ($settings->get('checkout.require_phone', true))*@endif</span>
    <input type="tel" name="phone" value="{{ old('phone', $data->phone() ?? ($contactDefaults['phone'] ?? null)) }}" @required($settings->get('checkout.require_phone', true)) autocomplete="tel" {{ commerce_field_error_attributes('phone') }}>
    @include(\Sunrice\Commerce\Storefront\Layout::view('partials.field-error'), ['name' => 'phone'])
</label>
