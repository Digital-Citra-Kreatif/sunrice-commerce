import { SchemaFormView, type SchemaFormProps } from '../../components/SchemaFormView';
import { PageHeader } from '../../components/PageHeader';
import { adminUrl, inertia, React, ui, useBreadcrumbs, t } from '../../lib/sunrice';
import { useCommerceShared } from '../../lib/store';
import { VoucherCodesPanel, type VoucherCodesProps } from '../../components/VoucherCodesPanel';

const FORM_ID = 'commerce-schema-form';

/** A page that is only a schema form (Inertia::render('Commerce/Shared/SchemaForm', [...])): Save and Delete in its header. */
export default function SchemaForm({ title, description, form, breadcrumbs = [], deleteUrl, deleteConfirm, codes, actions = [] }: {
    title: string;
    description?: string;
    form: SchemaFormProps;
    breadcrumbs?: Array<{ label: string; href?: string }>;
    deleteUrl?: string | null;
    deleteConfirm?: string;
    codes?: VoucherCodesProps | null;
    /** More header buttons (a flash sale's "End now"): a confirmed POST/PUT/DELETE to an admin path. */
    actions?: Array<{ label: string; url: string; method?: 'post' | 'put' | 'delete'; confirm?: string }>;
}) {
    const { Button } = ui;
    useCommerceShared();
    useBreadcrumbs([...breadcrumbs.map((b) => ({ ...b, href: b.href ? adminUrl(b.href) : undefined })), { label: title }]);
    const [saving, setSaving] = React.useState(false);
    const back = [...breadcrumbs].reverse().find((b) => b.href && b.href !== 'commerce');

    return (
        <div className="cm:flex cm:min-w-0 cm:max-w-5xl cm:flex-col cm:gap-6">
            <PageHeader title={title} description={description}
                back={back?.href ? { href: adminUrl(back.href), label: t('Back to :page', { page: back.label.toLowerCase() }) } : undefined}
                actions={deleteUrl || actions.length > 0 ? (
                    <>
                        {actions.map((action) => (
                            <Button key={action.url} type="button" variant="outline"
                                onClick={() => (!action.confirm || window.confirm(action.confirm)) && inertia.router.visit(adminUrl(action.url), { method: action.method ?? 'post', preserveScroll: true })}>{action.label}</Button>
                        ))}
                        {deleteUrl && (
                            <Button type="button" variant="outline" className="cm:text-destructive"
                                onClick={() => window.confirm(deleteConfirm ?? t('Delete this?')) && inertia.router.delete(adminUrl(deleteUrl))}>{t('Delete')}</Button>
                        )}
                    </>
                ) : undefined}
                primary={<Button type="submit" form={FORM_ID} disabled={saving}>{form.submitLabel}</Button>} />
            <SchemaFormView form={form} id={FORM_ID} onProcessing={setSaving} storageKey={`commerce:form:${form.action.replace(/\/\d+/g, "")}`} />
            {codes ? <VoucherCodesPanel codes={codes} /> : null}
        </div>
    );
}
