{{-- Return updated (0.6.129): the return's new status, staff's note, and the next step for an approved return. --}}
@php($status = (string) ($context['status'] ?? ''))
<x-sunrice-mail::details :rows="[
    __('commerce::emails.labels.return', [], $lang) => $context['return'] ?? null,
    __('commerce::emails.labels.status', [], $lang) => $status !== '' ? __('commerce::account.returns.statuses.'.$status, [], $lang) : null,
]" />

@if (filled($context['note'] ?? null))
> {{ commerce_mail_text($context['note']) }}

@endif
@php($next = 'commerce::emails.return_updated.next.'.$status)
@if ($status !== '' && __($next, [], $lang) !== $next)
{{ __($next, [], $lang) }}

@endif
