{{--
    Marketing emails (campaigns and automations). $store (name, url, logo), $brand, $preheader,
    $body (the email's HTML, on one line), $button (label, url) or null, $unsubscribe_url, $lang.
    The colors come from emails/theme.blade.php.
--}}
<x-mail::layout>
<x-slot:header>
@if ($preheader !== '')
{{-- First text of the email, so inboxes show it after the subject (not the store name). --}}
<tr><td style="padding:0;"><div style="display:none;max-height:0;max-width:0;overflow:hidden;opacity:0;mso-hide:all;font-size:1px;line-height:1px;color:transparent;">{{ $preheader }}&#8204;&nbsp;&#8204;&nbsp;&#8204;&nbsp;&#8204;&nbsp;&#8204;&nbsp;</div></td></tr>
@endif
<x-mail::header :url="$store['url']">
@if ($store['logo'] ?? null)
<img src="{{ $store['logo'] }}" alt="{{ $store['name'] }}" height="44" style="display: inline-block; height: 44px; width: auto; max-width: 100%; border: 0;">
@else
{{ $store['name'] }}
@endif
</x-mail::header>
</x-slot:header>

{!! $body !!}

@if ($button)
<x-mail::button :url="$button['url']">
{{ $button['label'] }}
</x-mail::button>
@endif

<x-slot:footer>
<x-mail::footer>
{{ __('commerce::marketing.footer', ['store' => $store['name']], $lang) }}
[{{ __('commerce::marketing.unsubscribe', [], $lang) }}]({{ $unsubscribe_url }})

© {{ date('Y') }} {{ $store['name'] }}
</x-mail::footer>
</x-slot:footer>
</x-mail::layout>
