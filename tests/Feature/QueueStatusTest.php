<?php

declare(strict_types=1);

use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

it('monitors overdue work and failures without running jobs', function () {
    $this->freezeTime();
    config(['database.connections.monitor' => ['driver' => 'sqlite', 'database' => ':memory:'], 'queue.connections.probe' => ['connection' => 'monitor', 'driver' => 'database', 'table' => 'probe_jobs', 'queue' => 'shop', 'retry_after' => 90],
        'queue.failed' => ['database' => 'monitor', 'driver' => 'database-uuids', 'table' => 'probe_failed']]);
    try {
        Schema::connection('monitor')->create('probe_jobs', function (Blueprint $t) {
            $t->string('queue');
            $t->integer('available_at');
            $t->integer('reserved_at')->nullable();
        });
        Schema::connection('monitor')->create('probe_failed', function (Blueprint $t) {
            $t->string('connection');
            $t->string('queue');
        });
        $now = now()->timestamp;
        $cmd = 'commerce:queue-status --connection=probe --max-wait=60';
        DB::connection('monitor')->table('probe_jobs')->insert([
            ['queue' => 'shop', 'available_at' => $now + 100, 'reserved_at' => null],
            ['queue' => 'other', 'available_at' => $now - 600, 'reserved_at' => null],
            ['queue' => 'shop', 'available_at' => $now - 59, 'reserved_at' => null],
        ]);
        DB::connection('monitor')->table('probe_failed')->insert(['connection' => 'other', 'queue' => 'shop']);
        $this->artisan($cmd)->expectsOutput('ready=1 oldest_wait_seconds=59 expired_reservations=0 failed=0')->assertSuccessful();
        $this->travel(1)->seconds();
        $this->artisan($cmd)->assertFailed();
        DB::connection('monitor')->table('probe_jobs')->where('available_at', $now - 59)->update(['reserved_at' => $now - 89]);
        $this->artisan($cmd)->expectsOutputToContain('expired_reservations=1')->assertFailed();
        DB::connection('monitor')->table('probe_jobs')->whereNotNull('reserved_at')->update(['reserved_at' => $now]);
        $this->artisan($cmd)->assertSuccessful();
        DB::connection('monitor')->table('probe_failed')->insert(['connection' => 'probe', 'queue' => 'shop']);
        $this->artisan($cmd)->expectsOutputToContain('failed=1')->assertFailed();
        expect(DB::connection('monitor')->table('probe_jobs')->count())->toBe(3);
    } finally {
        Schema::connection('monitor')->dropIfExists('probe_jobs');
        Schema::connection('monitor')->dropIfExists('probe_failed');
    }
});
