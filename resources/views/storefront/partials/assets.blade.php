{{--
    Links the storefront theme (commerce.css and commerce.js) on store
    pages, whatever layout they extend: the published copy in
    public/commerce-theme when there is one (commerce-templates), else the
    package's own in public/vendor/commerce/theme (commerce-assets, which
    commerce:install and commerce:publish-assets publish). Included once by
    every store page. The script tag's data-commerce-disable lists the UI
    patterns switched off in config (Storefront\Patterns), so commerce.js
    skips them; the toast template is what commerce.js clones for toasts.
--}}
@once
    @php($commerceTheme = is_file(public_path('commerce-theme/commerce.css')) ? 'commerce-theme' : 'vendor/commerce/theme')
    @push('head')
        @if (is_file($commerceCss = public_path($commerceTheme.'/commerce.css')))
            <link rel="stylesheet" href="{{ asset($commerceTheme.'/commerce.css') }}?v={{ filemtime($commerceCss) }}">
        @endif
        @php($commerceSkin = config('commerce.storefront.skin'))
        @if (is_string($commerceSkin) && str_ends_with($commerceSkin, '.css') && is_file($skinPath = public_path($commerceSkin)))
            <link rel="stylesheet" href="{{ asset($commerceSkin) }}?v={{ filemtime($skinPath) }}">
        @endif
        <meta name="csrf-token" content="{{ csrf_token() }}">
    @endpush
    @push('scripts')
        @if (is_file($commerceJs = public_path($commerceTheme.'/commerce.js')))
            @php($commerceDisabled = \Sunrice\Commerce\Storefront\Patterns::disabled())
            <script src="{{ asset($commerceTheme.'/commerce.js') }}?v={{ filemtime($commerceJs) }}" defer @if ($commerceDisabled !== '') data-commerce-disable="{{ $commerceDisabled }}" @endif></script>
        @endif
        @include(\Sunrice\Commerce\Storefront\Layout::view('partials.toast'))
    @endpush
@endonce
