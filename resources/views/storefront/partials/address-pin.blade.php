{{--
    A delivery address's map pin (docs/addresses.md#map-pins), in checkout's address form and My Account's address
    popup: three hidden inputs ({$prefix}[latitude], [longitude], [pin_source]) and a row saying whether the address
    has a pin, with "Set pin on map" / "Adjust pin" and "Remove pin". The map panel stays empty until the shopper opens
    it: commerce.js then loads commerce-map.js (and Leaflet or Google Maps) from the theme folder; nothing about maps
    loads on any other page. Without JavaScript the row only reports the pin (the hidden inputs keep it as it was).
    $prefix: the inputs' name; $address: the current values.
--}}
@if (\Sunrice\Commerce\Storefront\MapPins::enabled())
    @php($pinPrefix = $prefix ?? 'address')
    @php($pinDot = str_replace(['[', ']'], ['.', ''], $pinPrefix))
    @php($pinValues = \Sunrice\Commerce\Support\MapPin::clean([
        'country' => old("{$pinDot}.country", $address['country'] ?? 'ID'),
        'latitude' => old("{$pinDot}.latitude", $address['latitude'] ?? null),
        'longitude' => old("{$pinDot}.longitude", $address['longitude'] ?? null),
        'pin_source' => old("{$pinDot}.pin_source", $address['pin_source'] ?? null),
    ]))
    @php($pinSet = $pinValues['latitude'] !== null)
    @php($pinId = 'commerce-pin-'.\Illuminate\Support\Str::slug($pinPrefix))
    <div class="commerce-pin" data-commerce-pin data-prefix="{{ $pinPrefix }}" data-map='@json(\Sunrice\Commerce\Storefront\MapPins::options())'>
        <input type="hidden" name="{{ $pinPrefix }}[latitude]" value="{{ $pinValues['latitude'] }}" data-commerce-pin-field="latitude">
        <input type="hidden" name="{{ $pinPrefix }}[longitude]" value="{{ $pinValues['longitude'] }}" data-commerce-pin-field="longitude">
        <input type="hidden" name="{{ $pinPrefix }}[pin_source]" value="{{ $pinValues['pin_source'] }}" data-commerce-pin-field="pin_source">
        <div class="commerce-pin__row">
            <svg class="commerce-pin__icon" viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" focusable="false"><path fill="currentColor" d="M12 2a7 7 0 0 0-7 7c0 5.2 7 13 7 13s7-7.8 7-13a7 7 0 0 0-7-7Zm0 9.5A2.5 2.5 0 1 1 12 6.5a2.5 2.5 0 0 1 0 5Z"/></svg>
            <p class="commerce-pin__status" data-commerce-pin-status role="status"
                data-none="{{ __('commerce::checkout.pin.none') }}" data-saved="{{ __('commerce::checkout.pin.saved') }}"
                data-cleared="{{ __('commerce::checkout.pin.cleared') }}">{{ $pinSet ? __('commerce::checkout.pin.saved') : __('commerce::checkout.pin.none') }}</p>
            <span class="commerce-pin__actions">
                <button type="button" class="commerce-link" data-commerce-pin-open aria-controls="{{ $pinId }}" aria-expanded="false" hidden
                    data-add="{{ __('commerce::checkout.pin.add') }}" data-adjust="{{ __('commerce::checkout.pin.adjust') }}">{{ $pinSet ? __('commerce::checkout.pin.adjust') : __('commerce::checkout.pin.add') }}</button>
                <button type="button" class="commerce-link commerce-pin__remove" data-commerce-pin-remove @unless ($pinSet) hidden @endunless>{{ __('commerce::checkout.pin.remove') }}</button>
            </span>
        </div>
        <div class="commerce-pin__panel" id="{{ $pinId }}" data-commerce-pin-panel hidden>
            <p class="commerce-pin__help" id="{{ $pinId }}-help" data-commerce-pin-help
                data-loading="{{ __('commerce::checkout.pin.loading') }}" data-failed="{{ __('commerce::checkout.pin.failed') }}"
                data-address="{{ __('commerce::checkout.pin.near_address') }}" data-city="{{ __('commerce::checkout.pin.near_city') }}"
                data-help="{{ __('commerce::checkout.pin.help') }}">{{ __('commerce::checkout.pin.help') }}</p>
            <div class="commerce-pin__map" data-commerce-pin-map role="region" aria-label="{{ __('commerce::checkout.pin.map_label') }}"
                aria-describedby="{{ $pinId }}-help" data-marker-label="{{ __('commerce::checkout.pin.marker_label') }}"></div>
            <div class="commerce-pin__buttons">
                <button type="button" class="commerce-button commerce-button--primary" data-commerce-pin-use disabled>{{ __('commerce::checkout.pin.use') }}</button>
                <button type="button" class="commerce-link" data-commerce-pin-cancel>{{ __('commerce::checkout.pin.cancel') }}</button>
            </div>
        </div>
    </div>
@endif
