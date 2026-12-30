import { adminUrl, fetchJson, inertia, React, t, toast, ui } from '../lib/sunrice';
import { StoreTimeNote } from './StoreTimeNote';
import { formatDateTime } from '../lib/dates';
import { useConfirm } from './ConfirmDialog';
import { StatusBadge } from './StatusBadge';
import { stack } from '../lib/stack';

export interface WebhookDetails {
    secret: { ending: string; unseen: boolean; url: string; renew_url: string };
    switched_off: string | null;
    deliveries: Array<{ id: number; event: string; at: string | null; status: string; tone: string; detail: string | null; attempts: number }>;
}

/**
 * A webhook's signing secret: whole once, right after it is made or renewed,
 * then only its last characters. The whole one comes from a request of its
 * own and stays in this component: in the page's props it would be kept in
 * the browser's history.
 */
export function WebhookSecret({ webhook }: { webhook: WebhookDetails }) {
    const { Button, Card, CardContent, CardDescription, CardHeader, CardTitle, Input } = ui;
    const { ending, unseen, url, renew_url } = webhook.secret;
    const [secret, setSecret] = React.useState<string | null>(null);
    const [busy, setBusy] = React.useState(false);
    const [confirm, confirmDialog] = useConfirm();
    const asked = React.useRef(false);
    const load = (from: string, failed: string) => {
        setBusy(true);

        return fetchJson<{ secret: string }>(adminUrl(from), { method: 'POST' })
            .then((answer) => setSecret(answer.secret), () => { toast.error(failed); })
            .finally(() => {
                setBusy(false);
                inertia.router.reload({ only: ['webhook'] });
            });
    };

    React.useEffect(() => {
        if (!unseen || asked.current) return;
        asked.current = true;
        void load(url, t('The signing secret couldn\'t be shown. Renew it to get one you can copy.'));
    }, []);

    const renew = async () => {
        if (await confirm({
            title: t('Are you sure?'),
            description: t('Renew the signing secret? The receiving site needs the new one: until it has it, it can\'t check what the store sends.'),
            confirmLabel: t('Renew'), destructive: true,
        })) void load(renew_url, t('The signing secret couldn\'t be renewed. Try again.'));
    };
    const copy = () => {
        const failed = () => { toast.error(t('Copying failed: select the text and copy it yourself.')); };
        if (!navigator.clipboard) return failed();
        navigator.clipboard.writeText(secret ?? '').then(() => { toast.success(t('Copied.')); }, failed);
    };

    return (
        <>
            {confirmDialog}
            {webhook.switched_off && <p className="cm:rounded-lg cm:border cm:border-amber-500/40 cm:bg-amber-500/10 cm:p-3 cm:text-sm">{webhook.switched_off}</p>}
            <Card className={secret ? 'cm:border-primary' : undefined}>
                <CardHeader>
                    <CardTitle>{t('Signing secret')}</CardTitle>
                    <CardDescription>{secret ? t('Copy it now: it won\'t be shown again. The receiving site uses it to check that a delivery comes from this store.')
                        : t('The receiving site uses it to check that a delivery comes from this store. It is shown once, when it is made.')}</CardDescription>
                </CardHeader>
                <CardContent className="cm:flex cm:flex-wrap cm:items-center cm:gap-2">
                    {secret ? (
                        <>
                            <Input readOnly value={secret} className="cm:min-w-0 cm:flex-1 cm:font-mono" aria-label={t('The new signing secret')} onFocus={(e: React.FocusEvent<HTMLInputElement>) => e.target.select()} />
                            <Button type="button" variant="outline" onClick={copy}>{t('Copy')}</Button>
                        </>
                    ) : (
                        <>
                            <span className="cm:font-mono cm:text-sm"><span aria-hidden="true">•••• </span><span className="cm:sr-only">{t('Ends in')} </span>{ending}</span>
                            <Button type="button" variant="outline" className="cm:ml-auto" disabled={busy} onClick={() => void renew()}>{t('Renew')}</Button>
                        </>
                    )}
                </CardContent>
            </Card>
        </>
    );
}

/** A webhook's latest deliveries. */
export function WebhookPanel({ webhook }: { webhook: WebhookDetails }) {
    const { Card, CardContent, CardHeader, CardTitle, Table, TableBody, TableCell, TableHead, TableHeader, TableRow } = ui;

    return (
        <Card>
            <CardHeader>
                <CardTitle>{t('Recent deliveries')}</CardTitle>
                {webhook.deliveries.length > 0 && <StoreTimeNote />}
            </CardHeader>
            <CardContent>
                {webhook.deliveries.length === 0 ? <p className="cm:text-sm cm:text-muted-foreground">{t('No deliveries yet.')}</p> : (
                    <Table {...stack.table}>
                        <TableHeader {...stack.group}>
                            <TableRow {...stack.row}><TableHead {...stack.head()}>{t('What happened')}</TableHead><TableHead {...stack.head()}>{t('Result')}</TableHead></TableRow>
                        </TableHeader>
                        <TableBody {...stack.group}>
                            {webhook.deliveries.map((delivery) => (
                                <TableRow key={delivery.id} {...stack.row}>
                                    <TableCell className="cm:align-top cm:whitespace-normal" {...stack.title}>
                                        {delivery.event}
                                        <div className="cm:text-xs cm:text-muted-foreground">{formatDateTime(delivery.at)}</div>
                                    </TableCell>
                                    <TableCell className="cm:align-top cm:whitespace-normal" {...stack.field(t('Result'))}>
                                        <div>
                                            <StatusBadge tone={delivery.tone}>{delivery.status}</StatusBadge>
                                            {delivery.detail && <div className="cm:mt-1 cm:text-xs cm:text-muted-foreground">{delivery.detail}</div>}
                                            {delivery.attempts > 1 && <div className="cm:text-xs cm:text-muted-foreground">{t('Tried :count times', { count: delivery.attempts })}</div>}
                                        </div>
                                    </TableCell>
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>
                )}
            </CardContent>
        </Card>
    );
}
