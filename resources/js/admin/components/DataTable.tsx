import * as React from 'react';
import { inertia, panelLocale, t } from '../lib/sunrice';
import { cellText, PER_PAGE, shownColumns, tableQuery, type TableMeta } from '../lib/table';
import { formatNumber } from '../lib/numbers';
import { formatDateTime, storeTimeZone } from '../lib/dates';
import { relativeDays } from '../lib/relative';
import { stack } from '../lib/stack';
import { Cut } from './Cut';
import { useListLoading } from '../lib/useListLoading';
import { StoreTimeNote } from './StoreTimeNote';
import { useConfirm, type ConfirmRequest } from './ConfirmDialog';
import { ArrowDownIcon, ArrowUpDownIcon, ArrowUpIcon, ColumnsIcon, FilterIcon, MoreHorizontalIcon, RestoreIcon, TrashIcon, XIcon } from './Icons';

const { router, Link } = inertia;
import * as Ui from '../shims/ui';

type AnyComponent = React.ComponentType<any>; // eslint-disable-line @typescript-eslint/no-explicit-any
const ui = Ui as unknown as Record<string, AnyComponent>;
/** The panel's saved table choices (GET/PUT admin/preferences/{key}). */
const useTablePreferences = (Ui as unknown as { useTablePreferences: (key: string, initial?: { columns?: string[] | null } | null) => { setColumns: (columns: string[] | null) => Promise<unknown> } }).useTablePreferences;

export interface Column { key: string; label: string; sortable?: boolean; type?: string; /** Long text wraps (Column::$wrap). */ wrap?: boolean }
/** A select in the toolbar; a 'chip' filter is set by a link (e.g. ?product=12) and shows as a removable chip "Label: option ×". */
export interface Filter { key: string; label: string; type: 'select' | 'chip'; options: Array<{ value: string; label: string }> }
/** `confirm`: one question ("Permanently delete the selected reviews?") or the dialog's words ({ title, description, confirmLabel, destructive }). */
export interface BulkAction { key: string; label: string; variant?: 'destructive'; confirm?: ConfirmRequest | null }
export interface Paginator<R> { data: R[]; current_page: number; last_page: number; total: number; from: number | null; to: number | null; per_page: number; prev_page_url: string | null; next_page_url: string | null }

type Row = Record<string, unknown> & { id?: number | string };

export interface DataTableProps {
    tableKey?: string;
    columns: Column[];
    rows: Paginator<Row>;
    meta: TableMeta;
    filters?: Filter[];
    bulkActions?: BulkAction[];
    bulkUrl?: string;
    visibleColumns?: string[];
    /** What the list holds, in small letters ("orders"): "No orders yet." */
    items?: string;
    /**
     * A list with a trash (its `trashed` filter): whether it is shown now and how many are in it. There, rows bring
     * `deleted_at`, and `kept` when one can't be permanently deleted (why, in a few words); the bulk actions
     * `restore` and `force_delete` are buttons on each row too.
     */
    trash?: { on: boolean; count: number };
    searchPlaceholder?: string;
    rowHref?: (row: any) => string | null; // eslint-disable-line @typescript-eslint/no-explicit-any
    renderCell?: (row: any, column: Column) => React.ReactNode | undefined; // eslint-disable-line @typescript-eslint/no-explicit-any
    /** The row's "…" menu, in a last column: links (`href`) and actions. No items: no menu. */
    rowMenu?: (row: any) => Array<{ label: string; href?: string; onSelect?: () => void }>; // eslint-disable-line @typescript-eslint/no-explicit-any
    /** Under "No orders yet." when the list is empty and unfiltered (the page's New button). */
    emptyAction?: React.ReactNode;
    /** A table inside a bigger page (a voucher's codes): reload only these props when searching, filtering or paging. */
    only?: string[];
    /** Extra classes for a row (highlight new ones). */
    rowClassName?: (row: any) => string | undefined; // eslint-disable-line @typescript-eslint/no-explicit-any
}

const ALL = '__all';

/** Filters shown in the toolbar; the rest open from "More filters". */
const INLINE_FILTERS = 3;

/**
 * Commerce's list pages, built from the panel's own list parts: a search
 * box, filters, the trash, a Columns menu and bulk actions, then the table in
 * a card with its pages at the foot. Every change visits the page again with
 * the new query (the server filters, sorts and pages). Under 1024px each row
 * is stacked, every value beside its heading.
 */
export function DataTable(props: DataTableProps) {
    const { Button, Card, Checkbox, Skeleton, Table, TableHeader, TableBody, TableRow, TableHead, TableCell,
        Select, SelectTrigger, SelectValue, SelectContent, SelectItem,
        DropdownMenu, DropdownMenuTrigger, DropdownMenuContent, DropdownMenuLabel, DropdownMenuCheckboxItem, DropdownMenuItem,
        Popover, PopoverTrigger, PopoverContent, ListFooter, NothingMatches, SearchInput, TrashHint } = ui;
    const { meta, rows } = props;
    const [selected, setSelected] = React.useState<Array<number | string>>([]);
    const loading = useListLoading(props.only);
    // With visibleColumns, the user picks the columns (Columns menu), kept per user under tableKey. The first names the row: always there.
    const choosable = props.visibleColumns !== undefined && props.tableKey !== undefined;
    const [chosen, setChosen] = React.useState<string[]>();
    const columns = shownColumns(props.columns, choosable ? props.visibleColumns : undefined, chosen);
    const isShown = (column: Column) => columns.includes(column);
    const preferences = useTablePreferences(props.tableKey ?? 'commerce-table', choosable ? { columns: props.visibleColumns } : null);
    const toggleColumn = (key: string, on: boolean) => {
        const next = props.columns.filter((c) => (c.key === key ? on : isShown(c))).map((c) => c.key);
        setChosen(next);
        void preferences.setColumns(next);
    };
    const trashed = props.trash?.on === true;
    const bulk = (props.bulkActions ?? []).length > 0 && props.bulkUrl !== undefined;
    const ids = rows.data.map((r) => r.id).filter((id): id is number | string => id !== undefined);
    const allFilters = props.filters ?? [];
    const filters = allFilters.filter((f) => f.type !== 'chip');
    const inline = filters.slice(0, INLINE_FILTERS);
    const more = filters.slice(INLINE_FILTERS);
    const active = (key: string) => (meta.filters?.[key] ?? '') !== '';
    const activeMore = more.filter((f) => active(f.key)).length;
    const chips = allFilters.filter((f) => f.type === 'chip' && active(f.key));
    const anyActive = allFilters.some((f) => active(f.key)) || !!meta.search;

    // The latest list state, for a debounced search that fires after a newer visit.
    const metaRef = React.useRef(meta);
    metaRef.current = meta;
    const visit = (changes: Partial<TableMeta> & { page?: number }) => {
        setSelected([]);
        router.get(window.location.pathname, tableQuery(metaRef.current, changes), { preserveState: true, preserveScroll: true, replace: true, ...(props.only ? { only: props.only } : {}) });
    };
    const setFilter = (key: string, value: string) => visit({ filters: { ...meta.filters, [key]: value === ALL ? '' : value } });
    // Clearing the filters stays in the trash.
    const clear = () => visit({ search: '', filters: trashed ? { trashed: 'only' } : {} });
    const showTrash = () => visit({ search: '', filters: { trashed: 'only' } });
    const sortBy = (column: Column) => visit({ sort: column.key, direction: meta.sort === column.key && meta.direction === 'asc' ? 'desc' : 'asc' });
    const [confirm, confirmDialog] = useConfirm();
    const run = (action: string, on: Array<number | string>) => router.post(props.bulkUrl!, { action, ids: on }, { preserveScroll: true, onSuccess: () => setSelected([]) });
    const runBulk = async (action: BulkAction) => {
        if (action.confirm && !await confirm(action.confirm, { confirmLabel: action.label, destructive: action.variant === 'destructive' })) return;
        run(action.key, selected);
    };
    const canDo = (key: string) => bulk && props.bulkActions!.some((action) => action.key === key);
    const forceDelete = async (row: Row) => {
        if (await confirm({ title: t('Permanently delete :name?', { name: nameOf(row) }), description: t('This can\'t be undone.'), confirmLabel: t('Permanently delete'), destructive: true })) run('force_delete', [row.id!]);
    };
    const filterSelect = (filter: Filter, className: string) => (
        <Select key={filter.key} value={meta.filters?.[filter.key] || ALL} onValueChange={(value: string) => setFilter(filter.key, value)}>
            <SelectTrigger className={className} aria-label={filter.label}><SelectValue /></SelectTrigger>
            <SelectContent>
                <SelectItem value={ALL}>{t(':filter: all', { filter: filter.label })}</SelectItem>
                {filter.options.filter((o) => o.value !== '').map((o) => <SelectItem key={o.value} value={o.value}>{o.label}</SelectItem>)}
            </SelectContent>
        </Select>
    );
    // What a row is called in its controls' names: its first column.
    const nameOf = (row: Row) => cellText(row[props.columns[0]!.key]);
    const menus = rows.data.map((row) => (trashed ? [] : props.rowMenu?.(row) ?? []));
    const hasMenus = menus.some((items) => items.length > 0);
    const trashActions = trashed && (canDo('restore') || canDo('force_delete'));
    const span = columns.length + (bulk ? 1 : 0) + (trashed ? 1 : 0) + (hasMenus || trashActions ? 1 : 0);
    const right = (column: Column) => (column.type === 'number' ? 'cm:text-right cm:tabular-nums' : undefined);
    // Text may be cut; badges, amounts and buttons never.
    const cutText = (column: Column, value: unknown) => (typeof value === 'string' && column.type !== 'badge' && column.type !== 'number' ? value : undefined);
    const place = (column: Column, index: number) => (index === 0 ? stack.title : column.key === 'actions' ? stack.cell('actions') : stack.field(column.label));

    return (
        <div className="cm:flex cm:min-w-0 cm:flex-col cm:gap-4">
            <div className="cm:flex cm:flex-wrap cm:items-center cm:gap-2">
                <SearchInput value={meta.search} onSearch={(search: string) => visit({ search })} aria-label={t('Search')} placeholder={props.searchPlaceholder ?? t('Search…')} />
                {chips.map((filter) => (
                    <span key={filter.key} className="commerce-table-chip cm:inline-flex cm:h-9 cm:items-center cm:gap-1 cm:rounded-md cm:border cm:bg-muted/60 cm:pr-1 cm:pl-3 cm:text-sm">
                        <span className="cm:max-w-56 cm:truncate">
                            {filter.label}: {filter.options.find((o) => o.value === meta.filters?.[filter.key])?.label ?? meta.filters?.[filter.key]}
                        </span>
                        <button type="button" aria-label={t('Remove filter :filter', { filter: filter.label })} onClick={() => setFilter(filter.key, '')}
                            className="cm:inline-flex cm:size-7 cm:items-center cm:justify-center cm:rounded cm:text-muted-foreground cm:hover:bg-accent cm:hover:text-accent-foreground">
                            <XIcon className="cm:size-4" />
                        </button>
                    </span>
                ))}
                {inline.map((filter) => filterSelect(filter, 'cm:w-auto cm:min-w-40 cm:max-w-full'))}
                {more.length > 0 && (
                    <Popover>
                        <PopoverTrigger asChild>
                            <Button variant="outline"><FilterIcon /> {t('More filters')}{activeMore > 0 ? ` (${activeMore})` : ''}</Button>
                        </PopoverTrigger>
                        <PopoverContent align="start" className="cm:grid cm:w-80 cm:gap-2">
                            {more.map((filter) => (
                                <label key={filter.key} className="cm:grid cm:gap-1 cm:text-sm">
                                    <span className="cm:text-muted-foreground">{filter.label}</span>
                                    {filterSelect(filter, 'cm:w-full')}
                                </label>
                            ))}
                        </PopoverContent>
                    </Popover>
                )}
                {anyActive && rows.data.length > 0 && <Button variant="ghost" onClick={clear}><XIcon /> {t('Clear filters')}</Button>}
                {(choosable || (props.trash && !trashed)) && (
                    <div className="cm:ml-auto cm:flex cm:items-center cm:gap-2">
                        {props.trash && !trashed && <Button variant="ghost" onClick={showTrash}><TrashIcon /> {t('Trash')}</Button>}
                        {choosable && (
                            <DropdownMenu>
                                <DropdownMenuTrigger asChild>
                                    <Button variant="outline"><ColumnsIcon /> {t('Columns')}</Button>
                                </DropdownMenuTrigger>
                                <DropdownMenuContent align="end">
                                    <DropdownMenuLabel>{t('Show columns')}</DropdownMenuLabel>
                                    {props.columns.slice(1).map((c) => (
                                        <DropdownMenuCheckboxItem key={c.key} checked={isShown(c)} onSelect={(e: Event) => e.preventDefault()}
                                            onCheckedChange={(on: boolean) => toggleColumn(c.key, on)}>
                                            {c.label}
                                        </DropdownMenuCheckboxItem>
                                    ))}
                                </DropdownMenuContent>
                            </DropdownMenu>
                        )}
                    </div>
                )}
                {bulk && selected.length > 0 && (
                    <div className="cm:flex cm:flex-wrap cm:items-center cm:gap-2 cm:text-sm" role="region" aria-label={t('Bulk actions')}>
                        <span className="cm:text-muted-foreground">{t(':count selected', { count: formatNumber(selected.length) })}</span>
                        {props.bulkActions!.map((action) => (
                            <Button key={action.key} type="button" variant={action.variant === 'destructive' ? 'destructive' : 'outline'} onClick={() => runBulk(action)}>{action.label}</Button>
                        ))}
                    </div>
                )}
            </div>
            {props.columns.some((column) => column.type === 'datetime') && <StoreTimeNote />}
            <Card className="cm:gap-0 cm:overflow-hidden cm:py-0">
                <Table {...stack.table} className={`${stack.table.className} cm:lg:max-2xl:[&_:is(th,td)]:px-3`}>
                    <TableHeader className="cm:bg-muted/60" {...stack.group}>
                        <TableRow className="cm:hover:bg-transparent" {...stack.row}>
                            {bulk && (
                                <TableHead className="cm:w-8" {...stack.head('select')}>
                                    <Checkbox aria-label={t('Select all rows')} checked={ids.length > 0 && selected.length === ids.length}
                                        onCheckedChange={(on: boolean) => setSelected(on ? ids : [])} />
                                </TableHead>
                            )}
                            {columns.map((column) => (
                                <TableHead key={column.key} className={right(column)} {...stack.head(column.sortable ? 'sort' : 'plain')} aria-sort={meta.sort === column.key ? (meta.direction === 'asc' ? 'ascending' : 'descending') : undefined}>
                                    {column.sortable ? (
                                        <button type="button" onClick={() => sortBy(column)}
                                            className={`${column.type === 'number' ? 'cm:-mr-2' : 'cm:-ml-2'} cm:inline-flex cm:h-8 cm:items-center cm:gap-1 cm:rounded-md cm:px-2 cm:hover:bg-accent cm:hover:text-accent-foreground`}>
                                            {column.label}
                                            {meta.sort === column.key
                                                ? (meta.direction === 'asc' ? <ArrowUpIcon className="cm:size-3" /> : <ArrowDownIcon className="cm:size-3" />)
                                                : <ArrowUpDownIcon className="cm:size-3 cm:opacity-40" />}
                                        </button>
                                    ) : column.label}
                                </TableHead>
                            ))}
                            {trashed && <TableHead {...stack.head()}>{t('Deleted')}</TableHead>}
                            {(hasMenus || trashActions) && <TableHead className="cm:w-px" {...stack.head('actions')}><span className="cm:sr-only">{t('Actions')}</span></TableHead>}
                        </TableRow>
                    </TableHeader>
                    <TableBody {...stack.group}>
                        {loading && Array.from({ length: Math.max(rows.data.length, 3) }, (_, i) => (
                            <TableRow key={`loading-${i}`} className="cm:hover:bg-transparent" aria-hidden="true" {...stack.row}>
                                {bulk && <TableCell {...stack.cell('select')}><Skeleton className="cm:size-4" /></TableCell>}
                                {columns.map((column, c) => <TableCell key={column.key} {...place(column, c)}><Skeleton className="cm:h-4 cm:w-24 cm:max-w-full" /></TableCell>)}
                                {trashed && <TableCell {...stack.field(t('Deleted'))}><Skeleton className="cm:h-4 cm:w-20" /></TableCell>}
                                {(hasMenus || trashActions) && <TableCell {...stack.cell('actions')} />}
                            </TableRow>
                        ))}
                        {!loading && rows.data.length === 0 && (
                            <TableRow className="cm:hover:bg-transparent" {...stack.row}>
                                <TableCell colSpan={span} className="cm:h-24 cm:text-center cm:text-muted-foreground" {...stack.cell('empty')}>
                                    <div className="cm:flex cm:flex-col cm:items-center cm:gap-3">
                                        {anyActive ? <NothingMatches onClear={clear} />
                                            : trashed ? t('The trash is empty.')
                                                : props.items ? t('No :resource yet.', { resource: props.items }) : t('Nothing here yet.')}
                                        {!anyActive && !trashed && props.emptyAction}
                                        {!trashed && props.trash && <TrashHint count={props.trash.count} onShow={showTrash} />}
                                    </div>
                                </TableCell>
                            </TableRow>
                        )}
                        {!loading && rows.data.map((row, index) => {
                            const href = props.rowHref?.(row) ?? null;
                            const id = row.id;
                            const deletedAt = typeof row.deleted_at === 'string' ? row.deleted_at : null;
                            return (
                                <TableRow key={String(id ?? index)} data-state={id !== undefined && selected.includes(id) ? 'selected' : undefined} data-selectable={bulk ? '' : undefined}
                                    className={[trashed ? 'cm:text-muted-foreground' : '', props.rowClassName?.(row) ?? ''].join(' ').trim() || undefined} {...stack.row}>
                                    {bulk && (
                                        <TableCell {...stack.cell('select')}>
                                            {id !== undefined && <Checkbox aria-label={t('Select :name', { name: nameOf(row) })} checked={selected.includes(id)}
                                                onCheckedChange={(on: boolean) => setSelected((s) => (on ? [...s, id] : s.filter((x) => x !== id)))} />}
                                        </TableCell>
                                    )}
                                    {columns.map((column, i) => {
                                        const drawn = props.renderCell?.(row, column);
                                        const value = row[column.key];
                                        const content = drawn === undefined ? (column.type === 'number' && typeof value === 'number' ? formatNumber(value) : cellText(value)) : drawn;
                                        const shown = href && i === 0 ? <Link href={href} className="cm:font-medium cm:underline-offset-4 cm:hover:underline">{content}</Link> : content;
                                        // A word under the value: what kind of row it is ("Price quote").
                                        const note = row[`${column.key}_note`];
                                        return (
                                            <TableCell key={column.key} className={right(column)} {...place(column, i)}>
                                                {column.wrap ? <div className="cm:lg:min-w-36 cm:lg:max-w-72 cm:lg:whitespace-normal">{shown}</div> : <Cut name={i === 0} text={cutText(column, value)}>{shown}</Cut>}
                                                {typeof note === 'string' && <div className="cm:text-xs cm:text-muted-foreground">{note}</div>}
                                            </TableCell>
                                        );
                                    })}
                                    {trashed && (
                                        <TableCell title={formatDateTime(deletedAt)} {...stack.field(t('Deleted'))}>{relativeDays(deletedAt, { timeZone: storeTimeZone(), locale: panelLocale() })}</TableCell>
                                    )}
                                    {trashActions && (
                                        <TableCell className="cm:w-px" {...stack.cell('trash-actions')}>
                                            <div className="cm:flex cm:items-center cm:justify-end cm:gap-2">
                                                {canDo('restore') && <Button type="button" variant="outline" size="sm" onClick={() => run('restore', [id!])}><RestoreIcon /> {t('Restore')}</Button>}
                                                {canDo('force_delete') && (typeof row.kept === 'string'
                                                    ? <span className="cm:text-xs">{row.kept}</span>
                                                    : <Button type="button" variant="ghost" size="sm" className="cm:text-destructive cm:hover:text-destructive" onClick={() => void forceDelete(row)}><TrashIcon /> {t('Permanently delete')}</Button>)}
                                            </div>
                                        </TableCell>
                                    )}
                                    {hasMenus && (
                                        <TableCell className="cm:w-px" {...stack.cell('actions')}>
                                            {menus[index]!.length > 0 && (
                                                <DropdownMenu>
                                                    <DropdownMenuTrigger asChild>
                                                        <Button type="button" variant="ghost" size="icon" className="cm:size-8" aria-label={t('Actions for :title', { title: nameOf(row) })}><MoreHorizontalIcon /></Button>
                                                    </DropdownMenuTrigger>
                                                    {/* A dialog opened from the menu keeps the focus: taking it back, late, would select what is typed there. */}
                                                    <DropdownMenuContent align="end" onCloseAutoFocus={(e: Event) => { if (document.querySelector('[role="dialog"][data-state="open"]')) e.preventDefault(); }}>
                                                        {menus[index]!.map((item) => item.href
                                                            ? <DropdownMenuItem key={item.label} asChild><Link href={item.href}>{item.label}</Link></DropdownMenuItem>
                                                            : <DropdownMenuItem key={item.label} onSelect={item.onSelect}>{item.label}</DropdownMenuItem>)}
                                                    </DropdownMenuContent>
                                                </DropdownMenu>
                                            )}
                                        </TableCell>
                                    )}
                                </TableRow>
                            );
                        })}
                    </TableBody>
                </Table>
                {/* Inside a bigger page, turning a page must not lose what is typed in the rest of it: visit() fetches the list alone. */}
                <div onClickCapture={props.only ? (e: React.MouseEvent) => {
                    const link = (e.target as HTMLElement).closest('a');
                    if (!link || e.ctrlKey || e.metaKey || e.shiftKey) return;
                    e.preventDefault();
                    visit({ page: Number(new URL(link.href).searchParams.get('page') ?? 1) });
                } : undefined}>
                    <ListFooter from={rows.from} to={rows.to} total={rows.total} page={rows.current_page} pages={rows.last_page} prevUrl={rows.prev_page_url} nextUrl={rows.next_page_url}
                        perPage={{ value: meta.perPage, options: PER_PAGE, onChange: (perPage: number) => visit({ perPage }) }} />
                </div>
            </Card>
            {confirmDialog}
        </div>
    );
}
