{{-- Payment confirmation rejected (0.6.128): staff's reason, then what to check. --}}
@if (! empty($context['reason']))
> {{ commerce_mail_text($context['reason']) }}

@endif
{{ __('commerce::emails.payment_rejected.next', [], $lang) }}

