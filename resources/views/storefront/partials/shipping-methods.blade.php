{{--
    Shipping rates for the current address. $state, $data, optional $deliveryOffered (the store has a courier method).
    Pickup rates come without an address; while only they are listed, a "Delivery to an address" choice (empty value)
    shows the address form again. The chosen pickup rate shows its location's instructions (data-commerce-pickup-detail).
--}}
@php($money = app(\Sunrice\Commerce\Support\MoneyFormatter::class))
@php($rates = $state->shipping['rates'])
@php($courierRates = array_filter($rates, fn (array $rate): bool => ! str_starts_with($rate['id'], 'pickup:')))
<div class="commerce-shipping-methods" data-commerce-rates>
    @if ($rates !== [] && $courierRates === [] && ($deliveryOffered ?? false))
        <label class="commerce-radio commerce-radio--delivery">
            <input type="radio" name="shipping_rate" value="" @checked(! $data->isPickup()) data-pickup="0" data-commerce-delivery-choice {{ commerce_field_error_attributes('shipping_rate') }}>
            <span class="commerce-radio__label">{{ __('commerce::checkout.delivery_option') }}</span>
            <small class="commerce-radio__detail">{{ $data->shippingAddress() === null ? __('commerce::checkout.enter_address') : __('commerce::checkout.delivery_unavailable') }}</small>
        </label>
    @endif
    @forelse ($rates as $rate)
        <label class="commerce-radio">
            <input type="radio" name="shipping_rate" value="{{ $rate['id'] }}" @checked($data->shippingRate() === $rate['id']) data-pickup="{{ str_starts_with($rate['id'], 'pickup:') ? '1' : '0' }}" {{ commerce_field_error_attributes('shipping_rate') }}>
            <span class="commerce-radio__label">{{ $rate['label'] }}</span>
            @if (! empty($rate['eta']))<span class="commerce-radio__meta">{{ $rate['eta'] }}</span>@endif
            <span class="commerce-radio__price">{{ $rate['cost'] > 0 ? $money->format((int) $rate['cost']) : __('commerce::checkout.free') }}</span>
            @if (! empty($rate['meta']['location']['address']))<small class="commerce-radio__detail">{{ $rate['meta']['location']['address'] }}</small>@endif
            @if (! empty($rate['meta']['location']['instructions']))<small class="commerce-radio__detail commerce-radio__instructions" data-commerce-pickup-detail="{{ $rate['id'] }}" @unless ($data->shippingRate() === $rate['id']) hidden @endunless>{{ $rate['meta']['location']['instructions'] }}</small>@endif
        </label>
    @empty
        <p class="commerce-shipping-methods__empty">{{ $data->shippingAddress() === null ? __('commerce::checkout.enter_address') : __('commerce::checkout.errors.no_rates') }}</p>
    @endforelse
    @include(\Sunrice\Commerce\Storefront\Layout::view('partials.field-error'), ['name' => 'shipping_rate'])
</div>
