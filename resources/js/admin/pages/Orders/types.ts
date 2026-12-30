import type { PaymentConfirmation } from '../../components/PaymentConfirmationDialog';

export interface OrderItemRow {
    id: number; name: string; variant_title: string | null; sku: string | null; options: Record<string, string> | null; details: string[];
    quantity: number; fulfilled_quantity: number; refunded_quantity: number; unfulfilled: number; requires_shipping: boolean;
    unit_price: number; unit_price_formatted: string; regular_unit_price: string | null;
    /** regular − sale price over the whole line, when the line was on sale; else null. */
    saving?: string | null; price_source: { type: string; label: string };
    /** subtotal: quantity × unit price (the line amount, adding up to the order subtotal); discount: the line's share of the order's discounts, which the totals list; total: subtotal − discount. */
    subtotal: string; discount: string | null; total: string; product_href: string | null;
    components: Array<{ name: string; sku: string | null; quantity: number; piece: string }>;
    /** Tells this line from another of the same product and variant ("Flash sale price"), else null. */
    twin_label: string | null;
    /** A small photo (the variant's, else the product's first), or null. */
    image?: string | null;
}

export interface OrderData {
    id: number; type: 'order' | 'quote'; number: string; order_key: string;
    status: string; status_label: string; payment_status: string; payment_label: string; fulfillment_status: string; fulfillment_label: string;
    channel: string; channel_label?: string; selling_mode: string; locale: string | null;
    placed_at: string | null; expires_at: string | null; paid_at: string | null; completed_at: string | null; cancelled_at: string | null;
    cancel_reason: string | null; quote_valid_until: string | null; trashed: boolean;
    /** Of its own three states (OrderStatus::tonesOf()). */
    tones: Record<'status' | 'payment' | 'fulfillment', string>;
    customer: { name: string | null; email: string | null; phone: string | null; href: string | null; guest: boolean };
    shipping_address: Record<string, string | null> | null; billing_address: Record<string, string | null> | null;
    shipping_address_text: string | null; billing_address_text: string | null;
    shipping_pin?: { url: string; source: 'gps' | 'map' | 'geocoded' | null; thumbnail?: PinThumbnail | null } | null;
    shipping_method: { label?: string; method?: string; eta?: string | null } | null;
    pickup: { name: string; address: string | null; ready_at?: string | null } | null;
    payment_method_title: string | null; customer_note: string | null;
    dropship: { name: string | null; phone: string | null } | null; fields: Record<string, unknown> | null;
    items: OrderItemRow[];
    totals: { subtotal: string; discount: string | null; shipping: string | null; fees: string | null; tax: string | null; tax_included: boolean;
        total: string; total_amount: number; paid: string; refunded: string | null; refundable: number;
        deposit: string | null; balance: string | null; balance_due_at: string | null };
    adjustments: Array<{ kind: string; label: string; code: string | null; source: string; amount: string; included: boolean }>;
    payments: Array<{ id: number; method: string; amount: string; status: string; status_label: string; reference: string | null; paid_at: string | null; expires_at: string | null; refunded: string | null }>;
    confirmations: Array<{ id: number; sender_name: string; sender_bank: string | null; amount: string; status: string; status_label: string; created_at: string | null; proof_url: string | null; proof_is_pdf: boolean; can_review: boolean; review: PaymentConfirmation | null }>;
    shipments: ShipmentRow[];
    /** Units shipped and left over the lines that need shipping; null when nothing does. */
    shipping_progress: { shipped: number; total: number; left: number } | null;
    /** The order's loyalty points (Loyalty\OrderPoints); null when there is nothing to say. */
    loyalty: OrderLoyalty | null;
    /** status: completed; pending (waiting for the payment provider; stale: settle it by hand); failed (no money went back). */
    refunds: Array<{ id: number; amount: string; reason: string | null; restock: boolean; status: 'completed' | 'pending' | 'failed'; stale: boolean; created_at: string | null }>;
    documents: Array<{ type: string; label: string; number: string | null; url: string }>;
    downloads: Array<{ id: number; name: string; count: number; remaining: number | null; expires_at: string | null; revoked: boolean; state: string; state_label: string }>;
    timeline: Array<{ id: number; type: string; visibility: string; message: string | null; source: string; source_label: string; actor: string | null; created_at: string | null }>;
    storefront_url: string;
}

export interface OrderPageProps {
    order: OrderData;
    /** The badge tone of each status (OrderStatus::TONES); others are neutral. */
    tones: Record<string, string>;
    transitions: Array<{ to: string; label: string; allowed: boolean; reason: string | null; permission: boolean }>;
    couriers: Array<{ key: string; name: string }>;
    panels: Array<{ key: string; label: string; data: Record<string, unknown> }>;
    /** The cards this staff member folded on order pages (preference commerce.cards.orders). */
    collapsed?: string[];
    can: Record<'edit' | 'cancel' | 'refund' | 'delete' | 'force_delete' | 'mark_paid' | 'shipments' | 'add_shipment' | 'edit_items' | 'respond_quote' | 'edit_addresses' | 'send_link' | 'pickup_ready' | 'picked_up', boolean>;
}

/** A static map picture of a delivery pin (MapPins::thumbnail()). */
export interface PinThumbnail {
    tiles: { url: string; left: number; top: number }[];
    offset_x: number;
    offset_y: number;
    attribution: string;
    url: string;
}

/** One parcel (Orders\ShipmentDetails): recipient and address come from the order. */
export interface ShipmentRow {
    id: number; position: number; courier: string | null; courier_key: string | null; service: string | null;
    tracking_number: string | null; tracking_url: string | null;
    /** The carrier's latest status and history (a courier extension's tracking), and when it was last asked. */
    tracking_status: string | null; tracking_checked_at: string | null; tracking_history: Array<{ at: string; status: string; location: string | null }>;
    status: 'shipped' | 'in_transit' | 'delivered' | 'returned' | 'cancelled' | string; status_label: string;
    cost: number | null; cost_formatted: string | null; shipped_at: string | null; delivered_at: string | null; pickup: boolean;
    recipient: { name: string | null; phone: string | null } | null; address: string | null; method: string | null;
    items: Array<{ order_item_id: number; name: string; variant: string | null; sku: string | null; quantity: number; ordered: number | null }>;
    units: number;
}

/** state: earned (credited at completion), pending (earns on completion), none (nothing to earn). */
export interface OrderLoyalty {
    state: 'earned' | 'pending' | 'none'; earn: number; earn_value: string; bonus: number;
    used: number; used_value: string; returned: number; revoked: number; guest: boolean; balance: number | null;
}
