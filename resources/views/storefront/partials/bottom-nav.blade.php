{{--
    <x-commerce::bottom-nav>: the shopping bar along the bottom of small screens.
    $links: key, label, url, icon, current (page | true | null) and count (the
    cart's, kept current by commerce.js through data-commerce-cart-count).
    Restyle it with the --commerce-bottom-nav-* properties and the
    commerce-bottom-nav__* classes; each item has commerce-bottom-nav__item--{key}.
--}}
@include(\Sunrice\Commerce\Storefront\Layout::view('partials.assets'))
<nav class="commerce-bottom-nav" data-commerce-bottom-nav aria-label="{{ __('commerce::storefront.bottom_nav.label') }}">
    <ul class="commerce-bottom-nav__list">
        @foreach ($links as $link)
            <li class="commerce-bottom-nav__item commerce-bottom-nav__item--{{ $link['key'] }}">
                <a class="commerce-bottom-nav__link" href="{{ $link['url'] }}" @if ($link['current'] !== null) aria-current="{{ $link['current'] }}" @endif>
                    <span class="commerce-bottom-nav__icon">@include(\Sunrice\Commerce\Storefront\Layout::view('partials.icon'), ['name' => $link['icon']])</span>
                    <span class="commerce-bottom-nav__label">{{ $link['label'] }}</span>
                    @if ($link['count'] !== null)
                        <span class="commerce-bottom-nav__count" data-commerce-cart-count @if ($link['count'] === 0) hidden @endif>{{ $link['count'] }}</span>
                    @endif
                </a>
            </li>
        @endforeach
    </ul>
</nav>
