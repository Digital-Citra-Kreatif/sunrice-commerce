@php($card = $context['gift_card'] ?? null)
@php($money = app(\Sunrice\Commerce\Support\MoneyFormatter::class))
@if ($card)
@if (filled($context['from'] ?? null))
{{ \Sunrice\Commerce\Support\MailText::fill(fn (array $v): string => __('commerce::emails.gift_card_received.from', $v), ['from' => $context['from'], 'value' => $money->format($card->value)]) }}
@endif

@if (filled($card->message))
<x-mail::panel>
“{{ commerce_mail_text($card->message) }}”
</x-mail::panel>
@endif

**{{ __('commerce::emails.gift_card_received.code') }}: {{ $card->formatted() }}**@if ($card->expires_at) ({{ __('commerce::emails.gift_card_issued.redeem_by', ['date' => commerce_date($card->expires_at)]) }})@endif

{{ __('commerce::emails.gift_card_issued.how', ['value' => $money->format(1)]) }}
@endif
