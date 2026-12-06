{{--
    Paying with loyalty points at checkout. $data, $state, $loyaltyPoints: the balance. The limits come
    from $state->data['loyalty'] (Loyalty\Redemption: max, used, blocked, rules). The section is swapped
    from the refresh's `points_html` after every change ([data-commerce-points]).
--}}
@php($money = app(\Sunrice\Commerce\Support\MoneyFormatter::class))
@php($info = (array) ($state->data['loyalty'] ?? []))
@php($rules = (array) ($info['rules'] ?? []))
@php($max = (int) ($info['max'] ?? 0))
@php($used = (int) ($info['used'] ?? 0))
@php($blocked = $info['blocked'] ?? null)
@php($using = $data->get('use_points', false) && $max > 0)
@php($n = fn (int $points): string => number_format($points, 0, ',', '.'))
@php($notes = array_values(array_filter([
    ($rules['max_percent'] ?? 0) > 0 ? __('commerce::checkout.points.limit_max_percent', ['percent' => rtrim(rtrim(number_format($rules['max_percent'] / 100, 2, ',', '.'), '0'), ',')]) : null,
    ($rules['max_points'] ?? 0) > 0 ? __('commerce::checkout.points.limit_max_points', ['points' => $n((int) $rules['max_points'])]) : null,
    ($rules['exclude_sale'] ?? false) ? __('commerce::checkout.points.limit_sale') : null,
    ($rules['min_points'] ?? 0) > 0 && $blocked !== 'min_points' ? __('commerce::checkout.points.min_points', ['points' => $n((int) $rules['min_points'])]) : null,
    ($rules['step'] ?? 1) > 1 ? __('commerce::checkout.points.step', ['points' => $n((int) $rules['step'])]) : null,
])))
<fieldset class="commerce-checkout__section commerce-points-use" id="checkout-points" data-commerce-points>
    <legend>{{ __('commerce::checkout.points.title') }}</legend>
    <p id="checkout-points-balance">{{ __('commerce::storefront.cart.points_balance', ['points' => $n($loyaltyPoints), 'value' => $money->format($loyaltyPoints)]) }}</p>
    @if ($max <= 0)
        {{-- Why the balance can't be used on this order. --}}
        <p class="commerce-points-use__blocked">{{ match ($blocked) {
            'min_points' => __('commerce::checkout.points.blocked_min_points', ['points' => $n((int) ($rules['min_points'] ?? 0)), 'balance' => $n($loyaltyPoints)]),
            'min_order' => __('commerce::checkout.points.blocked_min_order', ['amount' => $money->format((int) ($rules['min_order'] ?? 0))]),
            'sale_only' => __('commerce::checkout.points.blocked_sale_only'),
            default => __('commerce::checkout.points.blocked_nothing'),
        } }}</p>
    @else
        <label class="commerce-check">
            <input type="checkbox" name="use_points" value="1" @checked($using) aria-describedby="checkout-points-balance{{ $notes !== [] ? ' checkout-points-rules' : '' }}" data-commerce-points-toggle>
            {{ __('commerce::storefront.cart.points_use') }}
        </label>
        <div class="commerce-points-use__amount" data-commerce-points-amount @if (! $using) hidden @endif>
            <label class="commerce-field">
                <span>{{ __('commerce::checkout.points.amount') }}</span>
                <input type="text" inputmode="numeric" name="points_amount" value="{{ $n($using ? $used : $max) }}" autocomplete="off" aria-describedby="checkout-points-max" data-commerce-points-input>
            </label>
            <p class="commerce-points-use__max" id="checkout-points-max">{{ __('commerce::checkout.points.max', ['points' => $n($max)]) }}</p>
        </div>
    @endif
    @if ($notes !== [])
        <ul class="commerce-points-use__rules" id="checkout-points-rules">
            @foreach ($notes as $note)
                <li>{{ $note }}</li>
            @endforeach
        </ul>
    @endif
    <noscript><button type="submit" name="action" value="update_points" class="commerce-button commerce-button--secondary">{{ __('commerce::checkout.points.update') }}</button></noscript>
</fieldset>
