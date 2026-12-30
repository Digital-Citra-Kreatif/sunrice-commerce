/**
 * ISO 8601 → an <input type="datetime-local"> value: the wall-clock time in
 * the store's time zone (not the device's), as the storefront shows it.
 */
export function toLocal(iso: string | null, timeZone?: string): string {
    if (!iso) return '';
    // Typed here, not saved yet: already the store's wall-clock time.
    if (/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(:\d{2})?$/.test(iso)) return iso.slice(0, 16);
    const date = new Date(iso);
    if (Number.isNaN(date.getTime())) return '';
    let parts: Record<string, string>;
    try {
        parts = Object.fromEntries(new Intl.DateTimeFormat('en-GB', {
            timeZone: timeZone || undefined, year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hourCycle: 'h23',
        }).formatToParts(date).map((p) => [p.type, p.value]));
    } catch {
        return toLocal(iso);
    }

    return `${parts.year}-${parts.month}-${parts.day}T${parts.hour === '24' ? '00' : parts.hour}:${parts.minute}`;
}

/**
 * The input's value as sent: the wall-clock time without an offset, which the
 * server reads in the store's time zone (DateTimeRangeField::normalize()).
 */
export function fromLocal(local: string): string | null {
    return local ? (local.length === 16 ? `${local}:00` : local) : null;
}

/** The store's zone and its name for staff ("Asia/Jakarta", "WIB"), set from the `commerce` shared prop. */
let store: { timeZone?: string; label?: string; locale?: string } = {};

export function setStoreTimeZone(timeZone?: string, label?: string, locale?: string): void {
    store = { timeZone: timeZone || undefined, label: label || undefined, locale: locale || undefined };
}

const DAY: Intl.DateTimeFormatOptions = { day: 'numeric', month: 'short', year: 'numeric' };
const TIME: Intl.DateTimeFormatOptions = { hour: '2-digit', minute: '2-digit', hourCycle: 'h23' };

/** The panel's language for dates, with English as British, so the day always comes first (as the panel's own dates). */
export function dateLocale(locale: string | undefined = store.locale): string | undefined {
    return locale === 'en' ? 'en-GB' : locale;
}

function show(value: string | null | undefined, options: Intl.DateTimeFormatOptions, timeZone = store.timeZone): string {
    if (!value) return '—';
    // A date without a time is that day everywhere: no zone moves it.
    const day = /^\d{4}-\d{2}-\d{2}$/.test(value);
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return '—';
    try {
        return new Intl.DateTimeFormat(dateLocale(), { ...options, timeZone: day ? 'UTC' : timeZone }).format(date);
    } catch {
        return new Intl.DateTimeFormat(dateLocale(), options).format(date);
    }
}

/**
 * A moment as the store reads it (its zone, not the device's): "19 Oct 2026,
 * 14:30", "19 Okt 2026, 14.30" in Indonesian; "—" without one. The zone isn't
 * named after each time: the page says it once (StoreTimeNote).
 */
export function formatDateTime(iso: string | null | undefined, timeZone?: string): string {
    return show(iso, { ...DAY, ...TIME }, timeZone ?? store.timeZone);
}

/** A moment's date in the store's zone, or a plain date (2026-10-19): "19 Oct 2026", "19 Okt 2026" in Indonesian. */
export function formatDate(iso: string | null | undefined, timeZone?: string, options: Intl.DateTimeFormatOptions = DAY): string {
    return show(iso, options, timeZone ?? store.timeZone);
}

/** The store's zone as set from the `commerce` shared prop ("Asia/Jakarta"), if any. */
export function storeTimeZone(): string | undefined {
    return store.timeZone;
}

/** Whether two zones read the same clock all year (Asia/Jakarta and Asia/Pontianak do), checked every week: some move theirs for a month only. */
export function sameClock(a: string, b: string, year = new Date().getFullYear()): boolean {
    if (a === b) return true;
    const [one, other] = [a, b].map((timeZone) => new Intl.DateTimeFormat('en-GB', { timeZone, dateStyle: 'short', timeStyle: 'short' }));

    return Array.from({ length: 53 }, (_, week) => Date.UTC(year, 0, 1 + week * 7, 12)).every((at) => one.format(at) === other.format(at));
}

/** The store's zone for people when the device's own clock differs: { city: "Jakarta", label: "WIB" }; null when both read the same. */
export function otherStoreTime(device = new Intl.DateTimeFormat().resolvedOptions().timeZone): { city: string | null; label: string } | null {
    const zone = store.timeZone;
    if (!zone) return null;
    try {
        if (sameClock(zone, device)) return null;
    } catch {
        // A device without a known zone: name the store's.
    }

    return { city: zone.includes('/') ? zone.split('/').pop()!.replace(/_/g, ' ') : null, label: store.label ?? zone };
}
