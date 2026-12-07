{{--
    A 24 px line icon (inline SVG, decorative: give its link or button a
    text label). $name: search, user, heart, bag, menu, close, filter,
    chevron, arrow, compare, check, truck, store, trash, home, grid,
    share, link, alert, tag, plus. Its line style (no fill, a 1.6 stroke in the
    text colour, square ends) is in commerce.css (:where(.commerce-icon)),
    so the page carries it once.
--}}
<svg class="commerce-icon commerce-icon--{{ $name }}" width="24" height="24" viewBox="0 0 24 24" aria-hidden="true">
    @switch($name)
        @case('search')<circle cx="10.5" cy="10.5" r="6.5"/><path d="M15.5 15.5 21 21"/>@break
        @case('user')<circle cx="12" cy="8" r="4"/><path d="M4 21c0-4.4 3.6-7 8-7s8 2.6 8 7"/>@break
        @case('heart')<path d="M12 20s-7.5-4.6-7.5-10A4.3 4.3 0 0 1 12 7.4 4.3 4.3 0 0 1 19.5 10c0 5.4-7.5 10-7.5 10z" stroke-linecap="round" stroke-linejoin="round"/>@break
        @case('bag')<path d="M5 8h14l-1 13H6z"/><path d="M9 8V6a3 3 0 0 1 6 0v2"/>@break
        @case('menu')<path d="M3 6h18M3 12h18M3 18h18"/>@break
        @case('trash')<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 10v7M14 10v7" stroke-linecap="round" stroke-linejoin="round"/>@break
        @case('close')<path d="M5 5l14 14M19 5 5 19"/>@break
        @case('filter')<path d="M4 7h10M18 7h2M4 17h2M10 17h10"/><circle cx="16" cy="7" r="2"/><circle cx="8" cy="17" r="2"/>@break
        @case('chevron')<path d="m6 9 6 6 6-6"/>@break
        @case('arrow')<path d="M4 12h15M14 6l6 6-6 6"/>@break
        @case('compare')<path d="M8 3 4 7l4 4M4 7h16M16 21l4-4-4-4M20 17H4" stroke-linecap="round" stroke-linejoin="round"/>@break
        @case('alert')<circle cx="12" cy="12" r="9"/><path d="M12 7.5v5.5M12 16v.5" stroke-linecap="round"/>@break
        @case('plus')<path d="M12 5v14M5 12h14"/>@break
        @case('check')<path d="m5 12 5 5 9-10"/>@break
        @case('truck')<path d="M2 6h12v10H2zM14 10h4l4 3v3h-8"/><circle cx="6" cy="18" r="2"/><circle cx="18" cy="18" r="2"/>@break
        @case('home')<path d="m3 10 9-7 9 7v10H3zM9 20v-6h6v6"/>@break
        @case('grid')<path d="M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z"/>@break
        @case('share')<circle cx="18" cy="5" r="2.5"/><circle cx="6" cy="12" r="2.5"/><circle cx="18" cy="19" r="2.5"/><path d="m8.2 10.8 7.6-4.6M8.2 13.2l7.6 4.6"/>@break
        @case('link')<path d="M10 14a4 4 0 0 0 5.7 0l3.1-3.1a4 4 0 0 0-5.7-5.7L11.6 6.7M14 10a4 4 0 0 0-5.7 0l-3.1 3.1a4 4 0 0 0 5.7 5.7l1.5-1.5" stroke-linecap="round" stroke-linejoin="round"/>@break
        @case('tag')<path d="M3 12V4h8l10 10-8 8z" stroke-linejoin="round"/><circle cx="7.5" cy="8.5" r="1.5"/>@break
        @case('store')<path d="M4 9h16v11H4zM3 9l2-5h14l2 5M10 20v-6h4v6"/>@break
    @endswitch
</svg>
