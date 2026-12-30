<?php

declare(strict_types=1);

namespace Sunrice\Commerce\Admin;

/** Counts, points and percentages written on the server for staff, grouped as the panel's language does: 12,500 or 12.500 in Indonesian. */
final class PanelNumber
{
    /** The decimal mark numbers use in the panel's language. */
    public static function decimal(): string
    {
        return app()->getLocale() === 'id' ? ',' : '.';
    }

    /** @param  int  $decimals  the most decimals shown; zeros at the end are left out ("2.5", "5") */
    public static function format(int|float $number, int $decimals = 0): string
    {
        $decimal = self::decimal();
        $text = number_format($number, $decimals, $decimal, $decimal === ',' ? '.' : ',');

        return $decimals > 0 ? rtrim(rtrim($text, '0'), $decimal) : $text;
    }
}
