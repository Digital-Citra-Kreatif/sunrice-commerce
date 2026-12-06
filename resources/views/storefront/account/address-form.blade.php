{{--
    $editing: an existing address or null. $inDialog: only the form (in account.address-dialog's body, the
    dialog sets the title and buttons). The form posts as normal without JavaScript; in the popup the script
    sends it with fetch (data-commerce-address-form) and hides its own buttons (data-commerce-address-form-actions).
--}}
@php($addressBookUrl = commerce_url('commerce.account.addresses'))
@php($inDialog = $inDialog ?? false)
@unless ($inDialog)
<section id="address-form" class="commerce-address-book__form" aria-labelledby="address-form-title" data-commerce-address-form-section>
    <h2 id="address-form-title">{{ $editing ? __('commerce::account.addresses.edit') : __('commerce::account.addresses.add') }}</h2>
@endunless
    <form method="POST" action="{{ $editing ? commerce_url('commerce.account.addresses.update', ['address' => $editing->id]) : commerce_url('commerce.account.addresses.store') }}" class="commerce-form" data-commerce-address-form>
        @csrf
        @include(\Sunrice\Commerce\Storefront\Layout::view('partials.address-location'), ['url' => \Sunrice\Commerce\Http\Controllers\Storefront\CheckoutLocationController::accountUrl(),
            'prefix' => 'address', 'pins' => \Sunrice\Commerce\Storefront\MapPins::enabled() && \Sunrice\Commerce\Http\Controllers\Storefront\CheckoutLocationController::secureContext(request())])
        @include(\Sunrice\Commerce\Storefront\Layout::view('partials.address-pin'), ['prefix' => 'address', 'address' => $editing?->toAddress() ?? []])
        <input type="hidden" name="_method" value="PUT" data-commerce-address-method @unless ($editing) disabled @endunless>
        <label class="commerce-field"><span>{{ __('commerce::account.addresses.label') }}</span>
            <input type="text" name="address[label]" value="{{ old('address.label', $editing?->label) }}" maxlength="60" {{ commerce_field_error_attributes('address.label') }}>
            @include(\Sunrice\Commerce\Storefront\Layout::view('partials.field-error'), ['name' => 'address.label'])
        </label>
        @include(\Sunrice\Commerce\Storefront\Layout::view('partials.address-fields'), ['prefix' => 'address', 'address' => $editing?->toAddress() ?? [], 'company' => true])
        @include(\Sunrice\Commerce\Storefront\Layout::view('partials.address-pin'), ['prefix' => 'address', 'part' => 'confirm'])
        <label class="commerce-check"><input type="checkbox" name="address[default_shipping]" value="1" @checked(old('address.default_shipping', $editing?->default_shipping))> {{ __('commerce::account.addresses.default_shipping') }}</label>
        <label class="commerce-check"><input type="checkbox" name="address[default_billing]" value="1" @checked(old('address.default_billing', $editing?->default_billing))> {{ __('commerce::account.addresses.default_billing') }}</label>
        <div class="commerce-address-book__form-actions" data-commerce-address-form-actions @if ($inDialog) hidden @endif>
            <button type="submit" class="commerce-button commerce-button--primary">{{ __('commerce::account.profile.save') }}</button>
            <a href="{{ $addressBookUrl }}" class="commerce-link commerce-link--action">{{ __('commerce::account.addresses.cancel') }}</a>
        </div>
    </form>
@unless ($inDialog)
</section>
@endunless
