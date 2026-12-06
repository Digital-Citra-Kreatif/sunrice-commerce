<?php

declare(strict_types=1);

namespace Sunrice\Commerce\Analytics;

use Carbon\CarbonInterface;
use Illuminate\Support\Carbon;
use Sunrice\Commerce\Support\StoreTime;

/**
 * Days are the store's local dates (commerce.timezone, 0.6.57): a WIB store's
 * day runs from 00:00 WIB, whatever zone timestamps are stored in.
 */
final class Day
{
    /** The local date (Y-m-d) of a moment. */
    public static function of(CarbonInterface|string|null $moment): string
    {
        $moment ??= now();

        return Carbon::parse($moment, StoreTime::storageZone())->setTimezone(StoreTime::zone())->toDateString();
    }

    /**
     * [start, end) of a local date, as stored timestamps.
     *
     * @return array{0: string, 1: string}
     */
    public static function bounds(string $date): array
    {
        $start = Carbon::parse($date, StoreTime::zone())->startOfDay();
        $end = $start->copy()->addDay();

        return [$start->setTimezone(StoreTime::storageZone())->toDateTimeString(), $end->setTimezone(StoreTime::storageZone())->toDateTimeString()];
    }

    /**
     * Every local date from $from to $to, inclusive.
     *
     * @return array<int, string>
     */
    public static function range(string $from, string $to): array
    {
        $days = [];
        for ($day = Carbon::parse($from); $day->toDateString() <= $to; $day->addDay()) {
            $days[] = $day->toDateString();
        }

        return $days;
    }
}
