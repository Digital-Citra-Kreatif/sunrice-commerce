import { cn } from '../lib/cn';
import { adminUrl, inertia, ui, t } from '../lib/sunrice';
import { formatNumber } from '../lib/numbers';

export interface Kpi {
    key: string;
    label: string;
    value: string;
    hint?: string;
    href?: string;
    /** Percent change against the comparison period; null when there is nothing to compare. */
    change?: number | null;
}

/** A figure's size: the usual one, or as large as its card has room for when the amount is long ("Rp 7.791.521.400"). */
const figureSize = (value: string): string => `min(var(--figure), ${Math.floor(170 / Math.max(value.length, 1))}cqi)`;

/** A KpiCard's place while its figure loads: the same card, so nothing moves when it arrives. */
export function KpiCardSkeleton({ className }: { className?: string }) {
    const { Card, CardContent } = ui;

    return (
        <Card aria-hidden="true" className={className}>
            <CardContent className="cm:grid cm:gap-1 cm:pt-6">
                <span className="cm:my-0.5 cm:h-4 cm:w-24 cm:animate-pulse cm:rounded cm:bg-muted" />
                <span className="cm:my-1 cm:h-6 cm:w-20 cm:animate-pulse cm:rounded cm:bg-muted" />
                <span className="cm:h-4" />
            </CardContent>
        </Card>
    );
}

/** A figure with its change against the comparison period. */
export function KpiCard({ kpi, className, compact = false }: { kpi: Kpi; className?: string; /** A smaller figure on phones and tighter padding (customer page's row of five). */ compact?: boolean }) {
    const { Card, CardContent } = ui;
    const { Link } = inertia;
    const change = kpi.change ?? null;
    const body = (
        <CardContent className={cn('cm:grid cm:gap-1', compact ? 'cm:px-4 cm:pt-4 cm:sm:px-6 cm:sm:pt-5' : 'cm:pt-6')}>
            <span className="cm:text-sm cm:text-muted-foreground">{kpi.label}</span>
            <span className="cm:@container cm:min-w-0">
                <span className={cn('cm:block cm:font-semibold cm:tabular-nums cm:break-words', compact ? 'cm:[--figure:1.125rem] cm:sm:[--figure:1.5rem]' : 'cm:[--figure:1.5rem]')} style={{ fontSize: figureSize(kpi.value) }}>{kpi.value}</span>
            </span>
            {change !== null && (
                <span
                    className={cn('cm:text-xs cm:font-medium', change > 0 ? 'cm:text-emerald-600' : change < 0 ? 'cm:text-red-600' : 'cm:text-muted-foreground')}
                    title={t('Compared with the previous period')}
                >
                    <span aria-hidden>{change > 0 ? '▲' : change < 0 ? '▼' : '•'}</span> {formatNumber(Math.abs(change), { maximumFractionDigits: 1 })}%
                    <span className="cm:sr-only">{' '}{change > 0 ? t('up from the previous period') : change < 0 ? t('down from the previous period') : t('from the previous period')}</span>
                </span>
            )}
            {kpi.hint && <span className="cm:text-xs cm:text-muted-foreground">{kpi.hint}</span>}
        </CardContent>
    );

    return <Card className={cn(compact && 'cm:py-0 cm:pb-4 cm:sm:pb-5 cm:gap-0', className)}>{kpi.href ? <Link href={adminUrl(kpi.href)} className="cm:block">{body}</Link> : body}</Card>;
}
