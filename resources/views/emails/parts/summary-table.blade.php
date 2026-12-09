{{--
    The order summary's HTML (emails.parts.summary prints it on one line). Email-client safe: a table with
    inline styles, no flex/grid. ITEM takes the width; QTY is narrow; AMOUNT never wraps. Under each name its
    notes (LineSummary::notes(): variant, details, flash sale, split) and a set's pieces, small and muted.
    $orderLines (list<Cart\LineSummary>), $totals (list of [label, note|null, amount, bold]), $awaiting, $format, $quoted.
--}}
@php
    // 0.6.113: the shared frame's palette (thin #ebe9e4 lines, #6b6b6b small text); the classes let dark mode recolor it.
    $font = "font-family:-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;";
    $th = $font.'padding:0 0 8px;border-bottom:1px solid #ebe9e4;font-size:12px;line-height:16px;font-weight:600;color:#6b6b6b;vertical-align:bottom;';
    $td = $font.'padding:12px 0;border-bottom:1px solid #ebe9e4;vertical-align:top;font-size:15px;line-height:21px;color:#1b1b1b;';
    $tt = $font.'padding:6px 0;vertical-align:top;font-size:15px;line-height:21px;color:#1b1b1b;';
    $small = 'font-size:13px;line-height:18px;color:#6b6b6b;font-weight:400;padding-top:2px;';
    // As the cart keeps them: each option of a variant in one piece ("Oatmeal Linen / 2-Seater" breaks only at " / "),
    // and each "1 × Rp4.200.000" of a split together.
    $options = fn (?string $variant): string => implode(' / ', array_map(fn (string $o): string => '<span style="white-space:nowrap;">'.commerce_mail_text($o).'</span>', explode(' / ', (string) $variant)));
    $together = fn (string $text): string => str_replace(' × ', "\u{00A0}×\u{00A0}", (string) commerce_mail_text($text));
@endphp
<div class="table sm-summary" style="margin:8px 0 16px;">
<table class="commerce-mail-lines" width="100%" cellpadding="0" cellspacing="0" role="presentation" style="width:100%;border-collapse:collapse;">
<thead><tr>
<th class="sm-muted" align="left" style="{{ $th }}text-align:left;">{{ __('commerce::emails.labels.product', [], $lang) }}</th>
<th class="sm-muted" align="center" width="44" style="{{ $th }}width:44px;text-align:center;padding-left:8px;padding-right:8px;">{{ __('commerce::documents.qty', [], $lang) }}</th>
<th class="sm-muted" align="right" style="{{ $th }}text-align:right;white-space:nowrap;">{{ __('commerce::documents.amount', [], $lang) }}</th>
</tr></thead>
<tbody>
@foreach ($orderLines as $line)
<tr>
<td class="sm-text sm-rule" align="left" style="{{ $td }}text-align:left;">
<div class="commerce-mail-lines__name" style="font-weight:400;">{{ commerce_mail_text($line->name) }}</div>
@foreach ($line->notes($awaiting ? null : $format) as $note)
<div class="commerce-mail-lines__note sm-muted" style="{{ $small }}">{!! $note === $line->variant ? $options($note) : $together($note) !!}</div>
@endforeach
@foreach ($line->pieces as $piece)
<div class="commerce-mail-lines__piece sm-muted" style="{{ $small }}">{{ $piece['quantity'] }}×&nbsp;{{ commerce_mail_text($piece['name']) }}@if ($piece['variant']) · {!! $options($piece['variant']) !!}@endif</div>
@endforeach
</td>
<td class="sm-text sm-rule" align="center" width="44" style="{{ $td }}width:44px;text-align:center;padding-left:8px;padding-right:8px;">{{ $line->quantity }}</td>
<td class="sm-text sm-rule" align="right" style="{{ $td }}text-align:right;white-space:nowrap;">{{ $awaiting ? $quoted : $format($line->subtotal) }}</td>
</tr>
@endforeach
@foreach ($totals as [$label, $note, $amount, $bold])
<tr>
<td class="sm-text" colspan="2" align="left" style="{{ $tt }}text-align:left;{{ $loop->first ? 'padding-top:14px;' : '' }}{{ $bold ? 'font-weight:700;font-size:16px;' : '' }}">{{ commerce_mail_text($label) }}@if ($note !== null)<div style="{{ $small }}">{{ commerce_mail_text($note) }}</div>@endif</td>
<td class="sm-text" align="right" style="{{ $tt }}text-align:right;white-space:nowrap;{{ $loop->first ? 'padding-top:14px;' : '' }}{{ $bold ? 'font-weight:700;font-size:16px;' : '' }}">{{ $amount }}</td>
</tr>
@endforeach
</tbody>
</table>
</div>
