<?php

declare(strict_types=1);

namespace Sunrice\Commerce\Jobs;

use Illuminate\Contracts\Queue\ShouldBeUnique;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Foundation\Queue\Queueable;
use Illuminate\Support\Facades\Cache;
use Sunrice\Commerce\Health\Checks\QueueCheck;

/**
 * Dispatched by commerce:tick; proves a queue worker is processing jobs.
 * One at a time in the queue (unique for 5 minutes): while no worker runs,
 * the tick no longer piles up a heartbeat a minute for the worker to chew
 * through when it's back.
 */
class QueueHeartbeat implements ShouldBeUnique, ShouldQueue
{
    use Queueable;

    public int $uniqueFor = 300;

    public function handle(): void
    {
        Cache::forever(QueueCheck::HEARTBEAT, now()->getTimestamp());
    }
}
