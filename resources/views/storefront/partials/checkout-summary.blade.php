{{--
    The order summary at checkout. $cart (CartView), $state. Lines after
    the first commerce.cart.preview_lines are folded in a <details>. The free-shipping
    progress shows above the totals with commerce.storefront.free_shipping_progress.checkout.
--}}
@php($money = app(\Sunrice\Commerce\Support\MoneyFormatter::class))
@php($preview = max(1, (int) config('commerce.cart.preview_lines', 10)))
<h2 class="commerce-checkout__summary-title">{{ __('commerce::checkout.sections.summary') }}</h2>
@foreach (['shown' => array_slice($cart->lines, 0, $preview), 'more' => array_slice($cart->lines, $preview)] as $part => $rows)
    @continue($part === 'more' && $rows === [])
    @if ($part === 'more')<details class="commerce-summary__more"><summary><span class="commerce-summary__more-open">{{ trans_choice('commerce::storefront.cart.show_more_lines', count($rows), ['count' => count($rows)]) }}</span><span class="commerce-summary__more-close">{{ __('commerce::storefront.cart.show_fewer_lines') }}</span>@include(\Sunrice\Commerce\Storefront\Layout::view('partials.icon'), ['name' => 'chevron'])</summary>@endif
    <ul class="commerce-summary__lines">
        @foreach ($rows as $row)
            <li>
                @php($image = $row['entry'] ? collect((commerce_values($row['entry'])['gallery'] ?? null) ?? [])->first() : null)
                <span class="commerce-summary__thumb">@if (is_object($image))<img src="{{ $image->url() }}" alt="" width="48" height="60" loading="lazy">@endif<span class="commerce-summary__badge">{{ $row['line']->quantity }}</span></span>
                <span class="commerce-summary__qty">{{ $row['line']->quantity }} ×</span>
                {{-- 0.6.108: the variant on a line of its own, as in the cart and emails (Cart\LineSummary). --}}
                @php($summary = \Sunrice\Commerce\Cart\LineSummary::fromCart($row['line'], (string) ($row['entry']?->title ?? $row['entry']?->draft_title ?? '')))
                <span class="commerce-summary__name">{{ $summary->name }} @if ($summary->variant)<small class="commerce-summary__detail commerce-summary__variant">{{ $summary->variant }}</small>@endif @foreach ($summary->details as $detail)<small class="commerce-summary__detail">{{ $detail }}</small>@endforeach
                    @include(\Sunrice\Commerce\Storefront\Layout::view('partials.bundle-contents'), ['components' => $cart->components($row), 'modifier' => 'summary'])
                    {{-- 0.6.43: a flash sale line says when the price ends; at zero the summary is recalculated in place. --}}
                    @include(\Sunrice\Commerce\Storefront\Layout::view('partials.line-split'), ['line' => $row['line'], 'modifier' => 'summary', 'raw' => true, 'money' => $money])
                    @if ($summary->sale !== null && is_string($row['line']->priceMeta['ends_at'] ?? null))<small class="commerce-summary__flash">{{ $summary->sale }} · @include(\Sunrice\Commerce\Storefront\Layout::view('partials.countdown'), ['until' => $row['line']->priceMeta['ends_at'], 'zero' => 'refresh'])</small>@endif</span>
                <span class="commerce-summary__price">{{ $row['line']->onRequest ? __('commerce::storefront.cta.price_on_request') : $money->format($row['line']->subtotal) }}</span>
            </li>
        @endforeach
    </ul>
    @if ($part === 'more')</details>@endif
@endforeach
{{-- All notices in one box: a single line, or a short list when there are several. --}}
@php($summaryNotices = collect($state->notices)->where('code', '!=', 'price_changed')->pluck('message')->unique()->values())
@if ($summaryNotices->count() === 1)
    <p class="commerce-notice commerce-summary__notices">{{ $summaryNotices->first() }}</p>
@elseif ($summaryNotices->isNotEmpty())
    <div class="commerce-notice commerce-summary__notices">
        <ul>
            @foreach ($summaryNotices as $message)
                <li>{{ $message }}</li>
            @endforeach
        </ul>
    </div>
@endif
@php($restock = collect($cart->removedLineNotices())->filter(fn ($n) => isset($n['action'])))
@foreach ($restock as $notice)
    @include(\Sunrice\Commerce\Storefront\Layout::view('partials.restock-action'), ['action' => $notice['action'], 'named' => $restock->count() > 1])
@endforeach
@if (config('commerce.storefront.discount_progress.checkout', true))
    <x-commerce::discount-progress :cart="$cart" />
@endif
@if (config('commerce.storefront.free_shipping_progress.checkout', false))
    <x-commerce::free-shipping-progress :cart="$cart" />
@endif
{{-- 0.6.128: points in use are a removable tag, like an applied voucher (same chip). The x switches "Use points" off: commerce.js
     unticks the switch and refreshes; without JS the button posts action=remove_points. The "Paid with points" total line stays, as vouchers keep theirs. --}}
@php($pointsUsed = (int) ($state->data['loyalty']['used'] ?? 0))
@php($pointsAdjustment = $state->adjustmentsOfType('points')[0] ?? null)
@if ($pointsUsed > 0 && $pointsAdjustment !== null)
    <ul class="commerce-summary-vouchers__codes commerce-summary__points" aria-label="{{ __('commerce::checkout.points.chip_list') }}" data-commerce-points-chip>
        <li class="commerce-voucher-chip">
            <span class="commerce-voucher-chip__code">{{ __('commerce::checkout.points.chip_label') }}</span>
            <span class="commerce-voucher-chip__amount">· {{ __('commerce::checkout.points.chip_points', ['points' => number_format($pointsUsed, 0, ',', '.')]) }} -{{ $money->format($pointsAdjustment->amount) }}</span>
            <button type="submit" name="action" value="remove_points" class="commerce-voucher-chip__remove" data-commerce-points-remove
                aria-label="{{ __('commerce::checkout.points.chip_remove') }}">@include(\Sunrice\Commerce\Storefront\Layout::view('partials.icon'), ['name' => 'close'])</button>
        </li>
    </ul>
@endif
@include(\Sunrice\Commerce\Storefront\Layout::view('partials.totals'), ['state' => $state, 'atCheckout' => true])
