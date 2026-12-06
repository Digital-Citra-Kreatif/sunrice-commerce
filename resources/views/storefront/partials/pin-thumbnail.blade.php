{{--
    A delivery pin as a small static map (MapPins::thumbnail(): lazily loaded tiles, the marker on the point) with
    optionally "Open in Google Maps" ($link, off by default: the shopper's page shows the picture, not the exact
    coordinates). $address: an order's shipping address snapshot. Renders nothing without a pin. Order pages are
    never kept in the page cache (commerce.* routes), so the pin stays private.
--}}
@if (\Sunrice\Commerce\Support\MapPin::has($address ?? null))
    @php($thumb = \Sunrice\Commerce\Storefront\MapPins::thumbnail((float) $address['latitude'], (float) $address['longitude']))
    @if ($thumb)
        <div class="commerce-pin-thumb" role="img" aria-label="{{ __('commerce::checkout.pin.marker_label') }}">
            <div class="commerce-pin-thumb__tiles" style="left: calc(50% - {{ $thumb['offset_x'] }}px); top: calc(50% - {{ $thumb['offset_y'] }}px)">
                @foreach ($thumb['tiles'] as $tile)
                    <img src="{{ $tile['url'] }}" alt="" width="256" height="256" loading="lazy" decoding="async" referrerpolicy="strict-origin-when-cross-origin" style="left: {{ $tile['left'] }}px; top: {{ $tile['top'] }}px">
                @endforeach
            </div>
            <span class="commerce-pin-thumb__marker" aria-hidden="true"></span>
            @if ($thumb['attribution'] !== '')
                <small class="commerce-pin-thumb__credit">{{ $thumb['attribution'] }}</small>
            @endif
        </div>
    @endif
    @if ($link ?? false)
        <a class="commerce-link commerce-pin-thumb__link" href="{{ \Sunrice\Commerce\Support\MapPin::googleMapsUrl((string) $address['latitude'], (string) $address['longitude']) }}" target="_blank" rel="noopener noreferrer">{{ __('commerce::checkout.pin.open') }}</a>
    @endif
@endif
