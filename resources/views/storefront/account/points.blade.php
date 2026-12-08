{{--
    My Account → Points, top to bottom: a summary card (balance, its value, what expires soon, Shop now and a
    "How points work" link), the recent activity (newest HISTORY_PAGE rows, "Show more" adds more), how points
    are earned and spent (two native <details> cards: folded on phones, open from 768px where the browser
    supports ::details-content), and a small "Have a gift card?" form whose answer shows in its own box.

    $balance: int, $history: LoyaltyTransaction[] (newest first), $historyMore: the "Show more" URL or null;
    $expiring: the next lot to expire, or null; $expiringSoon: [{points, date}] by day within $expiringDays;
    $expires: points expire at all; $percent: the default rate (%), $restricted: only some products earn it;
    $rules: earning rules running now or soon (LoyaltyRule[]); $bonuses: signup, first_order, review (points)
    and review_verified; $spending: Redemption::rules(); $max: the most one order earns (0: no limit);
    $min: the order minimum to earn (0: none); $shopUrl: the shop's listing, or null.
    Every rule line comes from a setting and is left out when that setting is off.
--}}
@extends(\Sunrice\Commerce\Storefront\Layout::view('account.layout'))
@php($L = \Sunrice\Commerce\Storefront\Layout::class)
@php($money = app(\Sunrice\Commerce\Support\MoneyFormatter::class))
@php($n = fn (int $points): string => number_format($points, 0, ',', '.'))
@php($pct = fn (float $value): string => rtrim(rtrim(number_format($value, 2, ',', '.'), '0'), ','))
@php($b = fn (string $text): string => '<strong>'.e($text).'</strong>')
@php($spending = $spending ?? [])
@php($bonuses = $bonuses ?? [])
@php($rules = collect($rules ?? []))
@php($max = (int) ($max ?? 0))
@php($min = (int) ($min ?? 0))
@php($earns = $percent > 0 || $rules->isNotEmpty())
@php($ruleText = $rules->map(fn ($rule) => __('commerce::account.points.earn_rule', ['rate' => $rule->describe(), 'name' => $rule->name]).($rule->starts_at?->isFuture()
    ? ' '.__('commerce::account.points.rule_from', ['date' => commerce_date($rule->starts_at, 'j M')]).($rule->ends_at ? ' '.__('commerce::account.points.rule_until', ['date' => commerce_date($rule->ends_at, 'j M')]) : '')
    : ($rule->ends_at ? ' '.__('commerce::account.points.rule_until', ['date' => commerce_date($rule->ends_at, 'j M')]) : '')))->all())
{{-- Lines are HTML: the number in <strong>, every typed value (rule names) escaped. --}}
@php($earnLines = array_values(array_filter([
    $percent > 0 ? __(($restricted ?? false) ? 'commerce::account.points.earn_default_some' : 'commerce::account.points.earn_default', ['percent' => $b($pct((float) $percent).'%')])
        .($ruleText !== [] ? ' ('.e(implode(', ', $ruleText)).')' : '') : null,
    ...($percent <= 0 ? array_map(fn ($line) => e($line), $ruleText) : []),
    ($bonuses['signup'] ?? 0) > 0 ? __('commerce::account.points.bonus_signup', ['points' => $b('+'.$n($bonuses['signup']))]) : null,
    ($bonuses['first_order'] ?? 0) > 0 ? __('commerce::account.points.bonus_first_order', ['points' => $b('+'.$n($bonuses['first_order']))]) : null,
    ($bonuses['review'] ?? 0) > 0 ? __(($bonuses['review_verified'] ?? true) ? 'commerce::account.points.bonus_review' : 'commerce::account.points.bonus_review_any', ['points' => $b('+'.$n($bonuses['review']))]) : null,
    $earns && $min > 0 ? __('commerce::account.points.min_order', ['amount' => $b($money->format($min))]) : null,
    $earns && $max > 0 ? __('commerce::account.points.max', ['max' => $b($n($max))]) : null,
])))
@php($maxPercent = (int) ($spending['max_percent'] ?? 0))
@php($maxPoints = (int) ($spending['max_points'] ?? 0))
@php($spendLines = array_values(array_filter([
    __('commerce::account.points.spend_rate', ['value' => $b($money->format(1))]),
    ($spending['min_points'] ?? 0) > 0 ? __('commerce::account.points.spend_min_points', ['points' => $b($n($spending['min_points']))]) : null,
    ($spending['min_order'] ?? 0) > 0 ? __('commerce::account.points.spend_min_order', ['amount' => $b($money->format($spending['min_order']))]) : null,
    match (true) {
        $maxPercent > 0 && $maxPoints > 0 => __('commerce::account.points.spend_max_both', ['percent' => $b($pct($maxPercent / 100).'%'), 'points' => $b($n($maxPoints))]),
        $maxPercent > 0 => __('commerce::account.points.spend_max_percent', ['percent' => $b($pct($maxPercent / 100).'%')]),
        $maxPoints > 0 => __('commerce::account.points.spend_max_points', ['points' => $b($n($maxPoints))]),
        default => null,
    },
    ($spending['step'] ?? 1) > 1 ? __('commerce::account.points.spend_step', ['points' => $b($n($spending['step']))]) : null,
    ($spending['exclude_sale'] ?? false) ? __('commerce::account.points.spend_no_sale') : null,
])))
@php($soon = collect($expiringSoon ?? [])->take(3))

@section('commerce-account')
    <h1>{{ __('commerce::account.points.title') }}</h1>
    <div class="commerce-points">
        <section class="commerce-points__summary" aria-labelledby="points-balance">
            <p class="commerce-points__label" id="points-balance">{{ __('commerce::account.points.available') }}</p>
            <p class="commerce-points__balance"><strong>{{ $n($balance) }}</strong> <span>{{ __('commerce::account.points.unit') }}</span></p>
            @if ($balance > 0)
                <p class="commerce-points__worth">{{ __('commerce::account.points.value', ['value' => $money->format($balance)]) }}</p>
                @if ($soon->isNotEmpty())
                    <ul class="commerce-points__expiry commerce-points__expiry--soon">
                        @foreach ($soon as $lot)
                            <li>{{ __('commerce::account.points.expiring', ['points' => $n($lot['points']), 'date' => commerce_date($lot['date'], 'j M')]) }}</li>
                        @endforeach
                    </ul>
                @elseif ($expiring)
                    <p class="commerce-points__expiry commerce-points__expiry--soon">{{ __('commerce::account.points.expiring', ['points' => $n($expiring->remaining), 'date' => commerce_date($expiring->expires_at, 'j M')]) }}</p>
                @elseif ($expires ?? false)
                    <p class="commerce-points__expiry">{{ __('commerce::account.points.expiring_none', ['days' => $expiringDays ?? 30]) }}</p>
                @endif
            @endif
            <div class="commerce-points__actions">
                @if (! empty($shopUrl))
                    <a class="commerce-button commerce-points__shop" href="{{ $shopUrl }}">{{ __('commerce::account.points.shop') }}</a>
                @endif
                <a class="commerce-points__how-link" href="#how-points-work">{{ __('commerce::account.points.how_title') }}</a>
            </div>
        </section>

        <section class="commerce-points__section" aria-labelledby="points-activity">
            <h2 id="points-activity">{{ __('commerce::account.points.activity') }}</h2>
            @if ($history->isEmpty())
                <p class="commerce-points__empty">{{ __('commerce::account.points.none') }}@if ($earns) {{ __('commerce::account.points.none_earn') }}@endif</p>
            @else
                <ol class="commerce-points__activity">
                    @foreach ($history as $row)
                        <li class="commerce-points__row" id="points-row-{{ $loop->iteration }}">
                            <span class="commerce-points__what">{{ $row->kind === 'bonus' ? \Sunrice\Commerce\Loyalty\Bonuses::label($row) : __('commerce::account.points.kinds.'.$row->kind) }}@if ($row->order) · <a href="{{ commerce_url('commerce.account.orders.show', ['order' => $row->order->id]) }}">{{ $row->order->displayNumber() }}</a>@endif</span>
                            <span class="commerce-points__change {{ $row->points > 0 ? 'commerce-points__change--plus' : '' }}">{{ $row->points > 0 ? '+' : '−' }}{{ $n(abs($row->points)) }}</span>
                            <span class="commerce-points__meta">{{ commerce_date($row->created_at, 'j M Y') }}@if ($row->points > 0 && $row->remaining > 0 && $row->expires_at) · {{ __('commerce::account.points.expires', ['date' => commerce_date($row->expires_at, 'j M Y')]) }}@endif</span>
                        </li>
                    @endforeach
                </ol>
                @if (! empty($historyMore))
                    <a class="commerce-points__more" href="{{ $historyMore }}" rel="nofollow">{{ __('commerce::account.points.show_more') }}</a>
                @endif
            @endif
        </section>

        <section class="commerce-points__section" id="how-points-work" aria-labelledby="points-how">
            <h2 id="points-how">{{ __('commerce::account.points.how_title') }}</h2>
            <div class="commerce-points__how">
                @if ($earnLines !== [])
                    <details class="commerce-points__rules">
                        <summary><span>{{ __('commerce::account.points.earn_title') }}</span><span class="commerce-points__chevron" aria-hidden="true">@include($L::view('partials.icon'), ['name' => 'chevron'])</span></summary>
                        <div class="commerce-points__rules-body">
                            <ul class="commerce-points__lines">
                                @foreach ($earnLines as $line)
                                    <li>{!! $line !!}</li>
                                @endforeach
                            </ul>
                            <p class="commerce-points__note">{{ __('commerce::account.points.earn_note') }}</p>
                        </div>
                    </details>
                @endif
                <details class="commerce-points__rules">
                    <summary><span>{{ __('commerce::account.points.spend_title') }}</span><span class="commerce-points__chevron" aria-hidden="true">@include($L::view('partials.icon'), ['name' => 'chevron'])</span></summary>
                    <div class="commerce-points__rules-body">
                        <ul class="commerce-points__lines">
                            @foreach ($spendLines as $line)
                                <li>{!! $line !!}</li>
                            @endforeach
                        </ul>
                        <p class="commerce-points__note">{{ __('commerce::account.points.spend_note') }}</p>
                    </div>
                </details>
            </div>
        </section>

        <form method="POST" action="{{ commerce_url('commerce.account.points.redeem') }}" class="commerce-points__gift" id="gift-card" aria-labelledby="points-gift">
            @csrf
            <h2 id="points-gift">{{ __('commerce::account.points.gift_card.title') }}</h2>
            <p class="commerce-points__gift-intro">{{ __('commerce::account.points.gift_card.intro') }}</p>
            @if (session('commerce.gift_card'))
                <p class="commerce-message commerce-message--success commerce-points__gift-done" role="status">{{ session('commerce.gift_card') }}</p>
            @endif
            <label class="commerce-points__gift-label" for="gift-card-code">{{ __('commerce::account.points.gift_card.code') }}</label>
            <div class="commerce-points__gift-row">
                <div class="commerce-points__gift-field">
                    <input type="text" id="gift-card-code" name="code" value="{{ old('code') }}" autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="ABCD-EFGH-JKLM" required maxlength="40" {{ commerce_field_error_attributes('code') }}>
                    @include($L::view('partials.field-error'), ['name' => 'code'])
                </div>
                <button type="submit" class="commerce-button">{{ __('commerce::account.points.gift_card.submit') }}</button>
            </div>
        </form>
    </div>
@endsection
