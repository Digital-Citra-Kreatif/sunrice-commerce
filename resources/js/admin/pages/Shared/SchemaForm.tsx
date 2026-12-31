import { SettingsFrame, type SettingsNavigation } from '../../components/SettingsLayout';
import { SchemaFormView, type SchemaFormProps } from '../../components/SchemaFormView';
import { PageHeader, Saving } from '../../components/PageHeader';
import { adminUrl, inertia, React, toast, ui, useBreadcrumbs, t } from '../../lib/sunrice';
import { useCommerceShared } from '../../lib/store';
import { VoucherCodesPanel, type VoucherCodesProps } from '../../components/VoucherCodesPanel';
import { WebhookPanel, WebhookSecret, type WebhookDetails } from '../../components/WebhookPanel';
import { useConfirm, type ConfirmRequest } from '../../components/ConfirmDialog';
import { StatusBadge } from '../../components/StatusBadge';

const FORM_ID = 'commerce-schema-form';

/** A page that is only a schema form (Inertia::render('Commerce/Shared/SchemaForm', [...])): Save and Delete in its header. */
export default function SchemaForm({ settingsNavigation, title, description, copy, status, form, breadcrumbs = [], deleteUrl, deleteConfirm, codes, webhook, actions = [] }: {
    settingsNavigation?: SettingsNavigation;
    title: string;
    description?: string;
    /** A code shown under the title as a badge that copies it (a voucher's code). */
    copy?: { text: string; label: string } | null;
    /** The record's state as a badge under the title ("Active", tone ok). */
    status?: { label: string; tone: string } | null;
    form: SchemaFormProps;
    breadcrumbs?: Array<{ label: string; href?: string }>;
    deleteUrl?: string | null;
    /** The Delete dialog's question ("Delete this zone and its methods?"), or its words ({ title, description, confirmLabel }). */
    deleteConfirm?: ConfirmRequest | null;
    codes?: VoucherCodesProps | null;
    /** A webhook's signing secret, above its form, and its latest deliveries, below. */
    webhook?: WebhookDetails | null;
    /** More header buttons (a flash sale's "End now"): a POST/PUT/DELETE to an admin path, after `confirm` (a question or the dialog's words) when given. */
    actions?: Array<{ label: string; url: string; method?: 'post' | 'put' | 'delete'; confirm?: ConfirmRequest | null }>;
}) {
    const { Button } = ui;
    useCommerceShared();
    useBreadcrumbs([...breadcrumbs.map((b) => ({ ...b, href: b.href ? adminUrl(b.href) : undefined })), { label: title }]);
    const [saving, setSaving] = React.useState(false);
    const [confirm, confirmDialog] = useConfirm();
    const back = [...breadcrumbs].reverse().find((b) => b.href && b.href !== 'commerce');

    return (
        <SettingsFrame settingsNavigation={settingsNavigation}>
            <div className="cm:flex cm:min-w-0 cm:max-w-5xl cm:flex-col cm:gap-6">
                <PageHeader title={title} description={copy || status ? (
                    <span className="cm:flex cm:flex-wrap cm:items-center cm:gap-2">
                        {status && <StatusBadge tone={status.tone}>{status.label}</StatusBadge>}
                        {copy && <CopyBadge text={copy.text} label={copy.label} />}
                        {description && <span>{description}</span>}
                    </span>
                ) : description}
                    back={back?.href ? { href: adminUrl(back.href), label: t('Back to :page', { page: back.label.toLowerCase() }) } : undefined}
                    actions={deleteUrl || actions.length > 0 ? (
                        <>
                            {actions.map((action) => (
                                <Button key={action.url} type="button" variant="outline"
                                    onClick={async () => {
                                        if (action.confirm && !await confirm(action.confirm, { confirmLabel: action.label })) return;
                                        inertia.router.visit(adminUrl(action.url), { method: action.method ?? 'post', preserveScroll: true });
                                    }}>{action.label}</Button>
                            ))}
                            {deleteUrl && (
                                // As the CMS's entry editor: an outline trash icon before Save, with the styled confirm.
                                <Button type="button" variant="outline" size="icon" className="cm:text-destructive" aria-label={t('Delete')} title={t('Delete')}
                                    onClick={async () => {
                                        if (await confirm(deleteConfirm || t('Delete this?'), { confirmLabel: t('Delete'), destructive: true })) inertia.router.delete(adminUrl(deleteUrl));
                                    }}><TrashIcon /></Button>
                            )}
                        </>
                    ) : undefined}
                    primary={<Button type="submit" form={FORM_ID} disabled={saving}>{saving && <Saving />}{form.submitLabel}</Button>} />
                {webhook ? <WebhookSecret key={webhook.secret.url} webhook={webhook} /> : null}
                <SchemaFormView key={`${form.method}:${form.action}`} form={form} id={FORM_ID} onProcessing={setSaving} storageKey={`commerce:form:${form.action.replace(/\/\d+/g, "")}`} />
                {codes ? <VoucherCodesPanel codes={codes} /> : null}
                {webhook ? <WebhookPanel webhook={webhook} /> : null}
                {confirmDialog}
            </div>
        </SettingsFrame>
    );
}

function TrashIcon() {
    return (
        <svg aria-hidden="true" viewBox="0 0 24 24" className="cm:size-4" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
            <path d="M3 6h18" /><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6" /><path d="M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" /><path d="M10 11v6" /><path d="M14 11v6" />
        </svg>
    );
}

/** A code in a small monospace badge; a click copies it. */
function CopyBadge({ text, label }: { text: string; label: string }) {
    const [copied, setCopied] = React.useState(false);
    const copy = () => {
        if (!navigator.clipboard) return;
        navigator.clipboard.writeText(text).then(() => {
            setCopied(true);
            window.setTimeout(() => setCopied(false), 1500);
        }, () => toast.error(t('Copy failed.')));
    };

    return (
        <button type="button" onClick={copy} aria-label={`${label}: ${text}`} title={label}
            className="cm:inline-flex cm:items-center cm:gap-1.5 cm:rounded-md cm:border cm:bg-muted/50 cm:px-2 cm:py-0.5 cm:font-mono cm:text-xs cm:font-medium cm:text-foreground cm:hover:bg-muted cm:focus-visible:ring-2 cm:focus-visible:ring-ring cm:focus-visible:outline-none">
            {text}
            <svg aria-hidden="true" viewBox="0 0 24 24" className="cm:size-3.5 cm:text-muted-foreground" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
                {copied ? <path d="M20 6 9 17l-5-5" /> : <><rect width="14" height="14" x="8" y="8" rx="2" /><path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2" /></>}
            </svg>
            <span aria-live="polite" className="cm:sr-only">{copied ? t('Copied') : ''}</span>
        </button>
    );
}
