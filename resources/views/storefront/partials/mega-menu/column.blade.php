{{--
    A column of a mega menu panel: $column (a child of the top item) with its
    image, its heading link and product count, its own links (up to the
    `limit`), and "Shop all" when there is more.
--}}
<div @class(['commerce-mega__column', 'commerce-mega__column--'.$column['key'], 'is-current' => ($column['current'] ?? null) !== null])>
    @if (($column['image'] ?? null) !== null && $column['url'] !== null)
        <a class="commerce-mega__media" href="{{ $column['url'] }}" tabindex="-1" aria-hidden="true">
            <img class="commerce-mega__image" src="{{ $column['image']['url'] }}" alt="" loading="lazy" decoding="async"
                @if ($column['image']['width']) width="{{ $column['image']['width'] }}" @endif @if ($column['image']['height']) height="{{ $column['image']['height'] }}" @endif>
        </a>
    @endif
    @if ($column['url'] !== null)
        <a class="commerce-mega__heading" href="{{ $column['url'] }}" @if ($column['new_tab'] ?? false) target="_blank" rel="noopener" @endif @if (($column['current'] ?? null) !== null) aria-current="{{ $column['current'] }}" @endif>
            {{ $column['label'] }}@if (($column['count'] ?? null) !== null) <span class="commerce-mega__count">({{ $column['count'] }})</span>@endif
        </a>
    @else
        <span class="commerce-mega__heading">{{ $column['label'] }}</span>
    @endif
    @if (($column['children'] ?? []) !== [])
        <ul class="commerce-mega__links">
            @foreach ($column['children'] as $link)
                <li class="commerce-mega__links-item">
                    <a @class(['commerce-mega__sublink', 'is-current' => ($link['current'] ?? null) !== null]) href="{{ $link['url'] ?? '#' }}" @if ($link['new_tab'] ?? false) target="_blank" rel="noopener" @endif @if (($link['current'] ?? null) !== null) aria-current="{{ $link['current'] }}" @endif>
                        {{ $link['label'] }}@if (($link['count'] ?? null) !== null) <span class="commerce-mega__count">({{ $link['count'] }})</span>@endif
                    </a>
                </li>
            @endforeach
        </ul>
        @if (($column['all'] ?? null) !== null)
            <a class="commerce-mega__more" href="{{ $column['all']['url'] }}">
                {{ ($column['more'] ?? 0) > 0 ? __('commerce::storefront.mega_menu.more', ['count' => $column['more']]) : $column['all']['label'] }}
            </a>
        @endif
    @endif
</div>
