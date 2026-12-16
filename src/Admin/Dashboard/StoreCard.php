<?php

declare(strict_types=1);

namespace Sunrice\Commerce\Admin\Dashboard;

use Illuminate\Contracts\Auth\Access\Authorizable;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\DB;
use Sunrice\Admin\Dashboard\Widget;
use Sunrice\Commerce\Admin\AdminWords;
use Sunrice\Commerce\Analytics\Day;
use Sunrice\Commerce\Features\Features;
use Sunrice\Commerce\Support\MoneyFormatter;

/**
 * The Store tiles on Sunrice's main admin dashboard (CommercePlugin's widgets):
 * today's sales with yesterday and 7-day context, and the store's actionable
 * to-do list, for users who may see the store dashboard.
 */
final class StoreCard
{
    public static function visible(?Authorizable $user): bool
    {
        return $user !== null && $user->can('commerce.dashboard.view');
    }

    /**
     * The widgets registered on Sunrice's admin dashboard: today's sales stat
     * (when analytics is active) and the prioritized to-do list.
     *
     * @return list<Widget>
     */
    public static function widgets(): array
    {
        return [
            Widget::stat('commerce.store')
                ->title('Today\'s sales')
                ->icon('shopping-bag')
                ->link('commerce', 'Store dashboard')
                ->sort(10)
                ->permission('commerce.dashboard.view')
                ->visible(fn (): bool => app(Features::class)->active('analytics'))
                ->data(fn (Authorizable $user): array => self::data($user)),
            Widget::list('commerce.store-todo')
                ->title('Store to-do')
                ->icon('shopping-bag')
                ->link('commerce', 'Open store')
                ->empty('All caught up — nothing needs your attention.')
                ->sort(11)
                ->permission('commerce.dashboard.view')
                ->data(fn (Authorizable $user): array => self::todoData($user)),
        ];
    }

    /**
     * Today's sales and orders (with yesterday and 7-day totals), and the
     * store's to-dos.
     *
     * @return array{todo: list<array<string, mixed>>, sales?: string, orders?: int, yesterday_sales?: int, week_sales?: int}
     */
    public static function props(Authorizable $user): array
    {
        $props = ['todo' => array_values(app(DashboardCards::class)->todo($user))];
        if (app(Features::class)->active('analytics')) {
            $summary = self::salesSummary();
            $props['sales'] = app(MoneyFormatter::class)->format($summary['today_sales']);
            $props['orders'] = $summary['today_orders'];
            $props['yesterday_sales'] = $summary['yesterday_sales'];
            $props['week_sales'] = $summary['week_sales'];
        }

        return $props;
    }

    /**
     * Data for the Today's sales stat widget: today's formatted total, an
     * honest comparison with yesterday (no percentage when yesterday is zero),
     * and today's order count alongside the last 7 days' sales.
     *
     * @return array{value: string|int, delta?: string|null, trend?: 'up'|'down'|null, description?: string}
     */
    public static function data(Authorizable $user): array
    {
        if (! app(Features::class)->active('analytics')) {
            $todos = app(DashboardCards::class)->todo($user);
            $count = array_sum(array_map(fn (array $t): int => (int) ($t['count'] ?? 1), $todos));
            $parts = array_filter(array_map(
                fn (array $task): ?string => isset($task['label']) ? AdminWords::say((string) $task['label']).' ('.($task['count'] ?? 1).')' : null,
                $todos,
            ));

            return ['value' => $count, ...($parts === [] ? [] : ['description' => implode(' · ', $parts)])];
        }

        $money = app(MoneyFormatter::class);
        $summary = self::salesSummary();
        $todaySales = $summary['today_sales'];
        $yesterdaySales = $summary['yesterday_sales'];
        $weekSales = $summary['week_sales'];

        [$delta, $trend] = self::comparison($todaySales, $yesterdaySales, $money);
        $ordersText = trans_choice(':count order today|:count orders today', $summary['today_orders']);
        $weekText = $weekSales !== 0
            ? __(':amount last 7 days', ['amount' => $money->format($weekSales)])
            : __('No sales in the last 7 days');

        return [
            'value' => $money->format($todaySales),
            'delta' => $delta,
            'trend' => $trend,
            'description' => "{$ordersText} · {$weekText}",
        ];
    }

    /**
     * Data for the Store to-do list widget: each non-zero action item as its
     * own linked row, ordered most urgent first, with low stock toned down.
     *
     * @return array{count: int, rows: list<array{title: string, meta: string|null, url: string|null, badge: string, tone: string}>}
     */
    public static function todoData(Authorizable $user): array
    {
        $todos = app(DashboardCards::class)->todo($user);
        $thousands = app(MoneyFormatter::class)->settings()['thousands'];
        $total = 0;
        $rows = [];

        foreach ($todos as $task) {
            $label = isset($task['label']) && is_string($task['label']) ? AdminWords::say($task['label']) : '';
            if ($label === '') {
                continue;
            }
            $count = (int) ($task['count'] ?? 1);
            $total += $count;
            $detail = isset($task['detail']) && is_string($task['detail']) && $task['detail'] !== ''
                ? AdminWords::say($task['detail'])
                : null;
            $tone = isset($task['tone']) && is_string($task['tone']) && in_array($task['tone'], Widget::TONES, true)
                ? $task['tone']
                : 'warning';

            $rows[] = [
                'title' => $label,
                'meta' => $detail,
                'url' => isset($task['href']) && is_string($task['href']) ? $task['href'] : null,
                'badge' => number_format($count, 0, '', $thousands),
                'tone' => $tone,
            ];
        }

        return ['count' => $total, 'rows' => $rows];
    }

    /**
     * Today's, yesterday's, and the last 7 days' sales totals in one indexed
     * query on commerce_stats_daily, using the store's timezone.
     *
     * @return array{today_sales: int, today_orders: int, yesterday_sales: int, week_sales: int}
     */
    private static function salesSummary(): array
    {
        $today = Day::of(now());
        $day = Carbon::parse($today);
        $yesterday = $day->copy()->subDay()->toDateString();
        $weekStart = $day->copy()->subDays(6)->toDateString();

        $rows = DB::table('commerce_stats_daily')
            ->whereBetween('date', [$weekStart, $today])
            ->get(['date', 'total_sales', 'orders']);

        $todaySales = 0;
        $todayOrders = 0;
        $yesterdaySales = 0;
        $weekSales = 0;

        foreach ($rows as $row) {
            $date = substr((string) $row->date, 0, 10);
            $sales = (int) $row->total_sales;
            $weekSales += $sales;
            if ($date === $today) {
                $todaySales += $sales;
                $todayOrders += (int) $row->orders;
            } elseif ($date === $yesterday) {
                $yesterdaySales += $sales;
            }
        }

        return [
            'today_sales' => $todaySales,
            'today_orders' => $todayOrders,
            'yesterday_sales' => $yesterdaySales,
            'week_sales' => $weekSales,
        ];
    }

    /**
     * Compare today's sales against yesterday without dividing by zero or
     * showing a red negative percentage while today is still in progress.
     *
     * @return array{0: string|null, 1: 'up'|'down'|null}
     */
    private static function comparison(int $today, int $yesterday, MoneyFormatter $money): array
    {
        if ($today > 0 && $yesterday > 0) {
            if ($today > $yesterday) {
                $abs = ($today - $yesterday) / $yesterday * 100;
                $pct = $abs < 1
                    ? '<1'
                    : ($abs < 10 ? rtrim(rtrim(number_format($abs, 1, '.', ''), '0'), '.') : (string) (int) round($abs));

                return [__('+:pct% vs yesterday', ['pct' => $pct]), 'up'];
            }

            if ($today === $yesterday) {
                return [__('Same as yesterday'), null];
            }

            return [__('Yesterday: :amount', ['amount' => $money->format($yesterday)]), null];
        }

        if ($today > 0 && $yesterday === 0) {
            return [__('Up from :amount yesterday', ['amount' => $money->format(0)]), 'up'];
        }

        if ($yesterday !== 0) {
            $trend = match (true) {
                $today === 0 => null,
                $today < 0 && $today < $yesterday => 'down',
                $today > $yesterday => 'up',
                default => null,
            };

            return [__('Yesterday: :amount', ['amount' => $money->format($yesterday)]), $trend];
        }

        if ($today < 0) {
            return [__('Yesterday: :amount', ['amount' => $money->format(0)]), 'down'];
        }

        return [null, null];
    }
}
