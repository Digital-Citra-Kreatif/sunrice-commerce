{{--
    "Email me when it's back", for the selected variant while it is sold out.
    $product: ProductView. Signed-in customers aren't asked for an email.
    $embedded (0.6.21): inside the sold-out block (partials.sold-out), which says "Sold out" itself:
    no title here and the button is the block's primary action. With JavaScript the form is sent in
    place and [data-commerce-stock-alert-done] shows the confirmation.
--}}
@php($embedded = (bool) ($embedded ?? false))
@php($selected = ($default ?? $product->defaultVariant())?->id)
@php($soldOut = commerce_feature('stock_alerts') ? $product->product->variants->filter(fn ($v) => app(\Sunrice\Commerce\StockAlerts\Restock::class)->soldOut($v->setRelation('product', $product->product)))->values() : collect())
@if ($soldOut->isNotEmpty() && \Illuminate\Support\Facades\Route::has('commerce.stock-alerts.store'))
    @php($customer = app(\Sunrice\Commerce\Customers\CurrentCustomer::class)->get())
    <form @class(['commerce-stock-alert', 'commerce-stock-alert--embedded' => $embedded]) method="POST" id="commerce-stock-alert" action="{{ commerce_url('commerce.stock-alerts.store') }}" data-commerce-stock-alert @if (! $soldOut->contains('id', $selected)) hidden @endif>
        @csrf <x-honeypot />
        @unless ($embedded)
            <p class="commerce-stock-alert__title">{{ __('commerce::storefront.stock_alert.title') }}</p>
        @endunless
        @if ($product->isVariable())
            <label class="commerce-field" data-commerce-stock-alert-variant><span>{{ __('commerce::storefront.stock_alert.variant') }}</span>
                <select name="variant" required {{ commerce_field_error_attributes('variant', null, 'commerce-error-stock-alert-variant') }}>
                    @foreach ($soldOut as $variant)
                        <option value="{{ $variant->id }}" @selected($selected === $variant->id)>{{ $variant->title }}</option>
                    @endforeach
                </select></label>
        @else
            <input type="hidden" name="variant" value="{{ $soldOut->first()->id }}">
        @endif
        @if ($customer === null)
            <label class="commerce-field"><span>{{ __('commerce::storefront.stock_alert.email') }}</span>
                <input type="email" name="email" value="{{ old('email') }}" maxlength="255" required autocomplete="email" {{ commerce_field_error_attributes('email', null, 'commerce-error-stock-alert-email') }}></label>
        @endif
        @include(\Sunrice\Commerce\Storefront\Layout::view('partials.field-error'), ['name' => 'variant', 'id' => 'commerce-error-stock-alert-variant'])
        @include(\Sunrice\Commerce\Storefront\Layout::view('partials.field-error'), ['name' => 'email', 'id' => 'commerce-error-stock-alert-email'])
        <button type="submit" @class(['commerce-button', 'commerce-button--primary commerce-button--block commerce-stock-alert__submit' => $embedded, 'commerce-button--outline' => ! $embedded])>{{ __('commerce::storefront.stock_alert.submit') }}</button>
        <p class="commerce-stock-alert__done" data-commerce-stock-alert-done role="status" hidden></p>
    </form>
@endif
