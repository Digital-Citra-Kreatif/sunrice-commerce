{{--
    My Account → Addresses. $addresses, $editing (the address being edited, or null), $showAddressForm.
    With JavaScript, Add and Edit open the address popup (account.address-dialog); [data-commerce-address-book]
    holds the links, the list and the dialog.
--}}
@extends(\Sunrice\Commerce\Storefront\Layout::view('account.layout'))

@section('commerce-account')
    <div class="commerce-address-book" data-commerce-address-book>
        <header class="commerce-address-book__header">
            <h1>{{ __('commerce::account.addresses.title') }}</h1>
            <a href="{{ commerce_url('commerce.account.addresses', ['add' => 1]) }}#address-form" class="commerce-button commerce-button--primary" {{ commerce_address_dialog_attributes() }}>{{ __('commerce::account.addresses.add') }}</a>
        </header>

        @if ($showAddressForm)
            @include(\Sunrice\Commerce\Storefront\Layout::view('account.address-form'))
        @endif

        <div data-commerce-address-list>
            @include(\Sunrice\Commerce\Storefront\Layout::view('account.address-list'))
        </div>

        @include(\Sunrice\Commerce\Storefront\Layout::view('account.address-dialog'))
    </div>
@endsection
