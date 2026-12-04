{{--
    One of the − and + buttons of a quantity stepper ([data-commerce-stepper]), around its number
    input. $step: -1 or 1; $label: the input's label. Hidden until commerce.js wires it up (without
    JavaScript the number input works alone); left out with commerce.storefront.quantity_stepper off.
--}}
@if (\Sunrice\Commerce\Storefront\Patterns::enabled('quantity-stepper'))
<button type="button" class="commerce-stepper__button commerce-stepper__button--{{ $step < 0 ? 'down' : 'up' }}" data-commerce-step="{{ $step < 0 ? -1 : 1 }}" aria-label="{{ ($step < 0 ? '− ' : '+ ').$label }}" hidden>{{ $step < 0 ? '−' : '+' }}</button>
@endif
