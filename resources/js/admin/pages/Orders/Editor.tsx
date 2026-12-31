import { Choice } from '../../components/Choice';
import { React, adminUrl, fetchJson, inertia, ui, useBreadcrumbs, t } from '../../lib/sunrice';
import { PageHeader, Saving } from '../../components/PageHeader';
import { MoneyInput } from '../../components/MoneyInput';
import { useVersion } from '../../components/VersionConflict';
import { useCommerceShared } from '../../lib/store';
import { useFollowing } from '../../lib/following';
import RegionField from '../../fields/RegionField';

/** `needs_price`: a product without a price the customer asked a quote for; it needs one before sending. */
interface Line { item_id?: number | null; variant_id: number; label: string; sku: string | null; quantity: number; price: number; unit_price: number | null; needs_price?: boolean }
interface Props {
    mode: 'create' | 'edit' | 'quote';
    order: { id: number; number: string; customer: string; lines: Line[]; shipping: { label: string; cost: number } | null; discount: { label: string; amount: number } | null; needs_shipping: boolean; valid_until?: string; version: string } | null;
    paymentMethods: Array<{ value: string; label: string }>;
    canOverride: boolean;
    /** Creating an order as paid records a payment: commerce.payments.verify. */
    canMarkPaid?: boolean;
    variantsUrl: string;
    previewUrl: string;
    submitUrl: string;
}
type Preview = { lines: Array<{ variant_id: number; unit_price_formatted: string; total: string }>; totals: Record<string, string>; needs_shipping: boolean; notices: string[] };

/** Shop → Orders → New order, and editing an unpaid order's lines. */
export default function OrderEditor({ mode, order, paymentMethods, canOverride, canMarkPaid = false, variantsUrl, previewUrl, submitUrl }: Props) {
    const { Card, CardContent, CardHeader, CardTitle, Button, Input, Label, Checkbox, Textarea } = ui;
    const useUnsavedChanges = (ui as unknown as { useUnsavedChanges: (dirty: boolean, save?: () => void) => void }).useUnsavedChanges;
    useCommerceShared();
    useBreadcrumbs([{ label: t('Shop'), href: adminUrl('commerce') }, { label: t('Orders'), href: adminUrl('commerce/orders') },
        ...(order ? [{ label: order.number, href: adminUrl(`commerce/orders/${order.id}`) }] : []), { label: mode === 'create' ? t('New order') : mode === 'quote' ? t('Price quote') : t('Edit items') }]);
    const values = {
        email: '', name: '', phone: '',
        lines: (order?.lines ?? []) as Line[],
        shipping: order?.shipping ?? { label: '', cost: 0 },
        discount: order?.discount ?? { label: '', amount: 0 },
        shipping_address: { name: '', phone: '', country: 'ID', province_code: null, city_code: null, district_code: null, village_code: null, line1: '', line2: '', postal_code: '' } as Record<string, unknown>,
        payment_status: 'unpaid', payment_method: paymentMethods[0]?.value ?? '', reference: '', note: '', send_link: false, notify: false,
        valid_until: order?.valid_until ?? '', send: true,
    };
    const form = inertia.useForm(values);
    const edit = useVersion(form, values, order?.version, (props) => props.order?.version);
    const errors = form.errors as Record<string, string>;
    const [query, setQuery] = React.useState('');
    const [results, setResults] = React.useState<Array<{ id: number; label: string; sku: string | null; price: number }>>([]);
    const [preview, setPreview] = React.useState<Preview | null>(null);

    React.useEffect(() => {
        if (query.trim().length < 2) { setResults([]); return; }
        const timer = setTimeout(() => fetchJson<{ data: typeof results }>(`${adminUrl(variantsUrl)}&q=${encodeURIComponent(query)}`).then((r) => setResults(r.data)).catch(() => setResults([])), 250);
        return () => clearTimeout(timer);
    }, [query]);

    const beforePreview = useFollowing(JSON.stringify([form.data.lines, form.data.shipping, form.data.discount, form.data.shipping_address]), form.processing, 300, async () => {
        if (form.data.lines.length === 0) { setPreview(null); return; }
        await fetchJson<Preview>(adminUrl(previewUrl), { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({
            lines: form.data.lines.map(({ item_id, variant_id, quantity, unit_price }) => ({ item_id, variant_id, quantity, unit_price })),
            shipping: form.data.shipping,
            ...(canOverride ? { discount: form.data.discount } : {}),
            shipping_address: mode === 'create' ? form.data.shipping_address : undefined,
        }) }).then(setPreview).catch(() => setPreview(null));
    });

    const add = (v: { id: number; label: string; sku: string | null; price: number }) => {
        const existing = form.data.lines.findIndex((l) => l.variant_id === v.id && !l.item_id);
        form.setData('lines', existing >= 0
            ? form.data.lines.map((l, i) => (i === existing ? { ...l, quantity: l.quantity + 1 } : l))
            : [...form.data.lines, { variant_id: v.id, label: v.label, sku: v.sku, quantity: 1, price: v.price, unit_price: null }]);
        setQuery('');
        setResults([]);
    };
    const setLine = (index: number, patch: Partial<Line>) => form.setData('lines', form.data.lines.map((l, i) => (i === index ? { ...l, ...patch } : l)));
    // Set at once (processing follows only when the request starts), so one order or quote is sent once.
    const sending = React.useRef(false);
    const save = () => {
        if (sending.current || form.data.lines.length === 0) return;
        sending.current = true;
        form.transform((data: typeof form.data) => {
            const payload = { ...data, lines: data.lines.map(({ item_id, variant_id, quantity, unit_price }) => ({ item_id, variant_id, quantity, unit_price })) } as Record<string, unknown>;
            // A discount by hand needs the permission; shipping may be set by anyone, not below the store's cheapest rate.
            if (!canOverride) delete payload.discount;
            return { ...payload, version: edit.version() };
        });
        const options = { onSuccess: edit.saved, onError: edit.refused, onFinish: () => { sending.current = false; } };
        beforePreview(() => mode === 'create' ? form.post(adminUrl(submitUrl), options) : form.put(adminUrl(submitUrl), options));
    };
    // Ctrl/Cmd+S only saves: placing an order, sending a quote and telling the customer take the button.
    const onlySaves = mode === 'quote' ? !form.data.send : mode === 'edit' && !form.data.notify;
    useUnsavedChanges(form.isDirty, onlySaves ? save : undefined);
    const priceOf = (variantId: number) => preview?.lines.find((l) => l.variant_id === variantId);

    return (
        <form onSubmit={(e: React.FormEvent) => { e.preventDefault(); save(); }} className="cm:flex cm:min-w-0 cm:flex-col cm:gap-6 cm:max-w-5xl">
            <PageHeader
                primary={<Button type="submit" disabled={form.processing || form.data.lines.length === 0}>{form.processing && <Saving />}{mode === 'create' ? t('Create order') : mode === 'quote' ? (form.data.send ? t('Send quote') : t('Save quote')) : t('Save changes')}</Button>}
                back={{ href: adminUrl('commerce/orders'), label: t('Back to orders') }}
                title={mode === 'create' ? t('New order') : mode === 'quote' ? t('Quote :number', { number: order?.number ?? '' }) : t('Edit :number', { number: order?.number ?? '' })}
                description={mode === 'edit' ? t('Existing lines keep their price; new lines use today\'s price. The stock difference is reserved or given back.')
                    : mode === 'quote' ? t('For :customer. Set the prices, shipping and discount, then send it.', { customer: order?.customer ?? '' }) : t('An order for a customer, from a chat or a call.')} />
            {edit.notice(save)}
            <div className="cm:grid cm:gap-6 cm:lg:grid-cols-[2fr_1fr]">
                <div className="cm:grid cm:content-start cm:gap-6">
                    <Card>
                        <CardHeader><CardTitle>{t('Products')}</CardTitle></CardHeader>
                        <CardContent className="cm:grid cm:gap-3">
                            <div className="cm:relative">
                                <Input placeholder={t('Search products by name or SKU…')} value={query} onChange={(e: React.ChangeEvent<HTMLInputElement>) => setQuery(e.target.value)} aria-label={t('Search products')} />
                                {results.length > 0 && (
                                    <ul className="cm:absolute cm:z-10 cm:mt-1 cm:max-h-64 cm:w-full cm:overflow-auto cm:rounded-md cm:border cm:bg-background cm:shadow">
                                        {results.map((r) => (
                                            <li key={r.id}><button type="button" className="cm:flex cm:w-full cm:justify-between cm:px-3 cm:py-2 cm:text-left cm:text-sm cm:hover:bg-muted" onClick={() => add(r)}>
                                                <span>{r.label}{r.sku ? <span className="cm:text-muted-foreground"> · {r.sku}</span> : null}</span>
                                            </button></li>
                                        ))}
                                    </ul>
                                )}
                            </div>
                            {errors.lines && <p className="cm:text-sm cm:text-destructive">{errors.lines}</p>}
                            {form.data.lines.length === 0 ? <p className="cm:text-sm cm:text-muted-foreground">{t('No products yet.')}</p> : (
                                <ul className="cm:divide-y cm:divide-border">
                                    {form.data.lines.map((line, index) => (
                                        <li key={`${line.item_id ?? 'n'}-${line.variant_id}-${index}`} className="cm:grid cm:items-center cm:gap-2 cm:py-2 cm:sm:grid-cols-[1fr_5rem_9rem_7rem_auto]">
                                            <div className="cm:min-w-0 cm:text-sm"><p className="cm:font-medium">{line.label}</p>{line.sku && <p className="cm:text-xs cm:text-muted-foreground">{line.sku}</p>}</div>
                                            <Input type="number" min={1} aria-label={t('Quantity of :name', { name: line.label })} value={line.quantity} onChange={(e: React.ChangeEvent<HTMLInputElement>) => setLine(index, { quantity: Math.max(1, Number(e.target.value)) })} />
                                            {canOverride
                                                ? <MoneyInput label={t('Price of :name', { name: line.label })} value={line.unit_price} invalid={!!line.needs_price && line.unit_price === null && !!(form.errors as Record<string, string>)[`lines.${index}.unit_price`]}
                                                    placeholder={line.needs_price ? t('Set a price') : (priceOf(line.variant_id)?.unit_price_formatted ?? '')} onChange={(v: number | null) => setLine(index, { unit_price: v })} />
                                                : <span className="cm:text-sm">{priceOf(line.variant_id)?.unit_price_formatted ?? '…'}</span>}
                                            <span className="cm:text-sm cm:font-medium cm:sm:text-right">{priceOf(line.variant_id)?.total ?? ''}</span>
                                            <Button type="button" variant="ghost" size="sm" aria-label={t('Remove :name', { name: line.label })} onClick={() => form.setData('lines', form.data.lines.filter((_, i) => i !== index))}>×</Button>
                                        </li>
                                    ))}
                                </ul>
                            )}
                            {preview?.notices.map((n, i) => <p key={i} className="cm:text-sm cm:text-amber-700">{n}</p>)}
                        </CardContent>
                    </Card>

                    {mode === 'create' && (
                        <Card>
                            <CardHeader><CardTitle>{t('Customer')}</CardTitle></CardHeader>
                            <CardContent className="cm:grid cm:gap-3 cm:sm:grid-cols-3">
                                <div className="cm:grid cm:gap-1"><Label htmlFor="m-email">{t('Email')} <span aria-hidden className="cm:text-destructive">*</span></Label><Input id="m-email" aria-required type="email" value={form.data.email} onChange={(e: React.ChangeEvent<HTMLInputElement>) => form.setData('email', e.target.value)} />{errors.email && <p className="cm:text-sm cm:text-destructive">{errors.email}</p>}</div>
                                <div className="cm:grid cm:gap-1"><Label htmlFor="m-name">{t('Name')}</Label><Input id="m-name" value={form.data.name} onChange={(e: React.ChangeEvent<HTMLInputElement>) => form.setData('name', e.target.value)} /></div>
                                <div className="cm:grid cm:gap-1"><Label htmlFor="m-phone">{t('Phone')}</Label><Input id="m-phone" value={form.data.phone} onChange={(e: React.ChangeEvent<HTMLInputElement>) => form.setData('phone', e.target.value)} /></div>
                            </CardContent>
                        </Card>
                    )}

                    {mode === 'create' && (preview?.needs_shipping ?? true) && (
                        <Card>
                            <CardHeader><CardTitle>{t('Shipping address')}</CardTitle></CardHeader>
                            <CardContent className="cm:grid cm:gap-3">
                                <div className="cm:grid cm:gap-3 cm:sm:grid-cols-2">
                                    {(['name', 'phone'] as const).map((key) => (
                                        <div key={key} className="cm:grid cm:gap-1"><Label htmlFor={`a-${key}`}>{key === 'name' ? t('Recipient') : t('Phone')}</Label>
                                            <Input id={`a-${key}`} value={String(form.data.shipping_address[key] ?? '')} onChange={(e: React.ChangeEvent<HTMLInputElement>) => form.setData('shipping_address', { ...form.data.shipping_address, [key]: e.target.value })} /></div>
                                    ))}
                                </div>
                                <RegionField field={{ handle: 'region', type: 'commerce_region', label: t('Region'), config: { depth: 'village' } }} id="shipping_address"
                                    value={form.data.shipping_address as never}
                                    onChange={(v: Record<string, unknown> | null) => form.setData('shipping_address', { ...form.data.shipping_address, ...(v ?? {}) })} />
                                <div className="cm:grid cm:gap-1"><Label htmlFor="a-line1">{t('Street address')}</Label>
                                    <Input id="a-line1" value={String(form.data.shipping_address.line1 ?? '')} onChange={(e: React.ChangeEvent<HTMLInputElement>) => form.setData('shipping_address', { ...form.data.shipping_address, line1: e.target.value })} /></div>
                                <div className="cm:grid cm:gap-1 cm:sm:w-48"><Label htmlFor="a-postal">{t('Postal code')}</Label>
                                    <Input id="a-postal" value={String(form.data.shipping_address.postal_code ?? '')} onChange={(e: React.ChangeEvent<HTMLInputElement>) => form.setData('shipping_address', { ...form.data.shipping_address, postal_code: e.target.value })} /></div>
                            </CardContent>
                        </Card>
                    )}
                </div>

                <div className="cm:grid cm:content-start cm:gap-6">
                    <Card>
                        <CardHeader><CardTitle>{canOverride ? t('Shipping and discount') : t('Shipping')}</CardTitle></CardHeader>
                        <CardContent className="cm:grid cm:gap-3">
                            <div className="cm:grid cm:gap-1"><Label htmlFor="s-label">{t('Shipping method')}</Label><Input id="s-label" placeholder={t('JNE REG')} value={form.data.shipping.label} onChange={(e: React.ChangeEvent<HTMLInputElement>) => form.setData('shipping', { ...form.data.shipping, label: e.target.value })} /></div>
                            <div className="cm:grid cm:gap-1"><Label htmlFor="s-cost">{t('Shipping cost')}</Label><MoneyInput id="s-cost" allowNull={false} value={form.data.shipping.cost} onChange={(v: number | null) => form.setData('shipping', { ...form.data.shipping, cost: v ?? 0 })} />{errors.shipping && <p className="cm:text-sm cm:text-destructive">{errors.shipping}</p>}</div>
                            {canOverride && (
                                <>
                                    <div className="cm:grid cm:gap-1"><Label htmlFor="d-label">{t('Discount label')}</Label><Input id="d-label" value={form.data.discount.label} onChange={(e: React.ChangeEvent<HTMLInputElement>) => form.setData('discount', { ...form.data.discount, label: e.target.value })} /></div>
                                    <div className="cm:grid cm:gap-1"><Label htmlFor="d-amount">{t('Discount')}</Label><MoneyInput id="d-amount" allowNull={false} value={form.data.discount.amount} onChange={(v: number | null) => form.setData('discount', { ...form.data.discount, amount: v ?? 0 })} />{errors.discount && <p className="cm:text-sm cm:text-destructive">{errors.discount}</p>}</div>
                                </>
                            )}
                        </CardContent>
                    </Card>
                    <Card>
                        <CardHeader><CardTitle>{t('Total')}</CardTitle></CardHeader>
                        <CardContent className="cm:grid cm:gap-1 cm:text-sm">
                            {preview ? (<>
                                <p className="cm:flex cm:justify-between"><span>{t('Subtotal')}</span><span>{preview.totals.subtotal}</span></p>
                                <p className="cm:flex cm:justify-between"><span>{t('Discount')}</span><span>−{preview.totals.discount}</span></p>
                                <p className="cm:flex cm:justify-between"><span>{t('Shipping')}</span><span>{preview.totals.shipping}</span></p>
                                <p className="cm:flex cm:justify-between cm:text-base cm:font-semibold"><span>{t('Total')}</span><span>{preview.totals.total}</span></p>
                            </>) : <p className="cm:text-muted-foreground">{t('Add products to see the total.')}</p>}
                        </CardContent>
                    </Card>
                    {mode === 'create' && (
                        <Card>
                            <CardHeader><CardTitle>{t('Payment')}</CardTitle></CardHeader>
                            <CardContent className="cm:grid cm:gap-3 cm:text-sm">
                                <div className="cm:grid cm:gap-1">
                                    <Label htmlFor="payment-status">{t('Payment status')}</Label>
                                    <Choice id="payment-status" value={form.data.payment_status} onChange={(next: string) => form.setData('payment_status', next)}
                                        options={canMarkPaid ? [['unpaid', t('Unpaid: the customer pays later')], ['paid', t('Paid already')]] : [['unpaid', t('Unpaid: the customer pays later')]]} />
                                </div>
                                {errors.payment_status && <p className="cm:text-sm cm:text-destructive">{errors.payment_status}</p>}
                                {paymentMethods.length > 0 && (
                                    <div className="cm:grid cm:gap-1"><Label htmlFor="p-method">{t('Method')}</Label>
                                        <Choice id="p-method" value={form.data.payment_method} onChange={(next: string) => form.setData('payment_method', next)}
                                            options={[['', '—'], ...paymentMethods.map((m): [string, string] => [m.value, m.label])]} /></div>
                                )}
                                {form.data.payment_status === 'paid'
                                    ? <div className="cm:grid cm:gap-1"><Label htmlFor="p-ref">{t('Reference')}</Label><Input id="p-ref" value={form.data.reference} onChange={(e: React.ChangeEvent<HTMLInputElement>) => form.setData('reference', e.target.value)} /></div>
                                    : <label className="cm:flex cm:items-center cm:gap-2"><Checkbox checked={form.data.send_link} onCheckedChange={(v: boolean) => form.setData('send_link', v === true)} /> {t('Email the customer the link to pay')}</label>}
                                <div className="cm:grid cm:gap-1"><Label htmlFor="m-note">{t('Internal note')}</Label><Textarea id="m-note" value={form.data.note} onChange={(e: React.ChangeEvent<HTMLTextAreaElement>) => form.setData('note', e.target.value)} /></div>
                            </CardContent>
                        </Card>
                    )}
                    {mode === 'quote' && (
                        <Card>
                            <CardHeader><CardTitle>{t('Validity')}</CardTitle></CardHeader>
                            <CardContent className="cm:grid cm:gap-3 cm:text-sm">
                                <div className="cm:grid cm:gap-1"><Label htmlFor="q-valid">{t('Valid until')}</Label><ui.DatePicker id="q-valid" value={form.data.valid_until} onChange={(next: string | null) => form.setData('valid_until', next ?? '')} />
                                    {errors.valid_until && <p className="cm:text-sm cm:text-destructive">{errors.valid_until}</p>}</div>
                                <label className="cm:flex cm:items-center cm:gap-2"><Checkbox checked={form.data.send} onCheckedChange={(v: boolean) => form.setData('send', v === true)} /> {t('Send it to the customer now')}</label>
                            </CardContent>
                        </Card>
                    )}
                    {mode === 'edit' && (
                        <label className="cm:flex cm:items-center cm:gap-2 cm:text-sm"><Checkbox checked={form.data.notify} onCheckedChange={(v: boolean) => form.setData('notify', v === true)} /> {t('Tell the customer about the change')}</label>
                    )}
                </div>
            </div>
        </form>
    );
}
