/**
 * How long ago a moment was, in whole calendar days of the store's zone
 * ("today", "yesterday", "3 days ago", then weeks, months and years), in the
 * panel's language through Intl.RelativeTimeFormat. Pure, for tests: the
 * caller passes the zone, language and "now".
 */
export function relativeDays(iso: string | null | undefined, options: { timeZone?: string; locale?: string; now?: Date } = {}): string {
    if (!iso) return '—';
    const date = new Date(iso);
    if (Number.isNaN(date.getTime())) return '—';
    const days = dayNumber(options.now ?? new Date(), options.timeZone) - dayNumber(date, options.timeZone);
    let format: Intl.RelativeTimeFormat;
    try {
        format = new Intl.RelativeTimeFormat(options.locale, { numeric: 'auto' });
    } catch {
        format = new Intl.RelativeTimeFormat(undefined, { numeric: 'auto' });
    }
    const ago = Math.max(0, days);
    if (ago < 7) return format.format(-ago, 'day');
    if (ago < 30) return format.format(-Math.floor(ago / 7), 'week');
    if (ago < 365) return format.format(-Math.floor(ago / 30), 'month');

    return format.format(-Math.floor(ago / 365), 'year');
}

/** Days since 1970 of the moment's calendar date in a zone. */
function dayNumber(date: Date, timeZone?: string): number {
    let parts: Record<string, string>;
    try {
        parts = Object.fromEntries(new Intl.DateTimeFormat('en-GB', { timeZone, year: 'numeric', month: '2-digit', day: '2-digit' }).formatToParts(date).map((p) => [p.type, p.value]));
    } catch {
        parts = Object.fromEntries(new Intl.DateTimeFormat('en-GB', { year: 'numeric', month: '2-digit', day: '2-digit' }).formatToParts(date).map((p) => [p.type, p.value]));
    }

    return Math.round(Date.UTC(Number(parts.year), Number(parts.month) - 1, Number(parts.day)) / 86_400_000);
}
