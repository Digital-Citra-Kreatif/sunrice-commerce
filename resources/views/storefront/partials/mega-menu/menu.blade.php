{{--
    <x-commerce::mega-menu>: the category menu. A row of top items on wide
    screens, each opening a panel of columns; a drawer with the same links on
    phones (below 1024px). $items (see Storefront\MegaMenu), $layout (full or
    dropdown), $columns, $interactive (false: commerce.js leaves it alone and
    the panels open with :hover and :focus-within only), $menuId, $menuLabel.

    Slots: $before and $after (inside the drawer, around the list), $links
    (extra <li class="commerce-mega__item"> after the top items), $featured
    (shown in every panel) and featured-{key} (one item's panel, e.g.
    <x-slot name="featured-living">). Copy any part on its own: item, panel,
    column, featured. Restyle with the --commerce-mega-* properties and the
    commerce-mega__* classes.
--}}
@php($L = \Sunrice\Commerce\Storefront\Layout::class)
@php($slots = $__laravel_slots ?? [])
@include($L::view('partials.assets'))
<nav {{ $attributes->class(['commerce-mega', 'commerce-mega--'.$layout])->merge(['id' => $menuId, 'aria-label' => $menuLabel])->style(['--commerce-mega-columns: '.$columns]) }} data-commerce-mega="{{ $interactive ? 'on' : 'off' }}">
    <button type="button" class="commerce-mega__toggle" data-commerce-mega-toggle aria-expanded="false" aria-controls="{{ $menuId }}-drawer" hidden>
        @include($L::view('partials.icon'), ['name' => 'menu'])
        <span class="commerce-mega__toggle-label">{{ __('commerce::storefront.mega_menu.open') }}</span>
    </button>
    <div class="commerce-mega__drawer" id="{{ $menuId }}-drawer" data-commerce-mega-drawer>
        <div class="commerce-mega__drawer-head">
            <span class="commerce-mega__drawer-title">{{ $menuLabel }}</span>
            <button type="button" class="commerce-mega__close" data-commerce-mega-close hidden>
                @include($L::view('partials.icon'), ['name' => 'close'])
                <span class="commerce-visually-hidden">{{ __('commerce::storefront.mega_menu.close') }}</span>
            </button>
        </div>
        {{ $before ?? '' }}
        <ul class="commerce-mega__list">
            @foreach ($items as $item)
                @include($L::view('partials.mega-menu.item'), ['item' => $item, 'menuId' => $menuId, 'slots' => $slots])
            @endforeach
            {{ $links ?? '' }}
        </ul>
        {{ $after ?? '' }}
    </div>
</nav>
