{{--
    An order's parcels for the shopper (0.6.141; the order page under the step tracker, My Account → order): per parcel
    its number, status, courier and service, the tracking number with a Track link, the carrier's latest update, when it
    was shipped and delivered, and what is in it. Cancelled parcels are left out. With $withRecipient also who receives
    it and where (the order page shows the address in its Delivery card already). Data: Orders\ShipmentDetails.
    $order; optional $parcels (ShipmentDetails rows), $withRecipient. Restyle with the commerce-shipment* classes.
--}}
@php($L = \Sunrice\Commerce\Storefront\Layout::class)
@php($rows = $parcels ?? app(\Sunrice\Commerce\Orders\ShipmentDetails::class)->for($order, false))
@if ($rows !== [])
    <div class="commerce-shipments" data-commerce-shipments>
        @foreach ($rows as $s)
            <article class="commerce-shipment commerce-shipment--{{ $s['status'] }}" data-commerce-shipment="{{ $s['id'] }}" aria-labelledby="commerce-shipment-{{ $s['id'] }}">
                <header class="commerce-shipment__head">
                    @include($L::view('partials.icon'), ['name' => 'truck'])
                    <h3 class="commerce-shipment__title" id="commerce-shipment-{{ $s['id'] }}">{{ count($rows) > 1 ? __('commerce::checkout.order.parcel_of', ['number' => $loop->iteration, 'total' => count($rows)]) : __('commerce::checkout.order.parcel', ['number' => 1]) }}</h3>
                    <span class="commerce-status commerce-status--shipment-{{ $s['status'] }}">{{ $s['status_label'] }}</span>
                </header>
                <dl class="commerce-shipment__facts">
                    @if (filled($s['courier']) || filled($s['service']))
                        <div><dt>{{ __('commerce::checkout.order.courier') }}</dt><dd>{{ collect([$s['courier'], $s['service']])->filter()->implode(' · ') }}</dd></div>
                    @endif
                    @if ($s['tracking_number'])
                        <div class="commerce-shipment__tracking"><dt>{{ __('commerce::checkout.order.tracking') }}</dt>
                            <dd><span class="commerce-shipment__number">{{ $s['tracking_number'] }}</span>
                                @if ($s['tracking_url'])<a class="commerce-link commerce-link--action" href="{{ $s['tracking_url'] }}" target="_blank" rel="noopener">{{ __('commerce::checkout.order.track_parcel') }}</a>@endif
                            </dd></div>
                    @endif
                    @if ($s['tracking_status'])
                        <div><dt>{{ __('commerce::checkout.order.status') }}</dt><dd>{{ __('commerce::checkout.order.carrier_status', ['status' => $s['tracking_status']]) }}</dd></div>
                    @endif
                    @if ($s['shipped_at'] || $s['delivered_at'])
                        <div><dt>{{ __('commerce::checkout.order.date') }}</dt><dd>
                            @if ($s['shipped_at'])<span>{{ __('commerce::checkout.order.shipped_on', ['date' => commerce_date($s['shipped_at'])]) }}</span>@endif
                            @if ($s['delivered_at'])<span>{{ __('commerce::checkout.order.delivered_on', ['date' => commerce_date($s['delivered_at'])]) }}</span>@endif
                        </dd></div>
                    @endif
                    @if (($withRecipient ?? false) && $s['recipient'])
                        <div><dt>{{ __('commerce::checkout.order.recipient') }}</dt><dd>{{ collect([$s['recipient']['name'], $s['recipient']['phone']])->filter()->implode(' · ') }}</dd></div>
                        @if ($s['address'])<div><dt>{{ __('commerce::checkout.order.address') }}</dt><dd><address>{!! nl2br(e($s['address'])) !!}</address></dd></div>@endif
                    @endif
                </dl>
                @if ($s['items'] !== [])
                    <div class="commerce-shipment__items">
                        <h4>{{ __('commerce::checkout.order.parcel_items') }}</h4>
                        <ul>
                            @foreach ($s['items'] as $item)
                                <li><span class="commerce-shipment__qty">{{ $item['quantity'] }} ×</span> <span>{{ $item['name'] }}@if (filled($item['variant']))<small> · {{ $item['variant'] }}</small>@endif</span></li>
                            @endforeach
                        </ul>
                    </div>
                @endif
            </article>
        @endforeach
    </div>
@endif
