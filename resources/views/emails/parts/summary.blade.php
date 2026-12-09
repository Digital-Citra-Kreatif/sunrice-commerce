{{--
    The order summary of order emails: the lines as the cart shows them (Cart\LineSummary via Orders\OrderLines:
    the name, then the variant, details, flash sale and a set's pieces in small muted lines of their own),
    then the totals. The HTML part is emails.parts.summary-table, written on one line (a blank line would end
    Markdown's HTML block); the plain-text part (Notifications\MailPart::isText()) lists the same as text.
--}}
@php
    $lang = $lang ?? app()->getLocale();
    $t = fn (string $key, array $values = []): string => (string) __($key, $values, $lang);
    $money = app(\Sunrice\Commerce\Support\MoneyFormatter::class);
    $awaiting = $order->awaitsPrices();
    $orderLines = app(\Sunrice\Commerce\Orders\OrderLines::class)->for($order);
    $format = fn (int $amount): string => $money->format($amount);
    $quoted = $t('commerce::storefront.quote.to_be_quoted');
    // [label, small note under it or null, amount, bold]
    $totals = [];
    if ($awaiting) {
        $totals[] = [$t('commerce::documents.total'), null, $quoted, true];
    } else {
        if ($order->discount_total > 0) {
            $totals[] = [$t('commerce::documents.subtotal'), null, $money->format($order->subtotal), false];
            $totals[] = [$t('commerce::checkout.manual_discount'), null, '-'.$money->format($order->discount_total), false];
        }
        if ($order->shipping_method) {
            $totals[] = [$t('commerce::documents.shipping'), filled($order->shipping_method['label'] ?? null) ? (string) $order->shipping_method['label'] : null,
                (int) $order->shipping_total === 0 ? $t('commerce::checkout.free') : $money->format($order->shipping_total), false];
        }
        foreach ($order->adjustments()->whereIn('kind', ['fee', 'unique_code'])->get() as $a) {
            $totals[] = [$a->kind === 'unique_code' ? $t('commerce::payments.unique_code') : (string) $a->label, null, $money->format($a->amount), false];
        }
        $totals[] = [$t('commerce::documents.total'), null, $money->format($order->total), true];
        if ($order->deposit_total > 0 && $order->balanceDue() > 0) {
            $totals[] = [$t('commerce::payments.paid_so_far'), null, $money->format($order->paid_total), false];
            $totals[] = [$order->balance_due_at ? $t('commerce::payments.balance_due_by', ['date' => commerce_date($order->balance_due_at)]) : $t('commerce::payments.balance_later'),
                null, $money->format($order->balanceDue()), false];
        }
    }
    $summaryData = ['orderLines' => $orderLines, 'totals' => $totals, 'awaiting' => $awaiting, 'format' => $format, 'quoted' => $quoted, 'lang' => $lang];
@endphp
@if (\Sunrice\Commerce\Notifications\MailPart::isText())
@include('commerce::emails.parts.summary-text', $summaryData)
@else
{!! preg_replace('/\s*\R\s*/', ' ', trim(view('commerce::emails.parts.summary-table', $summaryData)->render())) !!}
@endif
