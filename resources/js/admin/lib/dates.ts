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
