{{--
    "Use my location" for an address form (checkout's address and My Account's address popup): the browser's
    position, looked up by $url (commerce.checkout.location or commerce.account.addresses.location), fills the
    empty address fields. Nothing renders without $url; the script shows it only where geolocation works.
--}}
@if ($url ?? null)
    <div data-commerce-location data-url="{{ $url }}" hidden>
        <button type="button" class="commerce-link"
            data-commerce-use-location>{{ __('commerce::checkout.location.action') }}</button>
        <p class="commerce-muted" data-commerce-location-status role="status"
            @foreach (['working', 'review', 'partial', 'ambiguous', 'denied', 'unavailable', 'timeout', 'failed', 'preserved'] as $message)
                data-{{ $message }}="{{ __('commerce::checkout.location.'.$message) }}"
            @endforeach
        ></p>
    </div>
@endif
