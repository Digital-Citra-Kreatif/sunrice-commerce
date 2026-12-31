import { React, adminUrl, inertia, ui, useBreadcrumbs, t } from '../../lib/sunrice';
import { KpiCard } from '../../components/KpiCard';
import { StoreTimeNote } from '../../components/StoreTimeNote';
import { PageHeader } from '../../components/PageHeader';
import { StatusBadge } from '../../components/StatusBadge';
import { useCommerceShared } from '../../lib/store';
import { rate, statusLabel } from '../../lib/marketing';
import { formatDateTime } from '../../lib/dates';
import { formatNumber } from '../../lib/numbers';
import { MissedNotice } from '../../components/MissedNotice';
import { useConfirm } from '../../components/ConfirmDialog';
import { stack } from '../../lib/stack';
import { Cut } from '../../components/Cut';

interface Props {
    campaign: {
        id: number; name: string; type: 'campaign' | 'automation'; status: string; editable: boolean; trigger: string | null; subject: string;
        started_at: string | null; finished_at: string | null; scheduled_at: string | null;
        missed_at?: string | null; grace_minutes?: number | null;
    };
    stats: { recipients: number; sent: number; failed: number; queued: number; opened: number; clicked: number; unsubscribed: number; open_rate: number; click_rate: number; converted: number; revenue: string; skipped: number };
    links: Array<{ url: string; clicks: number; unique_clicks: number }>;
    recipients: Array<{ email: string; status: string; error: string | null; sent_at: string | null; opened_at: string | null; clicked_at: string | null; unsubscribed: boolean; converted_at: string | null }>;
}

const people = (n: number) => (n === 1 ? t(':count person', { count: 1 }) : t(':count people', { count: formatNumber(n) }));
const tones: Record<string, string> = { sent: 'ok', active: 'ok', failed: 'error', paused: 'warning', missed: 'warning' };

/** Commerce/Marketing/Report: a campaign's or automation's results. Refreshes itself while emails are going out. */
export default function Report({ campaign, stats, links, recipients }: Props) {
    const { Card, CardContent, CardHeader, CardTitle, CardDescription, Button, Table, TableBody, TableCell, TableHead, TableHeader, TableRow } = ui;
    const { router, Link } = inertia;
    const automation = campaign.type === 'automation';
    const [confirm, confirmDialog] = useConfirm();
    useCommerceShared();
    useBreadcrumbs([
        { label: t('Shop'), href: adminUrl('commerce') },
        { label: t('Marketing'), href: adminUrl('commerce/marketing') },
        { label: automation ? t('Automations') : t('Campaigns'), href: adminUrl(automation ? 'commerce/marketing/automations' : 'commerce/marketing/campaigns') },
        { label: campaign.name },
    ]);

    React.useEffect(() => {
        if (stats.queued === 0 && campaign.status !== 'sending') return;
        const timer = setInterval(() => router.reload({ only: ['campaign', 'stats', 'links', 'recipients'] }), 5000);

        return () => clearInterval(timer);
    }, [stats.queued, campaign.status]); // eslint-disable-line react-hooks/exhaustive-deps

    return (
        <div className="cm:flex cm:min-w-0 cm:flex-col cm:gap-6">
            <PageHeader
                back={{ href: adminUrl(automation ? 'commerce/marketing/automations' : 'commerce/marketing/campaigns'), label: t('Back') }}
                title={campaign.name}
                description={<>{t('Subject: :subject', { subject: campaign.subject })}{campaign.trigger ? ` · ${campaign.trigger}` : ''}{campaign.started_at ? ' · ' + t('started :date', { date: formatDateTime(campaign.started_at) }) : ''}{campaign.finished_at ? ', ' + t('finished :date', { date: formatDateTime(campaign.finished_at) }) : ''}</>}
                actions={<>
                    <StatusBadge tone={tones[campaign.status] ?? 'neutral'}>{statusLabel(campaign.status)}</StatusBadge>
                    {campaign.status === 'sending' && (
                        <Button variant="outline" onClick={async () => {
                            if (await confirm({ title: t('Stop sending?'), description: t('Emails not yet sent won\'t go out.'), confirmLabel: t('Stop sending'), destructive: true })) router.post(adminUrl(`commerce/marketing/${campaign.id}/cancel`), {}, { preserveScroll: true });
                        }}>{t('Stop sending')}</Button>
                    )}
                    {campaign.editable && <Button variant="outline" asChild><Link href={adminUrl(`commerce/marketing/${campaign.id}/edit`)}>{t('Edit')}</Link></Button>}
                    <Button variant="outline" onClick={() => router.post(adminUrl(`commerce/marketing/${campaign.id}/duplicate`))}>{t('Duplicate')}</Button>
                </>}
            >
                <StoreTimeNote className="cm:mt-1.5" />
            </PageHeader>

            {campaign.status === 'missed' && <MissedNotice id={campaign.id} name={campaign.name} due={campaign.scheduled_at} graceMinutes={campaign.grace_minutes ?? null} />}
            {campaign.status === 'sending' && stats.recipients === 0 && (
                <p role="status" className="cm:rounded-md cm:border cm:border-sky-500/30 cm:bg-sky-500/5 cm:px-4 cm:py-3 cm:text-sm">
                    {t('Finding the recipients. This happens in the background; if it still says so after a few minutes, ask your developer.')}
                </p>
            )}
            {stats.queued > 0 && (
                <p role="status" className="cm:rounded-md cm:border cm:border-sky-500/30 cm:bg-sky-500/5 cm:px-4 cm:py-3 cm:text-sm">
                    {stats.queued === 1 ? t('1 email is waiting to be sent. If this number doesn\'t go down, ask your developer.') : t(':count emails are waiting to be sent. If this number doesn\'t go down, ask your developer.', { count: formatNumber(stats.queued) })}
                </p>
            )}

            <div className="cm:grid cm:gap-4 cm:sm:grid-cols-2 cm:lg:grid-cols-3 cm:xl:grid-cols-6">
                <KpiCard kpi={{ key: 'sent', label: t('Sent'), value: formatNumber(stats.sent), hint: stats.failed > 0 ? t(':count failed', { count: formatNumber(stats.failed) }) : t('of :count recipients', { count: formatNumber(stats.recipients) }) }} />
                <KpiCard kpi={{ key: 'opened', label: t('Opened'), value: rate(stats.opened, stats.sent, formatNumber), hint: people(stats.opened) }} />
                <KpiCard kpi={{ key: 'clicked', label: t('Clicked'), value: rate(stats.clicked, stats.sent, formatNumber), hint: people(stats.clicked) }} />
                <KpiCard kpi={{ key: 'ctor', label: t('Clicked after opening'), value: rate(stats.clicked, stats.opened, formatNumber), hint: t('Of those who opened') }} />
                <KpiCard kpi={{ key: 'unsubscribed', label: t('Unsubscribed'), value: rate(stats.unsubscribed, stats.sent, formatNumber), hint: people(stats.unsubscribed) }} />
                <KpiCard kpi={{ key: 'orders', label: t('Orders'), value: formatNumber(stats.converted), hint: stats.converted > 0 ? stats.revenue : t('After a click') }} />
            </div>
            <p className="cm:text-xs cm:text-muted-foreground">
                {t("Opens are counted when the email's images load, so they are approximate: some inboxes load images for everyone, others never. A click also counts as an open.")}{' '}
                {t("An order placed within a few days of clicking counts as the email's order.")}
                {stats.skipped > 0 && ' ' + t(':count not sent: they unsubscribed, already ordered, or got enough marketing emails lately (hover a status for the reason).', { count: formatNumber(stats.skipped) })}
            </p>

            <Card>
                <CardHeader><CardTitle>{t('Links')}</CardTitle><CardDescription>{t('Clicks on each link in the email.')}</CardDescription></CardHeader>
                <CardContent className="cm:p-0">
                    {links.length === 0 ? <p className="cm:px-6 cm:pb-6 cm:text-sm cm:text-muted-foreground">{t('No clicks yet.')}</p> : (
                        <Table {...stack.table}>
                            <TableHeader {...stack.group}><TableRow {...stack.row}><TableHead {...stack.head()}>{t('Link')}</TableHead><TableHead className="cm:text-right" {...stack.head()}>{t('People')}</TableHead><TableHead className="cm:text-right" {...stack.head()}>{t('Clicks')}</TableHead></TableRow></TableHeader>
                            <TableBody {...stack.group}>
                                {links.map((l) => (
                                    <TableRow key={l.url} {...stack.row}>
                                        <TableCell {...stack.title}><Cut name text={l.url}><a href={l.url} target="_blank" rel="noreferrer" className="cm:hover:underline">{l.url}</a></Cut></TableCell>
                                        <TableCell className="cm:text-right cm:tabular-nums" {...stack.field(t('People'))}>{formatNumber(l.unique_clicks)}</TableCell>
                                        <TableCell className="cm:text-right cm:tabular-nums" {...stack.field(t('Clicks'))}>{formatNumber(l.clicks)}</TableCell>
                                    </TableRow>
                                ))}
                            </TableBody>
                        </Table>
                    )}
                </CardContent>
            </Card>

            <Card>
                <CardHeader><CardTitle>{t('Latest recipients')}</CardTitle><CardDescription>{t('The 50 most recent.')}</CardDescription></CardHeader>
                <CardContent className="cm:p-0">
                    {recipients.length === 0 ? <p className="cm:px-6 cm:pb-6 cm:text-sm cm:text-muted-foreground">{t('Nobody yet.')}</p> : (
                        <Table {...stack.table}>
                            <TableHeader {...stack.group}><TableRow {...stack.row}><TableHead {...stack.head()}>{t('Email')}</TableHead><TableHead {...stack.head()}>{t('Status')}</TableHead><TableHead {...stack.head()}>{t('Sent')}</TableHead><TableHead {...stack.head()}>{t('Opened')}</TableHead><TableHead {...stack.head()}>{t('Clicked')}</TableHead><TableHead {...stack.head()}>{t('Ordered')}</TableHead></TableRow></TableHeader>
                            <TableBody {...stack.group}>
                                {recipients.map((r) => (
                                    <TableRow key={`${r.email}-${r.sent_at}`} {...stack.row}>
                                        <TableCell {...stack.title}><Cut name text={r.email}>{r.email}</Cut>{r.unsubscribed && <StatusBadge>{t('Unsubscribed')}</StatusBadge>}</TableCell>
                                        <TableCell {...stack.field(t('Status'))}><span title={r.error ?? undefined}><StatusBadge tone={tones[r.status] ?? 'neutral'}>{statusLabel(r.status)}</StatusBadge></span>{r.error && <span className="cm:ml-2 cm:text-xs cm:text-muted-foreground">{r.error}</span>}</TableCell>
                                        <TableCell {...stack.field(t('Sent'))}>{formatDateTime(r.sent_at)}</TableCell>
                                        <TableCell {...stack.field(t('Opened'))}>{formatDateTime(r.opened_at)}</TableCell>
                                        <TableCell {...stack.field(t('Clicked'))}>{formatDateTime(r.clicked_at)}</TableCell>
                                        <TableCell {...stack.field(t('Ordered'))}>{formatDateTime(r.converted_at)}</TableCell>
                                    </TableRow>
                                ))}
                            </TableBody>
                        </Table>
                    )}
                </CardContent>
            </Card>
            {confirmDialog}
        </div>
    );
}
