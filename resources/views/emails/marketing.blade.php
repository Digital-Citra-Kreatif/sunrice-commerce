{{--
    Marketing emails (campaigns and automations), in the shared frame (x-sunrice-mail::layout): $store (name, url,
    logo), $mailFrame, $preheader, $body (the email's HTML, on one line), $button (label, url) or null,
    $unsubscribe_url, $lang. The footer carries the reason and the unsubscribe link (only these emails, and
    promotional store emails such as points expiring, have one).
--}}
<x-sunrice-mail::layout :frame="$mailFrame ?? null" :lang="$lang" :preheader="$preheader" :unsubscribe="$unsubscribe_url" :unsubscribe-label="__('commerce::marketing.unsubscribe', [], $lang)">
{!! $body !!}

@if ($button)
<x-sunrice-mail::button :url="$button['url']" :frame="$mailFrame ?? null">{{ $button['label'] }}</x-sunrice-mail::button>

@endif
<x-slot:note>{{ __('commerce::marketing.footer', ['store' => $store['name']], $lang) }}</x-slot:note>
</x-sunrice-mail::layout>
