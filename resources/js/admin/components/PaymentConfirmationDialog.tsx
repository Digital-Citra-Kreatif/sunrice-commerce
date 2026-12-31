import { formatDate } from '../lib/dates';
import { React, adminUrl, inertia, ui, t } from '../lib/sunrice';

export type PaymentConfirmation = {
    id: number;
    order: { number: string; customer: string; href: string };
    expected: string | null;
    amount: string;
    short: boolean;
    method: string | null;
    sender_name: string;
    sender_bank: string | null;
    transferred_at: string | null;
    destination: { bank?: string; number?: string; holder?: string } | null;
    note: string | null;
    proof_url: string | null;
    proof_is_pdf: boolean;
    status: string;
    status_label: string;
    review_note: string | null;
};

/**
 * A payment proof as staff read it: a photo shows in place (opens full size in a new tab); a PDF opens in the
 * browser's PDF viewer (?view=1), or downloads (the proof URL itself). `compact` gives the small thumbnail of the order page's Payments card.
 */
export function ProofPreview({ url, pdf, alt, compact = false }: { url: string; pdf: boolean; alt: string; compact?: boolean }) {
    const { Button } = ui;
    if (pdf) {
        return (
            <span className="cm:flex cm:flex-wrap cm:items-center cm:gap-2" data-proof="pdf">
                <Button type="button" size="sm" variant="outline" asChild><a href={`${url}${url.includes('?') ? '&' : '?'}view=1`} target="_blank" rel="noopener noreferrer">{t('Open PDF proof')}</a></Button>
                <Button type="button" size="sm" variant="ghost" asChild><a href={url} download>{t('Download')}</a></Button>
            </span>
        );
    }

    return (
        <a href={url} target="_blank" rel="noopener noreferrer" data-proof="image" title={t('Open the proof full size')}
            className={compact ? 'cm:block cm:size-16 cm:shrink-0 cm:overflow-hidden cm:rounded-md cm:border cm:bg-muted' : 'cm:block'}>
            <img src={url} alt={alt} loading="lazy" decoding="async"
                className={compact ? 'cm:size-full cm:object-cover' : 'cm:max-h-72 cm:w-full cm:rounded-md cm:border cm:bg-muted cm:object-contain'} />
        </a>
    );
}

export function PaymentConfirmationDialog({ confirmation: c }: { confirmation: PaymentConfirmation }) {
    const { Button, Dialog, DialogTrigger, DialogContent, DialogFooter, DialogHeader, DialogTitle, DialogDescription, Label, Textarea } = ui;
    const [open, setOpen] = React.useState(false);
    const [rejecting, setRejecting] = React.useState(false);
    const [serverError, setServerError] = React.useState('');
    const form = inertia.useForm({ reason: '', anyway: false });
    const pending = c.status === 'submitted';
    const toggle = (next: boolean) => {
        setOpen(next);
        if (next) {
            setRejecting(false);
            setServerError('');
            form.reset();
        }
    };
    const decide = (action: 'approve' | 'reject') => {
        setServerError('');
        form.post(adminUrl(`commerce/confirmations/${c.id}/${action}`), {
            preserveScroll: true,
            onSuccess: (page: { props: { flash?: { error?: string } } }) => {
                const error = page.props.flash?.error;
                if (error) setServerError(error);
                else setOpen(false);
            },
        });
    };

    return (
        <Dialog open={open} onOpenChange={toggle}>
            <DialogTrigger asChild><Button type="button" size="sm" variant={pending ? 'default' : 'outline'}>{pending ? t('Check payment') : t('View')}</Button></DialogTrigger>
            <DialogContent className="cm:max-h-[90dvh] cm:overflow-y-auto cm:sm:max-w-xl">
                <DialogHeader>
                    <DialogTitle>{rejecting ? t('Reject payment confirmation') : t('Payment confirmation')}</DialogTitle>
                    <DialogDescription>{c.order.number} · {c.order.customer}</DialogDescription>
                </DialogHeader>
                <dl className="cm:grid cm:grid-cols-[auto_1fr] cm:gap-x-4 cm:gap-y-1 cm:text-sm">
                    <dt>{t('Amount sent')}</dt><dd className="cm:font-semibold">{c.amount}</dd>
                    <dt>{t('Expected')}</dt><dd>{c.expected ?? '—'}</dd>
                    <dt>{t('Sender')}</dt><dd>{c.sender_name}{c.sender_bank ? ` · ${c.sender_bank}` : ''}</dd>
                    <dt>{t('Transfer date')}</dt><dd>{formatDate(c.transferred_at)}</dd>
                    {c.method && <><dt>{t('Method')}</dt><dd>{c.method}</dd></>}
                    {c.destination && <><dt>{t('Destination')}</dt><dd>{[c.destination.bank, c.destination.number, c.destination.holder].filter(Boolean).join(' · ') || '—'}</dd></>}
                </dl>
                {c.note && <p className="cm:whitespace-pre-line cm:text-sm cm:text-muted-foreground">{c.note}</p>}
                {c.review_note && <p className="cm:text-sm">{t('Rejection reason')} · {c.review_note}</p>}
                {c.proof_url ? <ProofPreview url={c.proof_url} pdf={c.proof_is_pdf} alt={t('Transfer proof for :number', { number: c.order.number })} />
                    : <p className="cm:text-sm cm:text-muted-foreground">{t('No proof attached.')}</p>}
                {pending && rejecting && (
                    <label className="cm:grid cm:gap-2 cm:text-sm">
                        <span>{t('Reason sent to the customer')}</span>
                        <Textarea value={form.data.reason} maxLength={255} onChange={(event: React.ChangeEvent<HTMLTextAreaElement>) => form.setData('reason', event.target.value)} />
                        {form.errors.reason && <span role="alert" className="cm:text-destructive">{form.errors.reason}</span>}
                    </label>
                )}
                {pending && !rejecting && c.short && (
                    <Label className="cm:items-start">
                        <input type="checkbox" checked={form.data.anyway} onChange={(event) => form.setData('anyway', event.currentTarget.checked)} />
                        <span>{t('I confirm approval even though the transfer is below the expected amount.')}</span>
                    </Label>
                )}
                {serverError && <p role="alert" className="cm:text-sm cm:text-destructive">{serverError}</p>}
                <DialogFooter>
                    {pending && rejecting ? <>
                        <Button type="button" variant="outline" onClick={() => setRejecting(false)} disabled={form.processing}>{t('Back')}</Button>
                        <Button type="button" variant="destructive" onClick={() => decide('reject')} disabled={form.processing || form.data.reason.trim() === ''}>{t('Reject confirmation')}</Button>
                    </> : pending ? <>
                        <Button type="button" variant="outline" onClick={() => setRejecting(true)} disabled={form.processing}>{t('Reject')}</Button>
                        <Button type="button" onClick={() => decide('approve')} disabled={form.processing || (c.short && !form.data.anyway)}>{t('Approve')}</Button>
                    </> : <Button type="button" variant="outline" onClick={() => setOpen(false)}>{t('Close')}</Button>}
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}
