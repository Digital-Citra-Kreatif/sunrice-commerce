import type { ReactNode } from 'react';
import { React, t, ui } from '../lib/sunrice';
import { useConfirm } from './ConfirmDialog';

interface VersionedForm<T> {
    errors: unknown;
    processing: boolean;
    isDirty: boolean;
    setData: (data: T) => void;
    setDefaults: (data: T) => void;
    clearErrors: () => void;
}

/**
 * Two people saving the same record (src/Admin/FormVersion.php), for a
 * useForm() whose page gets the record's `version`:
 *
 *     const edit = useVersion(form, valuesOf(record), record.version, (props) => props.record?.version);
 *
 * Send `edit.version()` as `version` with the save, pass `edit.saved` and
 * `edit.refused` as its onSuccess and onError, and draw `edit.notice(save)`.
 * A stale save is refused: what the person typed stays, and the notice
 * offers the other version or saving over it. `edit.round` changes when
 * the form takes on other values: a key for fields with a state of their
 * own (rich text). Without a version (a new record) it does nothing.
 */
export function useVersion<T>(form: VersionedForm<T>, latest: T, version: string | null | undefined, read: (props: Record<string, any>) => string | null | undefined) {
    // The version what is typed here started from; `version` is the record's as the page last heard.
    const base = React.useRef(version ?? null);
    const [round, setRound] = React.useState(0);
    const [refusals, setRefusals] = React.useState(0);
    const message = (form.errors as Record<string, string | undefined>).version;
    const take = () => {
        base.current = version ?? null;
        form.setData(latest);
        form.setDefaults(latest);
        form.clearErrors();
        setRound((n) => n + 1);
    };
    // Something else on the page changed the record (End now, a switch): with nothing typed, show it.
    React.useEffect(() => {
        if (version && base.current && version !== base.current && !form.isDirty && !form.processing && !message) take();
    }, [version, form.isDirty, form.processing]); // eslint-disable-line react-hooks/exhaustive-deps

    return {
        round,
        version: () => base.current,
        saved: (page: { props: Record<string, any> }) => { base.current = read(page.props) ?? null; },
        refused: (errors: Record<string, string>) => { if (errors.version) setRefusals((n) => n + 1); },
        notice: (save: () => void): ReactNode => message ? (
            <VersionConflict key={refusals} message={message} processing={form.processing} onLoadTheirs={take}
                onSaveMine={() => { base.current = version ?? null; save(); }} />
        ) : null,
    };
}

/** "Someone else saved this": their version, or mine over it. Comes into view, as the save button may be far below. */
function VersionConflict({ message, processing, onSaveMine, onLoadTheirs }: { message: string; processing: boolean; onSaveMine: () => void; onLoadTheirs: () => void }) {
    const { Button } = ui;
    const [confirm, confirmDialog] = useConfirm();
    const notice = React.useRef<HTMLDivElement>(null);
    // In braces: newer browsers return a promise, which React would take for a clean-up.
    React.useEffect(() => { notice.current?.scrollIntoView({ block: 'center' }); }, []);

    return (
        <div ref={notice} role="alert" className="cm:flex cm:flex-wrap cm:items-center cm:justify-between cm:gap-3 cm:rounded-lg cm:border cm:border-destructive cm:p-3 cm:text-sm cm:text-destructive">
            <span>{message}</span>
            <span className="cm:flex cm:flex-wrap cm:gap-2">
                <Button type="button" variant="outline" size="sm" className="cm:text-foreground" onClick={onLoadTheirs}>{t('Load theirs')}</Button>
                <Button type="button" variant="destructive" size="sm" disabled={processing} onClick={async () => {
                    if (await confirm({ title: t('Save your version over theirs?'), description: t('Their changes are replaced.'), confirmLabel: t('Save mine anyway'), destructive: true })) onSaveMine();
                }}>{t('Save mine anyway')}</Button>
            </span>
            {confirmDialog}
        </div>
    );
}
