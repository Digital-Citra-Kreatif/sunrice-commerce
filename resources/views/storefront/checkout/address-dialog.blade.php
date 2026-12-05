{{-- The shipping-address dialog (partials.address-dialog). The theme script mounts the shipping address editor here. --}}
@include(\Sunrice\Commerce\Storefront\Layout::view('partials.address-dialog'), [
    'id' => 'checkout-address-dialog',
    'title' => __('commerce::checkout.address_picker.title'),
    'apply' => __('commerce::checkout.address_picker.apply'),
    'errorAttributes' => [
        'data-incomplete' => __('commerce::checkout.address_picker.incomplete'),
        'data-save-failed' => __('commerce::checkout.address_picker.save_failed'),
    ],
])
