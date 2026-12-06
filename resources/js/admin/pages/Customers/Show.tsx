import { React, adminUrl, inertia, ui, useBreadcrumbs, t, panelLocale } from '../../lib/sunrice';
import { PageHeader } from '../../components/PageHeader';
import { StatusBadge } from '../../components/StatusBadge';
import { useCommerceShared } from '../../lib/store';

interface Props {
    customer: {
        id: number; name: string | null; email: string; phone: string | null; note: string | null; accepts_marketing: boolean; locale: string | null;
        orders_count: number; total_spent: string; first_order_at: string | null; last_order_at: string | null; created_at: string | null;
        deletion_requested_at: string | null; anonymized: boolean;
        addresses: Array<{ id: number; label: string | null; text: string; default_shipping: boolean; default_billing: boolean }>;
    };
    account: { email_verified: boolean; roles: string[]; google: string | null } | null;
    roleOptions: string[];
    /** Role names as people read them ("Shop manager" for shop-manager). */
    roleLabels?: Record<string, string>;
    orders: Array<{ id: number; number: string; date: string; status: string; total: string; href: string }>;
    can: { edit: boolean; delete: boolean };
}

const date = (iso: string | null) => (iso ? new Date(iso).toLocaleDateString(panelLocale(), { dateStyle: 'medium' }) : '—');

export default function CustomerShow({ customer, account, roleOptions, roleLabels, orders, can }: Props) {
    const { Card, CardContent, CardHeader, CardTitle, Button, Input, Label, Textarea, Switch, Checkbox } = ui;
    const { Link, router } = inertia;
    useCommerceShared();
    useBreadcrumbs([{ label: t('Shop'), href: adminUrl('commerce') }, { label: t('Customers'), href: adminUrl('commerce/customers') }, { label: customer.name ?? customer.email }]);
    const form = inertia.useForm({ name: customer.name ?? '', phone: customer.phone ?? '', note: customer.note ?? '', accepts_marketing: customer.accepts_marketing, roles: account?.roles ?? [] });
    const [confirming, setConfirming] = React.useState(false);
    const post = (path: string) => router.post(adminUrl(`commerce/customers/${customer.id}/${path}`), {}, { preserveScroll: true });

    return (
        <div className="cm:flex cm:min-w-0 cm:flex-col cm:gap-6">
            <PageHeader title={customer.name ?? customer.email} description={<>{customer.email}{customer.phone ? ` · ${customer.phone}` : ''}</>}
                actions={<>
                    {customer.deletion_requested_at && <StatusBadge tone="warning">{t('Deletion requested :date', { date: date(customer.deletion_requested_at) })}</StatusBadge>}
                    {account ? <StatusBadge tone="ok">{t('Registered')}</StatusBadge> : <StatusBadge>{t('No account yet')}</StatusBadge>}
                </>} />
            <div className="cm:grid cm:gap-4 cm:sm:grid-cols-3">
                {[[t('Orders'), String(customer.orders_count)], [t('Spent'), customer.total_spent], [t('Last order'), date(customer.last_order_at)]].map(([label, value]) => (
                    <Card key={label}><CardContent className="cm:grid cm:gap-1 cm:pt-6"><span className="cm:text-sm cm:text-muted-foreground">{label}</span><span className="cm:text-xl cm:font-semibold">{value}</span></CardContent></Card>
                ))}
            </div>
            <div className="cm:grid cm:gap-6 cm:lg:grid-cols-[2fr_1fr]">
                <div className="cm:grid cm:content-start cm:gap-6">
                    <Card>
                        <CardHeader><CardTitle>{t('Orders')}</CardTitle></CardHeader>
                        <CardContent>
                            {orders.length === 0 ? <p className="cm:text-sm cm:text-muted-foreground">{t('No orders yet.')}</p> : (
                                <ul className="cm:grid cm:gap-1">{orders.map((o) => (
                                    <li key={o.id}><Link href={adminUrl(o.href)} className="cm:flex cm:justify-between cm:rounded cm:p-2 cm:hover:bg-muted">
                                        <span>{o.number} · {date(o.date)}</span><span><StatusBadge>{o.status}</StatusBadge> {o.total}</span>
                                    </Link></li>
                                ))}</ul>
                            )}
                        </CardContent>
                    </Card>
                    <Card>
                        <CardHeader><CardTitle>{t('Addresses')}</CardTitle></CardHeader>
                        <CardContent className="cm:grid cm:gap-3 cm:sm:grid-cols-2">
                            {customer.addresses.length === 0 ? <p className="cm:text-sm cm:text-muted-foreground">{t('No saved addresses.')}</p> : customer.addresses.map((a) => (
                                <div key={a.id} className="cm:rounded-md cm:border cm:p-3 cm:text-sm">
                                    {a.label && <p className="cm:font-medium">{a.label}</p>}
                                    <p className="cm:whitespace-pre-line">{a.text}</p>
                                    <div className="cm:mt-1 cm:flex cm:gap-1">{a.default_shipping && <StatusBadge>{t('Shipping')}</StatusBadge>}{a.default_billing && <StatusBadge>{t('Billing')}</StatusBadge>}</div>
                                </div>
                            ))}
                        </CardContent>
                    </Card>
                </div>
                <div className="cm:grid cm:content-start cm:gap-6">
                    <Card>
                        <CardHeader><CardTitle>{t('Details')}</CardTitle></CardHeader>
                        <CardContent>
                            <form className="cm:grid cm:gap-3" onSubmit={(e) => { e.preventDefault(); form.put(adminUrl(`commerce/customers/${customer.id}`), { preserveScroll: true }); }}>
                                <div className="cm:grid cm:gap-1"><Label htmlFor="c-name">{t('Name')}</Label><Input id="c-name" disabled={!can.edit} value={form.data.name} onChange={(e: React.ChangeEvent<HTMLInputElement>) => form.setData('name', e.target.value)} /></div>
                                <div className="cm:grid cm:gap-1"><Label htmlFor="c-phone">{t('Phone')}</Label><Input id="c-phone" disabled={!can.edit} value={form.data.phone} onChange={(e: React.ChangeEvent<HTMLInputElement>) => form.setData('phone', e.target.value)} /></div>
                                <div className="cm:grid cm:gap-1"><Label htmlFor="c-note">{t('Note (staff only)')}</Label><Textarea id="c-note" disabled={!can.edit} value={form.data.note} onChange={(e: React.ChangeEvent<HTMLTextAreaElement>) => form.setData('note', e.target.value)} /></div>
                                <div className="cm:flex cm:items-center cm:gap-2"><Switch id="c-marketing" disabled={!can.edit} checked={form.data.accepts_marketing} onCheckedChange={(v: boolean) => form.setData('accepts_marketing', v)} /><Label htmlFor="c-marketing">{t('Accepts marketing')}</Label></div>
                                {account && (
                                    <fieldset className="cm:grid cm:gap-1.5">
                                        <legend className="cm:mb-1 cm:text-sm cm:font-medium">{t('Roles')}</legend>
                                        {roleOptions.map((role) => (
                                            <label key={role} className="cm:flex cm:items-center cm:gap-2 cm:text-sm">
                                                <Checkbox disabled={!can.edit} checked={form.data.roles.includes(role)}
                                                    onCheckedChange={(on: boolean) => form.setData('roles', on ? [...form.data.roles, role] : form.data.roles.filter((r) => r !== role))} />
                                                {roleLabels?.[role] ?? role}
                                            </label>
                                        ))}
                                    </fieldset>
                                )}
                                {can.edit && <Button type="submit" disabled={form.processing}>{t('Save')}</Button>}
                            </form>
                        </CardContent>
                    </Card>
                    {account && (
                        <Card>
                            <CardHeader><CardTitle>{t('Account')}</CardTitle></CardHeader>
                            <CardContent className="cm:grid cm:gap-2 cm:text-sm">
                                <p>{account.email_verified ? t('Email verified') : t('Email not verified')}</p>
                                {account.google && <p>Google: {account.google}</p>}
                                {can.edit && <Button variant="outline" size="sm" onClick={() => post('password-reset')}>{t('Send a password reset link')}</Button>}
                                {can.edit && !account.email_verified && <Button variant="outline" size="sm" onClick={() => post('verify')}>{t('Mark email verified')}</Button>}
                            </CardContent>
                        </Card>
                    )}
                    {can.delete && !customer.anonymized && (
                        <Card>
                            <CardHeader><CardTitle>{t('Remove personal data')}</CardTitle></CardHeader>
                            <CardContent className="cm:grid cm:gap-2 cm:text-sm">
                                <p className="cm:text-muted-foreground">{t('Name, email, phone and addresses are deleted; orders keep their amounts.')}</p>
                                {confirming
                                    ? <div className="cm:flex cm:gap-2"><Button variant="destructive" size="sm" onClick={() => post('anonymize')}>{t('Remove for good')}</Button><Button variant="outline" size="sm" onClick={() => setConfirming(false)}>{t('Cancel')}</Button></div>
                                    : <Button variant="outline" size="sm" onClick={() => setConfirming(true)}>{t('Anonymize')}</Button>}
                            </CardContent>
                        </Card>
                    )}
                </div>
            </div>
        </div>
    );
}
