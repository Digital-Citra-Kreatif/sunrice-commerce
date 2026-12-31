import { SettingsFrame, type SettingsNavigation } from '../../components/SettingsLayout';
import { adminUrl, inertia, ui, useBreadcrumbs, t } from '../../lib/sunrice';
import { DataTable, type DataTableProps } from '../../components/DataTable';
import { PageHeader } from '../../components/PageHeader';
import { StatusBadge } from '../../components/StatusBadge';
import { useCommerceShared } from '../../lib/store';

/**
 * A list page for commerce records (vouchers, pricing rules, flash sales…):
 * Inertia::render('Commerce/Shared/ResourceIndex', [title, description, createUrl, …DataTable props]).
 * Rows link to row.href; columns of type "badge" read row[key + '_tone'] for their color. An
 * exportUrl adds an "Export CSV" button that carries the list's current filters and search.
 */
export default function ResourceIndex(props: DataTableProps & { settingsNavigation?: SettingsNavigation; title: string; description?: string; createUrl?: string | null; createLabel?: string; bulkUrl?: string; exportUrl?: string | null }) {
    const { Button, TrashBanner } = ui;
    const { Link, router } = inertia;
    const trashed = props.trash?.on === true;
    useCommerceShared();
    useBreadcrumbs([{ label: t('Shop'), href: adminUrl('commerce') }, ...(props.settingsNavigation ? [{ label: t('Store settings'), href: adminUrl('commerce/settings') }] : []), { label: props.title }]);

    return (
        <SettingsFrame settingsNavigation={props.settingsNavigation}>
            <div className="cm:flex cm:min-w-0 cm:flex-col cm:gap-6">
                <PageHeader title={props.title} trashed={trashed} description={trashed ? undefined : props.description}
                    primary={props.createUrl && !trashed ? <Button asChild><Link href={adminUrl(props.createUrl)}>{props.createLabel ?? t('New')}</Link></Button> : undefined}
                    menu={props.exportUrl && !trashed ? [{ label: t('Export CSV'), href: props.exportUrl + window.location.search, download: true }] : undefined} />
                {trashed && <TrashBanner items={props.title.toLowerCase()} onBack={() => router.get(window.location.pathname)} />}
                <DataTable
                    {...props}
                    items={props.title.toLowerCase()}
                    bulkUrl={props.bulkUrl ? adminUrl(props.bulkUrl) : undefined}
                    rowHref={(row: { href?: string }) => (row.href ? adminUrl(row.href) : null)}
                    emptyAction={props.createUrl ? <Button asChild variant="outline" size="sm"><Link href={adminUrl(props.createUrl)}>{props.createLabel ?? t('New')}</Link></Button> : undefined}
                    renderCell={(row: Record<string, unknown>, column: { key: string; type?: string }) =>
                        column.type === 'badge' && row[column.key] != null
                            ? <StatusBadge tone={(row[`${column.key}_tone`] as string) ?? 'neutral'}>{String(row[column.key])}</StatusBadge>
                            : undefined}
                />
            </div>
        </SettingsFrame>
    );
}
