import { React, adminUrl, inertia, ui, t } from '../lib/sunrice';
import { formatDateTime } from '../lib/dates';
import { useConfirm } from './ConfirmDialog';

interface Props {
    id: number | null;
    name: string;
    due: string | null;
    graceMinutes: number | null;
    disabled?: boolean;
    /** Opens a way to pick a new time; without it the button links to the editor. */
    onReschedule?: () => void;
}

/**
 * A campaign marked "Missed" (0.6.69): it was due while the scheduler or queue was down and was reached
 * too late, so it was not sent. Says when it was due, with Send now (after a confirmation) and Reschedule.
 */
export function MissedNotice({ id, name, due, graceMinutes, disabled = false, onReschedule }: Props) {
    const { Button } = ui;
    const { router, Link } = inertia;
    const [confirm, confirmDialog] = useConfirm();
    if (id === null) return null;
    const sendNow = async () => {
        if (!await confirm({ title: t('Send ":name" now?', { name }), description: t('It goes to everyone who matches the audience today.'), confirmLabel: t('Send now') })) return;
        router.post(adminUrl(`commerce/marketing/${id}/send`), {}, { preserveScroll: true });
    };

    return (
        <div role="status" className="cm:flex cm:flex-wrap cm:items-center cm:justify-between cm:gap-3 cm:rounded-md cm:border cm:border-amber-500/40 cm:bg-amber-500/10 cm:px-4 cm:py-3 cm:text-sm">
            <div className="cm:grid cm:gap-1">
                <strong>{t('Not sent: due :date', { date: formatDateTime(due) })}</strong>
                <span className="cm:text-muted-foreground">
                    {graceMinutes === null || graceMinutes === undefined
                        ? t('The store\'s scheduler or queue was down when it was due.')
                        : t('The store\'s scheduler or queue was down when it was due, and it was reached more than :minutes minutes late, so it was not sent.', { minutes: Math.max(graceMinutes, 2) })}
                </span>
            </div>
            <div className="cm:flex cm:flex-wrap cm:gap-2">
                {onReschedule
                    ? <Button size="sm" variant="outline" disabled={disabled} onClick={onReschedule}>{t('Reschedule')}</Button>
                    : <Button size="sm" variant="outline" asChild><Link href={adminUrl(`commerce/marketing/${id}/edit`)}>{t('Reschedule')}</Link></Button>}
                <Button size="sm" disabled={disabled} title={disabled ? t('Save first') : undefined} onClick={sendNow}>{t('Send now')}</Button>
            </div>
            {confirmDialog}
        </div>
    );
}
