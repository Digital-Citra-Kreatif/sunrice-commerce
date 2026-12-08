/**
 * Which cards of a page a staff member folded away, kept apart from React so
 * tests can run it. The list is the panel's per-user preference
 * (`admin/preferences/{key}`, Sunrice Admin's Preferences): the page's
 * controller reads it into a prop, so the first paint already shows the
 * folded cards closed (no jump), and it follows the staff member across
 * devices.
 */

/** The preference key for a page's folded cards ("commerce.cards.orders"). */
export function cardsPreference(page: string): string {
    return `commerce.cards.${page}`;
}

/** A stored value as a clean list of card ids (anything else: none folded). */
export function parseCollapsed(value: unknown): string[] {
    if (!Array.isArray(value)) {
        return [];
    }

    return [...new Set(value.filter((id): id is string => typeof id === 'string' && /^[A-Za-z0-9._-]{1,60}$/.test(id)))].sort();
}

/** The list with one card folded (true) or opened (false); sorted, no repeats, at most 50. */
export function withCollapsed(list: string[], id: string, collapsed: boolean): string[] {
    const next = new Set(list);
    if (collapsed) {
        next.add(id);
    } else {
        next.delete(id);
    }

    return [...next].sort().slice(0, 50);
}

/** What the preference keeps: null (forget it) when nothing is folded, so the default stays "all open". */
export function storedValue(list: string[]): string[] | null {
    return list.length > 0 ? list : null;
}
