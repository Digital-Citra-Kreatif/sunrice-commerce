{{-- Gift card codes for the buyer: each code in a panel to copy, its value, until when, and who it was sent to; then how to use them. --}}
@php($cards = (array) ($context['gift_cards'] ?? []))
@php($money = app(\Sunrice\Commerce\Support\MoneyFormatter::class))
@foreach ($cards as $card)
<x-sunrice-mail::code :label="$money->format($card->value)" :note="trim(implode(' · ', array_filter([
    $card->expires_at ? __('commerce::emails.gift_card_issued.redeem_by', ['date' => commerce_date($card->expires_at, 'j F Y', $lang)], $lang) : null,
    $card->recipient_email ? __('commerce::emails.gift_card_issued.sent_to', ['who' => $card->recipient_name ? $card->recipient_name.' ('.$card->recipient_email.')' : $card->recipient_email], $lang) : null,
])))">{{ $card->formatted() }}</x-sunrice-mail::code>

@endforeach
{{ __('commerce::emails.gift_card_issued.how', ['value' => $money->format(1)], $lang) }}

