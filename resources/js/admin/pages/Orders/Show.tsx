import { React, adminUrl, inertia, panelLocale, t, ui, useBreadcrumbs } from '../../lib/sunrice';
import { api } from '../../lib/api';
import { AdminCard, CardFolds } from '../../components/Card';
import { PageHeader } from '../../components/PageHeader';
import { PaymentConfirmationDialog, ProofPreview } from '../../components/PaymentConfirmationDialog';
import { StatusBadge } from '../../components/StatusBadge';
import { useConfirm } from '../../components/ConfirmDialog';
import { useCommerceShared } from '../../lib/store';
import { ShipmentDialog, RefundDialog } from './dialogs';
import { LoyaltyCard, ShipmentsCard, loyaltySummary } from './cards';
import type { OrderItemRow, OrderPageProps, PinThumbnail } from './types';
import { formatDateTime } from '../../lib/dates';
import { orderBadges } from '../../lib/orderBadges';
import { orderLineBadges } from '../../lib/orderLine';

// In the store's zone with its name ("6 Dec 2026, 19:41 WIB"), not the device's.
const dateTime = (iso: string | null) => formatDateTime(iso);
const tone = (status: string) => ({
    completed: 'ok', paid: 'ok', shipped: 'ok', delivered: 'ok', accepted: 'ok',
    processing: 'info', quoted: 'info', partially_shipped: 'info', awaiting_confirmation: 'info', partially_refunded: 'info',
    pending: 'warning', requested: 'warning', on_hold: 'warning', unpaid: 'warning', unfulfilled: 'warning',
    cancelled: 'error', failed: 'error', refunded: 'error', declined: 'error', expired: 'error',
}[status] ?? 'neutral');
// Counts in the folded cards' summaries, grouped as the panel's language writes them ("1.200 items").
const count = (n: number) => new Intl.NumberFormat(panelLocale()).format(n);

export default function OrderShow(props: OrderPageProps) {
    const { order, transitions, can, panels } = props;
    const { Button, Textarea, Label, Checkbox, Input, Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle, DialogDescription,
        DropdownMenu, DropdownMenuTrigger, DropdownMenuContent, DropdownMenuItem } = ui;
    const { Link, router } = inertia;
    const useUnsavedChanges = (ui as unknown as { useUnsavedChanges: (dirty: boolean, save?: () => void) => void }).useUnsavedChanges;
    useCommerceShared();
    useBreadcrumbs([{ label: t('Shop'), href: adminUrl('commerce') }, { label: t('Orders'), href: adminUrl('commerce/orders') }, { label: order.number }]);
    const base = `commerce/orders/${order.id}`;
    const [transition, setTransition] = React.useState<{ to: string; label: string } | null>(null);
    const [reason, setReason] = React.useState('');
    const [paying, setPaying] = React.useState(false);
    const [shipping, setShipping] = React.useState(false);
    const [refunding, setRefunding] = React.useState(false);
    const note = inertia.useForm({ message: '', customer: false });
    const addNote = () => {
        if (note.processing || note.data.message.trim() === '') return;
        note.post(adminUrl(`${base}/notes`), { preserveScroll: true, onSuccess: () => note.reset() });
    };
    // Ctrl/Cmd+S adds an internal note; one the customer gets by email takes the button.
    useUnsavedChanges(note.data.message.trim() !== '', note.data.customer ? undefined : addNote);
    const paid = inertia.useForm({ reference: '', paid_at: '', account: '' });
    const registry = api.orderPanels();
    const [confirm, confirmDialog] = useConfirm();
    const quote = order.type === 'quote';
    const availableTransitions = transitions.filter((item) => item.permission && item.allowed);
    const units = order.items.reduce((sum, item) => sum + item.quantity, 0);
    const withPhotos = order.items.some((item) => item.image);

    // Who an email goes to, in the questions asked before sending one.
    const customer = [order.customer.name, order.customer.email && order.customer.name ? `(${order.customer.email})` : order.customer.email].filter(Boolean).join(' ') || t('the customer');
    const sure = (description: string, confirmLabel: string, destructive = false) => confirm({ title: t('Are you sure?'), description, confirmLabel, destructive });
    const post = (path: string, data: Record<string, string> = {}) => router.post(adminUrl(`${base}/${path}`), data, { preserveScroll: true });
    const changeDownload = async (d: { id: number; name: string }, action: 'resend' | 'extend' | 'reset' | 'revoke') => {
        if (action === 'resend' && !await sure(t('Email :customer the links to their downloads again?', { customer }), t('Resend'))) return;
        if (action === 'revoke' && !await sure(t('Take ":file" away from :customer? They can\'t download it anymore, until you choose "Reset count".', { file: d.name, customer }), t('Revoke'), true)) return;
        post(`downloads/${d.id}`, { action });
    };
    const go = (to: string, why?: string) => router.post(adminUrl(`${base}/transition`), { to, reason: why ?? null }, { preserveScroll: true, onFinish: () => setTransition(null) });

    return (
        <div className="cm:flex cm:min-w-0 cm:flex-col cm:gap-6">
            <PageHeader
                title={order.type === 'quote' ? t('Quote :number', { number: order.number }) : t('Order :number', { number: order.number })}
                description={<>{t('Placed :date', { date: dateTime(order.placed_at) })} · {order.channel_label ?? order.channel}{order.trashed ? ' · ' + t('in the trash') : ''}</>}
                back={{ href: adminUrl('commerce/orders'), label: t('Back to orders') }}
                actions={<>
                    {availableTransitions.length > 0 && (
                        <DropdownMenu>
                            <DropdownMenuTrigger asChild><Button type="button" variant="outline">{t('Change status')}</Button></DropdownMenuTrigger>
                            <DropdownMenuContent align="end">
                                {availableTransitions.map((item) => (
                                    <DropdownMenuItem key={item.to} variant={item.to === 'cancelled' ? 'destructive' : 'default'} onSelect={async () => {
                                        if (item.to === 'cancelled' || item.to === 'on_hold') {
                                            setReason('');
                                            setTransition(item);
                                        } else if (item.to !== 'completed' || await sure(t('Mark order :number as completed? :customer gets an email about it, unless that email is switched off.', { number: order.number, customer }), t('Mark completed'))) {
                                            go(item.to);
                                        }
                                    }}>
                                        {item.to === 'cancelled' ? t('Cancel order…') : item.to === 'on_hold' ? t('Put on hold…') : t('Mark :status', { status: item.label.toLowerCase() })}
                                    </DropdownMenuItem>
                                ))}
                            </DropdownMenuContent>
                        </DropdownMenu>
                    )}
                    {can.mark_paid && <Button variant="outline" onClick={() => setPaying(true)}>{t('Mark paid')}</Button>}
                    {can.pickup_ready && <Button variant="outline" onClick={async () => {
                        if (await sure(t('Mark order :number as ready for pickup? :customer gets an email about it, unless that email is switched off.', { number: order.number, customer }), t('Mark ready for pickup'))) post('pickup-ready');
                    }}>{t('Mark ready for pickup')}</Button>}
                    {can.picked_up && <Button variant="outline" onClick={async () => {
                        if (await confirm({ title: t('Mark everything left as picked up by the customer?'), confirmLabel: t('Mark picked up') })) router.post(adminUrl(`${base}/picked-up`), {}, { preserveScroll: true });
                    }}>{t('Mark picked up')}</Button>}
                    {can.add_shipment && !order.pickup && order.items.some((i) => i.unfulfilled > 0) && <Button variant="outline" onClick={() => setShipping(true)}>{t('Add shipment')}</Button>}
                </>}
                primary={can.respond_quote ? <Button asChild><Link href={adminUrl(`${base}/quote`)}>{order.status === 'quoted' ? t('Edit quote') : t('Send a quote')}</Link></Button> : undefined}
                menu={[
                    { label: t('Preview as customer'), href: order.storefront_url, external: true },
                    ...(can.edit_items ? [{ label: t('Edit items'), href: adminUrl(`${base}/edit`) }] : []),
                    ...(can.refund ? [{ label: t('Refund…'), onSelect: () => setRefunding(true) }] : []),
                    ...(can.send_link ? [{ label: t('Send payment link'), onSelect: async () => {
                        if (await sure(t('Email :customer the link to pay for order :number?', { customer, number: order.number }), t('Send payment link'))) post('payment-link');
                    } }] : []),
                    ...(can.delete && !order.trashed ? [{ label: t('Move to trash'), destructive: true, group: t('Delete'), onSelect: async () => {
                        if (await confirm({ title: quote ? t('Move this quote to the trash?') : t('Move this order to the trash?'), description: t('You can restore it from the trash.'), confirmLabel: t('Move to trash'), destructive: true })) router.delete(adminUrl(base));
                    } }] : []),
                    ...(can.delete && order.trashed ? [{ label: t('Restore'), group: t('Delete'), onSelect: () => router.post(adminUrl(`${base}/restore`)) }] : []),
                    ...(can.force_delete ? [{ label: t('Delete for good'), destructive: true, group: t('Delete'), onSelect: async () => {
                        if (await confirm({ title: quote ? t('Delete quote :number for good?', { number: order.number }) : t('Delete order :number for good?', { number: order.number }), description: t('This can\'t be undone.'), confirmLabel: t('Delete for good'), destructive: true })) router.delete(adminUrl(`${base}/force`));
                    } }] : []),
                ]}>
                <div className="cm:flex cm:flex-wrap cm:items-center cm:gap-1.5">
                    {/* One badge per distinct state: a refunded order whose payment is refunded too says it once. */}
                    {orderBadges(order).map((badge) => {
                        const kind = { status: t('Status'), payment: t('Payment'), fulfillment: t('Shipping') }[badge.kind];
                        return (
                            <span key={badge.kind} title={`${kind}: ${badge.label}`} data-badge={badge.kind} className="cm:inline-flex">
                                <span className="cm:sr-only">{kind}: </span>
                                <StatusBadge tone={tone(badge.status)}>{badge.label}</StatusBadge>
                            </span>
                        );
                    })}
                </div>
            </PageHeader>

            <CardFolds page="orders" initial={props.collapsed}>
            <div className="cm:grid cm:gap-6 cm:lg:grid-cols-[2fr_1fr]">
                <div className="cm:grid cm:content-start cm:gap-6">
                    <AdminCard id="items" collapsible title={t('Items')} summary={`${units === 1 ? t('1 item') : t(':count items', { count: count(units) })} · ${order.totals.total}`} contentClassName="cm:grid cm:grid-cols-[minmax(0,1fr)] cm:gap-5">
                        <ul className="cm:divide-y cm:divide-border">
                            {order.items.map((item) => <ItemRow key={item.id} item={item} withPhotos={withPhotos} shipped={order.fulfillment_status !== 'not_required'} />)}
                        </ul>
                        <dl className="cm:grid cm:w-full cm:grid-cols-[minmax(0,1fr)_auto] cm:gap-x-6 cm:gap-y-2 cm:justify-self-end cm:border-t cm:pt-4 cm:text-sm cm:sm:max-w-md">
                            <Row label={t('Subtotal')} value={order.totals.subtotal} />
                            {order.adjustments.filter((a) => a.kind !== 'tax').map((a, i) => <Row key={i} label={`${a.label}${a.code ? ` (${a.code})` : ''}`} value={a.amount} muted />)}
                            {order.totals.shipping !== null && <Row label={`${t('Shipping')}${order.shipping_method?.label ? ` · ${order.shipping_method.label}` : ''}`} value={order.totals.shipping} />}
                            {order.adjustments.filter((a) => a.kind === 'tax').map((a, i) => <Row key={`t${i}`} label={`${a.label}${a.included ? ' ' + t('(included)') : ''}`} value={a.amount} muted />)}
                            <Row label={t('Total')} value={order.totals.total} strong />
                            {order.type === 'order' && <Row label={t('Paid')} value={order.totals.paid} muted />}
                            {order.totals.refunded && <Row label={t('Refunded')} value={`−${order.totals.refunded}`} muted />}
                            {order.totals.deposit && <Row label={t('Deposit asked')} value={order.totals.deposit} muted />}
                            {order.totals.balance && <Row label={order.totals.balance_due_at ? t('Balance, due :date', { date: dateTime(order.totals.balance_due_at) }) : t('Balance')} value={order.totals.balance} />}
                        </dl>
                    </AdminCard>

                    {(order.payments.length > 0 || order.confirmations.length > 0) && (
                        <AdminCard id="payments" collapsible title={t('Payments')} summary={order.payment_label} contentClassName="cm:grid cm:gap-2 cm:text-sm">
                                {order.payments.map((p) => (
                                    <div key={p.id} className="cm:flex cm:flex-wrap cm:items-center cm:justify-between cm:gap-2 cm:rounded-md cm:border cm:p-3">
                                        <div><p className="cm:font-medium">{p.method} · {p.amount}</p>
                                            <p className="cm:text-xs cm:text-muted-foreground">{p.reference && <>{t('Ref :reference', { reference: p.reference })} · </>}{p.paid_at ? t('Paid :date', { date: dateTime(p.paid_at) }) : p.expires_at ? t('Due :date', { date: dateTime(p.expires_at) }) : ''}{p.refunded && ' · ' + t('refunded :amount', { amount: p.refunded })}</p></div>
                                        <StatusBadge tone={tone(p.status)}>{p.status.replace(/_/g, ' ')}</StatusBadge>
                                    </div>
                                ))}
                                {order.confirmations.map((c) => (
                                    <div key={c.id} className="cm:flex cm:flex-wrap cm:items-center cm:justify-between cm:gap-3 cm:rounded-md cm:border cm:border-dashed cm:p-3" data-confirmation={c.id}>
                                        <span className="cm:flex cm:min-w-0 cm:items-center cm:gap-3">
                                            {c.proof_url && !c.proof_is_pdf && <ProofPreview url={c.proof_url} pdf={false} compact alt={t('Transfer proof for :number', { number: order.number })} />}
                                            <span className="cm:grid cm:min-w-0 cm:gap-1">
                                                <span>{t('Confirmation from :sender', { sender: c.sender_name + (c.sender_bank ? ` (${c.sender_bank})` : '') })} · {c.amount}</span>
                                                {c.proof_url && c.proof_is_pdf && <ProofPreview url={c.proof_url} pdf alt={t('Transfer proof for :number', { number: order.number })} />}
                                                {!c.proof_url && <span className="cm:text-xs cm:text-muted-foreground">{t('No proof attached.')}</span>}
                                            </span>
                                        </span>
                                        <span className="cm:flex cm:items-center cm:gap-2">
                                            <StatusBadge tone={c.status === 'approved' ? 'ok' : c.status === 'rejected' ? 'error' : 'warning'}>{c.status}</StatusBadge>
                                            {c.review && <PaymentConfirmationDialog confirmation={c.review} />}
                                        </span>
                                    </div>
                                ))}
                        </AdminCard>
                    )}

                    {order.shipping_progress !== null && !order.pickup && order.type === 'order' && (order.shipments.length > 0 || can.add_shipment) && (
                        <AdminCard id="shipments" collapsible title={t('Shipments')} summary={`${order.shipments.length === 1 ? t('1 shipment') : t(':count shipments', { count: count(order.shipments.length) })} · ${order.fulfillment_label}`}>
                            <ShipmentsCard order={order} canManage={can.shipments} canAdd={can.add_shipment} onAdd={() => setShipping(true)} />
                        </AdminCard>
                    )}
                    {order.pickup && order.shipments.length > 0 && (
                        <AdminCard id="shipments" collapsible title={t('Pickups')} summary={order.fulfillment_label}>
                            <ShipmentsCard order={order} canManage={false} canAdd={false} onAdd={() => setShipping(true)} />
                        </AdminCard>
                    )}

                    {order.downloads.length > 0 && (
                        <AdminCard id="downloads" collapsible title={t('Downloads')} contentClassName="cm:grid cm:gap-2 cm:text-sm">
                                {order.downloads.map((d) => (
                                    <div key={d.id} className="cm:flex cm:flex-wrap cm:items-center cm:justify-between cm:gap-2 cm:rounded-md cm:border cm:p-3">
                                        <span><span className="cm:font-medium">{d.name}</span> · {t(':count downloaded', { count: d.count })}{d.remaining !== null ? ' · ' + t(':count left', { count: d.remaining }) : ''}{d.expires_at ? ' · ' + t('until :date', { date: dateTime(d.expires_at) }) : ''}</span>
                                        <span className="cm:flex cm:items-center cm:gap-1">
                                            <StatusBadge tone={d.state === 'active' ? 'ok' : 'warning'}>{d.state.replace('_', ' ')}</StatusBadge>
                                            {can.edit && (['resend', 'extend', 'reset', 'revoke'] as const).map((action) => (
                                                <Button key={action} size="sm" variant="ghost" onClick={() => changeDownload(d, action)}>
                                                    {{ resend: t('Resend'), extend: t('+7 days'), reset: t('Reset count'), revoke: t('Revoke') }[action]}
                                                </Button>
                                            ))}
                                        </span>
                                    </div>
                                ))}
                        </AdminCard>
                    )}

                    {order.refunds.length > 0 && (
                        <AdminCard id="refunds" collapsible title={t('Refunds')} summary={order.totals.refunded ?? undefined} contentClassName="cm:grid cm:gap-2 cm:text-sm">
                                {order.refunds.map((r) => (
                                    <div key={r.id} className="cm:grid cm:gap-1">
                                        <p className="cm:flex cm:flex-wrap cm:items-center cm:gap-1">
                                            <span>{r.amount} · {dateTime(r.created_at)}{r.reason ? ` · ${r.reason}` : ''}{r.restock ? ' · ' + t('restocked') : ''}</span>
                                            {r.status === 'pending' && <StatusBadge tone="warning">{r.stale ? t('Not confirmed') : t('Waiting for the provider')}</StatusBadge>}
                                            {r.status === 'failed' && <StatusBadge tone="error">{t('Not made')}</StatusBadge>}
                                        </p>
                                        {r.status === 'pending' && r.stale && (
                                            <div className="cm:grid cm:gap-1 cm:text-muted-foreground">
                                                <p>{t('The payment provider\'s answer was never recorded. Check the refund in the provider\'s dashboard, then record what happened.')}</p>
                                                {can.refund && (
                                                    <span className="cm:flex cm:gap-2">
                                                        <Button size="sm" variant="outline" onClick={() => router.post(adminUrl(`${base}/refunds/${r.id}/settle`), { refunded: true }, { preserveScroll: true })}>{t('It went through')}</Button>
                                                        <Button size="sm" variant="ghost" onClick={() => router.post(adminUrl(`${base}/refunds/${r.id}/settle`), { refunded: false }, { preserveScroll: true })}>{t('It didn\'t')}</Button>
                                                    </span>
                                                )}
                                            </div>
                                        )}
                                    </div>
                                ))}
                        </AdminCard>
                    )}

                    {panels.map((panel) => {
                        const Panel = registry[panel.key];
                        return Panel ? (
                            <AdminCard key={panel.key} id={`panel-${panel.key.replace(/[^A-Za-z0-9_-]/g, '-')}`} collapsible title={panel.label}><Panel order={order} data={panel.data} /></AdminCard>
                        ) : null;
                    })}

                    <AdminCard id="timeline" collapsible title={t('Timeline')} summary={order.timeline.length === 1 ? t('1 event') : t(':count events', { count: count(order.timeline.length) })} contentClassName="cm:grid cm:gap-4">
                            {can.edit && (
                                <form className="cm:grid cm:gap-2" onSubmit={(e) => { e.preventDefault(); addNote(); }}>
                                    <Label htmlFor="o-note" className="cm:sr-only">{t('Note')}</Label>
                                    <Textarea id="o-note" placeholder={t('Add a note…')} value={note.data.message} onChange={(e: React.ChangeEvent<HTMLTextAreaElement>) => note.setData('message', e.target.value)} />
                                    <div className="cm:flex cm:items-center cm:justify-between cm:gap-2">
                                        <label className="cm:flex cm:items-center cm:gap-2 cm:text-sm"><Checkbox checked={note.data.customer} onCheckedChange={(v: boolean) => note.setData('customer', v === true)} /> {t('Send to the customer')}</label>
                                        <Button size="sm" type="submit" disabled={note.processing || note.data.message.trim() === ''}>{note.data.customer ? t('Send note') : t('Add note')}</Button>
                                    </div>
                                </form>
                            )}
                            <ol className="cm:grid cm:gap-3 cm:text-sm">
                                {order.timeline.map((e) => (
                                    <li key={e.id} className="cm:grid cm:gap-0.5 cm:border-l-2 cm:pl-3" style={{ borderColor: e.visibility === 'customer' ? 'var(--color-primary, currentColor)' : undefined }}>
                                        <span className="cm:whitespace-pre-line">{e.message}</span>
                                        <span className="cm:text-xs cm:text-muted-foreground">{dateTime(e.created_at)} · {e.actor ?? e.source}{e.visibility === 'customer' ? ' · ' + t('to the customer') : ''}</span>
                                    </li>
                                ))}
                            </ol>
                    </AdminCard>
                </div>

                <div className="cm:grid cm:content-start cm:gap-6">
                    <AdminCard id="customer" collapsible title={t('Customer')} summary={order.customer.name ?? order.customer.email ?? undefined} contentClassName="cm:grid cm:gap-1 cm:text-sm">
                            <p className="cm:font-medium">{order.customer.href ? <Link href={adminUrl(order.customer.href)} className="cm:hover:underline">{order.customer.name ?? order.customer.email}</Link> : (order.customer.name ?? order.customer.email)}</p>
                            {order.customer.email && <a href={`mailto:${order.customer.email}`} className="cm:text-muted-foreground cm:hover:underline">{order.customer.email}</a>}
                            {order.customer.phone && <a href={`https://wa.me/${order.customer.phone.replace(/\D/g, '')}`} target="_blank" rel="noreferrer" className="cm:text-muted-foreground cm:hover:underline">{order.customer.phone}</a>}
                            {order.customer.guest && <p className="cm:text-xs cm:text-muted-foreground">{t('No account yet: the order joins theirs when they sign in with this email')}</p>}
                    </AdminCard>
                    <AdminCard id="addresses" collapsible title={t('Addresses')} summary={order.pickup ? t('Pickup') : order.shipping_address?.city ?? undefined}
                        actions={can.edit_addresses ? <Button size="sm" variant="ghost" asChild><Link href={adminUrl(`${base}/addresses`)}>{t('Edit')}</Link></Button> : undefined}
                        contentClassName="cm:grid cm:gap-3 cm:text-sm">
                            {order.pickup && <div><p className="cm:mb-1 cm:text-xs cm:font-medium cm:uppercase cm:tracking-wide cm:text-muted-foreground">{t('Pickup')}</p><p>{order.pickup.name}<br />{order.pickup.address}</p>{order.pickup.ready_at && <p className="cm:text-muted-foreground">{t('Ready for pickup since :date', { date: dateTime(order.pickup.ready_at) })}</p>}</div>}
                            {order.shipping_address_text && <div><p className="cm:mb-1 cm:text-xs cm:font-medium cm:uppercase cm:tracking-wide cm:text-muted-foreground">{t('Shipping')}</p><p className="cm:whitespace-pre-line">{order.shipping_address_text}</p>{order.shipping_pin?.thumbnail && <PinMap thumbnail={order.shipping_pin.thumbnail} label={t('Delivery pin')} />}{order.shipping_pin && <p className="cm:mt-1"><a className="cm:inline-flex cm:min-h-8 cm:items-center cm:gap-1 cm:underline cm:underline-offset-4" href={order.shipping_pin.url} target="_blank" rel="noopener noreferrer">{t('Open in Google Maps')}</a>{order.shipping_pin.source && <span className="cm:ml-2 cm:text-xs cm:text-muted-foreground">{order.shipping_pin.source === 'gps' ? t('Pin from the customer\'s location') : order.shipping_pin.source === 'geocoded' ? t('Pin from the address, confirmed by the customer') : t('Pin placed by the customer')}</span>}</p>}</div>}
                            {order.billing_address_text && order.billing_address_text !== order.shipping_address_text && <div><p className="cm:mb-1 cm:text-xs cm:font-medium cm:uppercase cm:tracking-wide cm:text-muted-foreground">{t('Billing')}</p><p className="cm:whitespace-pre-line">{order.billing_address_text}</p></div>}
                            {order.dropship && <div><p className="cm:mb-1 cm:text-xs cm:font-medium cm:uppercase cm:tracking-wide cm:text-muted-foreground">{t('Dropshipper')}</p><p>{order.dropship.name} · {order.dropship.phone}</p></div>}
                            {!order.shipping_address_text && !order.billing_address_text && !order.pickup && <p className="cm:text-muted-foreground">{t('No address.')}</p>}
                    </AdminCard>
                    {(order.customer_note || (order.fields && Object.keys(order.fields).length > 0)) && (
                        <AdminCard id="from-customer" collapsible title={t('From the customer')} contentClassName="cm:grid cm:gap-2 cm:text-sm">
                                {order.customer_note && <p className="cm:whitespace-pre-line">{order.customer_note}</p>}
                                {order.fields && Object.entries(order.fields).map(([k, v]) => <p key={k}><span className="cm:text-muted-foreground">{k.replace(/_/g, ' ')}:</span> {String(v ?? '')}</p>)}
                        </AdminCard>
                    )}
                    <AdminCard id="details" collapsible title={t('Details')} summary={order.payment_method_title ?? undefined} contentClassName="cm:grid cm:gap-1 cm:text-sm">
                            {order.payment_method_title && <p>{t('Payment: :method', { method: order.payment_method_title })}</p>}
                            {order.expires_at && order.payment_status === 'unpaid' && <p>{t('Pay before :date', { date: dateTime(order.expires_at) })}</p>}
                            {order.paid_at && <p>{t('Paid :date', { date: dateTime(order.paid_at) })}</p>}
                            {order.completed_at && <p>{t('Completed :date', { date: dateTime(order.completed_at) })}</p>}
                            {order.cancelled_at && <p>{t('Cancelled :date', { date: dateTime(order.cancelled_at) })}{order.cancel_reason ? ` — ${order.cancel_reason}` : ''}</p>}
                            {order.quote_valid_until && <p>{t('Quote valid until :date', { date: dateTime(order.quote_valid_until) })}</p>}
                            {order.documents.length > 0 && (
                                <div className="cm:mt-2 cm:flex cm:flex-wrap cm:gap-2">
                                    {order.documents.map((d) => <Button key={d.type} size="sm" variant="outline" asChild><a href={d.url} target="_blank" rel="noreferrer">{d.label}{d.number ? ` ${d.number}` : ''}</a></Button>)}
                                </div>
                            )}
                    </AdminCard>
                    {order.loyalty && (
                        <AdminCard id="loyalty" collapsible title={t('Loyalty points')} summary={loyaltySummary(order.loyalty)}>
                            <LoyaltyCard loyalty={order.loyalty} customerHref={order.customer.href} />
                        </AdminCard>
                    )}
                </div>
            </div>
            </CardFolds>

            <Dialog open={transition !== null} onOpenChange={(open: boolean) => !open && setTransition(null)}>
                <DialogContent>
                    <DialogHeader><DialogTitle>{transition?.to === 'cancelled' ? t('Cancel this order?') : t('Put this order on hold?')}</DialogTitle>
                        <DialogDescription>{transition?.to === 'cancelled' ? t('Stock, flash sale quantities and voucher uses are given back.') : t('It can go back to its status later.')}</DialogDescription></DialogHeader>
                    <div className="cm:grid cm:gap-1"><Label htmlFor="o-reason">{t('Reason (on the timeline)')}</Label><Input id="o-reason" value={reason} onChange={(e: React.ChangeEvent<HTMLInputElement>) => setReason(e.target.value)} /></div>
                    <DialogFooter><Button variant="outline" onClick={() => setTransition(null)}>{t('Back')}</Button><Button onClick={() => transition && go(transition.to, reason)}>{t('Confirm')}</Button></DialogFooter>
                </DialogContent>
            </Dialog>

            <Dialog open={paying} onOpenChange={setPaying}>
                <DialogContent>
                    <DialogHeader><DialogTitle>{t('Mark as paid')}</DialogTitle><DialogDescription>{t('Record a payment you received outside the store (:amount).', { amount: order.totals.total })}</DialogDescription></DialogHeader>
                    <form className="cm:grid cm:gap-3" onSubmit={(e) => { e.preventDefault(); paid.post(adminUrl(`${base}/mark-paid`), { preserveScroll: true, onSuccess: () => setPaying(false) }); }}>
                        <div className="cm:grid cm:gap-1"><Label htmlFor="p-ref">{t('Reference')}</Label><Input id="p-ref" value={paid.data.reference} onChange={(e: React.ChangeEvent<HTMLInputElement>) => paid.setData('reference', e.target.value)} /></div>
                        <div className="cm:grid cm:gap-1"><Label htmlFor="p-date">{t('Paid on')}</Label><Input id="p-date" type="datetime-local" value={paid.data.paid_at} onChange={(e: React.ChangeEvent<HTMLInputElement>) => paid.setData('paid_at', e.target.value)} /></div>
                        <div className="cm:grid cm:gap-1"><Label htmlFor="p-acc">{t('Into account')}</Label><Input id="p-acc" value={paid.data.account} onChange={(e: React.ChangeEvent<HTMLInputElement>) => paid.setData('account', e.target.value)} /></div>
                        <DialogFooter><Button type="submit" disabled={paid.processing}>{t('Record payment')}</Button></DialogFooter>
                    </form>
                </DialogContent>
            </Dialog>

            {shipping && <ShipmentDialog order={order} couriers={props.couriers} onClose={() => setShipping(false)} />}
            {refunding && <RefundDialog order={order} onClose={() => setRefunding(false)} />}
            {confirmDialog}
        </div>
    );
}

/** A totals row: label and amount in the two columns of the totals grid; Total gets a rule above it. */
function Row({ label, value, muted, strong }: { label: string; value: string; muted?: boolean; strong?: boolean }) {
    const tone = strong ? 'cm:text-base cm:font-semibold' : muted ? 'cm:text-muted-foreground' : '';

    return (
        <>
            {strong && <div aria-hidden="true" className="cm:col-span-2 cm:my-1 cm:border-t" />}
            <dt className={`cm:min-w-0 ${tone}`}>{label}</dt>
            <dd className={`cm:text-right cm:tabular-nums cm:whitespace-nowrap ${tone}`}>{value}</dd>
        </>
    );
}

/**
 * One order line, named as everywhere else (Cart\LineSummary): the name, then on their own small
 * muted lines the variant, the line's details (a gift card's recipient and message, a
 * personalisation), a set's pieces and the SKU, then small badges: where a price other than the
 * regular one came from (flash sale, bulk price, set by staff…), how much of the line has shipped
 * and how much was refunded. On the right "qty × unit price" (the regular price struck through
 * and "Save …" when it was on sale), then the line amount last: quantity × unit price, so the lines
 * add up to the Subtotal. The order's vouchers and points are not split into the lines; the totals
 * list them. A line that shares product and variant with another (a flash allowance split) carries
 * its twin label, as in Add shipment.
 */
function ItemRow({ item, withPhotos, shipped }: { item: OrderItemRow; withPhotos: boolean; shipped: boolean }) {
    const { Link } = inertia;
    const badges = orderLineBadges(item, shipped);
    const priceLabel = badges.priceSource;
    const shipping = badges.shipping && { tone: badges.shipping.tone, label: badges.shipping.state === 'none' ? t('Not shipped') : t('Shipped :done/:total', { done: badges.shipping.done, total: badges.shipping.total }) };
    const twinIsDetails = item.twin_label !== null && item.twin_label === item.details.join(', ');
    const hasBadges = priceLabel !== null || shipping !== null || item.refunded_quantity > 0;

    return (
        <li className="cm:flex cm:gap-3 cm:py-4 cm:first:pt-0 cm:last:pb-0" data-line={item.id}>
            {withPhotos && (
                <span className="cm:size-12 cm:shrink-0 cm:overflow-hidden cm:rounded-md cm:border cm:bg-muted">
                    {item.image && <img src={item.image} alt="" width={48} height={48} loading="lazy" decoding="async" className="cm:size-full cm:object-cover" />}
                </span>
            )}
            <div className="cm:grid cm:min-w-0 cm:flex-1 cm:gap-x-6 cm:gap-y-2 cm:sm:grid-cols-[minmax(0,1fr)_auto]">
                <div className="cm:grid cm:min-w-0 cm:content-start cm:gap-1">
                    <p className="cm:flex cm:flex-wrap cm:items-center cm:gap-x-2 cm:gap-y-1 cm:font-medium cm:leading-snug">
                        {item.product_href ? <Link href={adminUrl(item.product_href)} className="cm:hover:underline">{item.name}</Link> : <span>{item.name}</span>}
                        {item.twin_label && !twinIsDetails && <span className="cm:rounded-full cm:border cm:px-2 cm:py-px cm:text-xs cm:font-normal cm:text-muted-foreground">{item.twin_label}</span>}
                    </p>
                    {item.variant_title && <p className="cm:text-[13px] cm:leading-snug cm:text-muted-foreground">{item.variant_title}</p>}
                    {item.details.map((detail) => <p key={detail} className="cm:text-[13px] cm:leading-snug cm:text-muted-foreground cm:[overflow-wrap:anywhere]">{detail}</p>)}
                    {item.components.length > 0 && (
                        <ul className="cm:grid cm:gap-0.5 cm:text-[13px] cm:leading-snug cm:text-muted-foreground" aria-label={t('In this set')}>
                            {item.components.map((c, i) => <li key={i} className="cm:flex cm:gap-1.5"><span className="cm:tabular-nums">{c.quantity}×</span><span className="cm:min-w-0">{c.piece}</span></li>)}
                        </ul>
                    )}
                    {item.sku && <p className="cm:text-xs cm:leading-snug cm:text-muted-foreground cm:[overflow-wrap:anywhere]" data-line-sku>{t('SKU :sku', { sku: item.sku })}</p>}
                    {hasBadges && (
                        <p className="cm:flex cm:flex-wrap cm:gap-1.5 cm:pt-1" data-line-badges>
                            {priceLabel && <span className="cm:rounded-full cm:border cm:px-2 cm:py-px cm:text-xs cm:text-muted-foreground" data-line-price-source>{priceLabel}</span>}
                            {shipping && <span data-line-shipping><StatusBadge tone={shipping.tone}>{shipping.label}</StatusBadge></span>}
                            {item.refunded_quantity > 0 && <span data-line-refunded><StatusBadge tone="error">{t('Refunded :count', { count: item.refunded_quantity })}</StatusBadge></span>}
                        </p>
                    )}
                </div>
                <div className="cm:flex cm:flex-wrap cm:items-end cm:justify-between cm:gap-x-3 cm:gap-y-1 cm:sm:flex-nowrap cm:sm:flex-col cm:sm:items-end cm:sm:justify-start cm:sm:gap-0.5">
                    <p className="cm:grid cm:gap-0.5 cm:text-xs cm:text-muted-foreground cm:tabular-nums cm:sm:justify-items-end" data-line-price>
                        <span className="cm:flex cm:flex-wrap cm:gap-x-1 cm:sm:justify-end">
                            <span className="cm:whitespace-nowrap">{item.quantity} ×</span>
                            {item.regular_unit_price && <del className="cm:whitespace-nowrap" aria-label={t('Regular price')}>{item.regular_unit_price}</del>}
                            <span className="cm:whitespace-nowrap">{item.unit_price_formatted}</span>
                        </span>
                        {item.saving && <span className="cm:whitespace-nowrap cm:text-emerald-700 cm:dark:text-emerald-400" data-line-saving>{t('Save :amount', { amount: item.saving })}</span>}
                    </p>
                    <p className="cm:ml-auto cm:font-medium cm:tabular-nums cm:whitespace-nowrap cm:sm:pt-1" data-line-amount>{item.subtotal}</p>
                </div>
            </div>
        </li>
    );
}

/** The customer's delivery pin as a small static map (tiles around the point, the marker in the middle). */
function PinMap({ thumbnail, label }: { thumbnail: PinThumbnail; label: string }) {
    return (
        <a href={thumbnail.url} target="_blank" rel="noopener noreferrer" aria-label={label} className="cm:relative cm:mt-2 cm:block cm:h-[120px] cm:overflow-hidden cm:rounded-md cm:border cm:bg-muted">
            <span className="cm:absolute cm:block" style={{ left: `calc(50% - ${thumbnail.offset_x}px)`, top: `calc(50% - ${thumbnail.offset_y}px)`, width: 768, height: 512 }}>
                {thumbnail.tiles.map((tile) => <img key={tile.url} src={tile.url} alt="" width={256} height={256} loading="lazy" decoding="async" referrerPolicy="strict-origin-when-cross-origin" className="cm:absolute cm:max-w-none" style={{ left: tile.left, top: tile.top, width: 256, height: 256 }} />)}
            </span>
            <svg viewBox="0 0 24 24" width="30" height="30" aria-hidden="true" className="cm:absolute cm:text-red-600" style={{ left: 'calc(50% - 15px)', top: 'calc(50% - 28px)' }}><path fill="currentColor" stroke="#fff" strokeWidth="1.5" d="M12 2a7 7 0 0 0-7 7c0 5.2 7 13 7 13s7-7.8 7-13a7 7 0 0 0-7-7Zm0 9.5A2.5 2.5 0 1 1 12 6.5a2.5 2.5 0 0 1 0 5Z" /></svg>
            {thumbnail.attribution && <small className="cm:absolute cm:right-0 cm:bottom-0 cm:bg-white/80 cm:px-1 cm:text-[10px] cm:text-neutral-700">{thumbnail.attribution}</small>}
        </a>
    );
}
