<?php

declare(strict_types=1);

namespace Sunrice\Commerce\Support;

use Carbon\CarbonInterface;
use DateTimeInterface;
use Illuminate\Support\Carbon;

/**
 * The store's clock (0.6.57).
 *
 * Two zones are kept apart:
 *
 * - **storage**: `app.timezone`. Laravel writes every date column as a
 *   naive wall-clock time in it and reads it back in it (UTC by default).
 *   Nothing here changes how dates are stored.
 * - **store**: `commerce.timezone` (`COMMERCE_TIMEZONE`, falling back to
 *   `app.timezone`). Everything shoppers and staff see or type is in it:
 *   storefront labels, emails, documents, admin lists and date inputs,
 *   report days, the daily stats run.
 *
 * So a store on Asia/Jakarta keeps UTC storage, and switching its zone
 * later needs no data conversion: every stored moment stays the same
 * instant and only reads differently (run `commerce:stats --rebuild`, as
 * report days are store dates).
 *
 * Indonesia has no daylight saving time; nothing here assumes there is
 * none elsewhere (start/end of day go through the zone's own rules).
 */
final class StoreTime
{
    /** The short names shoppers in Indonesia know (tzdata's own may be numeric, e.g. "+07"). */
    public const ABBREVIATIONS = [
        'Asia/Jakarta' => 'WIB', 'Asia/Pontianak' => 'WIB',
        'Asia/Makassar' => 'WITA', 'Asia/Ujung_Pandang' => 'WITA',
        'Asia/Jayapura' => 'WIT',
    ];

    /** The store's time zone: commerce.timezone, else app.timezone, else UTC. */
    public static function zone(): string
    {
        foreach ([config('commerce.timezone'), config('app.timezone')] as $zone) {
            if (is_string($zone) && $zone !== '' && self::valid($zone)) {
                return $zone;
            }
        }

        return 'UTC';
    }

    /** The zone dates are stored in (app.timezone). */
    public static function storageZone(): string
    {
        $zone = config('app.timezone');

        return is_string($zone) && $zone !== '' && self::valid($zone) ? $zone : 'UTC';
    }

    public static function valid(string $zone): bool
    {
        return in_array($zone, timezone_identifiers_list(\DateTimeZone::ALL), true) || $zone === 'UTC';
    }

    /**
     * A moment in the store's zone, to show. A string without an offset is
     * read as stored (storage zone); null stays null.
     */
    public static function local(DateTimeInterface|string|null $at): ?Carbon
    {
        if ($at === null || $at === '') {
            return null;
        }

        return self::instance($at, self::storageZone())->setTimezone(self::zone());
    }

    /** Now, in the store's zone. */
    public static function now(): Carbon
    {
        return Carbon::now(self::zone());
    }

    /** Today's date in the store's zone (Y-m-d). */
    public static function today(): string
    {
        return self::now()->toDateString();
    }

    /**
     * What a person typed or a tool sent, as a moment in the storage zone
     * (to save or compare in queries). A value with an offset is that
     * moment; one without ("2026-12-13 22:00", "2026-12-13") is the
     * store's wall-clock time.
     */
    public static function parse(DateTimeInterface|string $value): Carbon
    {
        return self::instance($value, self::zone())->setTimezone(self::storageZone());
    }

    /** Any moment as the storage zone's wall clock (what Eloquent writes). */
    public static function toStorage(DateTimeInterface $at): Carbon
    {
        return Carbon::instance($at)->setTimezone(self::storageZone());
    }

    /** The first moment of a store date (default today), in the storage zone. */
    public static function startOfDay(DateTimeInterface|string|null $date = null): Carbon
    {
        return self::day($date)->startOfDay()->setTimezone(self::storageZone());
    }

    /** The last moment of a store date (default today), in the storage zone. */
    public static function endOfDay(DateTimeInterface|string|null $date = null): Carbon
    {
        return self::day($date)->endOfDay()->setTimezone(self::storageZone());
    }

    /**
     * The zone's short name for shoppers: WIB / WITA / WIT for Indonesia,
     * tzdata's abbreviation where it has a real one (UTC, SGT…), else
     * "UTC+8".
     */
    public static function abbreviation(?string $zone = null, ?DateTimeInterface $at = null): string
    {
        $zone ??= self::zone();
        if (isset(self::ABBREVIATIONS[$zone])) {
            return self::ABBREVIATIONS[$zone];
        }
        $moment = Carbon::instance($at ?? now())->setTimezone($zone);
        $abbreviation = $moment->format('T');
        if (preg_match('/^[A-Z]{2,5}$/', $abbreviation) === 1) {
            return $abbreviation;
        }
        $offset = $moment->getOffset();
        if ($offset === 0) {
            return 'UTC';
        }
        $minutes = intdiv(abs($offset), 60);

        return 'UTC'.($offset < 0 ? '-' : '+').intdiv($minutes, 60).($minutes % 60 > 0 ? sprintf(':%02d', $minutes % 60) : '');
    }

    /**
     * A moment as the store reads it, with the zone's name:
     * "13 Dec 2026, 22:00 WIB". Format letters are PHP's (translated).
     */
    public static function format(DateTimeInterface|string|null $at, string $format = 'j M Y, H:i', bool $zone = true, ?string $locale = null): string
    {
        $local = self::local($at);
        if ($local === null) {
            return '';
        }
        $text = $local->locale($locale ?? app()->getLocale())->translatedFormat($format);

        return $zone ? $text.' '.self::abbreviation(null, $local) : $text;
    }

    /** A store date (no time): "13 December 2026". */
    public static function date(DateTimeInterface|string|null $at, string $format = 'j F Y', ?string $locale = null): string
    {
        return self::format($at, $format, false, $locale);
    }

    /**
     * A moment for staff, as the panel writes dates: "19 Oct 2026, 14:30",
     * "19 Okt 2026, 14.30" in Indonesian, or the date alone. No zone after
     * it: the page names the store's once.
     */
    public static function panel(DateTimeInterface|string|null $at, bool $time = true): string
    {
        $locale = app()->getLocale();
        $months = ['en' => ['Sep' => 'Sept'], 'id' => ['Agt' => 'Agu']][$locale] ?? []; // As browsers write them.

        return strtr(self::format($at, $time ? ($locale === 'id' ? 'j M Y, H.i' : 'j M Y, H:i') : 'j M Y', false), $months);
    }

    /** The date in the store's zone, at its own midnight. */
    private static function day(DateTimeInterface|string|null $date): Carbon
    {
        if ($date === null) {
            return self::now();
        }
        if (is_string($date)) {
            return Carbon::parse($date, self::zone());
        }

        return Carbon::instance($date)->setTimezone(self::zone());
    }

    private static function instance(DateTimeInterface|string $at, string $zoneForNaive): Carbon
    {
        if ($at instanceof DateTimeInterface) {
            return $at instanceof CarbonInterface ? Carbon::instance($at)->copy() : Carbon::instance($at);
        }

        return Carbon::parse($at, $zoneForNaive);
    }
}
