{{--
    $data: the checkout data. Billing is the shipping address (billing_same=1) unless the shopper opens
    "Use a different billing address". Without JavaScript the disclosure holds a billing_same radio pair and the
    fields; with it the radios hide and opening or closing the disclosure sets them. Hidden for pickup, which asks
    no address (data-commerce-delivery-only).
--}}
@php($L = \Sunrice\Commerce\Storefront\Layout::class)
<div class="commerce-checkout-billing" data-commerce-delivery-only @if ($data->isPickup()) hidden @endif>
    <details class="commerce-checkout-billing__disclosure" data-commerce-billing @if (! $data->billingSame()) open @endif>
        <summary class="commerce-link commerce-checkout-billing__toggle">
            <span data-commerce-billing-label="different">{{ __('commerce::checkout.billing_different') }}</span>
            <span data-commerce-billing-label="same" hidden>{{ __('commerce::checkout.billing_same_as_shipping') }}</span>
        </summary>
        <div class="commerce-checkout-billing__choice" data-commerce-billing-choice>
            <label class="commerce-check"><input type="radio" name="billing_same" value="1" @checked($data->billingSame()) data-commerce-toggle="billing"> {{ __('commerce::checkout.billing_same_as_shipping') }}</label>
            <label class="commerce-check"><input type="radio" name="billing_same" value="0" @checked(! $data->billingSame())> {{ __('commerce::checkout.billing_different') }}</label>
        </div>
        <fieldset class="commerce-checkout__section" data-commerce-toggled="billing">
            <legend>{{ __('commerce::checkout.sections.billing') }}</legend>
            @include($L::view('partials.address-fields'), ['prefix' => 'billing_address', 'address' => $data->get('billing_address') ?? []])
        </fieldset>
    </details>
</div>
