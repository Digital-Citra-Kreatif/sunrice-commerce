{{--
    0.6.77: a line split by a flash sale's allowance: "2 × Rp2.137.500 sale + 1 × Rp2.850.000" (cart line,
    drawer, checkout summary). $line: the line as shown (CalcLine with $split), $money, $taxDisplay,
    $modifier (cart | drawer | summary), $raw (prices as stored, like the checkout summary's line totals).
    Nothing for a line that isn't split.
--}}
@if ($line->split !== null && ! $line->onRequest)
    @php($shown = fn (int $amount): string => $money->format(($raw ?? false) ? $amount : $taxDisplay->line($line, $amount)))
    <span @class(['commerce-line-split', 'commerce-line-split--'.($modifier ?? 'cart')]) data-commerce-line-split>{{ __('commerce::storefront.cart.split', [
        'sale_count' => $line->split['sale']['quantity'], 'sale_price' => $shown($line->split['sale']['unit_price']),
        'regular_count' => $line->split['regular']['quantity'], 'regular_price' => $shown($line->split['regular']['unit_price']),
    ]) }}</span>
@endif
