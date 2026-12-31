import { adminUrl, inertia, ui, useBreadcrumbs, t } from '../../lib/sunrice';
import { DataTable, type DataTableProps, type Paginator } from '../../components/DataTable';
import { PageHeader } from '../../components/PageHeader';
import { PaymentConfirmationDialog, type PaymentConfirmation } from '../../components/PaymentConfirmationDialog';
import { Cut } from '../../components/Cut';
import { formatDate } from '../../lib/dates';
import { useCommerceShared } from '../../lib/store';
import { StatusBadge } from '../../components/StatusBadge';

const statusLabels = () => ({ submitted: t('Waiting'), approved: t('Approved'), rejected: t('Rejected') });

export default function ConfirmationsIndex({ status, ...table }: Omit<DataTableProps, 'rows'> & { status: string; rows: Paginator<PaymentConfirmation> }) {
    const { Button } = ui;
    const { Link } = inertia;
    useCommerceShared();
    useBreadcrumbs([{ label: t('Shop'), href: adminUrl('commerce') }, { label: t('Payments to verify') }]);

    return (
        <div className="cm:flex cm:min-w-0 cm:flex-col cm:gap-6">
            <PageHeader title={t('Payments to verify')} description={t('Customers’ transfer confirmations. Review the proof and the amount expected.')} />
            <nav className="cm:flex cm:flex-wrap cm:gap-2" aria-label={t('Confirmation status')}>
                {Object.entries(statusLabels()).map(([value, label]) => (
                    <Button key={value} size="sm" variant={value === status ? 'default' : 'outline'} asChild>
                        <Link href={adminUrl(`commerce/confirmations?status=${value}`)} aria-current={value === status ? 'page' : undefined}>{label}</Link>
                    </Button>
                ))}
            </nav>
            <DataTable {...table} items={t('Payments to verify').toLowerCase()} searchPlaceholder={t('Search order number or sender…')}
                renderCell={(row: PaymentConfirmation, column) => {
                    if (column.key === 'order') return <>
                        <Link href={adminUrl(row.order.href)} className="cm:font-medium cm:hover:underline">{row.order.number}</Link>
                        <div className="cm:text-xs cm:text-muted-foreground"><Cut name text={row.order.customer}>{row.order.customer}</Cut></div>
                    </>;
                    if (column.key === 'status') return <StatusBadge tone={row.status === 'approved' ? 'ok' : row.status === 'rejected' ? 'neutral' : 'warning'}>
                        {row.status_label}
                    </StatusBadge>;
                    if (column.key === 'transferred_at') return formatDate(row.transferred_at);
                    if (column.key === 'actions') return <PaymentConfirmationDialog confirmation={row} />;
                    return undefined;
                }} />
        </div>
    );
}
