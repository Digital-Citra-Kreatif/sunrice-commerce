{{--
    The body of the store's error pages in the layout (403, 404, 419, 429).
    $error: Storefront\ErrorPages::data(). 404 adds a product search box and
    the menu's main categories; 419 and 429 a link back to the page the
    visitor came from.
--}}
@php($status = (int) $error['status'])
<section class="commerce-error commerce-error--{{ $status }}" data-commerce-error="{{ $status }}" aria-labelledby="commerce-error-title">
    <p class="commerce-error__code">{{ __('commerce::storefront.errors.code', ['status' => $status]) }}</p>
    <h1 class="commerce-error__title" id="commerce-error-title">{{ $error['title'] }}</h1>
    <p class="commerce-error__text">{{ $error['message'] }}</p>
    @if ($status === 429 && $error['retry_after'] !== null)
        <p class="commerce-error__text commerce-error__wait" data-commerce-retry-after="{{ $error['retry_after'] }}">{{ trans_choice('commerce::storefront.errors.retry_after', $error['retry_after'], ['seconds' => $error['retry_after']]) }}</p>
    @endif

    @if ($status === 404 && $error['search_url'] !== null)
        <form class="commerce-search commerce-error__search" method="GET" action="{{ $error['search_url'] }}" role="search">
            <label class="commerce-visually-hidden" for="commerce-error-q">{{ __('commerce::storefront.errors.search_label') }}</label>
            <input id="commerce-error-q" type="search" name="q" placeholder="{{ __('commerce::storefront.errors.search_placeholder') }}" maxlength="100" enterkeyhint="search" autocomplete="off">
            <button type="submit" class="commerce-button commerce-button--primary">{{ __('commerce::storefront.errors.search') }}</button>
        </form>
    @endif

    <div class="commerce-error__actions">
        @if (in_array($status, [419, 429], true))
            <a class="commerce-button commerce-button--primary" href="{{ $error['back_url'] ?? $error['home_url'] }}">{{ $error['back_url'] !== null ? __('commerce::storefront.errors.try_again') : __('commerce::storefront.errors.home') }}</a>
            @if ($error['back_url'] !== null)
                <a class="commerce-button commerce-button--secondary" href="{{ $error['home_url'] }}">{{ __('commerce::storefront.errors.home') }}</a>
            @endif
        @else
            @if ($error['shop_url'] !== null)
                <a class="commerce-button commerce-button--primary" href="{{ $error['shop_url'] }}">{{ __('commerce::storefront.errors.shop_all') }}</a>
            @endif
            <a class="commerce-button {{ $error['shop_url'] !== null ? 'commerce-button--secondary' : 'commerce-button--primary' }}" href="{{ $error['home_url'] }}">{{ __('commerce::storefront.errors.home') }}</a>
            @if ($status === 403 && $error['back_url'] !== null)
                <a class="commerce-button commerce-button--secondary" href="{{ $error['back_url'] }}">{{ __('commerce::storefront.errors.back') }}</a>
            @endif
        @endif
    </div>

    @if ($error['categories'] !== [])
        <nav class="commerce-error__categories" aria-labelledby="commerce-error-categories">
            <p class="commerce-error__label" id="commerce-error-categories">{{ __('commerce::storefront.errors.categories') }}</p>
            <ul class="commerce-chips">
                @foreach ($error['categories'] as $category)
                    <li><a class="commerce-chip" href="{{ $category['url'] }}">{{ $category['label'] }}</a></li>
                @endforeach
            </ul>
        </nav>
    @endif
</section>
