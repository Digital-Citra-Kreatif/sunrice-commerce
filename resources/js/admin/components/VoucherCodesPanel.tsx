import { React, adminUrl, inertia, ui, t, toast } from '../lib/sunrice';
import { tableQuery, type TableMeta } from '../lib/table';
import { Cut } from './Cut';
import { DataTable, type BulkAction, type Column, type Filter, type Paginator } from './DataTable';
import { StatusBadge } from './StatusBadge';
import { useConfirm } from './ConfirmDialog';
import { CopyIcon, MoreVerticalIcon } from './Icons';

export interface VoucherCodeRow {
    id: number;
    code: string;
    status: string;
    status_key: 'available' | 'reserved' | 'used' | 'disabled';
    status_tone: string;
    disabled: boolean;
    order: { number: string; href: string | null } | null;
    customer: { name: string | null; href: string | null } | null;
    used_at: string | null;
    created_at: string | null;
    deletable: boolean;
    [key: string]: unknown;
}

export interface VoucherCodesProps {
    enabled: boolean;
    total: number;
    used: number;
    disabled: number;
    available: number;
    generateUrl: string;
    exportUrl: string;
    /** Base of one code's address: PATCH/DELETE `${codeUrl}/{id}`; DELETE codeUrl = every unused code. */
    codeUrl: string;
    bulkUrl: string;
    prefix: string | null;
    max: number;
    /** Codes with an id above this were just generated (highlighted). */
    newAfter: number | null;
    tableKey: string;
    columns: Column[];
    rows: Paginator<VoucherCodeRow>;
    meta: TableMeta;
    filters: Filter[];
    bulkActions: BulkAction[];
}

const ONLY = ['codes', 'flash', 'errors'];

/**
 * Shop → Vouchers → a code voucher → Single-use codes (VouchersController::codes): counts, Generate,
 * Download CSV (the current search/filter), and the codes list (DataTable, server-side pages): copy a
 * code, switch it off/on, delete unused ones; ticked rows in bulk; "Delete all unused". A used code
 * can't be deleted (it belongs to its order); it can be switched off. A card of its own, so the
 * voucher editor can place it where it likes.
 */
export function VoucherCodesPanel({ codes }: { codes: VoucherCodesProps }) {
    const { Card, CardHeader, CardTitle, CardDescription, CardContent, Button, Input, Label,
        DropdownMenu, DropdownMenuTrigger, DropdownMenuContent, DropdownMenuItem } = ui;
    const [count, setCount] = React.useState('100');
    const [prefix, setPrefix] = React.useState(codes.prefix ?? '');
    const [busy, setBusy] = React.useState(false);
    const [confirm, confirmDialog] = useConfirm();
    const { router, Link } = inertia;
    const unused = codes.total - codes.used;

    const generate = (event: React.FormEvent) => {
        event.preventDefault();
        setBusy(true);
        router.post(adminUrl(codes.generateUrl), { count: Number(count), prefix }, { preserveScroll: true, onFinish: () => setBusy(false) });
    };
    const download = () => {
        const query = new URLSearchParams();
        const q = tableQuery(codes.meta);
        if (typeof q.search === 'string') query.set('search', q.search);
        for (const [key, value] of Object.entries((q.filters as Record<string, string> | undefined) ?? {})) query.set(`filters[${key}]`, value);
        const suffix = query.toString();
        window.location.href = adminUrl(codes.exportUrl) + (suffix ? `?${suffix}` : '');
    };
    const copy = async (code: string) => {
        try {
            await navigator.clipboard.writeText(code);
            toast.success(t('Copied :code.', { code }));
        } catch {
            toast.error(t('Couldn’t copy. Select the code and copy it by hand.'));
        }
    };
    const toggle = (row: VoucherCodeRow) => router.patch(adminUrl(`${codes.codeUrl}/${row.id}`), { disabled: !row.disabled }, { preserveScroll: true, preserveState: true });
    const remove = async (row: VoucherCodeRow) => {
        if (!await confirm({ title: t('Delete code :code?', { code: row.code }), description: t('It stops working and leaves this list.'), confirmLabel: t('Delete'), destructive: true })) return;
        router.delete(adminUrl(`${codes.codeUrl}/${row.id}`), { preserveScroll: true, preserveState: true });
    };
    const removeUnused = async () => {
        if (!await confirm({
            title: t('Delete all :count unused codes?', { count: unused }),
            description: t('Nobody can use them any more. Used codes stay: they belong to their orders.'),
            confirmLabel: t('Delete :count codes', { count: unused }),
            destructive: true,
        })) return;
        router.delete(adminUrl(codes.codeUrl), { data: { confirm: 1 }, preserveScroll: true });
    };

    const summary = [
        codes.total === 1 ? t('1 code') : t(':count codes', { count: codes.total }),
        t(':count used', { count: codes.used }),
        t(':count switched off', { count: codes.disabled }),
    ].join(' · ');

    const renderCell = (row: VoucherCodeRow, column: Column): React.ReactNode | undefined => {
        switch (column.key) {
            case 'code':
                return (
                    <span className="cm:flex cm:items-center cm:gap-1">
                        <code className="cm:min-w-0 cm:truncate cm:font-mono cm:text-sm cm:max-lg:whitespace-normal">{row.code}</code>
                        <Button type="button" variant="ghost" size="icon" className="cm:size-7 cm:shrink-0" aria-label={t('Copy :code', { code: row.code })} title={t('Copy')}
                            onClick={() => void copy(row.code)}><CopyIcon className="cm:size-3.5" /></Button>
                    </span>
                );
            case 'status':
                return (
                    <span className="cm:inline-flex cm:flex-wrap cm:gap-1">
                        <StatusBadge tone={row.status_tone}>{row.status}</StatusBadge>
                        {row.disabled && row.status_key !== 'disabled' && <StatusBadge tone="neutral">{t('Switched off')}</StatusBadge>}
                    </span>
                );
            case 'order':
                if (!row.order) return '—';
                return row.order.href
                    ? <Link href={adminUrl(row.order.href)} className="cm:font-medium cm:underline cm:underline-offset-4">{row.order.number}</Link>
                    : row.order.number;
            case 'customer':
                if (!row.customer?.name) return '—';
                return row.customer.href
                    ? <Link href={adminUrl(row.customer.href)} className="cm:underline-offset-4 cm:hover:underline"><Cut text={row.customer.name}>{row.customer.name}</Cut></Link>
                    : <Cut text={row.customer.name}>{row.customer.name}</Cut>;
            case 'actions':
                // One ⋮ menu keeps the row narrow (the order and customer columns need the room).
                return (
                    <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                            <Button type="button" variant="ghost" size="icon" className="cm:size-8" aria-label={t('Actions for :code', { code: row.code })}><MoreVerticalIcon /></Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end" className="cm:w-64">
                            <DropdownMenuItem onSelect={() => toggle(row)}>{row.disabled ? t('Switch on') : t('Switch off')}</DropdownMenuItem>
                            {row.deletable ? (
                                <DropdownMenuItem variant="destructive" onSelect={() => void remove(row)}>{t('Delete')}</DropdownMenuItem>
                            ) : (
                                <DropdownMenuItem disabled className="cm:flex-col cm:items-start cm:gap-0.5">
                                    <span>{t('Delete')}</span>
                                    <span className="cm:text-xs cm:text-muted-foreground cm:whitespace-normal">{t('Used on an order, so it can’t be deleted. Switch it off instead.')}</span>
                                </DropdownMenuItem>
                            )}
                        </DropdownMenuContent>
                    </DropdownMenu>
                );
            default:
                return undefined;
        }
    };

    return (
        <Card data-commerce-voucher-codes="">
            <CardHeader>
                <CardTitle>{t('Single-use codes')}</CardTitle>
                <CardDescription>
                    {codes.total > 0
                        ? (codes.enabled ? t('Each works once; only these codes apply.') : t('Each works once. They apply only while “Single-use codes” is chosen.'))
                        : t('Make a batch of unique codes, for example one per email or WhatsApp contact. Each works once.')}
                </CardDescription>
            </CardHeader>
            <CardContent className="cm:grid cm:gap-6">
                <form onSubmit={generate} className="cm:flex cm:flex-wrap cm:items-end cm:gap-3" aria-label={t('Generate codes')}>
                    <div className="cm:grid cm:gap-1.5">
                        <Label htmlFor="voucher-codes-count">{t('How many')}</Label>
                        <Input id="voucher-codes-count" type="number" min={1} max={codes.max} value={count} onChange={(e: React.ChangeEvent<HTMLInputElement>) => setCount(e.target.value)} className="cm:w-28" />
                    </div>
                    <div className="cm:grid cm:gap-1.5">
                        <Label htmlFor="voucher-codes-prefix">{t('Prefix')}</Label>
                        <Input id="voucher-codes-prefix" value={prefix} onChange={(e: React.ChangeEvent<HTMLInputElement>) => setPrefix(e.target.value.toUpperCase())} className="cm:w-44 cm:font-mono" />
                    </div>
                    <Button type="submit" disabled={busy}>{busy ? t('Generating…') : t('Generate codes')}</Button>
                </form>
                {codes.total > 0 && (
                    <div className="cm:grid cm:gap-3">
                        <div className="cm:flex cm:flex-wrap cm:items-center cm:justify-between cm:gap-2">
                            <p className="cm:text-sm cm:font-medium" data-commerce-voucher-codes-summary="">{summary}</p>
                            <div className="cm:flex cm:flex-wrap cm:gap-2">
                                <Button type="button" variant="outline" size="sm" onClick={download}>{t('Download CSV')}</Button>
                                {unused > 0 && (
                                    <Button type="button" variant="outline" size="sm" className="cm:text-destructive" onClick={() => void removeUnused()}>{t('Delete all unused')}</Button>
                                )}
                            </div>
                        </div>
                        <DataTable tableKey={codes.tableKey} columns={codes.columns} rows={codes.rows as Paginator<VoucherCodeRow & Record<string, unknown>>}
                            meta={codes.meta} filters={codes.filters} bulkActions={codes.bulkActions} bulkUrl={adminUrl(codes.bulkUrl)}
                            searchPlaceholder={t('Search code or order…')} only={ONLY} renderCell={renderCell}
                            rowClassName={(row: VoucherCodeRow) => (codes.newAfter !== null && row.id > codes.newAfter ? 'cm:bg-emerald-500/10' : undefined)} />
                        {codes.used > 0 && (
                            <p id="voucher-codes-used-note" className="cm:text-sm cm:text-muted-foreground">
                                {t('Used codes can’t be deleted: they belong to their orders and reports. Switch them off instead.')}
                            </p>
                        )}
                    </div>
                )}
            </CardContent>
            {confirmDialog}
        </Card>
    );
}
