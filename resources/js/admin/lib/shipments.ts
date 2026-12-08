/** The Add shipment dialog's arithmetic, kept apart from React so tests can run it. */

export interface ShippableLine {
    id: number;
    quantity: number;
    unfulfilled: number;
    components: Array<{ piece: string; quantity: number }>;
}

/** Lines with something left to ship, in order. */
export function shippable<T extends ShippableLine>(items: T[]): T[] {
    return items.filter((item) => item.unfulfilled > 0);
}

/** Units still to ship across the lines ("Ship all remaining items (31)"). */
export function unitsLeft(items: ShippableLine[]): number {
    return shippable(items).reduce((sum, item) => sum + item.unfulfilled, 0);
}

/** What one set holds, for packers: "Senja Sofa · Oatmeal Linen / 3-Seater, 2 × Lembah Coffee Table · Travertine". */
export function piecesText(item: ShippableLine): string {
    return item.components.map((c) => {
        const each = item.quantity > 0 ? c.quantity / item.quantity : c.quantity;

        return Number.isInteger(each) && each > 1 ? `${each} × ${c.piece}` : c.piece;
    }).join(', ');
}

/** A typed quantity as a whole number; '' and junk are null. */
export function quantityValue(raw: string): number | null {
    const trimmed = raw.trim();
    if (!/^\d+$/.test(trimmed)) {
        return trimmed === '' ? null : NaN;
    }

    return Number(trimmed);
}

/** Why a row's quantity can't be sent: 'whole' (not a whole number ≥ 0), 'max' (more than is left), or null. */
export function quantityProblem(raw: string, left: number): 'whole' | 'max' | null {
    const value = quantityValue(raw);
    if (value === null) {
        return null; // empty = 0
    }
    if (Number.isNaN(value) || value < 0) {
        return 'whole';
    }

    return value > left ? 'max' : null;
}

/**
 * What the form posts. "All" sends only the flag: the server counts what's left itself. "Some"
 * sends each line's quantity (empty = 0).
 */
export function shipmentPayload(all: boolean, rows: Array<{ order_item_id: number; quantity: string }>): { all: boolean; items: Array<{ order_item_id: number; quantity: number }> } {
    if (all) {
        return { all: true, items: [] };
    }

    return { all: false, items: rows.map((row) => ({ order_item_id: row.order_item_id, quantity: quantityValue(row.quantity) ?? 0 })) };
}
