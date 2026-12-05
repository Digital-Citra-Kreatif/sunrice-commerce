<?php

declare(strict_types=1);

namespace Sunrice\Commerce\Tests\Concurrency;

use Illuminate\Contracts\Config\Repository;
use Illuminate\Contracts\Console\Kernel;
use Sunrice\Commerce\Tests\TestCase;
use Symfony\Component\Process\Process;
use Workbench\App\Models\User;

/**
 * Real concurrency against MySQL/MariaDB (docs/testing-concurrency.md):
 * the test commits its fixtures (no wrapping transaction), then starts
 * several PHP processes (tests/Concurrency/worker.php) that boot the same
 * app on the same database and run one Scenarios method each at the same
 * instant. SQLite serialises writers and the usual suite runs every test
 * in one transaction, so neither can show a race; these tests are skipped
 * unless COMMERCE_CONCURRENCY_TESTS=1 and the connection is MySQL/MariaDB.
 */
abstract class ConcurrencyTestCase extends TestCase
{
    /** Seconds between starting the workers and the moment they all run their scenario (time to boot). */
    protected float $lead = 2.5;

    public static function enabled(): bool
    {
        $connection = (string) (getenv('DB_CONNECTION') ?: '');

        return filter_var(getenv('COMMERCE_CONCURRENCY_TESTS') ?: false, FILTER_VALIDATE_BOOL)
            && in_array($connection, ['mysql', 'mariadb'], true);
    }

    protected function setUp(): void
    {
        if (! static::enabled()) {
            $this->markTestSkipped('Concurrency tests need COMMERCE_CONCURRENCY_TESTS=1 and DB_CONNECTION=mysql or mariadb (docs/testing-concurrency.md).');
        }

        parent::setUp();
    }

    /** The settings TestCase::defineEnvironment() makes, for the workers too. */
    public static function configure(Repository $config): void
    {
        $config->set('sunrice-cms.locales', ['id', 'en']);
        $config->set('sunrice-cms.locale_names', ['id' => 'Bahasa Indonesia', 'en' => 'English']);
        $config->set('sunrice-admin.auth.password_uncompromised', false);
        $config->set('auth.providers.users.model', User::class);
        $config->set('app.key', 'base64:2fl+Ktvkfl+Fve4Qp/sF3rJf2fDR2lHo4SY9mZhJb+s=');
        $config->set('honeypot.enabled', false);
    }

    /**
     * Fresh tables for every test, committed: the workers can't see rows
     * inside this process's transaction.
     */
    protected function refreshTestDatabase()
    {
        $this->migrateDatabases();
        $this->app[Kernel::class]->setArtisan(null);
    }

    /**
     * Runs the scenarios at the same instant, one process each.
     *
     * @param  list<array{0: string, 1?: array<string, mixed>}>  $calls  [Scenarios method, arguments]
     * @return list<array{ok: bool, result?: mixed, error?: string, message?: string, late?: bool}>
     */
    protected function race(array $calls): array
    {
        $connection = (string) config('database.default');
        $db = (array) config("database.connections.{$connection}");
        $env = [
            'DB_CONNECTION' => $connection,
            'DB_HOST' => (string) ($db['host'] ?? '127.0.0.1'),
            'DB_PORT' => (string) ($db['port'] ?? '3306'),
            'DB_DATABASE' => (string) ($db['database'] ?? ''),
            'DB_USERNAME' => (string) ($db['username'] ?? ''),
            'DB_PASSWORD' => (string) ($db['password'] ?? ''),
            'CACHE_STORE' => 'array',
            'SESSION_DRIVER' => 'array',
            'QUEUE_CONNECTION' => 'sync',
            'MAIL_MAILER' => 'array',
        ];
        $start = microtime(true) + $this->lead;
        $processes = [];
        foreach ($calls as [$scenario, $arguments]) {
            $process = new Process([PHP_BINARY, '-d', 'memory_limit=1G', __DIR__.'/worker.php', sprintf('%.6F', $start), $scenario, json_encode($arguments ?? [], JSON_THROW_ON_ERROR)], dirname(__DIR__, 2), $env, null, 120);
            $process->start();
            $processes[] = $process;
        }
        $results = [];
        foreach ($processes as $process) {
            $process->wait();
            $lines = array_values(array_filter(explode("\n", trim($process->getOutput()))));
            $decoded = $lines === [] ? null : json_decode((string) end($lines), true);
            $results[] = is_array($decoded) ? $decoded : ['ok' => false, 'error' => 'crash', 'message' => mb_substr($process->getErrorOutput().$process->getOutput(), -2000)];
        }

        return $results;
    }

    /**
     * Results that aren't one of the expected refusals: SQL errors, deadlocks
     * that escaped a retry, crashes.
     *
     * @param  list<array<string, mixed>>  $results
     * @param  list<string>  $allowed  exception class short names that are a fine answer
     * @return list<array<string, mixed>>
     */
    protected function unexpected(array $results, array $allowed): array
    {
        return array_values(array_filter($results, fn (array $r) => ! $r['ok'] && ! in_array($r['error'] ?? '', $allowed, true)));
    }
}
