{{-- Gift card for a recipient (0.6.130): the sender's message, the code (and until when), then how to use it. --}}
@php($card = $context['gift_card'] ?? null)
@php($money = app(\Sunrice\Commerce\Support\MoneyFormatter::class))
@if ($card)
@if (filled($card->message))
<x-sunrice-mail::panel>
“{{ commerce_mail_text($card->message) }}”@if (filled($context['from'] ?? null))<br>— {{ commerce_mail_text($context['from']) }}@endif
</x-sunrice-mail::panel>

@endif
<x-sunrice-mail::code :label="__('commerce::emails.gift_card_received.code', ['value' => $money->format($card->value)], $lang)" :note="$card->expires_at ? __('commerce::emails.gift_card_issued.redeem_by', ['date' => commerce_date($card->expires_at, 'j F Y', $lang)], $lang) : null">{{ $card->formatted() }}</x-sunrice-mail::code>

{{ __('commerce::emails.gift_card_issued.how', ['value' => $money->format(1)], $lang) }}

@endif
