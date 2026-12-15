/** The Refund dialog's arithmetic, kept apart from React so tests can run it. */
import { quantityValue } from './shipments';

export interface RefundableLine {
    id: number;
    quantity: number;
    refunded_quantity: number;
}

export interface RefundRow {
    order_item_id: number;
    quantity: string;
}

/** Units of a line that can still be returned (bought minus already refunded). */
export function returnable(item: RefundableLine): number {
    return Math.max(0, item.quantity - item.refunded_quantity);
}

/** Lines with something left to return, in order; fully refunded lines drop out. */
export function returnableLines<T extends RefundableLine>(items: T[]): T[] {
    return items.filter((item) => returnable(item) > 0);
}

/** Units being returned across the rows ('' and junk count as 0). */
export function unitsReturned(rows: RefundRow[]): number {
    return rows.reduce((sum, row) => {
        const value = quantityValue(row.quantity);

        return sum + (value === null || Number.isNaN(value) ? 0 : value);
    }, 0);
}

/** A row's quantity one step up or down, kept between 0 and what can be returned. */
export function stepQuantity(raw: string, by: number, max: number): string {
    const value = quantityValue(raw);
    const current = value === null || Number.isNaN(value) ? 0 : value;

    return String(Math.min(max, Math.max(0, current + by)));
}

/** Why the amount can't be sent: 'empty' (missing or zero), 'max' (more than is refundable) or null. */
export function amountProblem(amount: number | null, refundable: number): 'empty' | 'max' | null {
    if (amount === null || amount <= 0) {
        return 'empty';
    }

    return amount > refundable ? 'max' : null;
}

/**
 * What the form posts: only rows with something returned, a trimmed reason (empty = null), and
 * restock only when an item comes back — with nothing returned there is nothing to restock.
 */
export function refundPayload(amount: number | null, reason: string, restock: boolean, rows: RefundRow[]): {
    amount: number | null; reason: string | null; restock: boolean; items: Array<{ order_item_id: number; quantity: number }>;
} {
    const items = rows
        .map((row) => ({ order_item_id: row.order_item_id, quantity: quantityValue(row.quantity) ?? 0 }))
        .filter((row) => !Number.isNaN(row.quantity) && row.quantity > 0);

    return { amount, reason: reason.trim() === '' ? null : reason.trim(), restock: restock && items.length > 0, items };
}
