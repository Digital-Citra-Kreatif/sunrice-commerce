<?php

declare(strict_types=1);

/*
 * One actor of a concurrency test (ConcurrencyTestCase::race()): boots the
 * workbench app on the test's database, waits for the shared start time,
 * runs one Scenarios method and prints its outcome as JSON.
 *
 *   php tests/Concurrency/worker.php <start microtime> <scenario> '<json arguments>'
 */

use Illuminate\Support\Facades\DB;
use Orchestra\Testbench\Foundation\Application;
use Sunrice\Commerce\Tests\Concurrency\ConcurrencyTestCase;
use Sunrice\Commerce\Tests\Concurrency\Scenarios;

require __DIR__.'/../../vendor/autoload.php';

[, $start, $scenario, $json] = $argv;

$app = (new class extends Application
{
    protected function defineEnvironment($app)
    {
        ConcurrencyTestCase::configure($app['config']);
    }
})->configure(['extra' => ['providers' => Scenarios::PROVIDERS]])->createApplication();
Scenarios::boot($app);
DB::connection()->getPdo(); // connected before the start line

$late = microtime(true) > (float) $start;
while (microtime(true) < (float) $start) {
    usleep(100);
}

$out = ['scenario' => $scenario, 'late' => $late];
try {
    $out += ['ok' => true, 'result' => Scenarios::{$scenario}((array) json_decode($json, true, flags: JSON_THROW_ON_ERROR))];
} catch (Throwable $e) {
    $out += ['ok' => false, 'error' => (new ReflectionClass($e))->getShortName(), 'message' => mb_substr($e->getMessage(), 0, 500)];
}

echo json_encode($out), "\n";
