{{--
    A flash sale countdown (0.6.43). $until: ISO 8601. Optional:
    $mode `ends` (default: "Ends in 02:14:09") or `starts` ("Starts in 1 day 04:00:00");
    $zero, what happens at zero: `reload` (default; product and sale pages: the page reloads once with
    the new prices, saying "Sale ended" / "On now" meanwhile), `ended` (cards and sections: only the
    words change) or `refresh` (checkout: the summary is recalculated in place);
    $label false: only the clock (the caller writes its own words); $date true (cart lines, 0.6.67): the
    moment is shown too, after the clock ("· 14 Dec, 05:00 WIB"), so the shopper sees when in the store's time.

    Cache-safe: the page carries the moment, not the time left. The server renders the clock as it is
    now, in the format commerce.js counts in (nothing moves when the script starts), and commerce.js
    counts down to the moment against the server's clock (correcting a wrong device clock), so a page
    kept in the full-page cache still shows the right time. Screen readers get the date once
    ("Ends 13 Dec, 23:59 WIB"), never a ticking number: the clock is aria-hidden and nothing here is a
    live region. Before 0.6.43 the partial was only the clock and the caller wrote "Ends in" in front.
--}}
@php
    $countdownAt = \Illuminate\Support\Carbon::parse($until);
    $countdownMode = ($mode ?? 'ends') === 'starts' ? 'starts' : 'ends';
@endphp
<span class="commerce-countdown commerce-countdown--{{ $countdownMode }}" data-commerce-countdown="{{ $countdownAt->toIso8601String() }}" data-zero="{{ $zero ?? 'reload' }}" data-mode="{{ $countdownMode }}">@if ($label ?? true)<span class="commerce-countdown__label" aria-hidden="true">{{ __('commerce::storefront.flash.'.$countdownMode.'_in') }}</span> @endif<time class="commerce-countdown__clock" datetime="{{ $countdownAt->toIso8601String() }}" aria-hidden="true">{{ \Sunrice\Commerce\Promotions\FlashSales\FlashSaleDates::clock(\Sunrice\Commerce\Promotions\FlashSales\FlashSaleDates::secondsUntil($countdownAt)) }}</time>@if ($date ?? false)<span class="commerce-countdown__date" aria-hidden="true"> · {{ \Sunrice\Commerce\Promotions\FlashSales\FlashSaleDates::label($countdownAt) }}</span>@endif<span class="commerce-visually-hidden" data-commerce-countdown-text>{{ __('commerce::storefront.flash.'.$countdownMode.'_at', ['date' => \Sunrice\Commerce\Promotions\FlashSales\FlashSaleDates::label($countdownAt)]) }}</span></span>
