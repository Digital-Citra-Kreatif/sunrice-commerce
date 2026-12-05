{{--
    Too many requests (429, with the Retry-After wait) in the store's layout. $error: Storefront\ErrorPages::data()
    (title, message, links, categories, store). Override with
    resources/views/commerce/errors/429.blade.php, or restyle the shared
    body, errors.page (docs/error-pages.md).
--}}
@php($error ??= \Sunrice\Commerce\Storefront\ErrorPages::data(429))
@extends(\Sunrice\Commerce\Storefront\Layout::name(), ['seoTitle' => $error['title']])

@section('content')
    @include(\Sunrice\Commerce\Storefront\Layout::view('partials.assets'))
    @include(\Sunrice\Commerce\Storefront\Layout::view('errors.page'), ['error' => $error])
@endsection
