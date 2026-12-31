import { adminUrl, inertia, ui, useBreadcrumbs, t } from '../../lib/sunrice';
import { PageHeader } from '../../components/PageHeader';
import { formatMoney } from '../../lib/money';
import { formatNumber } from '../../lib/numbers';
import { useCommerceShared } from '../../lib/store';
import { InputError } from '../../components/InputError';

interface Change { from: string | number | boolean | null; to: string | number | boolean | null }
interface NewProduct { product: string; variant: string; options: { name: string; value: string }[]; price: number; stock: number | null; category: number | null; description: string | null; images: number[] | null }
interface ColumnNote { columns: string; note: string }
interface ImportResult { summary: string; skipped: { line: number; sku: string; reason: string }[] }
interface PreviewRow { line: number; sku: string; product: string; changes: Record<string, Change>; create?: NewProduct | null; error: string | null }

const MONEY = ['price', 'compare_at_price', 'cost'];
/** The columns an import can change, as the product page names them. */
const fieldLabel = (field: string): string => ({ price: t('Price'), compare_at_price: t('Compare-at price'), cost: t('Cost'), stock: t('Stock'), weight: t('Weight (g)'), active: t('Active') } as Record<string, string>)[field] ?? field;
const show = (field: string, value: Change['from']): string => {
    if (value === null || value === '') return '—';
    if (typeof value === 'boolean') return value ? t('Yes') : t('No');
    if (typeof value === 'number') return MONEY.includes(field) ? formatMoney(value) : formatNumber(value);
    return value;
};

/** Shop → Products → Import: upload a CSV, see what it changes, apply. */
export default function ProductsImport(props: { columns: ColumnNote[]; changeable: string[]; maxRows: number; canAdjustStock: boolean; canExport: boolean; canCreate?: boolean; preview: PreviewRow[] | null; token: string | null; result?: ImportResult | null }) {
    const { Button, Card, CardContent, Input, Label } = ui;
    const { useForm, router, Link } = inertia;
    useCommerceShared();
    useBreadcrumbs([{ label: t('Shop'), href: adminUrl('commerce') }, { label: t('Products'), href: adminUrl('commerce/products') }, { label: t('Import') }]);
    const upload = useForm({ file: null as File | null, create: false, publish: false });
    const rows = props.preview ?? [];
    const creating = rows.filter((r) => r.error === null && r.create);
    const products = new Set(creating.map((r) => r.create!.product.toLowerCase())).size;
    const changing = rows.filter((r) => r.error === null && (Object.keys(r.changes).length > 0 || r.create));
    const failing = rows.filter((r) => r.error !== null);

    return (
        <div className="cm:flex cm:min-w-0 cm:flex-col cm:gap-6 cm:max-w-5xl">
            <PageHeader title={t('Import products')} back={{ href: adminUrl('commerce/products'), label: t('Back') }} />
            {props.result && (
                <Card>
                    <CardContent>
                        <section className="cm:grid cm:gap-2" aria-labelledby="import-result-title">
                            <h2 id="import-result-title" className="cm:font-semibold">{t('Import results')}</h2>
                            <p className="cm:text-sm">{props.result.summary} {t('Some changes were skipped.')}</p>
                            <ul className="cm:list-disc cm:space-y-1 cm:pl-5 cm:text-sm">
                                {props.result.skipped.map((row, index) => (
                                    <li key={index}>{t('Line :line', { line: row.line })} · <strong>{row.sku}</strong> · {row.reason}</li>
                                ))}
                            </ul>
                        </section>
                    </CardContent>
                </Card>
            )}
            <Card>
                <CardContent>
                    <form className="cm:grid cm:max-w-xl cm:gap-3" onSubmit={(e) => { e.preventDefault(); upload.post(adminUrl('commerce/products/import'), { forceFormData: true }); }}>
                        <Label htmlFor="import-file">{t('CSV file')}</Label>
                        <Input id="import-file" type="file" accept=".csv,text/csv" aria-describedby="import-help"
                            onChange={(e: React.ChangeEvent<HTMLInputElement>) => upload.setData('file', e.target.files?.[0] ?? null)} />
                        <p id="import-help" className="cm:text-sm cm:text-muted-foreground">
                            {t('Start from one of these files:')}{' '}
                            <a className="cm:underline" href={adminUrl('commerce/products/import/template')}>{t('Empty template')}</a>
                            {props.canExport && <> · <a className="cm:underline" href={adminUrl('commerce/products/export')}>{t('Your products (CSV)')}</a></>}
                            <br />
                            {t('Rows are matched by SKU; blank cells keep the value. Up to :max rows.', { max: formatNumber(props.maxRows) })}
                        </p>
                        <details className="cm:text-sm">
                            <summary className="cm:cursor-pointer cm:font-medium">{t('Columns')}</summary>
                            <dl className="cm:mt-2 cm:grid cm:gap-1">
                                {props.columns.map((c) => (
                                    <div key={c.columns}><dt className="cm:inline cm:font-mono">{c.columns}</dt> <dd className="cm:inline cm:text-muted-foreground">{c.note}</dd></div>
                                ))}
                            </dl>
                        </details>
                        {props.canCreate && (
                            <div className="cm:grid cm:gap-2 cm:text-sm">
                                <label className="cm:flex cm:items-start cm:gap-2">
                                    <ui.Checkbox className="cm:mt-1" checked={upload.data.create} onCheckedChange={(checked: boolean) => upload.setData('create', checked === true)} />
                                    <span>{t('Create products for new SKUs (upload their photos to Media first)')}</span>
                                </label>
                                {upload.data.create && (
                                    <label className="cm:flex cm:items-center cm:gap-2 cm:pl-6">
                                        <ui.Checkbox checked={upload.data.publish} onCheckedChange={(checked: boolean) => upload.setData('publish', checked === true)} />
                                        <span>{t('Publish new products (otherwise they\'re drafts)')}</span>
                                    </label>
                                )}
                            </div>
                        )}
                        <InputError message={upload.errors.file} />
                        <div><Button type="submit" disabled={upload.processing || upload.data.file === null}>{t('Preview changes')}</Button></div>
                    </form>
                </CardContent>
            </Card>

            {props.preview !== null && (
                <Card>
                    <CardContent>
                        <section className="cm:grid cm:gap-3" aria-labelledby="preview-title">
                            <h2 id="preview-title" className="cm:text-lg cm:font-semibold">
                                {[
                                    changing.length - creating.length === 1 ? t('1 variant changes') : t(':count variants change', { count: formatNumber(changing.length - creating.length) }),
                                    products > 0 && t(':products new products (:variants variants)', { products: formatNumber(products), variants: formatNumber(creating.length) }),
                                    failing.length > 0 && (failing.length === 1 ? t('1 row can\'t be used') : t(':count rows can\'t be used', { count: formatNumber(failing.length) })),
                                ].filter(Boolean).join(' · ')}
                            </h2>
                            <div className="cm:overflow-x-auto cm:rounded-lg cm:border">
                                <table className="cm:w-full cm:text-sm">
                                    <thead><tr className="cm:border-b cm:text-left"><th className="cm:p-2">{t('Line')}</th><th className="cm:p-2">{t('SKU')}</th><th className="cm:p-2">{t('Product')}</th><th className="cm:p-2">{t('Changes')}</th></tr></thead>
                                    <tbody>
                                        {rows.filter((r) => r.error !== null || Object.keys(r.changes).length > 0 || r.create).map((r) => (
                                            <tr key={r.line} className="cm:border-b cm:align-top">
                                                <td className="cm:p-2">{r.line}</td>
                                                <td className="cm:p-2 cm:font-mono">{r.sku || '—'}</td>
                                                <td className="cm:p-2">{r.product || '—'}</td>
                                                <td className="cm:p-2">
                                                    {r.error !== null ? <span className="cm:text-destructive">{r.error}</span> : r.create ? (
                                                        <span><strong>{t('New')}</strong> · {t('price :amount', { amount: formatMoney(r.create.price) })}{r.create.stock !== null ? ' · ' + t('stock :count', { count: formatNumber(r.create.stock) }) : ''}{r.create.images?.length ? ' · ' + (r.create.images.length === 1 ? t('1 photo') : t(':count photos', { count: r.create.images.length })) : ''}{r.create.description ? ' · ' + t('description') : ''}</span>
                                                    ) : (
                                                        <ul>{Object.entries(r.changes).map(([field, c]) => <li key={field}>{fieldLabel(field)}: {show(field, c.from)} → <strong>{show(field, c.to)}</strong></li>)}</ul>
                                                    )}
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                            <div className="cm:flex cm:gap-2">
                                {changing.length > 0 && <Button type="button" onClick={() => router.post(adminUrl('commerce/products/import/apply'), { token: props.token })}>
                                    {changing.length === 1 ? t('Apply 1 change') : t('Apply :count changes', { count: formatNumber(changing.length) })}
                                </Button>}
                                <Button asChild variant="outline"><Link href={adminUrl('commerce/products')}>{t('Cancel')}</Link></Button>
                            </div>
                        </section>
                    </CardContent>
                </Card>
            )}
        </div>
    );
}
