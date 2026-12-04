{{--
    <x-commerce::mega-menu.panel :item="$item" />: one top item's panel
    (partials.mega-menu.panel) inside a theme's own header markup. $item: an
    item of MegaMenu::tree(), or any ['label', 'url', 'children' => …] array.
    Give the panel's opener aria-controls="{{ id }}"; inside an element with
    data-commerce-mega, commerce.js opens and closes it like the component's.
--}}
@props(['item', 'id' => null])
@php($item = isset($item['key'], $item['children'], $item['panel']) ? $item : (app(\Sunrice\Commerce\Storefront\MegaMenu::class)->normalize([$item])[0] ?? null))
@if ($item !== null && $item['children'] !== [])
    @include(\Sunrice\Commerce\Storefront\Layout::view('partials.mega-menu.panel'), ['item' => $item, 'panelId' => $id ?? 'commerce-mega-panel-'.$item['key'], 'slots' => []])
@endif
