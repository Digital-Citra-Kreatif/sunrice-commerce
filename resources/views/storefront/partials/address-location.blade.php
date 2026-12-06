{{--
    "Use my location" for an address form (checkout's address and My Account's address popup): the browser's
    position, looked up by $url (commerce.checkout.location or commerce.account.addresses.location), fills the
    empty address fields. With map pins on ($pins, MapPins) the position also becomes the address's pin, and the
    button shows even without a geocoder (then it only sets the pin). Nothing renders without either; the script
    shows it only where geolocation works.
    A provider whose terms require a credit (Google Maps, LocationIQ) adds one small line under the button.
--}}
@if (($url ?? null) || ($pins ?? false))
    <div data-commerce-location @if ($url ?? null) data-url="{{ $url }}" @endif hidden>
        <button type="button" class="commerce-link"
            data-commerce-use-location>{{ __('commerce::checkout.location.action') }}</button>
        <p class="commerce-muted" data-commerce-location-status role="status"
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
