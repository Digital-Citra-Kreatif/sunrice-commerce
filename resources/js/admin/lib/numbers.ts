import { panelLocale } from './sunrice';

/** A count, points or a percentage grouped as the panel's language writes it: 12500 → "12,500", "12.500" in Indonesian. */
export function formatNumber(value: number, options?: Intl.NumberFormatOptions): string {
    return new Intl.NumberFormat(panelLocale(), options).format(value);
}
