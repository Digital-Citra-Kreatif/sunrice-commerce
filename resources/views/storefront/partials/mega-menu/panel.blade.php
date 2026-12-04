{{--
    A top item's panel: a column per child (its image, its link and its own
    links), the featured block, then "Shop all". $item, $panelId, $slots (the
    menu's named slots: featured, featured-{key}). Children without links of
    their own make a flat grid (commerce-mega__columns--flat).
    Closed panels are hidden with visibility, so their links leave the tab
    order; without JavaScript, :hover and :focus-within open them.
--}}
@php($L = \Sunrice\Commerce\Storefront\Layout::class)
@php($flat = collect($item['children'])->every(fn (array $child): bool => ($child['children'] ?? []) === []))
<div class="commerce-mega__panel" id="{{ $panelId }}" data-commerce-mega-panel>
    <div class="commerce-mega__panel-inner">
        <div @class(['commerce-mega__columns', 'commerce-mega__columns--flat' => $flat])>
            @foreach ($item['children'] as $column)
                @include($L::view('partials.mega-menu.column'), ['column' => $column])
            @endforeach
        </div>
        @include($L::view('partials.mega-menu.featured'), ['item' => $item, 'slots' => $slots ?? []])
    </div>
    @if (($item['all'] ?? null) !== null)
        <a class="commerce-mega__all" href="{{ $item['all']['url'] }}">{{ $item['all']['label'] }}</a>
    @endif
</div>
