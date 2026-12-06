<?php

declare(strict_types=1);

namespace Sunrice\Commerce\Promotions\FlashSales;

use Carbon\CarbonInterface;
use Illuminate\Support\Carbon;

/**
 * How flash sale times read on the storefront (0.6.38): in the store's
 * timezone (app.timezone) with its abbreviation ("13 Dec, 23:59 WIB"),
 * and the countdown clock the server renders before commerce.js takes
 * over ("2 days 04:13:09", "02:14:09"), in the same format, so nothing
 * moves when the script starts counting.
 */
final class FlashSaleDates
{
    public static function label(CarbonInterface|string $at): string
    {
        $at = $at instanceof CarbonInterface ? $at->copy() : Carbon::parse($at);

        return $at->setTimezone((string) config('app.timezone', 'UTC'))->locale(app()->getLocale())->translatedFormat('j M, H:i T');
    }

    /** The clock for a number of seconds left. */
    public static function clock(int $seconds): string
    {
        $seconds = max(0, $seconds);
        $days = intdiv($seconds, 86400);
        $clock = sprintf('%02d:%02d:%02d', intdiv($seconds % 86400, 3600), intdiv($seconds % 3600, 60), $seconds % 60);

        return $days > 0 ? trans_choice('commerce::storefront.flash.days', $days, ['count' => $days]).' '.$clock : $clock;
    }

    /** Seconds from now until $at (0 when it has passed). */
    public static function secondsUntil(CarbonInterface|string $at): int
    {
        $at = $at instanceof CarbonInterface ? $at : Carbon::parse($at);

        return max(0, $at->getTimestamp() - now()->getTimestamp());
    }
}
