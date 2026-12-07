{{--
    A delivery address's map pin (docs/addresses.md#map-pins), in checkout's address popup and My Account's address
    popup. $part 'map' (default) goes right under "Use my location": three hidden inputs ({$prefix}[latitude],
    [longitude], [pin_source]) and an inline map preview (height reserved; hidden until commerce.js takes it over) where
    a tap or a drag moves the pin, a note, the "Move pin to this address?" offer and the pin-vs-address warning.
    $part 'confirm' goes above the form's buttons: "Address and pin are correct" ({$prefix}[pin_confirmed]), shown by
    the script when a new or rewritten address carries a pin; once shown it stays (moving the pin unticks it). Maps load only once the popup opens: commerce.js loads
    commerce-map.js on pages with this block, which loads Leaflet (or Google Maps) and the tiles; nothing about maps
    loads on product or listing pages. Without JavaScript the block keeps the pin as it was.
    $prefix: the inputs' name; $address: the current values.
--}}
@if (\Sunrice\Commerce\Storefront\MapPins::enabled())
    @php($pinPrefix = $prefix ?? 'address')
    @if (($part ?? 'map') === 'confirm')
        <label class="commerce-check commerce-pin__confirm" data-commerce-pin-confirm hidden>
            {{-- Ticked again after a validation error (the script keeps it for the same pin and address). --}}
            <input type="checkbox" name="{{ $pinPrefix }}[pin_confirmed]" value="1" disabled
                @checked(old(str_replace(['[', ']'], ['.', ''], $pinPrefix).'.pin_confirmed'))
                data-required="{{ __('commerce::checkout.pin.confirm_required') }}"> {{ __('commerce::checkout.pin.confirm') }}
        </label>
    @else
        @php($pinDot = str_replace(['[', ']'], ['.', ''], $pinPrefix))
        @php($pinValues = \Sunrice\Commerce\Support\MapPin::clean([
            'country' => old("{$pinDot}.country", $address['country'] ?? 'ID'),
            'latitude' => old("{$pinDot}.latitude", $address['latitude'] ?? null),
            'longitude' => old("{$pinDot}.longitude", $address['longitude'] ?? null),
            'pin_source' => old("{$pinDot}.pin_source", $address['pin_source'] ?? null),
        ]))
        @php($pinId = 'commerce-pin-'.\Illuminate\Support\Str::slug($pinPrefix))
        <div class="commerce-pin" data-commerce-pin data-prefix="{{ $pinPrefix }}" data-map='@json(\Sunrice\Commerce\Storefront\MapPins::options())'>
            <input type="hidden" name="{{ $pinPrefix }}[latitude]" value="{{ $pinValues['latitude'] }}" data-commerce-pin-field="latitude">
            <input type="hidden" name="{{ $pinPrefix }}[longitude]" value="{{ $pinValues['longitude'] }}" data-commerce-pin-field="longitude">
            <input type="hidden" name="{{ $pinPrefix }}[pin_source]" value="{{ $pinValues['pin_source'] }}" data-commerce-pin-field="pin_source">
            <div class="commerce-pin__preview" data-commerce-pin-preview hidden>
                <div class="commerce-pin__map" data-commerce-pin-map role="region" aria-label="{{ __('commerce::checkout.pin.map_label') }}"
                    aria-describedby="{{ $pinId }}-note" data-marker-label="{{ __('commerce::checkout.pin.marker_label') }}"></div>
                <button type="button" class="commerce-pin__expand" data-commerce-pin-expand aria-expanded="false"
                    data-expand="{{ __('commerce::checkout.pin.expand') }}" data-collapse="{{ __('commerce::checkout.pin.collapse') }}">{{ __('commerce::checkout.pin.expand') }}</button>
            </div>
            <div class="commerce-pin__row" data-commerce-pin-row hidden>
                <p class="commerce-pin__note" id="{{ $pinId }}-note" data-commerce-pin-note role="status"
                    @foreach (['check', 'tap', 'loading', 'failed', 'moved', 'not_found'] as $message)
                        data-{{ str_replace('_', '-', $message) }}="{{ __('commerce::checkout.pin.'.$message) }}"
                    @endforeach
                ></p>
                <button type="button" class="commerce-link commerce-pin__remove" data-commerce-pin-remove hidden>{{ __('commerce::checkout.pin.remove') }}</button>
            </div>
            <div class="commerce-pin__offer" data-commerce-pin-offer hidden>
                <span>{{ __('commerce::checkout.pin.offer') }}</span>
                <button type="button" class="commerce-link" data-commerce-pin-move>{{ __('commerce::checkout.pin.move') }}</button>
            </div>
            <div class="commerce-pin__warning" data-commerce-pin-warning role="alert" tabindex="-1" hidden
                data-required="{{ __('commerce::checkout.pin.mismatch_required') }}">
                <p data-commerce-pin-warning-text data-template="{{ __('commerce::checkout.pin.mismatch') }}"></p>
                <span class="commerce-pin__warning-actions">
                    <button type="button" class="commerce-link" data-commerce-pin-fix>{{ __('commerce::checkout.pin.move_to_address') }}</button>
                    <button type="button" class="commerce-link" data-commerce-pin-keep>{{ __('commerce::checkout.pin.keep') }}</button>
                </span>
            </div>
        </div>
    @endif
@endif
