{{--
    My Account → Addresses: the popup for Add address and Edit (partials.address-dialog, the same as checkout's),
    commerce.storefront.account_address_dialog. The address form is in its body, or (when the page shows it
    for ?add=1 / ?edit=N) the script moves the page's form in. It saves with fetch and swaps the list
    ([data-commerce-address-list], account.address-list). Without JavaScript the dialog never opens and the
    Add / Edit links go to the page's form. $editing, $showAddressForm.
--}}
@if (\Sunrice\Commerce\Storefront\Patterns::enabled('address-dialog'))
    @include(\Sunrice\Commerce\Storefront\Layout::view('partials.address-dialog'), [
        'id' => 'account-address-dialog',
        'title' => __('commerce::account.addresses.add'),
        'apply' => __('commerce::account.addresses.save'),
        'class' => 'commerce-address-dialog--account',
        'attributes' => [
            'data-commerce-account-address-dialog' => '',
            'data-title-add' => __('commerce::account.addresses.add'),
            'data-title-edit' => __('commerce::account.addresses.edit_title'),
            'data-store-url' => commerce_url('commerce.account.addresses.store'),
        ],
        'errorAttributes' => [
            'data-invalid' => __('commerce::account.addresses.invalid'),
            'data-save-failed' => __('commerce::checkout.address_picker.save_failed'),
        ],
        'body' => $showAddressForm ? '' : new \Illuminate\Support\HtmlString(view(\Sunrice\Commerce\Storefront\Layout::view('account.address-form'), ['editing' => null, 'inDialog' => true])->render()),
    ])
    {{-- A field's message under it (partials.field-error's markup), cloned by the script for the server's errors. --}}
    <template data-commerce-field-error-template><span class="commerce-field__error" data-commerce-field-error></span></template>
@endif
