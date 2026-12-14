{{--
    Where the order is (0.6.111): a horizontal step tracker (Orders\OrderProgress, $progress) with the order's parcels
    under it (partials.order-shipments). Cancelled, failed, expired and refunded orders show their status and who
    cancelled instead. Quotes show their status pill only. $order, $progress.
--}}
@php($S = \Sunrice\Commerce\Orders\OrderStatus::class)
@php($shipments = $order->isPickup() ? collect() : $order->shipments->where('status', '!=', 'cancelled')->values())
<section class="commerce-order__progress" aria-labelledby="commerce-order-progress-title">
    <h2 id="commerce-order-progress-title" class="commerce-visually-hidden">{{ __('commerce::checkout.order.progress_label') }}</h2>
    @if ($progress)
        <ol class="commerce-progress" style="--commerce-progress-steps: {{ count($progress) }}">
            @foreach ($progress as $step)
                <li class="commerce-progress__step commerce-progress__step--{{ $step['state'] }}" @if ($step['state'] === 'current') aria-current="step" @endif>
                    <span class="commerce-progress__dot" aria-hidden="true">@if ($step['state'] === 'done')@include(\Sunrice\Commerce\Storefront\Layout::view('partials.icon'), ['name' => 'check'])@endif</span>
                    <span class="commerce-progress__label">{{ $step['label'] }}</span>
                    @if ($step['date'])<small class="commerce-progress__date">{{ commerce_date($step['date'], 'j M') }}</small>@endif
                </li>
            @endforeach
        </ol>
    @else
        <p class="commerce-order__state">
            <span class="commerce-status commerce-status--{{ $S::shopperStatus($order) }}">{{ $S::shopperLabel($order) }}</span>
            @if ($cancelledText = $S::shopperCancellationText($order))<small class="commerce-order__cancelled">{{ $cancelledText }}</small>@endif
        </p>
    @endif
    {{-- 0.6.141: each parcel in full (partials.order-shipments): status, courier, tracking, dates and what is in it. --}}
    @if ($shipments->isNotEmpty())
        @include(\Sunrice\Commerce\Storefront\Layout::view('partials.order-shipments'), ['order' => $order])
    @endif
</section>
