@if (isset($context['refund']))
**{{ app(\Sunrice\Commerce\Support\MoneyFormatter::class)->format($context['refund']->amount) }}**@if ($context['refund']->reason) — {{ commerce_mail_text($context['refund']->reason) }}@endif
@endif
