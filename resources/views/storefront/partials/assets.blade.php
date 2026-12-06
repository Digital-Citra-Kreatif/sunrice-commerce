{{--
    Links the storefront theme (commerce.css and commerce.js) on store
    pages, whatever layout they extend: the published copy in
    public/commerce-theme when there is one (commerce-templates), else the
    package's own in public/vendor/commerce/theme (commerce-assets, which
    commerce:install and commerce:publish-assets publish). Included once by
    every store page. The script tag's data-commerce-disable lists the UI
    patterns switched off in config (Storefront\Patterns), so commerce.js
    skips them; the toast template is what commerce.js clones for toasts.
    data-commerce-flash (0.6.43): the countdowns' clock address and words.
    data-commerce-search-log: the search log's beacon address (Analytics\SearchLog).
    data-commerce-track: the tracking API's address, only while tracking is on (docs/tracking.md);
    partials.tracking-head adds the connectors' script once an ID is set (nothing otherwise).
    Missing theme files are logged (Storefront\ThemeAssets::reportMissing())
    and, with APP_DEBUG on, shown on the page, so an unstyled store is never
    silent.
--}}
@once
    @php($commerceTheme = \Sunrice\Commerce\Storefront\ThemeAssets::served())
    @php($commerceThemeMissing = \Sunrice\Commerce\Storefront\ThemeAssets::missing())
    @php(\Sunrice\Commerce\Storefront\ThemeAssets::reportMissing($commerceThemeMissing))
    @push('head')
        @if (is_file($commerceCss = public_path($commerceTheme.'/commerce.css')))
            <link rel="stylesheet" href="{{ asset($commerceTheme.'/commerce.css') }}?v={{ filemtime($commerceCss) }}">
        @endif
        @php($commerceSkin = config('commerce.storefront.skin'))
        @if (is_string($commerceSkin) && str_ends_with($commerceSkin, '.css') && is_file($skinPath = public_path($commerceSkin)))
            <link rel="stylesheet" href="{{ asset($commerceSkin) }}?v={{ filemtime($skinPath) }}">
        @endif
        <meta name="csrf-token" content="{{ csrf_token() }}">
        @include(\Sunrice\Commerce\Storefront\Layout::view('partials.tracking-head'))
    @endpush
    @push('scripts')
        @if (is_file($commerceJs = public_path($commerceTheme.'/commerce.js')))
            @php($commerceDisabled = \Sunrice\Commerce\Storefront\Patterns::disabled())
            <script src="{{ asset($commerceTheme.'/commerce.js') }}?v={{ filemtime($commerceJs) }}" defer @if ($commerceDisabled !== '') data-commerce-disable="{{ $commerceDisabled }}" @endif data-commerce-search-min="{{ \Sunrice\Commerce\Catalog\ProductSearch::minChars() }}" @if ($commerceSearchLog = app(\Sunrice\Commerce\Analytics\SearchLog::class)->beaconUrl()) data-commerce-search-log="{{ $commerceSearchLog }}" @endif @if ($commerceTrack = app(\Sunrice\Commerce\Tracking\TrackingSettings::class)->apiUrl()) data-commerce-track="{{ $commerceTrack }}" @endif @if (commerce_feature('flash_sales') && \Illuminate\Support\Facades\Route::has('commerce.flash-sale.clock')) data-commerce-flash="{{ json_encode(['clock' => \Sunrice\Commerce\Storefront\StorefrontRoutes::url('commerce.flash-sale.clock', absolute: false), 'days' => __('commerce::storefront.flash.days'), 'ended' => __('commerce::storefront.flash.ended'), 'live' => __('commerce::storefront.flash.live'), 'updating' => __('commerce::storefront.flash.updating')], JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES) }}" @endif></script>
        @endif
        @include(\Sunrice\Commerce\Storefront\Layout::view('partials.toast'))
        @if ($commerceThemeMissing !== [] && config('app.debug'))
            <div class="commerce-theme-missing" role="alert" style="position:fixed;inset:auto 0 0 0;z-index:2147483647;padding:12px 16px;background:#b91c1c;color:#fff;font:14px/1.4 system-ui,sans-serif">
                Sunrice Commerce: this page is missing its theme ({{ implode(', ', $commerceThemeMissing) }}). Run <code>php artisan commerce:publish-assets</code>.
            </div>
        @endif
    @endpush
@endonce
