@php($card = $context['gift_card'] ?? null)
@php($money = app(\Sunrice\Commerce\Support\MoneyFormatter::class))
@if ($card)
@if (filled($context['from'] ?? null))
{{ \Sunrice\Commerce\Support\MailText::fill(fn (array $v): string => __('commerce::emails.gift_card_received.from', $v), ['from' => $context['from'], 'value' => $money->format($card->value)]) }}
@endif

@if (filled($card->message))
<x-sunrice-mail::panel>
“{{ commerce_mail_text($card->message) }}”
</x-sunrice-mail::panel>
@endif

<x-sunrice-mail::code :label="__('commerce::emails.gift_card_received.code')" :note="$card->expires_at ? __('commerce::emails.gift_card_issued.redeem_by', ['date' => commerce_date($card->expires_at)]) : null">{{ $card->formatted() }}</x-sunrice-mail::code>

{{ __('commerce::emails.gift_card_issued.how', ['value' => $money->format(1)]) }}
@endif
