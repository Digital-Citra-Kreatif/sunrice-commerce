import { React, adminUrl, inertia, ui, t } from '../../lib/sunrice';
import { MoneyInput } from '../../components/MoneyInput';
import type { OrderData, OrderItemRow } from './types';
import { piecesText, quantityProblem, quantityValue, shipmentPayload, shippable, unitsLeft } from '../../lib/shipments';

/**
 * Add a shipment: courier preset or free text, service, tracking. By default the parcel holds
 * everything left to ship (the server counts it); "Ship only some items" opens the lines for a
 * partial parcel. Lines of the same product carry a label, sets list their pieces.
 *
 * The lines are read once, when the dialog opens: saving reloads the order while the dialog is still
 * mounted, and a line the parcel finished drops out of `order.items` — the form's rows must keep
 * matching the lines they were made from (0.6.141: reading them again blanked the page).
 */
export function ShipmentDialog({ order, couriers, onClose }: { order: OrderData; couriers: Array<{ key: string; name: string }>; onClose: () => void }) {
    const { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle, Button, Input, Label } = ui;
    const [items] = React.useState(() => shippable(order.items));
    const left = unitsLeft(items);
    // One line left (however many units): nothing to choose, the parcel takes it all.
    const canChoose = items.length > 1;
    const listId = React.useId();
    const defaults = () => items.map((i) => ({ order_item_id: i.id, quantity: String(i.unfulfilled) }));
    const form = inertia.useForm({
        courier: couriers[0]?.key ?? '', courier_name: '', service: '', tracking_number: '', cost: null as number | null,
        all: true, rows: defaults(),
    });
    const [checked, setChecked] = React.useState(false);
    const errors = form.errors as Record<string, string>;
    const selectClass = 'cm:h-9 cm:rounded-md cm:border cm:border-border cm:bg-background cm:px-3 cm:text-sm';
    const problems = form.data.rows.map((row, index) => quantityProblem(row.quantity, items[index]?.unfulfilled ?? 0));
    const nothing = !form.data.all && form.data.rows.every((row) => (quantityValue(row.quantity) ?? 0) === 0);
    const rowError = (index: number): string | null => {
        const problem = problems[index];
        if (problem === 'whole') return t('Enter a whole number.');
        if (problem === 'max') return t('Only :count left to ship.', { count: items[index].unfulfilled });

        return errors[`items.${index}.quantity`] ?? null;
    };
    const setAll = (all: boolean) => {
        setChecked(false);
        form.clearErrors();
        form.setData({ ...form.data, all, rows: defaults() });
    };
    const submit = (e: React.FormEvent) => {
        e.preventDefault();
        setChecked(true);
        if (!form.data.all && (nothing || problems.some((p) => p !== null))) {
            return;
        }
        form.transform((data: typeof form.data) => {
            const { rows, all, ...details } = data;

            return { ...details, ...shipmentPayload(all, rows) };
        });
        form.post(adminUrl(`commerce/orders/${order.id}/shipments`), { preserveScroll: true, onSuccess: onClose });
    };
    const title = (item: OrderItemRow) => `${item.name}${item.variant_title ? ` · ${item.variant_title}` : ''}`;
    const note = (item: OrderItemRow) => (
        <>
            {item.twin_label && <span className="cm:block cm:text-xs cm:text-muted-foreground">{item.twin_label}</span>}
            {item.components.length > 0 && <span className="cm:block cm:text-xs cm:text-muted-foreground">{piecesText(item)}</span>}
        </>
    );
    const only = items.length === 1 ? items[0] : null;

    return (
        <Dialog open onOpenChange={(open: boolean) => !open && onClose()}>
            <DialogContent className="cm:max-h-[90dvh] cm:overflow-y-auto cm:sm:max-w-lg">
                <DialogHeader><DialogTitle>{t('Add a shipment')}</DialogTitle></DialogHeader>
                <form className="cm:grid cm:gap-3" onSubmit={submit} noValidate>
                    <div className="cm:grid cm:gap-1"><Label htmlFor="s-courier">{t('Courier')}</Label>
                        <select id="s-courier" className={selectClass} value={form.data.courier} onChange={(e) => form.setData('courier', e.target.value)}>
                            {couriers.map((c) => <option key={c.key} value={c.key}>{c.name}</option>)}
                            <option value="">{t('Other…')}</option>
                        </select>
                    </div>
                    {form.data.courier === '' && <div className="cm:grid cm:gap-1"><Label htmlFor="s-name">{t('Courier name')}</Label><Input id="s-name" value={form.data.courier_name} onChange={(e: React.ChangeEvent<HTMLInputElement>) => form.setData('courier_name', e.target.value)} />
                        {errors.courier_name && <p className="cm:text-sm cm:text-destructive">{errors.courier_name}</p>}</div>}
                    <div className="cm:grid cm:gap-1"><Label htmlFor="s-service">{t('Service')}</Label><Input id="s-service" placeholder={t('REG, YES…')} value={form.data.service} onChange={(e: React.ChangeEvent<HTMLInputElement>) => form.setData('service', e.target.value)} /></div>
                    <div className="cm:grid cm:gap-1"><Label htmlFor="s-tracking">{t('Tracking number')}</Label><Input id="s-tracking" value={form.data.tracking_number} onChange={(e: React.ChangeEvent<HTMLInputElement>) => form.setData('tracking_number', e.target.value)} /></div>
                    <div className="cm:grid cm:gap-1"><Label htmlFor="s-cost">{t('Shipping cost (optional)')}</Label>
                        <MoneyInput id="s-cost" value={form.data.cost} onChange={(v: number | null) => form.setData('cost', v)} invalid={!!errors.cost} />
                        {errors.cost ? <p className="cm:text-sm cm:text-destructive">{errors.cost}</p> : <p className="cm:text-xs cm:text-muted-foreground">{t('What the courier charged for this parcel, for your records.')}</p>}</div>
                    <div role="group" aria-labelledby={`${listId}-label`} className="cm:grid cm:gap-2">
                        <div className="cm:flex cm:flex-wrap cm:items-center cm:justify-between cm:gap-x-3">
                            <span id={`${listId}-label`} className="cm:text-sm cm:font-medium">{t('In this parcel')}</span>
                            {canChoose && (
                                <button type="button" aria-expanded={!form.data.all} aria-controls={listId} onClick={() => setAll(!form.data.all)}
                                    className="cm:group cm:inline-flex cm:min-h-8 cm:items-center cm:gap-1 cm:rounded-sm cm:text-sm cm:font-medium cm:text-primary cm:underline cm:decoration-1 cm:underline-offset-4 cm:hover:decoration-2 cm:focus-visible:outline-none cm:focus-visible:ring-2 cm:focus-visible:ring-ring cm:focus-visible:ring-offset-2 cm:focus-visible:ring-offset-background">
                                    {form.data.all ? t('Ship only some items') : t('Ship all remaining items')}
                                    <svg aria-hidden="true" viewBox="0 0 24 24" className="cm:size-4 cm:shrink-0 cm:transition-transform cm:group-aria-expanded:rotate-180 cm:motion-reduce:transition-none" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round"><path d="m6 9 6 6 6-6" /></svg>
                                </button>
                            )}
                        </div>
                        {form.data.all && (
                            <div className="cm:flex cm:items-start cm:gap-2 cm:rounded-md cm:border cm:border-border cm:bg-muted/40 cm:p-3 cm:text-sm">
                                <svg aria-hidden="true" viewBox="0 0 24 24" className="cm:mt-0.5 cm:size-4 cm:shrink-0 cm:text-primary" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M20 6 9 17l-5-5" /></svg>
                                {only ? (
                                    <span className="cm:min-w-0">{title(only)} × {only.unfulfilled}{note(only)}</span>
                                ) : (
                                    <span>{t('Ship all remaining items (:count)', { count: left })}</span>
                                )}
                            </div>
                        )}
                        <ul id={listId} hidden={form.data.all} className="cm:grid cm:gap-3">
                            {items.map((item, index) => {
                                const error = form.data.all ? null : rowError(index);
                                const inputId = `${listId}-q${item.id}`;

                                return (
                                    <li key={item.id} className="cm:flex cm:items-start cm:justify-between cm:gap-3 cm:text-sm">
                                        <div className="cm:min-w-0">
                                            <label htmlFor={inputId}>{title(item)} <span className="cm:text-muted-foreground">{t('(:count left)', { count: item.unfulfilled })}</span></label>
                                            {note(item)}
                                            {error && <p id={`${inputId}-error`} className="cm:text-xs cm:text-destructive">{error}</p>}
                                        </div>
                                        <Input id={inputId} type="number" inputMode="numeric" min={0} max={item.unfulfilled} step={1} className="cm:w-20 cm:shrink-0"
                                            value={form.data.rows[index].quantity} aria-invalid={error ? true : undefined} aria-describedby={error ? `${inputId}-error` : undefined}
                                            onChange={(e: React.ChangeEvent<HTMLInputElement>) => form.setData('rows', form.data.rows.map((row, i) => (i === index ? { ...row, quantity: e.target.value } : row)))} />
                                    </li>
                                );
                            })}
                        </ul>
                        {checked && nothing && <p className="cm:text-sm cm:text-destructive">{t('Choose what is in this parcel.')}</p>}
                        {errors.items && <p className="cm:text-sm cm:text-destructive">{errors.items}</p>}
                    </div>
                    <DialogFooter><Button type="button" variant="outline" onClick={onClose}>{t('Cancel')}</Button><Button type="submit" disabled={form.processing}>{t('Save shipment')}</Button></DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    );
}

/** Record a refund: amount (up to what's left), item quantities, reason and restock. */
export function RefundDialog({ order, onClose }: { order: OrderData; onClose: () => void }) {
    const { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle, DialogDescription, Button, Input, Label, Checkbox } = ui;
    const form = inertia.useForm({
        amount: order.totals.refundable as number | null, reason: '', restock: false,
        items: order.items.map((i) => ({ order_item_id: i.id, quantity: 0 })),
    });
    const errors = form.errors as Record<string, string>;

    return (
        <Dialog open onOpenChange={(open: boolean) => !open && onClose()}>
            <DialogContent>
                <DialogHeader><DialogTitle>{t('Refund')}</DialogTitle><DialogDescription>{t('Record money you returned to the customer.')}</DialogDescription></DialogHeader>
                <form className="cm:grid cm:gap-3" onSubmit={(e) => { e.preventDefault(); form.post(adminUrl(`commerce/orders/${order.id}/refunds`), { preserveScroll: true, onSuccess: onClose }); }}>
                    <div className="cm:grid cm:gap-1"><Label htmlFor="r-amount">{t('Amount')}</Label>
                        <MoneyInput id="r-amount" value={form.data.amount} onChange={(v: number | null) => form.setData('amount', v)} />
                        {errors.amount && <p className="cm:text-sm cm:text-destructive">{errors.amount}</p>}
                    </div>
                    <fieldset className="cm:grid cm:gap-2"><legend className="cm:mb-1 cm:text-sm cm:font-medium">{t('Items returned (optional)')}</legend>
                        {order.items.map((item, index) => (
                            <label key={item.id} className="cm:flex cm:items-center cm:justify-between cm:gap-3 cm:text-sm">
                                <span>{item.name}{item.variant_title ? ` · ${item.variant_title}` : ''}</span>
                                <Input type="number" min={0} max={item.quantity - item.refunded_quantity} className="cm:w-20" value={form.data.items[index].quantity}
                                    onChange={(e: React.ChangeEvent<HTMLInputElement>) => form.setData('items', form.data.items.map((row, i) => (i === index ? { ...row, quantity: Number(e.target.value) } : row)))} />
                            </label>
                        ))}
                    </fieldset>
                    <label className="cm:flex cm:items-center cm:gap-2 cm:text-sm"><Checkbox checked={form.data.restock} onCheckedChange={(v: boolean) => form.setData('restock', v === true)} /> {t('Put the returned items back in stock')}</label>
                    <div className="cm:grid cm:gap-1"><Label htmlFor="r-reason">{t('Reason')}</Label><Input id="r-reason" value={form.data.reason} onChange={(e: React.ChangeEvent<HTMLInputElement>) => form.setData('reason', e.target.value)} /></div>
                    <DialogFooter><Button type="button" variant="outline" onClick={onClose}>{t('Cancel')}</Button><Button type="submit" disabled={form.processing}>{t('Record refund')}</Button></DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    );
}
