{{--
    "Use my location" for an address form (checkout's address and My Account's address popup): the browser's
    position, looked up by $url (commerce.checkout.location or commerce.account.addresses.location), fills the
    empty address fields. With map pins on ($pins, MapPins) the position also becomes the address's pin, and the
    button shows even without a geocoder (then it only sets the pin and says so). Nothing renders without either; the
    script shows it only where geolocation works. A full-width soft button with a location icon and one helper line;
    the status line under it says what happened (data-state on the box: working / done / pinned / error).
    $prefix: the form's input name (keeps the helper's id unique).
    A provider whose terms require a credit (Google Maps, LocationIQ) adds one small line under the button.
--}}
@if (($url ?? null) || ($pins ?? false))
    <div class="commerce-location" data-commerce-location @if ($url ?? null) data-url="{{ $url }}" @endif hidden>
        <button type="button" class="commerce-location__button" data-commerce-use-location aria-describedby="commerce-location-help-{{ $prefix ?? 'address' }}">
            <svg class="commerce-location__icon" viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" focusable="false"><path fill="currentColor" d="M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8Zm8.94 3A9 9 0 0 0 13 3.06V1h-2v2.06A9 9 0 0 0 3.06 11H1v2h2.06A9 9 0 0 0 11 20.94V23h2v-2.06A9 9 0 0 0 20.94 13H23v-2h-2.06ZM12 19a7 7 0 1 1 0-14 7 7 0 0 1 0 14Z"/></svg>
            <span>{{ __('commerce::checkout.location.action') }}</span>
            <span class="commerce-location__spinner" aria-hidden="true"></span>
        </button>
        <p class="commerce-location__help" id="commerce-location-help-{{ $prefix ?? 'address' }}">{{ __(($url ?? null) ? 'commerce::checkout.location.help' : 'commerce::checkout.location.help_pin') }}</p>
        <p class="commerce-location__status" data-commerce-location-status role="status"
            @foreach (['working', 'review', 'partial', 'ambiguous', 'denied', 'unavailable', 'timeout', 'failed', 'preserved', 'pinned', 'rough'] as $message)
                data-{{ $message }}="{{ __('commerce::checkout.location.'.$message) }}"
            @endforeach
        ></p>
        @php($geocoder = app(\Sunrice\Commerce\Contracts\ReverseGeocoder::class))
        @if (($url ?? null) && $geocoder instanceof \Sunrice\Commerce\Contracts\AttributedReverseGeocoder)
            @php($credit = $geocoder->attribution())
            <p class="commerce-location__credit" data-commerce-location-credit>
                @if ($credit['lead'])
                    {{ $credit['lead'] }}
                @endif
                @foreach ($credit['links'] as $link)
                    @if (! $loop->first)
                        <span aria-hidden="true">·</span>
                    @endif
                    @if ($link['url'])
                        <a href="{{ $link['url'] }}" target="_blank" rel="noopener" @if (! $link['translate']) translate="no" @endif>{{ $link['label'] }}</a>
                    @else
                        <span class="commerce-location__brand" @if (! $link['translate']) translate="no" @endif>{{ $link['label'] }}</span>
                    @endif
                @endforeach
            </p>
        @endif
    </div>
@endif
