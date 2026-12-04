{{--
    A top item of the mega menu. $item: key, label, url, current (page | true |
    null), panel, children…; $menuId. With a panel, the label stays a link and
    a button beside it opens the panel (aria-expanded, aria-controls); an item
    without a URL is the button itself. Without a panel it is a plain link.
--}}
@php($L = \Sunrice\Commerce\Storefront\Layout::class)
@php($hasPanel = ($item['panel'] ?? true) && ($item['children'] ?? []) !== [])
@php($panelId = $menuId.'-'.$item['key'])
<li @class(['commerce-mega__item', 'commerce-mega__item--'.$item['key'], 'commerce-mega__item--parent' => $hasPanel, 'is-current' => ($item['current'] ?? null) !== null]) data-commerce-mega-item data-commerce-mega-key="{{ $item['key'] }}">
    @if ($item['url'] !== null)
        <a class="commerce-mega__link" href="{{ $item['url'] }}" @if ($item['new_tab'] ?? false) target="_blank" rel="noopener" @endif @if (($item['current'] ?? null) !== null) aria-current="{{ $item['current'] }}" @endif>{{ $item['label'] }}</a>
        @if ($hasPanel)
            <button type="button" class="commerce-mega__trigger" data-commerce-mega-trigger aria-expanded="false" aria-controls="{{ $panelId }}">
                @include($L::view('partials.icon'), ['name' => 'chevron'])
                <span class="commerce-visually-hidden">{{ __('commerce::storefront.mega_menu.submenu', ['name' => $item['label']]) }}</span>
            </button>
        @endif
    @elseif ($hasPanel)
        <button type="button" class="commerce-mega__link commerce-mega__link--button" data-commerce-mega-trigger aria-expanded="false" aria-controls="{{ $panelId }}">
            {{ $item['label'] }}
            @include($L::view('partials.icon'), ['name' => 'chevron'])
        </button>
    @else
        <span class="commerce-mega__link">{{ $item['label'] }}</span>
    @endif
    @if ($hasPanel)
        @include($L::view('partials.mega-menu.panel'), ['item' => $item, 'panelId' => $panelId, 'slots' => $slots ?? []])
    @endif
</li>
