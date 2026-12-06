<?php

declare(strict_types=1);

namespace Sunrice\Commerce\Console;

use Illuminate\Console\Command;
use Illuminate\Support\Facades\DB;
use Sunrice\Commerce\Analytics\Day;
use Sunrice\Commerce\Analytics\StatsRecorder;
use Sunrice\Commerce\Orders\Listeners\UpdateCustomerStats;

/**
 * commerce:stats — recompute the daily stats. Without options: yesterday
 * and today (the nightly run). --rebuild recomputes from the first order
 * (or --from) to today, plus earlier days whose orders changed since.
 * Views and clicks are counters and are kept.
 */
class StatsCommand extends Command
{
    protected $signature = 'commerce:stats {--rebuild : Recompute all history} {--from= : First date (Y-m-d) to recompute}';

    protected $description = 'Recompute the store\'s daily sales statistics';

    public function handle(StatsRecorder $recorder): int
    {
        $today = Day::of(now());
        $from = $this->option('from');
        if (is_string($from) && $from !== '') {
            if (preg_match('/^\d{4}-\d{2}-\d{2}$/', $from) !== 1) {
                $this->components->error('--from must be a date like 2026-01-31.');

                return self::FAILURE;
            }
        } elseif ($this->option('rebuild')) {
            // Imported orders can be placed before they were created here.
            $first = collect([DB::table('commerce_orders')->min('created_at'), DB::table('commerce_orders')->min('placed_at')])->filter()->min();
            $from = $first !== null ? Day::of((string) $first) : $today;
        } else {
            $from = Day::of(now()->subDay());
        }

        $days = $recorder->rebuild($from, $today);
        $this->components->info("Recomputed {$days} day(s) from {$from}.");
        // Older days whose orders changed since then without an event (an import, a fix in the database).
        $since = Day::bounds($from)[0];
        $older = DB::table('commerce_orders')->where('updated_at', '>=', $since)->whereNotNull('placed_at')->where('placed_at', '<', $since)
            ->pluck('placed_at')->map(fn ($at) => Day::of((string) $at))->unique()->sort()->values();
        foreach ($older as $day) {
            $recorder->recompute($day);
        }
        if ($older->isNotEmpty()) {
            $this->components->info("Recomputed {$older->count()} earlier day(s) with changed orders.");
        }
        // --rebuild: each customer's order count and spend too (the Customers list), counted as the reports count.
        if ($this->option('rebuild')) {
            $customers = app(UpdateCustomerStats::class);
            $count = 0;
            DB::table('commerce_customers')->orderBy('id')->select('id')->chunk(500, function ($rows) use ($customers, &$count): void {
                foreach ($rows as $row) {
                    $customers->refresh((int) $row->id);
                    $count++;
                }
            });
            $this->components->info("Recounted {$count} customer(s).");
        }

        return self::SUCCESS;
    }
}
