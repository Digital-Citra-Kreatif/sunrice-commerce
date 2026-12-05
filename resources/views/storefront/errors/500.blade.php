{{--
    Server error (500): self-contained (errors.minimal), no layout, database, session or
    view composers, so it still shows while they fail. Override with
    resources/views/commerce/errors/500.blade.php (docs/error-pages.md).
--}}
@php($error ??= \Sunrice\Commerce\Storefront\ErrorPages::data(500))
@include(\Sunrice\Commerce\Storefront\Layout::view('errors.minimal'), ['error' => $error])
