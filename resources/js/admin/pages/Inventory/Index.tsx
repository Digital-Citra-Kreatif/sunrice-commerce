import { React, adminUrl, fetchJson, inertia, ui, useBreadcrumbs, t, panelLocale } from '../../lib/sunrice';
import { DataTable, type DataTableProps } from '../../components/DataTable';
import { focusOrigin } from '../../components/ConfirmDialog';
import { PageHeader } from '../../components/PageHeader';
import { StoreTimeNote } from '../../components/StoreTimeNote';
import { StatusBadge } from '../../components/StatusBadge';
import { useCommerceShared } from '../../lib/store';
import { formatDateTime } from '../../lib/dates';
import { formatNumber } from '../../lib/numbers';
import { stockAfter, wholeNumber } from '../../lib/stock';
import { stockStatusLabel } from '../../lib/stockStatus';

interface Row { id: number; product_title: string; edit_url: string | null; sku: string | null; track_stock: boolean; stock_quantity: number | null; backorders: string; status: string; low: boolean }
interface Movement { id: number; delta: number; quantity_after: number | null; reason: string; note: string | null; user: string | null; at: string; reference: { type: string; id: number } | null }

const statusTone: Record<string, string> = { in_stock: 'ok', out_of_stock: 'warning' };

function AdjustDialog({ row, reasons, origin, onClose }: { row: Row; reasons: Array<{ value: string; label: string }>; origin: HTMLElement | null; onClose: () => void }) {
    const { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter, Button, Input, Label } = ui;
    const form = inertia.useForm({ mode: 'add', quantity: '', reason: 'manual', note: '' });
    const [history, setHistory] = React.useState<Movement[] | 'failed' | null>(null);
    const loadHistory = React.useCallback(() => {
        setHistory(null);
        fetchJson<{ data: Movement[] }>(adminUrl(`commerce/inventory/${row.id}/history`)).then((r) => setHistory(r.data)).catch(() => setHistory('failed'));
    }, [row.id]);
    React.useEffect(loadHistory, [loadHistory]);
    const after = stockAfter(form.data.quantity, form.data.mode, row.stock_quantity ?? 0);
    const save = () => {
        // Text that isn't a whole number goes as typed: the server says what is wrong with it.
        form.transform((data) => ({ ...data, quantity: wholeNumber(data.quantity) ?? data.quantity }));
        form.post(adminUrl(`commerce/inventory/${row.id}/adjust`), { preserveScroll: true, onSuccess: onClose });
    };

    return (
        <Dialog open onOpenChange={(open: boolean) => !open && onClose()}>
            <DialogContent className="cm:max-w-lg" onCloseAutoFocus={(event: Event) => {
                // Back to the menu button it was opened from.
                event.preventDefault();
                if (origin?.isConnected) origin.focus();
            }}>
                <DialogHeader>
                    <DialogTitle>{t('Adjust stock')}</DialogTitle>
                    <DialogDescription>{row.product_title}{row.sku ? ` · ${row.sku}` : ''}. {t('Now: :stock.', { stock: row.track_stock ? formatNumber(row.stock_quantity ?? 0) : t('not tracked') })}</DialogDescription>
                </DialogHeader>
                <form id="adjust-stock" className="cm:grid cm:gap-3" noValidate onSubmit={(e) => { e.preventDefault(); save(); }}>
                    <div className="cm:grid cm:grid-cols-2 cm:gap-3">
                        <div className="cm:grid cm:content-start cm:gap-1">
                            <Label htmlFor="adjust-mode">{t('Change')}</Label>
                            <select id="adjust-mode" className="cm:h-9 cm:rounded-md cm:border cm:bg-background cm:px-3 cm:text-sm" value={form.data.mode} onChange={(e) => form.setData('mode', e.target.value)}>
                                <option value="add">{t('Add or remove')}</option><option value="set">{t('Set to')}</option>
                            </select>
                        </div>
                        <div className="cm:grid cm:gap-1">
                            <Label htmlFor="adjust-quantity">{form.data.mode === 'set' ? t('New stock') : t('Units (+/−)')}</Label>
                            <Input id="adjust-quantity" type="text" inputMode={form.data.mode === 'set' ? 'numeric' : 'text'} autoComplete="off" placeholder={form.data.mode === 'set' ? undefined : t('5 or -5')}
                                value={form.data.quantity} onChange={(e: React.ChangeEvent<HTMLInputElement>) => form.setData('quantity', e.target.value)}
                                aria-invalid={form.errors.quantity ? true : undefined} aria-describedby={form.errors.quantity ? 'adjust-quantity-error' : undefined} />
                            {form.errors.quantity && <p id="adjust-quantity-error" role="alert" className="cm:text-xs cm:text-destructive">{form.errors.quantity}</p>}
                        </div>
                    </div>
                    <div className="cm:grid cm:grid-cols-2 cm:gap-3">
                        <div className="cm:grid cm:gap-1">
                            <Label htmlFor="adjust-reason">{t('Reason')}</Label>
                            <select id="adjust-reason" className="cm:h-9 cm:rounded-md cm:border cm:bg-background cm:px-3 cm:text-sm" value={form.data.reason} onChange={(e) => form.setData('reason', e.target.value)}>
                                {reasons.map((r) => <option key={r.value} value={r.value}>{r.label}</option>)}
                            </select>
                        </div>
                        <div className="cm:grid cm:gap-1">
                            <Label htmlFor="adjust-note">{t('Note')}</Label>
                            <Input id="adjust-note" value={form.data.note} onChange={(e: React.ChangeEvent<HTMLInputElement>) => form.setData('note', e.target.value)} />
                        </div>
                    </div>
                    <p className="cm:text-sm">{t('Stock after:')} <strong>{after === null ? '—' : formatNumber(after)}</strong></p>
                </form>
                <div className="cm:grid cm:max-h-56 cm:gap-1 cm:overflow-auto cm:border-t cm:pt-3 cm:text-sm">
                    <p className="cm:font-medium">{t('History')}</p>
                    <StoreTimeNote />
                    {history === null ? <p className="cm:text-muted-foreground">{t('Loading…')}</p> : history === 'failed' ? (
                        <div className="cm:flex cm:flex-wrap cm:items-center cm:gap-2" role="alert">
                            <span>{t('The history couldn\'t be loaded.')}</span>
                            <Button type="button" variant="outline" size="sm" onClick={loadHistory}>{t('Try again')}</Button>
                        </div>
                    ) : history.length === 0 ? <p className="cm:text-muted-foreground">{t('No changes yet.')}</p> : history.map((m) => (
                        <div key={m.id} className="cm:flex cm:justify-between cm:gap-3">
                            <span>{m.delta > 0 ? '+' : ''}{formatNumber(m.delta)} → {m.quantity_after === null ? '—' : formatNumber(m.quantity_after)} · {m.reason}{m.reference ? ` (${m.reference.type} #${m.reference.id})` : ''}{m.note ? ` · ${m.note}` : ''}</span>
                            <span className="cm:whitespace-nowrap cm:text-muted-foreground">{m.user ? `${m.user}, ` : ''}{formatDateTime(m.at)}</span>
                        </div>
                    ))}
                </div>
                <DialogFooter>
                    <Button variant="outline" type="button" onClick={onClose}>{t('Cancel')}</Button>
                    <Button type="submit" form="adjust-stock" disabled={form.processing}>{t('Save')}</Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}

export default function InventoryIndex(props: DataTableProps & { can: { adjust: boolean }; reasons: Array<{ value: string; label: string }> }) {
    const { Link } = inertia;
    const { Button } = ui;
    const [adjusting, setAdjusting] = React.useState<Row | null>(null);
    const origin = React.useRef<HTMLElement | null>(null);
    const adjust = (row: Row) => { origin.current = focusOrigin(); setAdjusting(row); };
    useCommerceShared();
    useBreadcrumbs([{ label: t('Shop'), href: adminUrl('commerce') }, { label: t('Inventory') }]);

    return (
        <div className="cm:flex cm:min-w-0 cm:flex-col cm:gap-6">
            <PageHeader title={t('Inventory')} description={t('Stock of every product variant. Every change is recorded.')} />
            <DataTable
                {...props}
                searchPlaceholder={t('Search products or SKUs…')}
                items={t('Products').toLowerCase()}
                rowMenu={(row: Row) => [
                    ...(props.can.adjust ? [{ label: t('Adjust stock'), onSelect: () => adjust(row) }] : []),
                    ...(row.edit_url ? [{ label: t('Edit product'), href: row.edit_url }] : []),
                ]}
                renderCell={(row: Row, column: { key: string }) => {
                    if (column.key === 'product_title' && row.edit_url) return (
                        <Link href={row.edit_url} className="cm:font-medium cm:underline-offset-4 cm:hover:underline">{row.product_title}</Link>
                    );
                    if (column.key === 'status') return <StatusBadge tone={row.low ? 'warning' : statusTone[row.status]}>{row.low ? t('Low') : stockStatusLabel(row.status)}</StatusBadge>;
                    if (column.key === 'stock_quantity') {
                        if (!row.track_stock || row.stock_quantity === null) return <span className="cm:text-muted-foreground">—</span>;
                        // Counting stock is daily work: the number itself opens the dialog, without the row's menu.
                        return props.can.adjust ? (
                            <Button type="button" variant="outline" size="sm" aria-label={t('Adjust stock of :name: :count', { name: row.product_title, count: formatNumber(row.stock_quantity) })} title={t('Adjust stock')}
                                onClick={() => adjust(row)}>{formatNumber(row.stock_quantity)}</Button>
                        ) : formatNumber(row.stock_quantity);
                    }
                    return undefined;
                }}
            />
            {adjusting && <AdjustDialog row={adjusting} reasons={props.reasons} origin={origin.current} onClose={() => setAdjusting(null)} />}
        </div>
    );
}
