{{--
    My Account → Points. $balance: int, $history: LoyaltyTransaction[], $expiring: the next lot to expire, or null;
    $expiringSoon: [{points, date}] by day within $expiringDays; $expires: points expire at all;
    $percent: the default rate (%), $restricted: only some products earn it; $rules: earning rules running now or soon (LoyaltyRule[]);
    $bonuses: signup, first_order, review (points) and review_verified; $spending: Redemption::rules(); $max: the most one order earns (0: no limit); $min: the order minimum to earn (0: none).
--}}
@extends(\Sunrice\Commerce\Storefront\Layout::view('account.layout'))
@php($money = app(\Sunrice\Commerce\Support\MoneyFormatter::class))
@php($n = fn (int $points): string => number_format($points, 0, ',', '.'))
@php($pct = fn (float $value): string => rtrim(rtrim(number_format($value, 2, ',', '.'), '0'), ','))
@php($spending = $spending ?? [])
@php($bonuses = $bonuses ?? [])

@section('commerce-account')
    <h1>{{ __('commerce::account.points.title') }}</h1>
    <div class="commerce-points__summary">
        <div class="commerce-points__card">
            <p>{{ __('commerce::account.points.available') }}</p>
            <p class="commerce-points__amount">{{ $n($balance) }} <span>{{ __('commerce::account.points.points') }}</span></p>
            <p>{{ __('commerce::account.points.value', ['value' => $money->format($balance)]) }}</p>
        </div>
        @if (($expires ?? false) || $expiring)
            <div class="commerce-points__notes">
                <h2 class="commerce-points__expiring-title">{{ __('commerce::account.points.expiring_title') }}</h2>
                @if (($expiringSoon ?? collect())->isNotEmpty())
                    <ul class="commerce-points__expiring">
                        @foreach ($expiringSoon as $lot)
                            <li class="commerce-points__expiry">{{ __('commerce::account.points.expiring', ['points' => $n($lot['points']), 'date' => commerce_date($lot['date'])]) }}</li>
                        @endforeach
                    </ul>
                @elseif ($expiring)
                    <p class="commerce-points__expiry">{{ __('commerce::account.points.expiring', ['points' => $n($expiring->remaining), 'date' => commerce_date($expiring->expires_at)]) }}</p>
                @else
                    <p class="commerce-muted">{{ __('commerce::account.points.expiring_none', ['days' => $expiringDays ?? 30]) }}</p>
                @endif
            </div>
        @endif
    </div>

    @php($earnLines = array_values(array_filter([
        $percent > 0 ? __(($restricted ?? false) ? 'commerce::account.points.earn_default_some' : 'commerce::account.points.earn_default', ['percent' => $pct((float) $percent)]).(($max ?? 0) > 0 ? ' '.__('commerce::account.points.max', ['max' => $n($max)]) : '') : null,
        ...collect($rules ?? [])->map(fn ($rule) => __('commerce::account.points.earn_rule', ['name' => $rule->name, 'rate' => $rule->describe()]).($rule->starts_at?->isFuture()
            ? ' ('.__('commerce::account.points.rule_from', ['date' => commerce_date($rule->starts_at, 'j M')]).($rule->ends_at ? ', '.__('commerce::account.points.rule_until', ['date' => commerce_date($rule->ends_at, 'j M')]) : '').')'
            : ($rule->ends_at ? ' ('.__('commerce::account.points.rule_until', ['date' => commerce_date($rule->ends_at, 'j M')]).')' : '')))->all(),
        // The order's maximum, when no default rate line carries it; the order's minimum (it holds for every rate).
        $percent <= 0 && ($max ?? 0) > 0 && count($rules ?? []) > 0 ? __('commerce::account.points.max', ['max' => $n($max)]) : null,
        ($min ?? 0) > 0 && ($percent > 0 || count($rules ?? []) > 0) ? __('commerce::account.points.min_order', ['amount' => $money->format($min)]) : null,
        ($bonuses['signup'] ?? 0) > 0 ? __('commerce::account.points.bonus_signup', ['points' => $n($bonuses['signup'])]) : null,
        ($bonuses['first_order'] ?? 0) > 0 ? __('commerce::account.points.bonus_first_order', ['points' => $n($bonuses['first_order'])]) : null,
        ($bonuses['review'] ?? 0) > 0 ? __(($bonuses['review_verified'] ?? true) ? 'commerce::account.points.bonus_review' : 'commerce::account.points.bonus_review_any', ['points' => $n($bonuses['review'])]) : null,
    ])))
    <div class="commerce-points__how">
        @if ($earnLines !== [])
            <section>
                <h2>{{ __('commerce::account.points.earn_title') }}</h2>
                <ul class="commerce-points__rules">
                    @foreach ($earnLines as $line)
                        <li>{{ $line }}</li>
                    @endforeach
                </ul>
            </section>
        @endif
        <section>
            <h2>{{ __('commerce::account.points.spend_title') }}</h2>
            <ul class="commerce-points__rules">
                <li>{{ __('commerce::account.points.spend', ['value' => $money->format(1)]) }}</li>
                @if (($spending['min_points'] ?? 0) > 0)<li>{{ __('commerce::checkout.points.min_points', ['points' => $n($spending['min_points'])]) }}</li>@endif
                @if (($spending['min_order'] ?? 0) > 0)<li>{{ __('commerce::checkout.points.blocked_min_order', ['amount' => $money->format($spending['min_order'])]) }}</li>@endif
                @if (($spending['max_percent'] ?? 0) > 0)<li>{{ __('commerce::checkout.points.limit_max_percent', ['percent' => $pct($spending['max_percent'] / 100)]) }}</li>@endif
                @if (($spending['max_points'] ?? 0) > 0)<li>{{ __('commerce::checkout.points.limit_max_points', ['points' => $n($spending['max_points'])]) }}</li>@endif
                @if ($spending['exclude_sale'] ?? false)<li>{{ __('commerce::checkout.points.limit_sale') }}</li>@endif
                @if (($spending['step'] ?? 1) > 1)<li>{{ __('commerce::checkout.points.step', ['points' => $n($spending['step'])]) }}</li>@endif
            </ul>
        </section>
    </div>

    <form method="POST" action="{{ commerce_url('commerce.account.points.redeem') }}" class="commerce-form commerce-points__redeem">
        @csrf
        <h2>{{ __('commerce::account.points.gift_card.title') }}</h2>
        <p class="commerce-muted">{{ __('commerce::account.points.gift_card.intro', ['value' => $money->format(1)]) }}</p>
        <label class="commerce-field"><span>{{ __('commerce::account.points.gift_card.code') }}</span>
            <input type="text" name="code" value="{{ old('code') }}" autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="ABCD-EFGH-JKLM" required maxlength="40" {{ commerce_field_error_attributes('code') }}>
            @include(\Sunrice\Commerce\Storefront\Layout::view('partials.field-error'), ['name' => 'code'])
        </label>
        <button type="submit" class="commerce-button">{{ __('commerce::account.points.gift_card.submit') }}</button>
    </form>
    <h2>{{ __('commerce::account.points.history') }}</h2>
    @if ($history->isEmpty())
        <p>{{ __('commerce::account.points.none') }}</p>
    @else
        <table class="commerce-account__orders commerce-points__history">
            <thead><tr><th>{{ __('commerce::account.points.date') }}</th><th>{{ __('commerce::account.points.what') }}</th><th class="commerce-num">{{ __('commerce::account.points.points') }}</th></tr></thead>
            <tbody>
                @foreach ($history as $row)
                    <tr>
                        <td data-label="{{ __('commerce::account.points.date') }}">{{ commerce_date($row->created_at, 'j M Y') }}</td>
                        <td data-label="{{ __('commerce::account.points.what') }}">{{ $row->kind === 'bonus' ? \Sunrice\Commerce\Loyalty\Bonuses::label($row) : __('commerce::account.points.kinds.'.$row->kind) }}@if ($row->order) · <a href="{{ commerce_url('commerce.account.orders.show', ['order' => $row->order->id]) }}">{{ $row->order->displayNumber() }}</a>@endif
                            @if ($row->points > 0 && $row->remaining > 0 && $row->expires_at)<small class="commerce-points__expires">{{ __('commerce::account.points.expires', ['date' => commerce_date($row->expires_at, 'j M Y')]) }}</small>@endif</td>
                        <td class="commerce-num" data-label="{{ __('commerce::account.points.points') }}">{{ $row->points > 0 ? '+' : '' }}{{ $n($row->points) }}</td>
                    </tr>
                @endforeach
            </tbody>
        </table>
    @endif
@endsection
