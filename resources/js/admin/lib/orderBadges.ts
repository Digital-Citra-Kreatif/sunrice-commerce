/**
 * The status badges in an order page's header, kept apart from React so tests
 * can run it. An order has three states (order, payment, shipping); a badge
 * that would only repeat the one before it is left out, so a fully refunded
 * order reads "Refunded · Shipped", not "Refunded · Refunded · Shipped".
 * Each badge keeps its kind, which the page says as a tooltip and to screen
 * readers ("Payment: Paid").
 */
export type OrderBadgeKind = 'status' | 'payment' | 'fulfillment';

export interface OrderBadge {
    kind: OrderBadgeKind;
    /** The raw state ("refunded"), for the badge's tone. */
    status: string;
    label: string;
}

export interface OrderBadgeSource {
    type: string;
    status: string; status_label: string;
    payment_status: string; payment_label: string;
    fulfillment_status: string; fulfillment_label: string;
}

const same = (a: string, b: string) => a.trim().toLocaleLowerCase() === b.trim().toLocaleLowerCase();

export function orderBadges(order: OrderBadgeSource): OrderBadge[] {
    const badges: OrderBadge[] = [{ kind: 'status', status: order.status, label: order.status_label }];
    // Quotes have no payment or shipping yet.
    if (order.type !== 'order') {
        return badges;
    }
    if (!same(order.payment_label, order.status_label)) {
        badges.push({ kind: 'payment', status: order.payment_status, label: order.payment_label });
    }
    if (order.fulfillment_status !== 'not_required' && !badges.some((b) => same(b.label, order.fulfillment_label))) {
        badges.push({ kind: 'fulfillment', status: order.fulfillment_status, label: order.fulfillment_label });
    }

    return badges;
}

/**
 * Badge values shown together without column headers (the order list's
 * phone rows): the first of each label only, in order. Empty values drop out.
 */
export function distinctBadges<T>(items: T[], label: (item: T) => string | null | undefined): T[] {
    const seen = new Set<string>();

    return items.filter((item) => {
        const text = label(item)?.trim().toLocaleLowerCase();
        if (!text || seen.has(text)) {
            return false;
        }
        seen.add(text);

        return true;
    });
}
