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

function formatIn(iso: string | null | undefined, options: Intl.DateTimeFormatOptions, withZone: boolean, timeZone = store.timeZone, label = store.label): string {
    if (!iso) return '—';
    const date = new Date(iso);
    if (Number.isNaN(date.getTime())) return '—';
    let text: string;
    try {
        text = new Intl.DateTimeFormat(store.locale, { ...options, timeZone }).format(date);
    } catch {
        text = new Intl.DateTimeFormat(store.locale, options).format(date);
    }

    return withZone && label ? `${text} ${label}` : text;
}

/**
 * A moment as the store reads it (its zone, not the device's), with the
 * zone's name: "13 Dec 2026, 22:00 WIB" (0.6.57).
 */
export function formatDateTime(iso: string | null | undefined, timeZone?: string, label?: string): string {
    return formatIn(iso, { dateStyle: 'medium', timeStyle: 'short', hourCycle: 'h23' }, true, timeZone ?? store.timeZone, label ?? store.label);
}

/** A moment's date in the store's zone: "13 Dec 2026". */
export function formatDate(iso: string | null | undefined, timeZone?: string, options: Intl.DateTimeFormatOptions = { dateStyle: 'medium' }): string {
    return formatIn(iso, options, false, timeZone ?? store.timeZone);
}

/** The store's zone as set from the `commerce` shared prop ("Asia/Jakarta"), if any. */
export function storeTimeZone(): string | undefined {
    return store.timeZone;
}
