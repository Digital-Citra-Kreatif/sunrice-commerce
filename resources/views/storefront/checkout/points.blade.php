{{--
    Paying with loyalty points at checkout (0.6.122: one card, like the voucher card). $data, $state, $loyaltyPoints: the balance.
    The limits come from $state->data['loyalty'] (Loyalty\Redemption: max, used, blocked, limits, rules). The section is swapped
    from the refresh's `points_html` after every change ([data-commerce-points]).

    - Header: the balance ("100.000 points", "worth Rp100.000" muted) and a "Use points" switch (a real checkbox, role=switch).
    - Switched on: the amount with a "points" suffix, "Use max (20.000)", and "You save Rp20.000 on this order". The amount area
      opens with CSS (:has(:checked)), so it works before the refresh answers and without JS; commerce.js normalises a typed
      amount to the step and the maximum on change (as Redemption::choose() does on the server) and keeps the saving line live.
    - One muted line with the limit that holds now ("Max 20.000 points on this order (30% of the total)"), then a native
      <details> "How points work" with each rule that is switched on, in the My Account → Points wording (account.points.spend_*).
    - The balance can't be used: the reason as one muted line and a disabled switch, no amount field.
--}}
@php($money = app(\Sunrice\Commerce\Support\MoneyFormatter::class))
@php($info = (array) ($state->data['loyalty'] ?? []))
@php($rules = (array) ($info['rules'] ?? []))
@php($max = (int) ($info['max'] ?? 0))
@php($used = (int) ($info['used'] ?? 0))
@php($blocked = $info['blocked'] ?? null)
@php($limits = (array) ($info['limits'] ?? []))
@php($using = $data->get('use_points', false) && $max > 0)
@php($shown = $using ? $used : $max)
@php($n = fn (int $points): string => number_format($points, 0, ',', '.'))
@php($pct = fn (int $basisPoints): string => rtrim(rtrim(number_format($basisPoints / 100, 2, ',', '.'), '0'), ',').'%')
@php($reasons = array_values(array_filter([
    in_array('max_percent', $limits, true) ? __('commerce::checkout.points.reason_percent', ['percent' => $pct((int) ($rules['max_percent'] ?? 0))]) : null,
    in_array('sale', $limits, true) ? __('commerce::checkout.points.reason_sale') : null,
])))
@php($how = array_values(array_filter([
    ($rules['min_points'] ?? 0) > 0 ? __('commerce::account.points.spend_min_points', ['points' => $n((int) $rules['min_points'])]) : null,
    ($rules['step'] ?? 1) > 1 ? __('commerce::account.points.spend_step', ['points' => $n((int) $rules['step'])]) : null,
    ($rules['min_order'] ?? 0) > 0 ? __('commerce::account.points.spend_min_order', ['amount' => $money->format((int) $rules['min_order'])]) : null,
    ($rules['max_percent'] ?? 0) > 0 ? __('commerce::account.points.spend_max_percent', ['percent' => $pct((int) $rules['max_percent'])]) : null,
    ($rules['max_points'] ?? 0) > 0 ? __('commerce::account.points.spend_max_points', ['points' => $n((int) $rules['max_points'])]) : null,
    ($rules['exclude_sale'] ?? false) ? __('commerce::account.points.spend_no_sale') : null,
])))
<fieldset @class(['commerce-checkout__section', 'commerce-points-use', 'commerce-points-use--blocked' => $max <= 0]) id="checkout-points" data-commerce-points>
    <legend>{{ __('commerce::checkout.points.title') }}</legend>
    <div class="commerce-points-use__card">
        <div class="commerce-points-use__head">
            <p class="commerce-points-use__balance" id="checkout-points-balance">
                <strong>{{ __('commerce::checkout.points.balance', ['points' => $n($loyaltyPoints)]) }}</strong>
                <span>{{ __('commerce::checkout.points.worth', ['value' => $money->format($loyaltyPoints)]) }}</span>
            </p>
            <label class="commerce-switch commerce-points-use__switch">
                @if ($max > 0)
                    <input type="checkbox" role="switch" name="use_points" value="1" class="commerce-switch__input" @checked($using)
                        aria-describedby="checkout-points-balance" data-commerce-points-toggle>
                @else
                    <input type="checkbox" role="switch" class="commerce-switch__input" disabled aria-describedby="checkout-points-blocked">
                @endif
                <span class="commerce-switch__label">{{ __('commerce::checkout.points.use') }}</span>
            </label>
        </div>
        @if ($max <= 0)
            {{-- Why the balance can't be used on this order. --}}
            <p class="commerce-points-use__note" id="checkout-points-blocked">{{ match ($blocked) {
                'min_points' => __('commerce::checkout.points.blocked_min_points', ['points' => $n((int) ($rules['min_points'] ?? 0)), 'balance' => $n($loyaltyPoints)]),
                'min_order' => __('commerce::checkout.points.blocked_min_order', ['amount' => $money->format((int) ($rules['min_order'] ?? 0))]),
                'sale_only' => __('commerce::checkout.points.blocked_sale_only'),
                default => __('commerce::checkout.points.blocked_nothing'),
            } }}</p>
        @else
            <div class="commerce-points-use__amount" data-commerce-points-amount>
                <div class="commerce-points-use__amount-inner">
                    <label class="commerce-points-use__label" for="checkout-points-amount">{{ __('commerce::checkout.points.amount') }}</label>
                    <div class="commerce-points-use__row">
                        <span class="commerce-points-use__field">
                            <input type="text" inputmode="numeric" id="checkout-points-amount" name="points_amount" value="{{ $n($shown) }}" autocomplete="off"
                                aria-describedby="checkout-points-saving" data-commerce-points-input
                                data-max="{{ $max }}" data-step="{{ max(1, (int) ($rules['step'] ?? 1)) }}" data-min="{{ (int) ($rules['min_points'] ?? 0) }}">
                            <span class="commerce-points-use__unit" aria-hidden="true">{{ __('commerce::checkout.points.unit') }}</span>
                        </span>
                        <button type="button" class="commerce-points-use__max" data-commerce-points-max data-points="{{ $max }}">{{ __('commerce::checkout.points.use_max', ['points' => $n($max)]) }}</button>
                    </div>
                    <p class="commerce-points-use__saving" id="checkout-points-saving" aria-live="polite" data-money="{{ json_encode($money->settings()) }}">{!! __('commerce::checkout.points.saving', [
                        'amount' => '<strong data-commerce-points-saving>'.e($money->format($shown)).'</strong>',
                    ]) !!}</p>
                </div>
            </div>
            @if ($max < $loyaltyPoints)
                <p class="commerce-points-use__note" id="checkout-points-limit">{{ match (true) {
                    $reasons !== [] => __('commerce::checkout.points.limit_because', ['points' => $n($max), 'reasons' => implode(', ', $reasons)]),
                    in_array('max_points', $limits, true) => __('commerce::checkout.points.limit_per_order', ['points' => $n($max)]),
                    default => __('commerce::checkout.points.limit', ['points' => $n($max)]),
                } }}</p>
            @endif
            @if ($how !== [])
                <details class="commerce-points-use__how">
                    <summary><span>{{ __('commerce::account.points.how_title') }}</span><span class="commerce-points-use__chevron" aria-hidden="true">@include(\Sunrice\Commerce\Storefront\Layout::view('partials.icon'), ['name' => 'chevron'])</span></summary>
                    <ul>
                        @foreach ($how as $line)
                            <li>{{ $line }}</li>
                        @endforeach
                    </ul>
                </details>
            @endif
        @endif
    </div>
    <noscript><button type="submit" name="action" value="update_points" class="commerce-button commerce-button--secondary">{{ __('commerce::checkout.points.update') }}</button></noscript>
</fieldset>
