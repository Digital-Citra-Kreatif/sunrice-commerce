{{--
    "Remind me" for a flash sale announced before it starts (0.6.43): $saleId, optional $startsLabel.
    One email when the sale starts (commerce:tick's "flash sale reminders" step, the
    flash_sale_reminder email), in the language asked in; nothing else is sent and the address joins no
    list, so no marketing consent is asked (the note says so). Signed-in customers aren't asked for an
    email. With JavaScript the form is sent in place and [data-commerce-flash-remind-done] confirms it.
--}}
@if (\Illuminate\Support\Facades\Route::has('commerce.flash-sale.remind'))
    @php($remindCustomer = app(\Sunrice\Commerce\Customers\CurrentCustomer::class)->get())
    <form class="commerce-flash-remind" method="POST" action="{{ commerce_url('commerce.flash-sale.remind', ['sale' => $saleId]) }}" data-commerce-flash-remind>
        @csrf <x-honeypot />
        @if ($remindCustomer === null)
            <label class="commerce-field commerce-flash-remind__field"><span>{{ __('commerce::storefront.flash.remind.email') }}</span>
                <input type="email" name="email" value="{{ old('email') }}" maxlength="255" required autocomplete="email" {{ commerce_field_error_attributes('email', null, 'commerce-error-flash-remind-'.$saleId) }}></label>
            @include(\Sunrice\Commerce\Storefront\Layout::view('partials.field-error'), ['name' => 'email', 'id' => 'commerce-error-flash-remind-'.$saleId])
        @endif
        <button type="submit" class="commerce-button commerce-button--outline commerce-flash-remind__submit">{{ __('commerce::storefront.flash.remind.submit') }}</button>
        <p class="commerce-flash-remind__note">{{ __('commerce::storefront.flash.remind.note') }}</p>
        <p class="commerce-flash-remind__done" data-commerce-flash-remind-done role="status" hidden></p>
    </form>
@endif
