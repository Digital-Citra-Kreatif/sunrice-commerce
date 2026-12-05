{{--
    The checkout terms popup: the popup shell (docs/dialogs.md) — the title with a close × on the right, the
    text scrolling in readable prose, one full-width Close fixed at the bottom; full screen on phones. Both
    close buttons are <form method="dialog"> buttons, so no script is needed to close it.
    $termsContent contains the published CMS title, locale, intro and sanitized body.
--}}
@php($termsLang = str_replace('_', '-', $termsContent['locale']))
<dialog id="checkout-terms-dialog" class="commerce-checkout-address-dialog commerce-checkout-terms-dialog" data-commerce-terms-dialog aria-labelledby="checkout-terms-title">
    <header class="commerce-dialog__header">
        <h2 id="checkout-terms-title" tabindex="-1" autofocus lang="{{ $termsLang }}">{{ $termsContent['title'] ?: __('commerce::checkout.terms_link') }}</h2>
        <form method="dialog">
            <button type="submit" class="commerce-dialog__close" aria-label="{{ __('commerce::storefront.dialog.close') }}">@include(\Sunrice\Commerce\Storefront\Layout::view('partials.icon'), ['name' => 'close'])</button>
        </form>
    </header>
    <div class="commerce-checkout-address-dialog__body commerce-prose" role="region" aria-labelledby="checkout-terms-title"
        tabindex="0" lang="{{ $termsLang }}" dir="auto">
        @if (filled($termsContent['intro']))
            <p class="commerce-checkout-terms-dialog__intro">{{ $termsContent['intro'] }}</p>
        @endif
        {!! $termsContent['body'] !!}
    </div>
    <footer class="commerce-dialog__footer">
        <form method="dialog">
            <button type="submit" class="commerce-button commerce-button--primary">{{ __('commerce::checkout.close_terms') }}</button>
        </form>
    </footer>
</dialog>
