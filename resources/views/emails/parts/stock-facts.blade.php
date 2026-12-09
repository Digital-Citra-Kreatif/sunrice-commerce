{{--
    Staff stock emails (0.6.129): label / value rows, then one line on what shoppers see now. $stock
    (Notifications\StockFacts), $key (staff_low_stock | staff_out_of_stock), $states, $lang.
--}}
@if ($stock ?? null)
@php
    $t = fn (string $line, array $values = []): string => (string) __('commerce::emails.stock.'.$line, $values, $lang);
    $label = fn (string $key): string => (string) __('commerce::emails.labels.'.$key, [], $lang);
    $pcs = fn (int $count): string => trans_choice('commerce::emails.stock.pieces', $count, ['count' => $count], $lang);
    $order = $stock->order;
    $cause = match (true) {
        $order !== null => new \Illuminate\Support\HtmlString(e($t('cause_order', ['number' => $order->displayNumber()])).($stock->orderQuantity() !== null ? ' · '.e($pcs($stock->orderQuantity())) : '')),
        $stock->movement?->reason === 'manual' || $stock->movement?->reason === 'correction' => $stock->staff !== null ? $t('cause_staff', ['name' => $stock->staff]) : $t('cause_admin'),
        $stock->movement?->reason === 'import' => $t('cause_import'),
        default => null,
    };
    $orderLink = $order !== null ? route('sunrice.admin.commerce.orders.show', $order) : null;
    $rows = [
        $label('product') => $stock->title,
        $label('sku') => $stock->variant->sku,
        $label('stock') => (string) $stock->quantity,
        $label('threshold') => $key === 'staff_low_stock' ? (string) $stock->threshold : null,
        $label('cause') => $cause,
        $label('when') => $stock->movement?->created_at ? commerce_time($stock->movement->created_at, 'j F Y, H:i', locale: $lang) : null,
        $label('sold_week') => $stock->soldLastWeek !== null ? $pcs($stock->soldLastWeek) : null,
        $label('other_variants') => $stock->othersLine($lang),
    ];
    $waiting = (int) ($stock->waiting ?? 0);
    $impact = match (true) {
        $key === 'staff_low_stock' => $t('impact_low', ['count' => $stock->quantity]),
        in_array('backorder', $states ?? [], true) => $t('impact_backorder'),
        $stock->waiting === null => $t('impact_out'),
        $waiting > 0 => trans_choice('commerce::emails.stock.impact_out_waiting', $waiting, ['count' => $waiting], $lang),
        default => $t('impact_out_alerts'),
    };
@endphp
<x-sunrice-mail::details :rows="$rows" />

{{ $impact }}

@if ($orderLink)
<x-sunrice-mail::muted>[{{ $t('view_order', ['number' => $order->displayNumber()]) }}]({{ $orderLink }})</x-sunrice-mail::muted>

@endif
@endif
