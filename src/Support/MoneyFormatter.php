<?php

declare(strict_types=1);

namespace Sunrice\Commerce\Support;

use Sunrice\Commerce\Settings\StoreSettings;

/**
 * Formats and parses amounts with the store's currency format (Settings →
 * Store → General): symbol, its position, separators and decimals. Needs
 * no intl extension. Default: Rp 150.000, with a space that never breaks
 * the line.
 */
class MoneyFormatter
{
    /** Between the symbol and the number: a no-break space, so an amount is never split over two lines. */
    public const GAP = "\u{00A0}";

    /** @param  array{symbol?: string, position?: string, space?: bool, thousands?: string, decimal?: string, decimals?: int}|null  $format */
    public function __construct(protected ?array $format = null) {}

    /** @return array{code: string, symbol: string, position: string, space: bool, thousands: string, decimal: string, decimals: int} */
    public function settings(): array
    {
        $stored = $this->format ?? (array) app(StoreSettings::class)->get('general.currency', []);

        return [
            'code' => (string) ($stored['code'] ?? 'IDR'),
            'symbol' => (string) ($stored['symbol'] ?? 'Rp'),
            'position' => ($stored['position'] ?? 'left') === 'right' ? 'right' : 'left',
            'space' => (bool) ($stored['space'] ?? false),
            'thousands' => (string) ($stored['thousands'] ?? '.'),
            'decimal' => (string) ($stored['decimal'] ?? ','),
            'decimals' => max(0, min(4, (int) ($stored['decimals'] ?? 0))),
        ];
    }

    public function format(int $amount, bool $withSymbol = true): string
    {
        $f = $this->settings();
        $factor = 10 ** $f['decimals'];
        $minor = abs($amount);
        $number = number_format(intdiv($minor, $factor), 0, '', $f['thousands']);
        if ($f['decimals'] > 0) {
            $number .= $f['decimal'].str_pad((string) ($minor % $factor), $f['decimals'], '0', STR_PAD_LEFT);
        }
        if ($withSymbol) {
            $gap = $f['space'] ? self::GAP : '';
            $number = $f['position'] === 'left' ? $f['symbol'].$gap.$number : $number.$gap.$f['symbol'];
        }

        return ($amount < 0 ? '-' : '').$number;
    }

    /**
     * A short amount for badges: whole units below a thousand, then
     * thousands, millions and billions with at most one decimal, in the
     * current language (id: Rp 10RB, Rp 1,5JT; en: Rp 10K, Rp 1.5M). The
     * suffixes and the decimal mark are commerce::storefront.money.*.
     * Rounded down, so a discount is never overstated; $roundUp for
     * minimums, so one is never understated.
     */
    public function compact(int $amount, bool $withSymbol = true, bool $roundUp = false): string
    {
        $f = $this->settings();
        $factor = 10 ** $f['decimals'];
        $minor = abs($amount);
        // Divide minor units at the precision shown, rounding up when asked, so nothing is lost before it.
        $divide = fn (int $value, int $by): int => $roundUp ? intdiv($value + $by - 1, $by) : intdiv($value, $by);
        $number = null;
        foreach ([1_000_000_000 => 'billion', 1_000_000 => 'million', 1_000 => 'thousand'] as $size => $name) {
            $unit = $size * $factor;
            if ($minor >= $unit) {
                $tenths = $divide($minor * 10, $unit);
                $number = ($tenths >= 1000 ? (string) $divide($minor, $unit) // 100 and up: whole units only
                    : intdiv($tenths, 10).($tenths % 10 !== 0 ? __('commerce::storefront.money.decimal').($tenths % 10) : ''))
                    .__('commerce::storefront.money.'.$name);
                break;
            }
        }
        $number ??= number_format($divide($minor, $factor), 0, '', $f['thousands']);
        if ($withSymbol) {
            $gap = $f['space'] ? self::GAP : '';
            $number = $f['position'] === 'left' ? $f['symbol'].$gap.$number : $number.$gap.$f['symbol'];
        }

        return ($amount < 0 ? '-' : '').$number;
    }

    /** "Rp 150.000", "150.000" or "150000" → 150000; null when it isn't an amount. */
    public function parse(string $text): ?int
    {
        $f = $this->settings();
        $clean = preg_replace('/\s+/u', '', str_replace($f['symbol'], '', $text)) ?? '';
        $negative = str_starts_with($clean, '-');
        $clean = str_replace($f['thousands'], '', ltrim($clean, '-'));
        $parts = $f['decimals'] > 0 ? explode($f['decimal'], $clean, 2) : [$clean];
        $whole = $parts[0];
        $fraction = $parts[1] ?? '';
        if (! preg_match('/^\d*$/', $whole) || ! preg_match('/^\d*$/', $fraction) || $whole.$fraction === '') {
            return null;
        }
        $minor = (int) $whole * 10 ** $f['decimals'] + (int) substr(str_pad($fraction, $f['decimals'], '0'), 0, $f['decimals']);

        return $negative ? -$minor : $minor;
    }
}
