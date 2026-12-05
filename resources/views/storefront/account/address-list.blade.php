{{--
    The saved addresses (cards) or the empty state. Inside [data-commerce-address-list] on the Addresses page;
    the address popup swaps in this partial's HTML after a save (the JSON answer's `html`).
    $addresses, $showAddressForm.
--}}
<div class="commerce-address-cards">
    @forelse ($addresses as $address)
        @include(\Sunrice\Commerce\Storefront\Layout::view('account.address-card'))
    @empty
        @unless ($showAddressForm)
            <p>{{ __('commerce::account.addresses.empty') }}</p>
        @endunless
    @endforelse
</div>
