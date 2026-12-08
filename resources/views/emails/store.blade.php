{{--
    Every store email, in the shared frame (x-sunrice-mail::layout from Sunrice Account; the store's logo, brand
    color, address and contacts come from Notifications\StoreMailFrame): the heading, the opening text, the email's
    own part (commerce::emails.parts.{key} or one set with Commerce::emailTemplate(): details, a code, a panel…),
    the button, then the order summary for order emails. No signature line: the frame shows the store.
    $key, $heading, $intro, $action, $order, $store, $mailFrame, $preheader, $body, $context, $lang.
--}}
<x-sunrice-mail::layout :frame="$mailFrame ?? null" :lang="$lang" :preheader="$preheader ?? ''" :unsubscribe="$context['unsubscribe_url'] ?? null">
# {{ $heading }}

@if ((string) $intro !== '')
{{ $intro }}

@endif
@includeIf($body ?? 'commerce::emails.parts.'.$key)

@if ($action)
<x-sunrice-mail::button :url="$action['url']" :frame="$mailFrame ?? null">{{ $action['label'] }}</x-sunrice-mail::button>

@endif
@if ($order && in_array($key, \Sunrice\Commerce\Notifications\StoreEmail::SUMMARY_KEYS, true))
@include('commerce::emails.parts.summary')

@endif
@php($why = 'commerce::emails.'.$key.'.why')
@if (! empty($context['unsubscribe_url']) && __($why, [], $lang) !== $why)
<x-slot:note>{{ __($why, ['store' => $store['name']], $lang) }}</x-slot:note>
@endif
</x-sunrice-mail::layout>
