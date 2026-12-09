{{--
    Every store email, in the shared frame (x-sunrice-mail::layout from Sunrice Account; the store's logo, brand
    color, address and contacts come from Notifications\StoreMailFrame). In order (0.6.130): the heading, "Hi Budi,"
    (customer emails), the one-sentence opening, the email's own part (commerce::emails.parts.{key} or one set with
    Commerce::emailTemplate(): the context and what happens next), the button and a quieter second link, the order
    summary for order emails, where it goes (emails.parts.delivery), then "Questions? Reply…" (customer emails).
    No signature line: the frame shows the store.
    $key, $heading, $greeting, $intro, $action, $secondary, $help, $order, $store, $mailFrame, $preheader, $body,
    $context, $lang, $states, $stock (staff stock emails: Notifications\StockFacts), $payment (a payment to make).
--}}
<x-sunrice-mail::layout :frame="$mailFrame ?? null" :lang="$lang" :preheader="$preheader ?? ''" :unsubscribe="$context['unsubscribe_url'] ?? null">
# {{ $heading }}

@if (filled($greeting ?? null))
{{ $greeting }}

@endif
@if ((string) $intro !== '')
{{ $intro }}

@endif
@includeIf($body ?? 'commerce::emails.parts.'.$key)

@if ($action)
<x-sunrice-mail::button :url="$action['url']" :frame="$mailFrame ?? null">{{ $action['label'] }}</x-sunrice-mail::button>

@endif
@if (! empty($secondary))
<x-sunrice-mail::muted>[{{ $secondary['label'] }}]({{ $secondary['url'] }})</x-sunrice-mail::muted>

@endif
@if ($order && in_array($key, \Sunrice\Commerce\Notifications\StoreEmail::SUMMARY_KEYS, true))
@include('commerce::emails.parts.summary')

@endif
@if ($order && in_array($key, \Sunrice\Commerce\Notifications\StoreEmail::DELIVERY_KEYS, true))
@include('commerce::emails.parts.delivery')
@endif
@if (filled($help ?? null))
<x-sunrice-mail::muted>{{ $help }}</x-sunrice-mail::muted>

@endif
@php($why = 'commerce::emails.'.$key.'.why')
@if (! empty($context['unsubscribe_url']) && __($why, [], $lang) !== $why)
<x-slot:note>{{ __($why, ['store' => $store['name']], $lang) }}</x-slot:note>
@endif
</x-sunrice-mail::layout>
