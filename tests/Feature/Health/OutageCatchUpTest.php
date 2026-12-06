<?php

declare(strict_types=1);

use Illuminate\Support\Facades\Queue;
use Sunrice\Commerce\Jobs\QueueHeartbeat;

it('queues one heartbeat at a time while no worker runs, instead of one a minute', function () {
    config(['queue.default' => 'database']);
    Queue::fake();

    // An hour of ticks with the worker down: the first heartbeat is still waiting in the queue.
    for ($minute = 0; $minute < 60; $minute++) {
        $this->artisan('commerce:tick')->assertSuccessful();
        $this->travel(1)->minutes();
    }

    // Was 60; now one per 5 minutes at most (the unique lock lapses, so a lost job can't stop the heartbeat for good).
    expect(count(Queue::pushed(QueueHeartbeat::class)))->toBeLessThanOrEqual(12)->toBeGreaterThan(0);
});
