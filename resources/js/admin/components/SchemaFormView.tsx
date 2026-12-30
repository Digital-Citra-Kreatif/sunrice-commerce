import type { ReactNode } from 'react';
import { inertia, React, ui } from '../lib/sunrice';
import { FieldRenderer } from '../components/FieldRenderer';
import { useVersion } from './VersionConflict';
import { summaryValues, type FieldDef } from '../lib/fields';

export interface SchemaFormSection { title: string | null; description: string | null; fields: string[] }

export interface SchemaFormProps {
    fields: Array<Record<string, unknown>>;
    sections?: SchemaFormSection[];
    values: Record<string, unknown>;
    action: string;
    method: 'post' | 'put' | 'patch';
    submitLabel: string;
    /** The saved values' version (FormVersion), sent back with the save; none for a new record. */
    version?: string | null;
}

/**
 * A SchemaForm (src/Admin/SchemaForm.php) drawn as the panel draws its
 * forms: each section a card (titled ones fold away, remembered per
 * `storageKey`, saying in one line what they hold while folded, with
 * Expand all / Collapse all once there are two), fields side by side by
 * their width. With `id`, the page
 * puts the submit button where it likes (`<Button type="submit" form={id}>`,
 * in its header) and hears through `onProcessing` when a save starts and ends,
 * to disable it; without, it sits under the form. A submit while a save is
 * on its way is ignored, however it was made. The page passes the form as its
 * prop `form`: a save of a record someone else changed is refused (useVersion).
 */
export function SchemaFormView({ form, id, storageKey, footer, onProcessing }: { form: SchemaFormProps; id?: string; storageKey?: string; footer?: ReactNode; onProcessing?: (processing: boolean) => void }) {
    const { Button, Card, CardContent, CollapsibleCard, CollapsibleCardGroup, useUnsavedChanges } = ui as typeof ui & { useUnsavedChanges: (dirty: boolean, save?: () => void) => void };
    const cardSummary = (ui as unknown as { cardSummary: (values: unknown[]) => string }).cardSummary;
    const inertiaForm = inertia.useForm({ values: form.values });
    const { data, setData, errors, processing, isDirty, ...submit } = inertiaForm;
    const edit = useVersion(inertiaForm, { values: form.values }, form.version, (props) => props.form?.version);
    // Set at once (processing follows only when the request starts), so two quick clicks send one save.
    const sending = React.useRef(false);
    const save = () => {
        if (sending.current) return;
        sending.current = true;
        submit.transform((sent: typeof data) => ({ ...sent, version: edit.version() }));
        submit[form.method](form.action, { preserveScroll: true, onSuccess: edit.saved, onError: edit.refused, onFinish: () => { sending.current = false; } });
    };
    React.useEffect(() => onProcessing?.(processing), [processing, onProcessing]);
    useUnsavedChanges(isDirty, save);
    const fields = form.fields as unknown as FieldDef[];
    const sections = form.sections?.length ? form.sections : [{ title: null, description: null, fields: fields.map((f) => f.handle) }];
    const errorKeys = Object.keys(errors);
    const drawn = (handles: string[], title: string | null = null) => (
        <FieldRenderer fields={fields.filter((f) => handles.includes(f.handle))} values={data.values} errors={errors} pathPrefix="values" section={title}
            onChange={(values: Record<string, unknown>) => setData('values', values)} />
    );

    return (
        <form id={id} className="cm:flex cm:flex-col cm:gap-6" onSubmit={(e) => { e.preventDefault(); save(); }}>
            {edit.notice(save)}
            {errors.section && (
                <div role="alert" className="cm:rounded-md cm:border cm:border-destructive/40 cm:bg-destructive/5 cm:px-3 cm:py-2 cm:text-sm cm:text-destructive">
                    {errors.section}
                </div>
            )}
            <CollapsibleCardGroup key={edit.round} className="cm:gap-6">
            {sections.map((section, i) => section.title === null ? (
                <Card key={`untitled-${i}`}><CardContent>{drawn(section.fields)}</CardContent></Card>
            ) : (
                <CollapsibleCard key={section.title} title={section.title} description={section.description ?? undefined}
                    summary={cardSummary(summaryValues(fields.filter((f) => section.fields.includes(f.handle)), data.values)) || undefined}
                    storageKey={storageKey ? `${storageKey}:${section.title}` : undefined}
                    hasErrors={section.fields.some((h) => errorKeys.some((k) => k === `values.${h}` || k.startsWith(`values.${h}.`)))}>
                    {drawn(section.fields, section.title)}
                </CollapsibleCard>
            ))}
            </CollapsibleCardGroup>
            {(id === undefined || footer) && (
                <div className="cm:flex cm:items-center cm:gap-3">
                    {id === undefined && <Button type="submit" disabled={processing}>{form.submitLabel}</Button>}
                    {footer}
                </div>
            )}
        </form>
    );
}
