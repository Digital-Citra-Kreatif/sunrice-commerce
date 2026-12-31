import { React, adminUrl, inertia, ui, useBreadcrumbs, t } from '../../lib/sunrice';
import { Chart } from '../../components/Chart';
import { EmptyState } from '../../components/EmptyState';
import { KpiCard } from '../../components/KpiCard';
import { StoreTimeNote } from '../../components/StoreTimeNote';
import { PageHeader } from '../../components/PageHeader';
import { cn } from '../../lib/cn';
import { formatCompactMoney, formatMoney } from '../../lib/money';
import { formatDate, formatDateTime } from '../../lib/dates';
import { formatNumber } from '../../lib/numbers';
import { useCommerceShared } from '../../lib/store';
import { stack } from '../../lib/stack';
import { Cut } from '../../components/Cut';

type Kind = 'text' | 'money' | 'count' | 'percent' | 'date' | 'datetime';
type Row = Record<string, unknown> & { href?: string | null; url?: string | null };

interface Props {
    report: { key: string; label: string; description: string; usesDates: boolean; views?: Array<{ key: string; label: string }>; view?: string | null };
    reports: Array<{ key: string; label: string }>;
    period: { from: string; to: string; preset: string | null; interval: string; compare: string; presets: Record<string, string> };
    result: {
        columns: Array<{ key: string; label: string; kind: Kind }>;
        rows: Row[];
        totals: Row | null;
        chart: { kind: 'line' | 'bar'; xKey: string; series: Array<{ key: string; label: string }>; data: Row[] } | null;
        summary: Array<{ key: string; label: string; kind: Kind; value: number; previous: number | null; change: number | null }>;
        /** A link at the end of each row with a `url` (opens in a new tab). */
        actionLabel?: string | null;
    };
    exportUrl: string | null;
    dataMayBeDelayed: boolean;
}

const count = (v: number) => formatNumber(v, { maximumFractionDigits: 0 });

function format(value: unknown, kind: Kind): string {
    if (value === null || value === undefined || value === '') return '—';
    if (kind === 'datetime' && typeof value === 'string' && /^\d{4}-\d{2}-\d{2} \d{2}:\d{2}/.test(value)) {
        // Already the store's local time (StoreTime::local()): read as-is, not in the browser's zone.
        return formatDateTime(`${value.replace(' ', 'T').slice(0, 16)}:00Z`, 'UTC');
    }
    if (typeof value !== 'number') return kind === 'date' && /^\d{4}-\d{2}-\d{2}$/.test(String(value)) ? formatDate(String(value)) : String(value);
    if (kind === 'money') return formatMoney(value);
    if (kind === 'percent') return `${formatNumber(value, { maximumFractionDigits: 1 })}%`;
    return count(value);
}

const numeric = (kind: Kind) => kind === 'money' || kind === 'count' || kind === 'percent';

export default function ReportShow({ report, reports, period, result, exportUrl, dataMayBeDelayed }: Props) {
    const { Card, CardContent, CardHeader, CardTitle, CardDescription, Button, Input, Label, Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
        Table, TableBody, TableCell, TableHead, TableHeader, TableRow } = ui;
    const { Link, router } = inertia;
    useCommerceShared();
    useBreadcrumbs([{ label: t('Shop'), href: adminUrl('commerce') }, { label: t('Reports'), href: adminUrl('commerce/reports') }, { label: report.label }]);
    const [from, setFrom] = React.useState(period.from);
    const [to, setTo] = React.useState(period.to);
    const visit = (query: Record<string, string>) =>
        router.get(adminUrl(`commerce/reports/${report.key}`), { from: period.from, to: period.to, interval: period.interval, compare: period.compare, ...(report.view ? { view: report.view } : {}), ...query }, { preserveScroll: true });
    const views = report.views ?? [];
    const action = result.actionLabel && result.rows.some((row) => row.url) ? result.actionLabel : null;
    const chartMoney = !!result.chart && result.columns.find((c) => c.key === result.chart?.series[0]?.key)?.kind === 'money';
    const chartFormat = chartMoney ? (v: number) => formatMoney(v) : count;

    return (
        <div className="cm:flex cm:min-w-0 cm:flex-col cm:gap-6">
            <PageHeader title={t('Reports')} description={report.description || undefined}
                menu={exportUrl ? [{ label: t('Export CSV'), href: exportUrl, download: true }] : undefined}>
                {result.columns.some((c) => c.kind === 'datetime') && <StoreTimeNote className="cm:mt-1.5" />}
            </PageHeader>

            {dataMayBeDelayed && (
                <p role="status" className="cm:rounded-md cm:border cm:bg-muted cm:px-4 cm:py-3 cm:text-sm">
                    {t('Report totals may be out of date. The store has not received a recent queue worker heartbeat.')}
                </p>
            )}

            <nav aria-label={t('Reports')} className="cm:flex cm:flex-wrap cm:gap-1">
                {reports.map((r) => (
                    <Link key={r.key} href={adminUrl(`commerce/reports/${r.key}`)} aria-current={r.key === report.key ? 'page' : undefined}
                        className={cn('cm:rounded-md cm:px-3 cm:py-1.5 cm:text-sm', r.key === report.key ? 'cm:bg-primary cm:text-primary-foreground' : 'cm:hover:bg-muted')}>
                        {r.label}
                    </Link>
                ))}
            </nav>

            {report.usesDates && (
                <Card>
                    <CardContent className="cm:flex cm:flex-wrap cm:items-end cm:gap-3 cm:pt-6">
                        <div className="cm:grid cm:gap-1">
                            <Label htmlFor="report-preset">{t('Period')}</Label>
                            <Select value={period.preset ?? 'custom'} onValueChange={(value: string) => value !== 'custom' && router.get(adminUrl(`commerce/reports/${report.key}`), { period: value, compare: period.compare, ...(report.view ? { view: report.view } : {}) }, { preserveScroll: true })}>
                                <SelectTrigger id="report-preset" className="cm:w-44"><SelectValue /></SelectTrigger>
                                <SelectContent>
                                    {Object.entries(period.presets).map(([key, label]) => <SelectItem key={key} value={key}>{t(label)}</SelectItem>)}
                                    <SelectItem value="custom">{t('Custom')}</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>
                        <form className="cm:flex cm:flex-wrap cm:items-end cm:gap-3" onSubmit={(e: React.FormEvent) => { e.preventDefault(); visit({ from, to }); }}>
                            <div className="cm:grid cm:gap-1">
                                <Label htmlFor="report-from">{t('From')}</Label>
                                <Input id="report-from" type="date" value={from} max={to} onChange={(e: React.ChangeEvent<HTMLInputElement>) => setFrom(e.target.value)} />
                            </div>
                            <div className="cm:grid cm:gap-1">
                                <Label htmlFor="report-to">{t('To')}</Label>
                                <Input id="report-to" type="date" value={to} min={from} onChange={(e: React.ChangeEvent<HTMLInputElement>) => setTo(e.target.value)} />
                            </div>
                            <Button type="submit" variant="outline">{t('Apply')}</Button>
                        </form>
                        <div className="cm:grid cm:gap-1">
                            <Label htmlFor="report-compare">{t('Compare with')}</Label>
                            <Select value={period.compare} onValueChange={(value: string) => visit({ compare: value })}>
                                <SelectTrigger id="report-compare" className="cm:w-44"><SelectValue /></SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="previous">{t('Previous period')}</SelectItem>
                                    <SelectItem value="year">{t('Same period last year')}</SelectItem>
                                    <SelectItem value="none">{t('Nothing')}</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>
                        {report.key === 'sales' && (
                            <div className="cm:grid cm:gap-1">
                                <Label htmlFor="report-interval">{t('Group by')}</Label>
                                <Select value={period.interval} onValueChange={(value: string) => visit({ interval: value })}>
                                    <SelectTrigger id="report-interval" className="cm:w-32"><SelectValue /></SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="day">{t('Day')}</SelectItem>
                                        <SelectItem value="week">{t('Week')}</SelectItem>
                                        <SelectItem value="month">{t('Month')}</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>
                        )}
                    </CardContent>
                </Card>
            )}

            {views.length > 1 && (
                <nav aria-label={report.label} className="cm:inline-flex cm:w-fit cm:flex-wrap cm:gap-1 cm:rounded-lg cm:bg-muted cm:p-1">
                    {views.map((v) => (
                        <Button key={v.key} type="button" size="sm" variant={v.key === report.view ? 'default' : 'ghost'} aria-current={v.key === report.view ? 'page' : undefined}
                            onClick={() => v.key !== report.view && visit({ view: v.key })}>
                            {v.label}
                        </Button>
                    ))}
                </nav>
            )}

            {result.summary.length > 0 && (
                <div className="cm:grid cm:gap-4 cm:sm:grid-cols-2 cm:lg:grid-cols-5">
                    {result.summary.map((s) => <KpiCard key={s.key} kpi={{ key: s.key, label: s.label, value: format(s.value, s.kind), change: s.change }} />)}
                </div>
            )}

            {result.chart && result.chart.data.length > 0 && (
                <Card>
                    <CardHeader>
                        <CardTitle>{report.label}</CardTitle>
                        {report.usesDates && <CardDescription>{format(period.from, 'date')} – {format(period.to, 'date')}</CardDescription>}
                    </CardHeader>
                    <CardContent>
                        <Chart label={report.label} kind={result.chart.kind} data={result.chart.data} xKey={result.chart.xKey} series={result.chart.series}
                            format={chartFormat} formatAxis={chartMoney ? (v: number) => formatCompactMoney(v) : undefined} formatX={result.chart.xKey === 'date' ? (v) => format(v, 'date') : undefined} />
                    </CardContent>
                </Card>
            )}

            <Card>
                <CardContent className="cm:pt-6">
                    {result.rows.length === 0 ? (
                        <EmptyState title={t('Nothing to show')} description={report.usesDates ? t('There is no data for this period.') : t('Nothing needs attention.')} />
                    ) : (
                        <Table {...stack.table} className={`${stack.table.className} cm:lg:max-2xl:[&_:is(th,td)]:px-1.5 cm:lg:[&_th]:whitespace-normal`}>
                            <TableHeader {...stack.group}>
                                <TableRow {...stack.row}>
                                    {result.columns.map((c) => <TableHead key={c.key} className={numeric(c.kind) ? 'cm:text-right' : undefined} {...stack.head()}>{c.label}</TableHead>)}
                                    {action && <TableHead {...stack.head('actions')}><span className="cm:sr-only">{action}</span></TableHead>}
                                </TableRow>
                            </TableHeader>
                            <TableBody {...stack.group}>
                                {result.rows.map((row, i) => (
                                    <TableRow key={i} {...stack.row}>
                                        {result.columns.map((c, j) => (
                                            <TableCell key={c.key} className={cn(numeric(c.kind) && 'cm:text-right cm:tabular-nums')} {...(j === 0 ? stack.title : stack.field(c.label))}>
                                                <Cut name={j === 0} text={numeric(c.kind) ? undefined : format(row[c.key], c.kind)}>
                                                    {j === 0 && row.href ? <Link href={adminUrl(row.href)} className="cm:font-medium cm:underline-offset-4 cm:hover:underline">{format(row[c.key], c.kind)}</Link> : format(row[c.key], c.kind)}
                                                </Cut>
                                            </TableCell>
                                        ))}
                                        {action && (
                                            <TableCell className="cm:text-right cm:whitespace-nowrap" {...stack.cell('trash-actions')}>
                                                {row.url ? (
                                                    <a href={row.url} target="_blank" rel="noopener noreferrer" className="cm:text-sm cm:underline-offset-2 cm:hover:underline">
                                                        {action} <span aria-hidden="true">↗</span>
                                                    </a>
                                                ) : null}
                                            </TableCell>
                                        )}
                                    </TableRow>
                                ))}
                                {result.totals && (
                                    <TableRow className="cm:font-semibold" {...stack.row}>
                                        {result.columns.map((c, j) => <TableCell key={c.key} className={cn(numeric(c.kind) && 'cm:text-right cm:tabular-nums')} {...(j === 0 ? stack.title : stack.field(c.label))}>{format(result.totals?.[c.key], c.kind)}</TableCell>)}
                                        {action && <TableCell {...stack.cell('trash-actions')} />}
                                    </TableRow>
                                )}
                            </TableBody>
                        </Table>
                    )}
                </CardContent>
            </Card>
        </div>
    );
}
