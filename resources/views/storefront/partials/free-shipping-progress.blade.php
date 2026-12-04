{{--
    <x-commerce::free-shipping-progress>: $goal (Sunrice\Commerce\Shipping\FreeShippingGoal, or null
    for the hidden shell of a `live` component). "Add Rp… more for free shipping" over a thin bar,
    or "You qualify for free shipping" once there. commerce.js refreshes it from the cart JSON
    (free_shipping) after the cart changes on the page.
--}}
@php($money = app(\Sunrice\Commerce\Support\MoneyFormatter::class))
@php($remaining = $goal ? $money->format($goal->remaining()) : '')
<div {{ $attributes->class(['commerce-free-shipping', 'commerce-free-shipping--qualified' => $goal?->qualified()]) }} data-commerce-free-shipping @unless ($goal) hidden @endunless>
    <p class="commerce-free-shipping__message" data-commerce-free-shipping-message aria-live="polite">
        @if ($goal?->qualified())
            @include(\Sunrice\Commerce\Storefront\Layout::view('partials.icon'), ['name' => 'check'])
        @endif
        @if ($goal)
            {!! str_replace(e($remaining), '<strong>'.e($remaining).'</strong>', e($goal->message())) !!}
        @endif
    </p>
    <div class="commerce-free-shipping__track" role="progressbar" aria-label="{{ __('commerce::storefront.free_shipping.label') }}"
        aria-valuemin="0" aria-valuemax="100" aria-valuenow="{{ $goal?->percent() ?? 0 }}" data-commerce-free-shipping-bar>
        <span class="commerce-free-shipping__fill" style="width: {{ $goal?->percent() ?? 0 }}%"></span>
    </div>
</div>
