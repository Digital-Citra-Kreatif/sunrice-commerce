<?php

declare(strict_types=1);

namespace Sunrice\Commerce\Console;

use Illuminate\Console\Command;
use Illuminate\Support\Facades\DB;

final class QueueStatusCommand extends Command
{
    protected $signature = 'commerce:queue-status {--connection=} {--queue=} {--max-wait=600}';

    protected $description = 'Check one database queue for overdue jobs and recorded failures (read only)';

    public function handle(): int
    {
        $name = $this->option('connection') ?? config('queue.default');
        $config = config('queue.connections')[$name] ?? [];
        $failed = config('queue.failed');
        $limit = filter_var($this->option('max-wait'), FILTER_VALIDATE_INT);

        if (($config['driver'] ?? null) !== 'database' || ! in_array($failed['driver'] ?? null, ['database', 'database-uuids'], true) || $limit === false || $limit < 1) {
            $this->error('Requires a database queue, database failed job logging and positive max-wait in seconds.');

            return self::INVALID;
        }

        $queue = $this->option('queue') ?? $config['queue'] ?? 'default';
        $now = now()->getTimestamp();
        $jobs = DB::connection($config['connection'] ?? null)->table($config['table'] ?? 'jobs')->where('queue', $queue);
        $ready = (clone $jobs)->whereNull('reserved_at')->where('available_at', '<=', $now);
        $wait = $now - (int) ((clone $ready)->min('available_at') ?? $now);
        $expired = (clone $jobs)->where('reserved_at', '<=', $now - ($config['retry_after'] ?? 60))->count();
        $failures = DB::connection($failed['database'] ?? null)->table($failed['table'] ?? 'failed_jobs')
            ->where('connection', $name)->where('queue', $queue)->count();

        $this->line("ready={$ready->count()} oldest_wait_seconds={$wait} expired_reservations={$expired} failed={$failures}");

        return $wait >= $limit || $expired || $failures ? self::FAILURE : self::SUCCESS;
    }
}
