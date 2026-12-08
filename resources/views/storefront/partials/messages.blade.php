{{--
    Flash messages (commerce.success, commerce.error), and the staff preview bar of an order page ($staffPreview).
--}}
@if (! empty($staffPreview))
    @include(\Sunrice\Commerce\Storefront\Layout::view('partials.staff-preview'))
@endif
@if (($showSuccess ?? true) && session('commerce.success'))
    <p class="commerce-message commerce-message--success" role="status">{{ session('commerce.success') }}</p>
@endif
@if (session('commerce.error'))
    <p class="commerce-message commerce-message--error" role="alert">{{ session('commerce.error') }}</p>
@endif
