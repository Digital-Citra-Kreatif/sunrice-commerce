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
    const badges: OrderBadge[] = [{ kind: 'status', label: order.status_label }];
    // Quotes have no payment or shipping yet.
    if (order.type !== 'order') {
        return badges;
    }
    if (!same(order.payment_label, order.status_label)) {
        badges.push({ kind: 'payment', label: order.payment_label });
    }
    if (order.fulfillment_status !== 'not_required' && !badges.some((b) => same(b.label, order.fulfillment_label))) {
        badges.push({ kind: 'fulfillment', label: order.fulfillment_label });
    }

    return badges;
}
