<?php

declare(strict_types=1);

namespace Sunrice\Commerce\Http\Controllers\Admin;

use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;
use Sunrice\Commerce\Admin\AdminWords;
use Sunrice\Commerce\Admin\Dashboard\DashboardCards;
use Sunrice\Commerce\Admin\Setup\SetupChecklist;
use Sunrice\Commerce\Analytics\Period;
use Sunrice\Commerce\Analytics\Reports\SearchesReport;
use Sunrice\Commerce\Analytics\SearchLog;
use Sunrice\Commerce\Analytics\Stats;
use Sunrice\Commerce\Features\Actions\ToggleFeature;
use Sunrice\Commerce\Features\Features;
use Sunrice\Commerce\Health\HealthRegistry;
use Sunrice\Commerce\Orders\AdminOrderScopes;
use Sunrice\Commerce\Orders\Models\Order;
use Sunrice\Commerce\Orders\OrderStatus;
use Sunrice\Commerce\Support\MoneyFormatter;

/** Shop → Dashboard: the setup checklist, health, figures, chart, to-dos and recent orders. */
class DashboardController extends Controller
{
    public const PERIODS = ['today', 'week', '7d', '30d'];

    public function __invoke(Request $request, SetupChecklist $checklist, HealthRegistry $health, Features $features, DashboardCards $cards, Stats $stats): Response
    {
        $this->authorize('commerce.dashboard.view');
        $mode = $features->mode();
        $key = in_array($request->query('period'), self::PERIODS, true) ? (string) $request->query('period') : '7d';
        $period = Period::preset($key);
        $analytics = $features->active('analytics');
        $user = $request->user();

        return $this->page('Commerce/Dashboard', [
            'mode' => ['key' => $mode, 'label' => ToggleFeature::MODE_LABELS[$mode] ?? $mode],
            'setup' => $checklist->evaluate(),
            'health' => array_map(fn (string $key, array $outcome) => [
                'key' => $key,
                'label' => $outcome['label'],
                'status' => $outcome['result']->status,
                'message' => $outcome['result']->message,
                'fix' => $outcome['result']->fix,
            ], array_keys($results = $health->run()), $results),
            'period' => [
                'key' => $key, 'from' => $period->from, 'to' => $period->to,
                'compareFrom' => $period->compareFrom, 'compareTo' => $period->compareTo,
                'options' => array_map(fn (string $p) => ['value' => $p, 'label' => Period::PRESETS[$p]], self::PERIODS),
            ],
            'analytics' => $analytics,
            'canReports' => $analytics && $user->can('commerce.reports.view'),
            // Figures and lists are computed after the page shows.
            'kpis' => Inertia::defer(fn () => AdminWords::props([...($analytics ? $stats->kpis($period) : []), ...$cards->kpis($user, $period)]), 'figures'),
            'sales' => Inertia::defer(fn () => $analytics ? $this->sales($stats, $period) : [], 'figures'),
            'topProducts' => Inertia::defer(fn () => $analytics ? $stats->topProducts($period->from, $period->to) : [], 'figures'),
            // Top searches with no results (Reports → Searches); null while the search log is off.
            'noResultSearches' => Inertia::defer(fn () => app(SearchLog::class)->enabled() ? array_map(fn (array $row) => [
                'term' => $row['term'], 'language' => $row['language'], 'searches' => $row['empty_searches'], 'url' => $row['url'],
            ], app(SearchesReport::class)->terms($period->from, $period->to, notFound: true, limit: 5)) : null, 'figures'),
            'todo' => Inertia::defer(fn () => AdminWords::props($cards->todo($user)), 'lists'),
            'widgets' => Inertia::defer(fn () => AdminWords::props($cards->widgets($user, $period)), 'lists'),
            'recentOrders' => Inertia::defer(fn () => $features->active('orders') && $user->can('commerce.orders.view') ? $this->recentOrders() : [], 'lists'),
        ]);
    }

    /** @return array<int, array{date: string, total: int, orders: int, previous: int|null}> */
    protected function sales(Stats $stats, Period $period): array
    {
        $now = array_values($stats->series($period, ['total_sales', 'orders']));
        $before = ($previous = $period->previous()) !== null ? array_values($stats->series($previous, ['total_sales'])) : [];
        $dates = $period->buckets();

        return array_map(fn (int $i) => [
            'date' => $dates[$i], 'total' => $now[$i]['total_sales'], 'orders' => $now[$i]['orders'], 'previous' => $before[$i]['total_sales'] ?? null,
        ], array_keys($dates));
    }

    /** @return array<int, array<string, mixed>> */
    protected function recentOrders(): array
    {
        $money = app(MoneyFormatter::class);

        return app(AdminOrderScopes::class)->apply(Order::query())->where('type', 'order')->whereNotNull('placed_at')->latest('placed_at')->latest('id')->limit(5)
            ->get(['id', 'number', 'customer_name', 'email', 'status', 'payment_status', 'total', 'placed_at'])
            ->map(fn (Order $o) => [
                'id' => $o->id, 'number' => $o->displayNumber(), 'customer' => $o->customer_name ?: $o->email, 'total' => $money->format($o->total),
                'status' => OrderStatus::label($o->status), 'status_tone' => OrderStatus::tone($o->status), 'placed_at' => $o->placed_at?->toIso8601String(), 'href' => "commerce/orders/{$o->id}",
            ])->all();
    }
}
