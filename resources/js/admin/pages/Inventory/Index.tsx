import { React, adminUrl, fetchJson, inertia, ui, useBreadcrumbs, t, panelLocale } from '../../lib/sunrice';
import { DataTable, type DataTableProps } from '../../components/DataTable';
import { PencilIcon } from '../../components/Icons';
import { PageHeader } from '../../components/PageHeader';
import { StatusBadge } from '../../components/StatusBadge';
import { useCommerceShared } from '../../lib/store';
import { formatDateTime } from '../../lib/dates';

interface Row { id: number; product_title: string; edit_url: string | null; sku: string | null; track_stock: boolean; stock_quantity: number | null; backorders: string; status: string; low: boolean }
interface Movement { id: number; delta: number; quantity_after: number | null; reason: string; note: string | null; user: string | null; at: string; reference: { type: string; id: number } | null }

const statusTone: Record<string, string> = { in_stock: 'ok', out_of_stock: 'error', backorder: 'warning' };
const stockStatus = (status: string): string => ({ in_stock: t('In stock'), out_of_stock: t('Out of stock'), backorder: t('On backorder') } as Record<string, string>)[status] ?? status.replace(/_/g, ' ');

function AdjustDialog({ row, reasons, onClose }: { row: Row; reasons: string[]; onClose: () => void }) {
    const { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter, Button, Input, Label } = ui;
    const form = inertia.useForm({ mode: 'add', quantity: 0, reason: 'manual', note: '' });
    const [history, setHistory] = React.useState<Movement[] | null>(null);
    React.useEffect(() => {
        fetchJson<{ data: Movement[] }>(adminUrl(`commerce/inventory/${row.id}/history`)).then((r) => setHistory(r.data)).catch(() => setHistory([]));
    }, [row.id]);
    const after = form.data.mode === 'set' ? form.data.quantity : (row.stock_quantity ?? 0) + form.data.quantity;

    return (
        <Dialog open onOpenChange={(open: boolean) => !open && onClose()}>
            <DialogContent className="cm:max-w-lg">
                <DialogHeader>
                    <DialogTitle>{t('Adjust stock')}</DialogTitle>
                    <DialogDescription>{row.product_title}{row.sku ? ` · ${row.sku}` : ''}. {t('Now: :stock.', { stock: row.track_stock ? row.stock_quantity ?? 0 : t('not tracked') })}</DialogDescription>
                </DialogHeader>
                <form id="adjust-stock" className="cm:grid cm:gap-3" onSubmit={(e) => { e.preventDefault(); form.post(adminUrl(`commerce/inventory/${row.id}/adjust`), { preserveScroll: true, onSuccess: onClose }); }}>
                    <div className="cm:grid cm:grid-cols-2 cm:gap-3">
                        <div className="cm:grid cm:gap-1">
                            <Label htmlFor="adjust-mode">{t('Change')}</Label>
                            <select id="adjust-mode" className="cm:h-9 cm:rounded-md cm:border cm:bg-background cm:px-3 cm:text-sm" value={form.data.mode} onChange={(e) => form.setData('mode', e.target.value)}>
                                <option value="add">{t('Add or remove')}</option><option value="set">{t('Set to')}</option>
                            </select>
                        </div>
                        <div className="cm:grid cm:gap-1">
                            <Label htmlFor="adjust-quantity">{form.data.mode === 'set' ? t('New stock') : t('Units (+/−)')}</Label>
                            <Input id="adjust-quantity" type="number" value={form.data.quantity} onChange={(e: React.ChangeEvent<HTMLInputElement>) => form.setData('quantity', Number(e.target.value))} />
                            {form.errors.quantity && <p className="cm:text-xs cm:text-destructive">{form.errors.quantity}</p>}
                        </div>
                    </div>
                    <div className="cm:grid cm:grid-cols-2 cm:gap-3">
                        <div className="cm:grid cm:gap-1">
                            <Label htmlFor="adjust-reason">{t('Reason')}</Label>
                            <select id="adjust-reason" className="cm:h-9 cm:rounded-md cm:border cm:bg-background cm:px-3 cm:text-sm" value={form.data.reason} onChange={(e) => form.setData('reason', e.target.value)}>
                                {reasons.map((r) => <option key={r} value={r}>{r[0].toUpperCase() + r.slice(1)}</option>)}
                            </select>
                        </div>
                        <div className="cm:grid cm:gap-1">
                            <Label htmlFor="adjust-note">{t('Note')}</Label>
                            <Input id="adjust-note" value={form.data.note} onChange={(e: React.ChangeEvent<HTMLInputElement>) => form.setData('note', e.target.value)} />
                        </div>
                    </div>
                    <p className="cm:text-sm">{t('Stock after:')} <strong>{after}</strong></p>
                </form>
                <div className="cm:grid cm:max-h-56 cm:gap-1 cm:overflow-auto cm:border-t cm:pt-3 cm:text-sm">
                    <p className="cm:font-medium">{t('History')}</p>
                    {history === null ? <p className="cm:text-muted-foreground">{t('Loading…')}</p> : history.length === 0 ? <p className="cm:text-muted-foreground">{t('No changes yet.')}</p> : history.map((m) => (
                        <div key={m.id} className="cm:flex cm:justify-between cm:gap-3">
                            <span>{m.delta > 0 ? `+${m.delta}` : m.delta} → {m.quantity_after} · {m.reason}{m.reference ? ` (${m.reference.type} #${m.reference.id})` : ''}{m.note ? ` · ${m.note}` : ''}</span>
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

export default function InventoryIndex(props: DataTableProps & { can: { adjust: boolean }; reasons: string[] }) {
    const { Button } = ui;
    const { Link } = inertia;
    const [adjusting, setAdjusting] = React.useState<Row | null>(null);
    useCommerceShared();
    useBreadcrumbs([{ label: t('Shop'), href: adminUrl('commerce') }, { label: t('Inventory') }]);

    return (
        <div className="cm:flex cm:min-w-0 cm:flex-col cm:gap-6">
            <PageHeader title={t('Inventory')} description={t('Stock of every product variant. Every change is recorded.')} />
            <DataTable
                {...props}
                searchPlaceholder={t('Search products or SKUs…')}
                onRowClick={props.can.adjust ? (row: Row) => setAdjusting(row) : undefined}
                renderCell={(row: Row, column: { key: string }) => {
                    if (column.key === 'product_title' && row.edit_url) return (
                        <span className="cm:inline-flex cm:items-center cm:gap-2">
                            {row.product_title}
                            <Button asChild variant="ghost" size="icon" className="cm:size-8 cm:shrink-0">
                                <Link href={row.edit_url} title={t('Edit product')} aria-label={t('Edit product :name', { name: row.product_title })}><PencilIcon /></Link>
                            </Button>
                        </span>
                    );
                    if (column.key === 'status') return <StatusBadge tone={row.low ? 'warning' : statusTone[row.status]}>{row.low ? t('Low') : stockStatus(row.status)}</StatusBadge>;
                    if (column.key === 'stock_quantity') return row.track_stock ? row.stock_quantity : <span className="cm:text-muted-foreground">—</span>;
                    return undefined;
                }}
            />
            {adjusting && <AdjustDialog row={adjusting} reasons={props.reasons} onClose={() => setAdjusting(null)} />}
        </div>
    );
}
