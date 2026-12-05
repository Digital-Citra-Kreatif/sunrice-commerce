{{--
    The address popup's shell, shared by checkout (checkout.address-dialog) and My Account → Addresses
    (account.address-dialog): a title with a close button (×, does what Cancel does), the form scrolling in
    the body, an error line, and Cancel + the primary button in a fixed footer. Full screen on phones.
    $id, $title, $apply (the primary button's text), $class (extra classes), $attributes (extra data-*
    attributes on the <dialog>, an array), $errorAttributes (data-* messages on the error line, an array),
    $body (optional HTML already inside the body; the script mounts the editor there otherwise).
--}}
@php($titleId = $id.'-title')
<dialog id="{{ $id }}" class="commerce-checkout-address-dialog commerce-address-dialog {{ $class ?? '' }}" data-commerce-address-dialog aria-labelledby="{{ $titleId }}"
    @foreach ($attributes ?? [] as $name => $value) {{ $name }}="{{ $value }}" @endforeach>
    <header class="commerce-dialog__header commerce-address-dialog__header">
        <h2 id="{{ $titleId }}" tabindex="-1" autofocus data-commerce-address-dialog-title>{{ $title }}</h2>
        <button type="button" class="commerce-dialog__close commerce-address-dialog__close" data-commerce-close-address aria-label="{{ __('commerce::storefront.dialog.close') }}">@include(\Sunrice\Commerce\Storefront\Layout::view('partials.icon'), ['name' => 'close'])</button>
    </header>
    <div class="commerce-checkout-address-dialog__body" data-commerce-address-dialog-body>{{ $body ?? '' }}</div>
    <p class="commerce-field__error commerce-checkout-address-dialog__error" data-commerce-address-dialog-error
        @foreach ($errorAttributes ?? [] as $name => $value) {{ $name }}="{{ $value }}" @endforeach role="alert" hidden></p>
    <footer class="commerce-dialog__footer">
        <button type="button" class="commerce-link commerce-link--action" data-commerce-cancel-address>{{ __('commerce::account.addresses.cancel') }}</button>
        <button type="button" class="commerce-button commerce-button--primary" data-commerce-apply-address>{{ $apply }}</button>
    </footer>
</dialog>
