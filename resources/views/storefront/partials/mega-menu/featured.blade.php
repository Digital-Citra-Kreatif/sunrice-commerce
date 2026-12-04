{{--
    The promo block at the end of a panel, from any of: $item['featured']
    (url, title, text, image: set it with MegaMenu::modifyTreeUsing() or a
    prebuilt tree), partials registered for the `mega_menu.featured` storefront
    slot (they get $item), the menu's `featured` slot (every panel) and its
    `featured-{key}` slot (this item's panel only). Nothing when none is set.
--}}
@php($promo = is_array($item['featured'] ?? null) ? $item['featured'] : null)
@php($own = $slots['featured-'.$item['key']] ?? null)
@php($every = $slots['featured'] ?? null)
@php($registered = app(\Sunrice\Commerce\Storefront\Slots::class)->views('mega_menu.featured'))
@if ($promo !== null || $registered !== [] || ($own !== null && $own->isNotEmpty()) || ($every !== null && $every->isNotEmpty()))
    <div class="commerce-mega__featured">
        @if ($promo !== null)
            <a class="commerce-mega__promo" href="{{ $promo['url'] ?? $item['url'] }}">
                @if (filled($promo['image'] ?? null))
                    <img class="commerce-mega__promo-image" src="{{ is_array($promo['image']) ? $promo['image']['url'] : $promo['image'] }}" alt="" loading="lazy" decoding="async">
                @endif
                @if (filled($promo['title'] ?? null))
                    <span class="commerce-mega__promo-title">{{ $promo['title'] }}</span>
                @endif
                @if (filled($promo['text'] ?? null))
                    <span class="commerce-mega__promo-text">{{ $promo['text'] }}</span>
                @endif
            </a>
        @endif
        @foreach ($registered as $view)
            @include($view, ['item' => $item])
        @endforeach
        {{ $own ?? '' }}
        {{ $every ?? '' }}
    </div>
@endif
