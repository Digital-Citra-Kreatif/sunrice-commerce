import type { ReactNode } from 'react';
import { adminUrl, fetchJson, inertia, React, ui, useBreadcrumbs, t } from '../../lib/sunrice';
import { useCommerceShared } from '../../lib/store';
import { cn } from '../../lib/cn';
import { PageHeader } from '../../components/PageHeader';
import { SchemaFormView, type SchemaFormProps } from '../../components/SchemaFormView';
import { DataTable, type DataTableProps } from '../../components/DataTable';
import { StatusBadge } from '../../components/StatusBadge';

type Tab = { key: string; label: string; href: string };
type Table = DataTableProps & { createUrl?: string | null; createLabel?: string };
type CheckRow = { id: number; label: string; price: string; rate: string; points: string; capped: boolean; reason: string };

const FORM_ID = 'commerce-loyalty-form';

const DESCRIPTIONS: Record<string, string> = {
    earning: 'What completed orders earn: the default rate, and rules for some products, dates or customer roles.',
    spending: 'How customers use their points at checkout.',
    bonuses: 'Points given for actions, on top of what orders earn.',
    expiry: 'When points expire, the reminder before, and where the store shows what an order earns.',
    customers: 'What customers have to spend. Open one to see their history or add or take points.',
    'gift-cards': 'Codes customers redeem for loyalty points in My Account → Points: bought with a gift card product, or made here.',
};

/**
 * Shop → Loyalty: one page per tab (commerce/loyalty/{tab}). Settings tabs
 * save their own part of the loyalty settings with the header's Save; the
 * lists inside reload only their own prop when searched or paged.
 */
export default function Section({ tab, tabs, form, defaultRate, rules, check, emails, customers, giftCards }: {
    tab: string;
    tabs: Tab[];
    form: SchemaFormProps | null;
    defaultRate?: string;
    rules?: Table | null;
    check?: { url: string; roles: Array<{ value: string; label: string }> };
    emails?: Array<{ key: string; label: string; description: string; href: string }>;
    customers?: Table;
    giftCards?: Table | null;
}) {
    const { Button } = ui;
    useCommerceShared();
    const current = tabs.find((x) => x.key === tab);
    useBreadcrumbs([{ label: t('Shop'), href: adminUrl('commerce') }, { label: t('Loyalty'), href: adminUrl('commerce/loyalty') }, { label: current?.label ?? '' }]);
    const [saving, setSaving] = React.useState(false);

    return (
        <div className="cm:flex cm:min-w-0 cm:max-w-5xl cm:flex-col cm:gap-6">
            <PageHeader title={t('Loyalty')} description={t(DESCRIPTIONS[tab] ?? '')}
                primary={form ? <Button type="submit" form={FORM_ID} disabled={saving}>{t('Save')}</Button> : undefined} />
            <LoyaltyTabs tabs={tabs} current={tab} />
            {tab === 'gift-cards' && giftCards && <ListCard title={t('Codes')} table={giftCards} prop="giftCards" />}
            {form && <SchemaFormView key={tab} form={form} id={FORM_ID} onProcessing={setSaving} storageKey={`commerce:loyalty:${tab}`} />}
            {tab === 'earning' && rules && (
                <ListCard title={t('Earning rules')} prop="rules" table={rules}
                    description={t('Exceptions to the default rate (:rate): a rate rule gives the products it covers another rate; a multiplier rule (double points) multiplies what they earn. Of several rules of a kind, the highest priority wins.', { rate: defaultRate ?? '' })} />
            )}
            {tab === 'earning' && check && <ProductCheck url={check.url} roles={check.roles} />}
            {tab === 'expiry' && emails && emails.length > 0 && <EmailLinks emails={emails} />}
            {tab === 'customers' && customers && <ListTable table={customers} prop="customers" items={t('Customers')} searchPlaceholder={t('Search name or email…')} />}
        </div>
    );
}

/** The tabs: links styled as the panel's tab list, scrolling sideways on phones. */
function LoyaltyTabs({ tabs, current }: { tabs: Tab[]; current: string }) {
    const { Link } = inertia;

    return (
        <nav aria-label={t('Loyalty')} className="cm:-mt-2 cm:overflow-x-auto">
            <div className="cm:inline-flex cm:min-w-max cm:items-center cm:gap-1 cm:rounded-xl cm:bg-muted cm:p-1 cm:text-muted-foreground">
                {tabs.map((tab) => (
                    <Link key={tab.key} href={adminUrl(tab.href)} preserveScroll={false}
                        aria-current={tab.key === current ? 'page' : undefined}
                        className={cn(
                            'cm:inline-flex cm:h-8 cm:items-center cm:rounded-md cm:border cm:border-transparent cm:px-3 cm:text-sm cm:font-medium cm:whitespace-nowrap cm:text-foreground/60 cm:transition-colors cm:hover:text-foreground cm:focus-visible:ring-[3px] cm:focus-visible:ring-ring/50 cm:focus-visible:outline-none',
                            tab.key === current && 'cm:bg-background cm:text-foreground cm:shadow-sm cm:dark:border-input cm:dark:bg-input/30',
                        )}>
                        {tab.label}
                    </Link>
                ))}
            </div>
        </nav>
    );
}

function ListTable({ table, prop, items, searchPlaceholder }: { table: Table; prop: string; items: string; searchPlaceholder?: string }) {
    const { Button } = ui;
    const { Link } = inertia;

    return (
        <DataTable {...table} items={items.toLowerCase()} only={[prop, 'flash', 'errors']} searchPlaceholder={searchPlaceholder}
            rowHref={(row: { href?: string }) => (row.href ? adminUrl(row.href) : null)}
            emptyAction={table.createUrl ? <Button asChild variant="outline" size="sm"><Link href={adminUrl(table.createUrl)}>{table.createLabel ?? t('New')}</Link></Button> : undefined}
            renderCell={(row: Record<string, unknown>, column: { key: string; type?: string }) =>
                column.type === 'badge' && row[column.key] != null
                    ? <StatusBadge tone={(row[`${column.key}_tone`] as string) ?? 'neutral'}>{String(row[column.key])}</StatusBadge>
                    : undefined} />
    );
}

function ListCard({ title, description, table, prop }: { title: string; description?: string; table: Table; prop: string }) {
    const { Button } = ui;
    const { Link } = inertia;

    return (
        <section className="cm:grid cm:gap-3" aria-label={title}>
            <div className="cm:flex cm:flex-wrap cm:items-end cm:justify-between cm:gap-3">
                <div className="cm:grid cm:max-w-3xl cm:gap-1">
                    <h2 className="cm:text-base cm:font-semibold">{title}</h2>
                    {description && <p className="cm:text-sm cm:text-muted-foreground">{description}</p>}
                </div>
                {table.createUrl && <Button asChild size="sm"><Link href={adminUrl(table.createUrl)}>{table.createLabel ?? t('New')}</Link></Button>}
            </div>
            <ListTable table={table} prop={prop} items={title} />
        </section>
    );
}

function CardShell({ title, description, children }: { title: string; description?: string; children: ReactNode }) {
    const { Card, CardHeader, CardTitle, CardDescription, CardContent } = ui;

    return (
        <Card>
            <CardHeader>
                <CardTitle>{title}</CardTitle>
                {description && <CardDescription>{description}</CardDescription>}
            </CardHeader>
            <CardContent>{children}</CardContent>
        </Card>
    );
}

/** "Check a product": what matching products earn today and why (GET commerce/loyalty/check). */
function ProductCheck({ url, roles }: { url: string; roles: Array<{ value: string; label: string }> }) {
    const { Input, Label } = ui;
    const [q, setQ] = React.useState('');
    const [role, setRole] = React.useState('');
    const [rows, setRows] = React.useState<CheckRow[] | null>(null);
    const [busy, setBusy] = React.useState(false);

    React.useEffect(() => {
        const term = q.trim();
        if (term.length < 2) {
            setRows(null);
            return undefined;
        }
        const request = new AbortController();
        const timer = window.setTimeout(() => {
            setBusy(true);
            fetchJson<{ data: CheckRow[] }>(`${adminUrl(url)}?${new URLSearchParams({ q: term, role })}`, { signal: request.signal })
                .then((r) => setRows(r.data)).catch(() => undefined).finally(() => setBusy(false));
        }, 300);

        return () => { window.clearTimeout(timer); request.abort(); };
    }, [q, role, url]);

    return (
        <CardShell title={t('Check a product')} description={t('What a product earns today at its regular price, and which setting or rule decides it.')}>
            <div className="cm:grid cm:gap-4">
                <div className="cm:grid cm:gap-3 cm:sm:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
                    <div className="cm:grid cm:gap-1.5">
                        <Label htmlFor="loyalty-check-q">{t('Product')}</Label>
                        <Input id="loyalty-check-q" type="search" value={q} autoComplete="off" placeholder={t('Search product name or SKU…')}
                            onChange={(e: React.ChangeEvent<HTMLInputElement>) => setQ(e.target.value)} />
                    </div>
                    <div className="cm:grid cm:gap-1.5">
                        <Label htmlFor="loyalty-check-role">{t('Customer role')}</Label>
                        <select id="loyalty-check-role" value={role} onChange={(e) => setRole(e.target.value)}
                            className="cm:h-9 cm:w-full cm:rounded-md cm:border cm:border-input cm:bg-transparent cm:px-3 cm:text-sm cm:shadow-xs cm:focus-visible:ring-[3px] cm:focus-visible:ring-ring/50 cm:focus-visible:outline-none cm:dark:bg-input/30">
                            <option value="">{t('Any customer')}</option>
                            {roles.map((r) => <option key={r.value} value={r.value}>{r.label}</option>)}
                        </select>
                    </div>
                </div>
                <div aria-live="polite" aria-busy={busy}>
                    {rows !== null && rows.length === 0 && !busy && <p className="cm:text-sm cm:text-muted-foreground">{t('No product matches.')}</p>}
                    {rows !== null && rows.length > 0 && (
                        <ul className="cm:divide-y cm:rounded-md cm:border" data-commerce-loyalty-check="">
                            {rows.map((row) => (
                                <li key={row.id} className="cm:grid cm:gap-1 cm:px-3 cm:py-2.5 cm:sm:grid-cols-[minmax(0,1fr)_auto] cm:sm:items-center cm:sm:gap-4">
                                    <div className="cm:min-w-0">
                                        <p className="cm:text-sm cm:font-medium">{row.label} <span className="cm:text-muted-foreground">· {row.rate}</span></p>
                                        <p className="cm:text-sm cm:text-muted-foreground">{row.reason}</p>
                                    </div>
                                    <p className="cm:text-sm cm:tabular-nums cm:sm:text-right">
                                        {t(':points points on :price', { points: row.points, price: row.price })}
                                        {row.capped && <span className="cm:block cm:text-xs cm:text-muted-foreground">{t('Capped at the maximum per order')}</span>}
                                    </p>
                                </li>
                            ))}
                        </ul>
                    )}
                </div>
            </div>
        </CardShell>
    );
}

/** The loyalty emails' wording and on/off live in Settings → Emails. */
function EmailLinks({ emails }: { emails: Array<{ key: string; label: string; description: string; href: string }> }) {
    const { Link } = inertia;

    return (
        <CardShell title={t('Emails')} description={t('Their wording and whether they are sent: Settings → Emails.')}>
            <ul className="cm:grid cm:gap-3">
                {emails.map((email) => (
                    <li key={email.key} className="cm:grid cm:gap-0.5">
                        <Link href={adminUrl(email.href)} className="cm:text-sm cm:font-medium cm:underline cm:underline-offset-4 cm:hover:text-primary">{email.label}</Link>
                        <span className="cm:text-sm cm:text-muted-foreground">{email.description}</span>
                    </li>
                ))}
            </ul>
        </CardShell>
    );
}
