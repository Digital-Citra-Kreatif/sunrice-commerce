/** The badges under an order line on the order page (Orders/Show ItemRow), worked out without the UI. */
export interface OrderLineFacts {
    quantity: number;
    fulfilled_quantity: number;
    refunded_quantity: number;
    requires_shipping: boolean;
    price_source: { type: string; label: string };
    twin_label: string | null;
}

export interface OrderLineBadges {
    /** Where a price other than the regular one came from ("Flash sale: Harbolnas", "Bulk price: from 4 units"); null for the regular price. */
    priceSource: string | null;
    /** all: every unit shipped (ok); some: part of it (info); none: nothing yet (neutral). Null when the line ships nothing or the order needs no shipping. */
    shipping: { state: 'all' | 'some' | 'none'; tone: 'ok' | 'warning' | 'neutral'; done: number; total: number } | null;
    /** Units refunded, 0 for none. */
    refunded: number;
}

export function orderLineBadges(item: OrderLineFacts, orderShips: boolean): OrderLineBadges {
    const label = item.price_source.label;
    // "Regular price" says nothing on its own; a sale at the regular price shows as the struck price and "Save …" instead.
    const priceSource = item.price_source.type !== 'base' && label && label !== item.twin_label ? label : null;
    let shipping: OrderLineBadges['shipping'] = null;
    if (item.requires_shipping && orderShips) {
        const done = Math.min(item.fulfilled_quantity, item.quantity);
        const state = done >= item.quantity ? 'all' : done > 0 ? 'some' : 'none';
        shipping = { state, tone: ({ all: 'ok', some: 'warning', none: 'neutral' } as const)[state], done, total: item.quantity };
    }

    return { priceSource, shipping, refunded: item.refunded_quantity };
}
