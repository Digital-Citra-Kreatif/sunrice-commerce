@if ($customer)
{{ commerce_mail_text($customer->name) }} · {{ commerce_mail_text($customer->email) }}
@endif
