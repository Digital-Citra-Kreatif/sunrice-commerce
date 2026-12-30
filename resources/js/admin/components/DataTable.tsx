import * as React from 'react';
import { inertia, t } from '../lib/sunrice';
import { cellText, PER_PAGE, SEARCH_DEBOUNCE_MS, searchChange, tableQuery, type TableMeta } from '../lib/table';
import { formatNumber } from '../lib/numbers';
import { distinctBadges } from '../lib/orderBadges';
import { StoreTimeNote } from './StoreTimeNote';
import { useConfirm, type ConfirmRequest } from './ConfirmDialog';
import { ArrowDownIcon, ArrowUpDownIcon, ArrowUpIcon, ChevronLeftIcon, ChevronRightIcon, ColumnsIcon, FilterIcon, MoreHorizontalIcon, SearchIcon, XIcon } from './Icons';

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
export interface Paginator<R> { data: R[]; current_page: number; last_page: number; total: number; from: number | null; to: number | null; per_page: number }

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
    mobileBadgeColumns?: string[];
    /** Phone badge columns left out when the row's `<key>_raw` equals the value (a bare "Not required" says nothing). */
    mobileBadgeSkip?: Record<string, string>;
    searchPlaceholder?: string;
    rowHref?: (row: any) => string | null; // eslint-disable-line @typescript-eslint/no-explicit-any
    onRowClick?: (row: any) => void; // eslint-disable-line @typescript-eslint/no-explicit-any
    renderCell?: (row: any, column: Column) => React.ReactNode | undefined; // eslint-disable-line @typescript-eslint/no-explicit-any
    /** The row's "…" menu, in a last column: links (`href`) and actions. No items: no menu. */
    rowMenu?: (row: any) => Array<{ label: string; href?: string; onSelect?: () => void }>; // eslint-disable-line @typescript-eslint/no-explicit-any
    /** Under "Nothing here yet." when the list is empty and unfiltered (the page's New button). */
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
 * Commerce's list pages, drawn like the panel's resource lists: a search
 * box, filters, a Columns menu, sortable columns, the table in a card with
 * its pages at the foot, and bulk actions on the rows ticked. Every change
 * visits the page again with the new query (the server filters, sorts and
 * pages); a row opens its page when clicked anywhere.
 */
export function DataTable(props: DataTableProps) {
    const { Input, Button, Card, Checkbox, Table, TableHeader, TableBody, TableRow, TableHead, TableCell,
        Select, SelectTrigger, SelectValue, SelectContent, SelectItem,
        DropdownMenu, DropdownMenuTrigger, DropdownMenuContent, DropdownMenuLabel, DropdownMenuCheckboxItem, DropdownMenuItem,
        Popover, PopoverTrigger, PopoverContent } = ui;
    const { meta, rows } = props;
    const [search, setSearch] = React.useState(meta.search ?? '');
    const [selected, setSelected] = React.useState<Array<number | string>>([]);
    // With visibleColumns, the user picks the columns (Columns menu), kept per user under tableKey.
    const choosable = props.visibleColumns !== undefined && props.tableKey !== undefined;
    const [shown, setShown] = React.useState<string[] | undefined>(props.visibleColumns);
    const preferences = useTablePreferences(props.tableKey ?? 'commerce-table', choosable ? { columns: props.visibleColumns } : null);
    const toggleColumn = (key: string, on: boolean) => {
        const next = props.columns.map((c) => c.key).filter((k) => (k === key ? on : (shown ?? []).includes(k)));
        if (next.length === 0) return;
        setShown(next);
        void preferences.setColumns(next);
    };
    const columns = shown ? props.columns.filter((c) => shown.includes(c.key)) : props.columns;
    const mobileBadges = columns.filter((column) => column.type === 'badge' && props.mobileBadgeColumns?.includes(column.key));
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
    // Typing searches after a pause; emptying the box (its ×, Esc, backspace) shows the full list at once.
    const searchInput = React.useRef<HTMLInputElement>(null);
    const typing = React.useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
    const stopTyping = () => { clearTimeout(typing.current); typing.current = undefined; };
    React.useEffect(() => stopTyping, []);
    // Back/forward or a link changes the list's search: show it unless the user is typing.
    React.useEffect(() => {
        if (document.activeElement !== searchInput.current) setSearch(meta.search ?? '');
    }, [meta.search]);
    const changeSearch = (value: string) => {
        setSearch(value);
        stopTyping();
        const when = searchChange(value, metaRef.current.search);
        if (when === 'now') visit({ search: '' });
        if (when === 'later') typing.current = setTimeout(() => { typing.current = undefined; visit({ search: value.trim() }); }, SEARCH_DEBOUNCE_MS);
    };
    const setFilter = (key: string, value: string) => visit({ filters: { ...meta.filters, [key]: value === ALL ? '' : value } });
    const sortBy = (column: Column) => visit({ sort: column.key, direction: meta.sort === column.key && meta.direction === 'asc' ? 'desc' : 'asc' });
    const [confirm, confirmDialog] = useConfirm();
    const runBulk = async (action: BulkAction) => {
        if (action.confirm && !await confirm(action.confirm, { confirmLabel: action.label, destructive: action.variant === 'destructive' })) return;
        router.post(props.bulkUrl!, { action: action.key, ids: selected }, { preserveScroll: true, onSuccess: () => setSelected([]) });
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
    // What a row is called in its controls' names: its first column, whichever columns are shown.
    const nameOf = (row: Row) => cellText(row[props.columns[0]!.key]);
    const menus = rows.data.map((row) => props.rowMenu?.(row) ?? []);
    const hasMenus = menus.some((items) => items.length > 0);
    const span = columns.length + (bulk ? 1 : 0) + (hasMenus ? 1 : 0);

    return (
        <div className="cm:flex cm:min-w-0 cm:flex-col cm:gap-4">
            <div className="cm:flex cm:flex-wrap cm:items-center cm:gap-2">
                <form className="commerce-table-search cm:relative cm:w-full cm:max-w-xs cm:sm:w-auto cm:sm:flex-[1_1_12rem]" role="search"
                    onSubmit={(e: React.FormEvent) => { e.preventDefault(); stopTyping(); visit({ search: search.trim() }); }}>
                    <SearchIcon className="cm:pointer-events-none cm:absolute cm:top-1/2 cm:left-2.5 cm:size-4 cm:-translate-y-1/2 cm:text-muted-foreground" />
                    <Input ref={searchInput} type="search" className="commerce-table-search__input cm:pl-9 cm:pr-9" value={search} aria-label={t('Search')}
                        placeholder={props.searchPlaceholder ?? t('Search…')}
                        onChange={(e: React.ChangeEvent<HTMLInputElement>) => changeSearch(e.target.value)}
                        onKeyDown={(e: React.KeyboardEvent<HTMLInputElement>) => {
                            if (e.key === 'Escape' && search !== '') { e.preventDefault(); changeSearch(''); }
                        }} />
                    {search !== '' && (
                        <button type="button" aria-label={t('Clear search')}
                            onClick={() => { changeSearch(''); searchInput.current?.focus(); }}
                            className="commerce-table-search__clear cm:absolute cm:top-1/2 cm:right-1.5 cm:inline-flex cm:size-7 cm:-translate-y-1/2 cm:items-center cm:justify-center cm:rounded-md cm:text-muted-foreground cm:hover:bg-accent cm:hover:text-accent-foreground">
                            <XIcon className="cm:size-4" />
                        </button>
                    )}
                </form>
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
                {inline.map((filter) => filterSelect(filter, 'cm:w-40'))}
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
                {anyActive && (
                    <Button variant="ghost" onClick={() => { stopTyping(); setSearch(''); visit({ search: '', filters: {} }); }}><XIcon /> {t('Clear')}</Button>
                )}
                {choosable && (
                    <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                            <Button variant="outline" className="cm:ml-auto"><ColumnsIcon /> {t('Columns')}</Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                            <DropdownMenuLabel>{t('Show columns')}</DropdownMenuLabel>
                            {props.columns.map((c) => (
                                <DropdownMenuCheckboxItem key={c.key} checked={(shown ?? []).includes(c.key)} onSelect={(e: Event) => e.preventDefault()}
                                    onCheckedChange={(on: boolean) => toggleColumn(c.key, on)}>
                                    {c.label}
                                </DropdownMenuCheckboxItem>
                            ))}
                        </DropdownMenuContent>
                    </DropdownMenu>
                )}
            </div>
            {props.columns.some((column) => column.type === 'datetime') && <StoreTimeNote />}
            {bulk && selected.length > 0 && (
                <div className="cm:flex cm:flex-wrap cm:items-center cm:gap-2 cm:text-sm" role="region" aria-label={t('Bulk actions')}>
                    <span className="cm:text-muted-foreground">{t(':count selected', { count: formatNumber(selected.length) })}</span>
                    {props.bulkActions!.map((action) => (
                        <Button key={action.key} type="button" size="sm" variant={action.variant === 'destructive' ? 'destructive' : 'outline'} onClick={() => runBulk(action)}>{action.label}</Button>
                    ))}
                </div>
            )}
            <Card className="cm:gap-0 cm:overflow-hidden cm:py-0">
                <div className="cm:overflow-x-auto">
                    <Table>
                        <TableHeader className="cm:bg-muted/60">
                            <TableRow className="cm:hover:bg-transparent">
                                {bulk && (
                                    <TableHead className="cm:w-8">
                                        <Checkbox aria-label={t('Select all rows')} checked={ids.length > 0 && selected.length === ids.length}
                                            onCheckedChange={(on: boolean) => setSelected(on ? ids : [])} />
                                    </TableHead>
                                )}
                                {columns.map((column) => (
                                    <TableHead key={column.key} aria-sort={meta.sort === column.key ? (meta.direction === 'asc' ? 'ascending' : 'descending') : undefined}>
                                        {column.sortable ? (
                                            <button type="button" onClick={() => sortBy(column)}
                                                className="cm:-ml-2 cm:inline-flex cm:h-8 cm:items-center cm:gap-1 cm:rounded-md cm:px-2 cm:hover:bg-accent cm:hover:text-accent-foreground">
                                                {column.label}
                                                {meta.sort === column.key
                                                    ? (meta.direction === 'asc' ? <ArrowUpIcon className="cm:size-3" /> : <ArrowDownIcon className="cm:size-3" />)
                                                    : <ArrowUpDownIcon className="cm:size-3 cm:opacity-40" />}
                                            </button>
                                        ) : column.label}
                                    </TableHead>
                                ))}
                                {hasMenus && <TableHead className="cm:w-8"><span className="cm:sr-only">{t('Actions')}</span></TableHead>}
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {rows.data.length === 0 && (
                                <TableRow className="cm:hover:bg-transparent">
                                    <TableCell colSpan={span} className="cm:h-24 cm:text-center cm:text-muted-foreground">
                                        {anyActive ? t('Nothing matches.') : t('Nothing here yet.')}
                                        {!anyActive && props.emptyAction && <div className="cm:mt-3">{props.emptyAction}</div>}
                                    </TableCell>
                                </TableRow>
                            )}
                            {rows.data.map((row, index) => {
                                const href = props.rowHref?.(row) ?? null;
                                const id = row.id;
                                const open = props.onRowClick ? () => props.onRowClick!(row) : href ? () => router.visit(href) : undefined;
                                return (
                                    <TableRow key={String(id ?? index)} data-state={id !== undefined && selected.includes(id) ? 'selected' : undefined}
                                        className={[open ? 'cm:cursor-pointer' : '', props.rowClassName?.(row) ?? ''].join(' ').trim() || undefined}
                                        onClick={open ? (e: React.MouseEvent) => {
                                            // Links, buttons and checkboxes inside the row do their own thing.
                                            if ((e.target as HTMLElement).closest('a, button, input, label, [role="checkbox"], [role="menu"]')) return;
                                            open();
                                        } : undefined}>
                                        {bulk && (
                                            <TableCell>
                                                {id !== undefined && <Checkbox aria-label={t('Select :name', { name: nameOf(row) })} checked={selected.includes(id)}
                                                    onCheckedChange={(on: boolean) => setSelected((s) => (on ? [...s, id] : s.filter((x) => x !== id)))} />}
                                            </TableCell>
                                        )}
                                        {columns.map((column, i) => {
                                            const drawn = props.renderCell?.(row, column);
                                            const value = row[column.key];
                                            const content = drawn === undefined ? (column.type === 'number' && typeof value === 'number' ? formatNumber(value) : cellText(value)) : drawn;
                                            return (
                                                <TableCell key={column.key} className={column.wrap ? 'cm:min-w-44 cm:max-w-72 cm:whitespace-normal' : 'cm:whitespace-nowrap'}>
                                                    {href && i === 0 ? <Link href={href} className="cm:font-medium cm:underline-offset-4 cm:hover:underline">{content}</Link> : content}
                                                    {i === 0 && (() => {
                                                        // Without column headers, a badge that repeats one before it ("Refunded", "Refunded") says nothing new.
                                                        const badges = distinctBadges(mobileBadges.filter((badge) => badge.key !== column.key && row[badge.key] != null && !(props.mobileBadgeSkip?.[badge.key] !== undefined && row[`${badge.key}_raw`] === props.mobileBadgeSkip[badge.key])), (badge) => cellText(row[badge.key]));
                                                        return badges.length > 0 && (
                                                            <div aria-hidden="true" data-mobile-badges className="cm:mt-1 cm:flex cm:max-w-48 cm:flex-wrap cm:gap-1 cm:md:hidden">
                                                                {badges.map((badge) => <React.Fragment key={badge.key}>{props.renderCell?.(row, badge) ?? cellText(row[badge.key])}</React.Fragment>)}
                                                            </div>
                                                        );
                                                    })()}
                                                </TableCell>
                                            );
                                        })}
                                        {hasMenus && (
                                            <TableCell>
                                                {menus[index]!.length > 0 && (
                                                    <DropdownMenu>
                                                        <DropdownMenuTrigger asChild>
                                                            <Button type="button" variant="ghost" size="icon" className="cm:size-8" aria-label={t('Actions for :title', { title: nameOf(row) })}><MoreHorizontalIcon /></Button>
                                                        </DropdownMenuTrigger>
                                                        <DropdownMenuContent align="end">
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
                </div>
                <div className="cm:flex cm:flex-wrap cm:items-center cm:justify-between cm:gap-4 cm:border-t cm:px-6 cm:py-3 cm:text-sm cm:text-muted-foreground">
                    <div className="cm:flex cm:items-center cm:gap-4">
                        <span>{rows.total === 0 ? t('No rows') : t(':from–:to of :total', { from: formatNumber(rows.from ?? 0), to: formatNumber(rows.to ?? 0), total: formatNumber(rows.total) })}</span>
                        {rows.total > PER_PAGE[0]! && (
                            <Select value={String(meta.perPage)} onValueChange={(value: string) => visit({ perPage: Number(value) })}>
                                <SelectTrigger className="cm:h-8 cm:w-auto" aria-label={t('Rows per page')}><SelectValue /></SelectTrigger>
                                <SelectContent>
                                    {PER_PAGE.map((n) => <SelectItem key={n} value={String(n)}>{t(':count per page', { count: n })}</SelectItem>)}
                                </SelectContent>
                            </Select>
                        )}
                    </div>
                    {rows.last_page > 1 && (
                        <div className="cm:flex cm:items-center cm:gap-2">
                            <span>{t('Page :page of :pages', { page: rows.current_page, pages: rows.last_page })}</span>
                            <Button type="button" variant="outline" size="icon" className="cm:size-8" aria-label={t('Previous page')} disabled={rows.current_page <= 1}
                                onClick={() => visit({ page: rows.current_page - 1 })}><ChevronLeftIcon /></Button>
                            <Button type="button" variant="outline" size="icon" className="cm:size-8" aria-label={t('Next page')} disabled={rows.current_page >= rows.last_page}
                                onClick={() => visit({ page: rows.current_page + 1 })}><ChevronRightIcon /></Button>
                        </div>
                    )}
                </div>
            </Card>
            {confirmDialog}
        </div>
    );
}
