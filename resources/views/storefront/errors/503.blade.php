{{--
    Maintenance (503: php artisan down, or a 503 raised by the app). `php artisan down --render="commerce::storefront.errors.503"` renders it once, then serves it without booting the app: self-contained (errors.minimal), no layout, database, session or
    view composers, so it still shows while they fail. Override with
    resources/views/commerce/errors/503.blade.php (docs/error-pages.md).
--}}
@php($error ??= \Sunrice\Commerce\Storefront\ErrorPages::data(503, null, app()->runningInConsole()))
@include(\Sunrice\Commerce\Storefront\Layout::view('errors.minimal'), ['error' => $error])
