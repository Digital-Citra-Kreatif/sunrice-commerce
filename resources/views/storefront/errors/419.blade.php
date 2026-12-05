{{--
    Session expired (419: a form sent with an old token) in the store's layout. $error: Storefront\ErrorPages::data()
    (title, message, links, categories, store). Override with
    resources/views/commerce/errors/419.blade.php, or restyle the shared
    body, errors.page (docs/error-pages.md).
--}}
@php($error ??= \Sunrice\Commerce\Storefront\ErrorPages::data(419))
@extends(\Sunrice\Commerce\Storefront\Layout::name(), ['seoTitle' => $error['title']])

@section('content')
    @include(\Sunrice\Commerce\Storefront\Layout::view('partials.assets'))
    @include(\Sunrice\Commerce\Storefront\Layout::view('errors.page'), ['error' => $error])
@endsection
