import { React, adminUrl, inertia, t, ui } from '../../lib/sunrice';
import { StatusBadge } from '../../components/StatusBadge';
import { formatDateTime } from '../../lib/dates';
import { formatNumber } from '../../lib/numbers';

// A carrier event's time in the store's zone when it parses; the carrier's own text otherwise.
const historyAt = (at: string) => (at !== '' && !Number.isNaN(Date.parse(at)) ? formatDateTime(at) : at);
import type { OrderData, OrderLoyalty, ShipmentRow } from './types';

const parcelTone = (status: string) => ({ delivered: 'ok', shipped: 'info', in_transit: 'info', returned: 'warning', cancelled: 'neutral' }[status] ?? 'neutral');

/** A label and its value in a parcel's facts grid. */
function Fact({ label, children, wide }: { label: string; children: React.ReactNode; wide?: boolean }) {
    return (
        <div className={`cm:grid cm:min-w-0 cm:gap-0.5${wide ? ' cm:sm:col-span-2' : ''}`}>
            <dt className="cm:text-xs cm:text-muted-foreground">{label}</dt>
            <dd className="cm:min-w-0 cm:[overflow-wrap:anywhere]">{children}</dd>
        </div>
    );
}

/** Copies a tracking number, then says so for a moment. */
function CopyButton({ text }: { text: string }) {
    const { Button } = ui;
    const [copied, setCopied] = React.useState(false);

    return (
        <Button type="button" size="sm" variant="ghost" className="cm:h-7 cm:px-2 cm:text-xs" onClick={async () => {
            try {
                await navigator.clipboard.writeText(text);
                setCopied(true);
                window.setTimeout(() => setCopied(false), 1500);
            } catch {
                // No clipboard (an insecure origin): the number is selectable.
            }
        }}>{copied ? t('Copied') : t('Copy')}</Button>
    );
}

/**
 * The Shipments card's body: how much is shipped, the delivery option the customer chose, then each parcel in full
 * (status, courier and service, tracking with a copy button and the carrier's latest update, dates, cost, recipient
 * and address, and which items are in it).
 */
export function ShipmentsCard({ order, canManage, canAdd, onAdd }: { order: OrderData; canManage: boolean; canAdd: boolean; onAdd: () => void }) {
    const { Button } = ui;
    const { router } = inertia;
    const progress = order.shipping_progress;
    const total = order.shipments.length;

    return (
        <div className="cm:grid cm:gap-3 cm:text-sm" data-shipments>
            <div className="cm:flex cm:flex-wrap cm:items-center cm:justify-between cm:gap-2">
                <div className="cm:grid cm:gap-0.5">
                    {progress && <p className="cm:font-medium">{t(':shipped of :total items shipped', { shipped: formatNumber(progress.shipped), total: formatNumber(progress.total) })}{progress.left > 0 && progress.shipped > 0 ? ` · ${t(':count left to ship', { count: formatNumber(progress.left) })}` : ''}</p>}
                    {order.shipping_method?.label && <p className="cm:text-xs cm:text-muted-foreground">{t('Customer chose: :method', { method: [order.shipping_method.label, order.shipping_method.eta].filter(Boolean).join(' · ') })}</p>}
                </div>
                {canAdd && progress !== null && progress.left > 0 && <Button size="sm" variant="outline" onClick={onAdd}>{t('Add shipment')}</Button>}
            </div>
            {total === 0 && <p className="cm:text-muted-foreground">{t('Nothing shipped yet.')}</p>}
            {order.shipments.map((s) => <ParcelRow key={s.id} shipment={s} total={total} canManage={canManage}
                onDelivered={() => router.post(adminUrl(`commerce/orders/${order.id}/shipments/${s.id}/delivered`), {}, { preserveScroll: true })} />)}
        </div>
    );
}

function ParcelRow({ shipment: s, total, canManage, onDelivered }: { shipment: ShipmentRow; total: number; canManage: boolean; onDelivered: () => void }) {
    const { Button } = ui;
    const open = !['delivered', 'cancelled', 'returned'].includes(s.status);

    return (
        <article className={`cm:grid cm:gap-3 cm:rounded-md cm:border cm:p-3${s.status === 'cancelled' ? ' cm:opacity-60' : ''}`} data-shipment={s.id} aria-label={t('Parcel :number', { number: s.position })}>
            <header className="cm:flex cm:flex-wrap cm:items-center cm:justify-between cm:gap-2">
                <p className="cm:font-medium">{total > 1 ? t('Parcel :number of :total', { number: s.position, total }) : t('Parcel')}<span className="cm:font-normal cm:text-muted-foreground"> · {t(':count items', { count: formatNumber(s.units) })}</span></p>
                <StatusBadge tone={parcelTone(s.status)}>{s.status_label}</StatusBadge>
            </header>
            <dl className="cm:grid cm:gap-x-6 cm:gap-y-2 cm:sm:grid-cols-2">
                <Fact label={s.pickup ? t('Handed over at') : t('Courier')}>{[s.courier, s.service].filter(Boolean).join(' · ') || '—'}</Fact>
                {!s.pickup && (
                    <Fact label={t('Tracking number')}>
                        {s.tracking_number ? (
                            <span className="cm:inline-flex cm:flex-wrap cm:items-center cm:gap-1">
                                {s.tracking_url ? <a href={s.tracking_url} target="_blank" rel="noreferrer" className="cm:font-medium cm:tabular-nums cm:underline cm:underline-offset-4">{s.tracking_number}</a>
                                    : <span className="cm:font-medium cm:tabular-nums">{s.tracking_number}</span>}
                                <CopyButton text={s.tracking_number} />
                            </span>
                        ) : <span className="cm:text-muted-foreground">{t('None yet')}</span>}
                    </Fact>
                )}
                <Fact label={t('Shipped')}>{s.shipped_at ? formatDateTime(s.shipped_at) : '—'}</Fact>
                <Fact label={t('Delivered')}>{s.delivered_at ? formatDateTime(s.delivered_at) : <span className="cm:text-muted-foreground">{t('Not yet')}</span>}</Fact>
                {s.tracking_status && <Fact label={t('Carrier update')} wide>{s.tracking_status}{s.tracking_checked_at && <span className="cm:text-xs cm:text-muted-foreground"> · {t('checked :date', { date: formatDateTime(s.tracking_checked_at) })}</span>}</Fact>}
                {s.cost_formatted && <Fact label={t('Shipping cost')}>{s.cost_formatted}</Fact>}
                {s.recipient && <Fact label={t('Recipient')}>{[s.recipient.name, s.recipient.phone].filter(Boolean).join(' · ') || '—'}</Fact>}
                {s.address && <Fact label={t('Address')} wide><span className="cm:whitespace-pre-line">{s.address}</span></Fact>}
            </dl>
            {s.items.length > 0 && (
                <div className="cm:grid cm:gap-1 cm:border-t cm:border-dashed cm:pt-2">
                    <p className="cm:text-xs cm:font-medium cm:text-muted-foreground">{t('In this parcel')}</p>
                    <ul className="cm:grid cm:gap-1">
                        {s.items.map((item) => (
                            <li key={item.order_item_id} className="cm:flex cm:items-baseline cm:gap-2">
                                <span className="cm:w-10 cm:shrink-0 cm:text-right cm:tabular-nums">{item.quantity} ×</span>
                                <span className="cm:min-w-0">{item.name}{item.variant && <span className="cm:text-muted-foreground"> · {item.variant}</span>}
                                    {(item.sku || item.ordered !== null) && <span className="cm:block cm:text-xs cm:text-muted-foreground">{[item.sku ? t('SKU :sku', { sku: item.sku }) : null, item.ordered !== null && item.ordered !== item.quantity ? t(':count of :total ordered', { count: item.quantity, total: item.ordered }) : null].filter(Boolean).join(' · ')}</span>}
                                </span>
                            </li>
                        ))}
                    </ul>
                </div>
            )}
            {s.tracking_history.length > 0 && (
                <details className="cm:text-xs">
                    <summary className="cm:cursor-pointer cm:text-muted-foreground">{t('Tracking history (:count)', { count: s.tracking_history.length })}</summary>
                    <ol className="cm:mt-2 cm:grid cm:gap-1 cm:border-l-2 cm:pl-3">
                        {s.tracking_history.map((e, i) => <li key={i}><span className="cm:text-muted-foreground">{historyAt(e.at)}</span> · {e.status}{e.location ? ` · ${e.location}` : ''}</li>)}
                    </ol>
                </details>
            )}
            {canManage && open && <div><Button size="sm" variant="outline" onClick={onDelivered}>{t('Mark as delivered')}</Button></div>}
        </article>
    );
}

/** The Loyalty points card's body: earned or to earn on completion, the bonus, points used, given and taken back. */
export function LoyaltyCard({ loyalty: l, customerHref }: { loyalty: OrderLoyalty; customerHref: string | null }) {
    const { Link } = inertia;
    const rows: Array<[string, React.ReactNode]> = [];
    if (l.state === 'earned') rows.push([t('Earned'), <>{t(':count points', { count: formatNumber(l.earn) })} <span className="cm:font-normal cm:text-muted-foreground">({l.earn_value})</span></>]);
    if (l.state === 'pending') rows.push([t('Earns on completion'), <>{t(':count points', { count: formatNumber(l.earn) })} <span className="cm:font-normal cm:text-muted-foreground">({l.earn_value})</span></>]);
    if (l.bonus > 0) rows.push([t('First order bonus'), t(':count points', { count: formatNumber(l.bonus) })]);
    if (l.used > 0) rows.push([t('Paid with points'), <>{t(':count points', { count: formatNumber(l.used) })} <span className="cm:font-normal cm:text-muted-foreground">({l.used_value})</span></>]);
    if (l.returned > 0) rows.push([t('Given back'), t(':count points', { count: formatNumber(l.returned) })]);
    if (l.revoked > 0) rows.push([t('Taken back after refunds'), t(':count points', { count: formatNumber(l.revoked) })]);

    return (
        <div className="cm:grid cm:gap-3 cm:text-sm" data-loyalty={l.state}>
            {rows.length > 0 && (
                <dl className="cm:grid cm:gap-2">
                    {rows.map(([label, value]) => <div key={label} className="cm:grid cm:gap-0.5"><dt className="cm:text-xs cm:text-muted-foreground">{label}</dt><dd className="cm:font-medium cm:tabular-nums">{value}</dd></div>)}
                </dl>
            )}
            {l.state === 'pending' && <p className="cm:text-xs cm:text-muted-foreground">{t('Credited to the customer when the order is completed.')}</p>}
            {l.guest && l.state === 'none' && <p className="cm:text-xs cm:text-muted-foreground">{t('Guest orders don\'t earn points.')}</p>}
            {l.balance !== null && (
                <p className="cm:flex cm:flex-wrap cm:items-center cm:justify-between cm:gap-2 cm:border-t cm:pt-2">
                    <span>{t('Customer balance: :count points', { count: formatNumber(l.balance) })}</span>
                    {customerHref && <Link href={adminUrl(customerHref)} className="cm:text-xs cm:underline cm:underline-offset-4">{t('View customer')}</Link>}
                </p>
            )}
        </div>
    );
}

/** The card's folded summary: "858 points earned", "858 points on completion", or the points used. */
export function loyaltySummary(l: OrderLoyalty): string | undefined {
    if (l.state === 'earned') return t(':count points earned', { count: formatNumber(l.earn) });
    if (l.state === 'pending') return t(':count points on completion', { count: formatNumber(l.earn) });
    if (l.used > 0) return t(':count points used', { count: formatNumber(l.used) });

    return undefined;
}
