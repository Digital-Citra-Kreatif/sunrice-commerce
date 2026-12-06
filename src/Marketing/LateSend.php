<?php

declare(strict_types=1);

namespace Sunrice\Commerce\Marketing;

use Carbon\CarbonInterface;

/**
 * How late a scheduled campaign may still go out (commerce.marketing.late_grace_minutes,
 * COMMERCE_CAMPAIGN_LATE_GRACE_MINUTES; 60 by default). After a scheduler or queue outage a campaign
 * at most that late is sent; a later one is marked missed. 0 keeps only the scheduler's own couple of
 * minutes; null sends however late.
 */
final class LateSend
{
    /** The scheduler runs each minute: being this late is on time, whatever the grace period. */
    public const ON_TIME_SECONDS = 120;

    /** Minutes a campaign may be late and still be sent, or null for always. */
    public static function graceMinutes(): ?int
    {
        $grace = config('commerce.marketing.late_grace_minutes', 60);

        return is_numeric($grace) ? max(0, (int) $grace) : null;
    }

    /** Whether a send due at $due is too late to go out now. */
    public static function tooLate(?CarbonInterface $due, ?CarbonInterface $now = null): bool
    {
        $grace = self::graceMinutes();
        if ($due === null || $grace === null) {
            return false;
        }

        return $due->diffInSeconds($now ?? now(), false) > max($grace * 60, self::ON_TIME_SECONDS);
    }
}
