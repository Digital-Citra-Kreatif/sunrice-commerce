{{--
    The order summary in the plain-text part: each line's name, its notes and a set's pieces indented
    under it, then "Qty 2 · amount"; the totals as "Label: amount". Same data as summary-table.
--}}
@foreach ($orderLines as $line)
{{ $line->name }}
@foreach ($line->notes($awaiting ? null : $format) as $note)
  {{ $note }}
@endforeach
@foreach ($line->pieces as $piece)
  {{ \Sunrice\Commerce\Cart\LineSummary::pieceText($piece) }}
@endforeach
  {{ __('commerce::documents.qty', [], $lang) }} {{ $line->quantity }} · {{ $awaiting ? $quoted : $format($line->subtotal) }}

@endforeach
@foreach ($totals as [$label, $note, $amount, $bold])
{{ $label }}@if ($note !== null) ({{ $note }})@endif: {{ $amount }}
@endforeach
