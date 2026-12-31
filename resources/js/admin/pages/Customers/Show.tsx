import { React, adminUrl, inertia, panelLocale, t, toast, ui, useBreadcrumbs } from '../../lib/sunrice';
import { AdminCard, CardFolds } from '../../components/Card';
import { useConfirm } from '../../components/ConfirmDialog';
import { useVersion } from '../../components/VersionConflict';
import { KpiCard } from '../../components/KpiCard';
import { PageHeader, type HeaderMenuItem } from '../../components/PageHeader';
import { StoreTimeNote } from '../../components/StoreTimeNote';
import { StatusBadge } from '../../components/StatusBadge';
import { useCommerceShared } from '../../lib/store';
import { formatNumber } from '../../lib/numbers';
import { formatDate, formatDateTime, storeTimeZone } from '../../lib/dates';
import { relativeDays } from '../../lib/relative';

interface OrderRow {
    id: number; href: string; number: string; date: string; total: string; items: string;
    status: string; status_tone: string; payment: string | null; payment_tone: string;
}

interface Props {
    customer: {
        id: number; name: string | null; email: string; phone: string | null; note: string | null; accepts_marketing: boolean; marketing_consent_at: string | null;
        locale: string | null; created_at: string | null; deletion_requested_at: string | null; anonymized: boolean; version: string;
        addresses: Array<{ id: number; label: string | null; text: string; default_shipping: boolean; default_billing: boolean; pin_url: string | null }>;
    };
    stats: { orders: number; has_cancelled?: boolean; spent: string; average: string | null; first_order_at: string | null; last_order_at: string | null };
    account: {
        email_verified: boolean; email_verified_at: string | null; created_at: string | null; roles: string[]; other_roles: string[];
        google: string | null; password: boolean; code: boolean; last_sign_in: { at: string; method: string | null } | null;
    } | null;
    /** Customer roles this staff member may give (never admin roles). */
    roleOptions: string[];
    /** Role names as people read them ("Shop manager" for shop-manager). */
    roleLabels?: Record<string, string>;
    orders: { rows: OrderRow[]; total: number; url: string } | null;
    loyalty: {
        balance: number; value: string; url: string;
        expiring: { points: number; date: string } | null;
        recent: Array<{ id: number; created_at: string | null; kind: string; points: number; note: string | null }>;
    } | null;
    saved: {
        cart: { lines: Array<{ title: string; quantity: number }>; quantity: number; updated_at: string | null } | null;
        wishlist: Array<{ title: string; href: string | null }>;
        wishlist_count: number;
    };
    /** Cards this staff member folded on customer pages (the panel's per-user preference). */
    collapsed?: unknown;
    can: { edit: boolean; delete: boolean };
}

// Grouped as the Loyalty points pages write them (10.000).
const signInMethod = (method: string | null) => ({
    password: t('password'), code: t('emailed code'), google: t('Google'), registration: t('registration'), verification: t('email link'),
}[method ?? ''] ?? method ?? '');

export default function CustomerShow({ customer, stats, account, roleOptions, roleLabels, orders, loyalty, saved, collapsed, can }: Props) {
    const { Button, Input, Label, Textarea, Switch, Checkbox,
        Table, TableHeader, TableBody, TableRow, TableHead, TableCell } = ui;
    const useUnsavedChanges = (ui as unknown as { useUnsavedChanges: (dirty: boolean, save?: () => void) => void }).useUnsavedChanges;
    const { Link, router } = inertia;
    useCommerceShared();
    const title = customer.name || customer.email;
    useBreadcrumbs([{ label: t('Shop'), href: adminUrl('commerce') }, { label: t('Customers'), href: adminUrl('commerce/customers') }, { label: title }]);
    const base = `commerce/customers/${customer.id}`;
    const values = { name: customer.name ?? '', phone: customer.phone ?? '', note: customer.note ?? '', accepts_marketing: customer.accepts_marketing, roles: account?.roles ?? [] };
    const form = inertia.useForm(values);
    const edit = useVersion(form, values, customer.version, (props) => props.customer?.version);
    const sending = React.useRef(false);
    const save = () => {
        if (sending.current) return;
        sending.current = true;
        form.transform((sent: typeof values) => ({ ...sent, version: edit.version() }));
        form.put(adminUrl(base), { preserveScroll: true, onSuccess: edit.saved, onError: edit.refused, onFinish: () => { sending.current = false; } });
    };
    useUnsavedChanges(form.isDirty, save);
    const [confirm, confirmDialog] = useConfirm();
    const post = (path: string) => router.post(adminUrl(`${base}/${path}`), {}, { preserveScroll: true });
    const contact = customer.name ? `${customer.name} (${customer.email})` : customer.email;
    const sendPasswordReset = async () => {
        if (await confirm({ title: t('Are you sure?'), description: t('Email :customer a link to choose a new password?', { customer: contact }), confirmLabel: t('Send the link') })) post('password-reset');
    };
    const markVerified = async () => {
        if (await confirm({ title: t('Are you sure?'), description: t('Mark the email of :customer as verified? Only do this when you know the address is theirs: the welcome email goes there, and past orders made with it join their account.', { customer: contact }), confirmLabel: t('Mark email verified') })) post('verify');
    };
    const copy = (text: string) => { void navigator.clipboard?.writeText(text).then(() => toast.success(t('Copied'))); };
    const label = (role: string) => roleLabels?.[role] ?? role;
    const tiers = (account?.roles ?? []).filter((role) => roleOptions.includes(role));

    const menu: HeaderMenuItem[] = [
        ...(orders && orders.total > 0 ? [{ label: t('View all orders'), href: adminUrl(orders.url) }] : []),
        ...(loyalty ? [{ label: t('Adjust points'), href: adminUrl(loyalty.url) }] : []),
        ...(account && can.edit ? [{ label: t('Send a password reset link'), onSelect: sendPasswordReset }] : []),
        ...(account && can.edit && !account.email_verified ? [{ label: t('Mark email verified'), onSelect: markVerified }] : []),
        ...(can.delete && !customer.anonymized ? [{ label: t('Remove personal data…'), destructive: true, group: t('Delete'), onSelect: async () => {
            if (await confirm({ title: t('Remove this customer\'s personal data?'), description: t('Name, email, phone and addresses are deleted; orders keep their amounts. This can\'t be undone.'), confirmLabel: t('Permanently remove'), destructive: true })) post('anonymize');
        } }] : []),
    ];

    return (
        <div className="cm:flex cm:min-w-0 cm:flex-col cm:gap-6">
            <PageHeader
                title={title}
                back={{ href: adminUrl('commerce/customers'), label: t('Back to customers') }}
                description={(
                    <span className="cm:flex cm:flex-wrap cm:items-center cm:gap-x-1.5 cm:gap-y-0.5">
                        <Contact href={`mailto:${customer.email}`} text={customer.email} onCopy={copy} copyLabel={t('Copy email')} />
                        {customer.phone && <><span aria-hidden="true">·</span><Contact href={`https://wa.me/${customer.phone.replace(/\D/g, '')}`} text={customer.phone} external onCopy={copy} copyLabel={t('Copy phone')} /></>}
                    </span>
                )}
                menu={menu}>
                <div className="cm:flex cm:flex-wrap cm:items-center cm:gap-1.5">
                    {customer.anonymized && <StatusBadge tone="neutral">{t('Personal data removed')}</StatusBadge>}
                    {account ? <StatusBadge tone="ok">{t('Registered')}</StatusBadge> : <StatusBadge>{t('No account yet')}</StatusBadge>}
                    {account && (account.email_verified ? <StatusBadge tone="info">{t('Email verified')}</StatusBadge> : <StatusBadge tone="warning">{t('Email not verified')}</StatusBadge>)}
                    {tiers.map((role) => <StatusBadge key={role}>{label(role)}</StatusBadge>)}
                    {customer.accepts_marketing && <StatusBadge>{t('Accepts marketing')}</StatusBadge>}
                    {customer.deletion_requested_at && <StatusBadge tone="warning">{t('Deletion requested :date', { date: formatDate(customer.deletion_requested_at) })}</StatusBadge>}
                </div>
                <StoreTimeNote className="cm:mt-1.5" />
            </PageHeader>

            <div className={`cm:grid cm:grid-cols-2 cm:gap-4 cm:sm:grid-cols-3 ${loyalty ? 'cm:xl:grid-cols-5' : 'cm:xl:grid-cols-4'}`} data-customer-stats>
                <KpiCard compact kpi={{ key: 'orders', label: t('Orders'), value: formatNumber(stats.orders), hint: stats.has_cancelled ? t('excl. cancelled') : undefined }} />
                <KpiCard compact kpi={{ key: 'spent', label: t('Total spent'), value: stats.spent, hint: stats.has_cancelled ? t('excl. cancelled') : undefined }} />
                <KpiCard compact kpi={{ key: 'average', label: t('Average order'), value: stats.average ?? '—' }} />
                <KpiCard compact kpi={{ key: 'last', label: t('Last order'), value: stats.last_order_at ? relativeDays(stats.last_order_at, { timeZone: storeTimeZone(), locale: panelLocale() }) : '—', hint: stats.last_order_at ? formatDate(stats.last_order_at) : undefined }} />
                {loyalty && <KpiCard compact kpi={{ key: 'points', label: t('Points'), value: formatNumber(loyalty.balance), hint: loyalty.value, href: loyalty.url }} />}
            </div>

            <CardFolds page="customers" initial={collapsed}>
                <div className="cm:grid cm:gap-6 cm:lg:grid-cols-[2fr_1fr]">
                    <div className="cm:grid cm:min-w-0 cm:content-start cm:gap-6">
                        {orders && (
                            <AdminCard id="orders" collapsible title={t('Orders')} summary={orders.total > 0 ? t(':count orders', { count: orders.total }) : t('None yet')}
                                contentClassName="cm:px-0 cm:pb-0"
                                actions={orders.total > 0 ? <Button size="sm" variant="ghost" asChild><Link href={adminUrl(orders.url)}>{t('View all')}</Link></Button> : undefined}>
                                {orders.rows.length === 0 ? <p className="cm:px-6 cm:pb-6 cm:text-sm cm:text-muted-foreground">{t('No orders yet.')}</p> : (
                                    <>
                                        <div className="cm:overflow-x-auto cm:border-t">
                                            <Table>
                                                <TableHeader className="cm:bg-muted/60">
                                                    <TableRow className="cm:hover:bg-transparent">
                                                        <TableHead className="cm:pl-6">{t('Order')}</TableHead>
                                                        <TableHead className="cm:hidden cm:sm:table-cell">{t('Date')}</TableHead>
                                                        <TableHead>{t('Status')}</TableHead>
                                                        <TableHead className="cm:hidden cm:xl:table-cell">{t('Payment')}</TableHead>
                                                        <TableHead className="cm:hidden cm:text-right cm:xl:table-cell">{t('Items')}</TableHead>
                                                        <TableHead className="cm:hidden cm:pr-6 cm:text-right cm:sm:table-cell">{t('Total')}</TableHead>
                                                    </TableRow>
                                                </TableHeader>
                                                <TableBody>
                                                    {orders.rows.map((o) => (
                                                        <TableRow key={o.id} className="cm:cursor-pointer" onClick={(e: React.MouseEvent) => { if (!(e.target as HTMLElement).closest('a')) router.visit(adminUrl(o.href)); }}>
                                                            <TableCell className="cm:pl-6 cm:whitespace-nowrap"><Link href={adminUrl(o.href)} className="cm:font-medium cm:underline-offset-4 cm:hover:underline">{o.number}</Link>
                                                                <span className="cm:block cm:text-xs cm:text-muted-foreground cm:sm:hidden">{o.date} · <span className="cm:tabular-nums cm:text-foreground">{o.total}</span></span></TableCell>
                                                            <TableCell className="cm:hidden cm:whitespace-nowrap cm:text-muted-foreground cm:sm:table-cell">{o.date}</TableCell>
                                                            <TableCell className="cm:whitespace-nowrap">
                                                                <span className="cm:flex cm:flex-wrap cm:gap-1"><StatusBadge tone={o.status_tone}>{o.status}</StatusBadge>
                                                                    {o.payment && <span className="cm:xl:hidden"><StatusBadge tone={o.payment_tone}>{o.payment}</StatusBadge></span>}</span>
                                                            </TableCell>
                                                            <TableCell className="cm:hidden cm:whitespace-nowrap cm:xl:table-cell">{o.payment && <StatusBadge tone={o.payment_tone}>{o.payment}</StatusBadge>}</TableCell>
                                                            <TableCell className="cm:hidden cm:text-right cm:tabular-nums cm:xl:table-cell">{o.items}</TableCell>
                                                            <TableCell className="cm:hidden cm:pr-6 cm:text-right cm:whitespace-nowrap cm:tabular-nums cm:sm:table-cell">{o.total}</TableCell>
                                                        </TableRow>
                                                    ))}
                                                </TableBody>
                                            </Table>
                                        </div>
                                        <div className="cm:flex cm:flex-wrap cm:items-center cm:justify-between cm:gap-2 cm:border-t cm:px-6 cm:py-3 cm:text-sm cm:text-muted-foreground">
                                            <span>{t(':shown of :total', { shown: orders.rows.length, total: orders.total })}</span>
                                            <Link href={adminUrl(orders.url)} className="cm:font-medium cm:text-foreground cm:underline-offset-4 cm:hover:underline">{t('View all orders')} →</Link>
                                        </div>
                                    </>
                                )}
                            </AdminCard>
                        )}

                        {loyalty && (
                            <AdminCard id="points" collapsible title={t('Loyalty points')} summary={t(':points points', { points: formatNumber(loyalty.balance) })}
                                actions={<Button size="sm" variant="ghost" asChild><Link href={adminUrl(loyalty.url)}>{t('Adjust points')}</Link></Button>}>
                                <div className="cm:grid cm:gap-4 cm:text-sm">
                                    <div className="cm:flex cm:flex-wrap cm:items-baseline cm:gap-x-3 cm:gap-y-1">
                                        <span className="cm:text-2xl cm:font-semibold cm:tabular-nums">{formatNumber(loyalty.balance)}</span>
                                        <span className="cm:text-muted-foreground">{t('points · worth :amount', { amount: loyalty.value })}</span>
                                        {loyalty.expiring && <StatusBadge tone="warning">{t(':points expire :date', { points: formatNumber(loyalty.expiring.points), date: formatDate(loyalty.expiring.date) })}</StatusBadge>}
                                    </div>
                                    {loyalty.recent.length === 0 ? <p className="cm:text-muted-foreground">{t('No points activity yet.')}</p> : (
                                        <ul className="cm:divide-y cm:divide-border cm:border-t">
                                            {loyalty.recent.map((line) => (
                                                <li key={line.id} className="cm:flex cm:items-start cm:justify-between cm:gap-4 cm:py-2.5">
                                                    <span className="cm:min-w-0">
                                                        <span className="cm:block">{line.kind}{line.note ? <span className="cm:text-muted-foreground"> · {line.note}</span> : null}</span>
                                                        <span className="cm:block cm:text-xs cm:text-muted-foreground">{formatDateTime(line.created_at)}</span>
                                                    </span>
                                                    <span className={`cm:shrink-0 cm:font-medium cm:tabular-nums ${line.points > 0 ? 'cm:text-emerald-700 cm:dark:text-emerald-400' : line.points < 0 ? 'cm:text-red-700 cm:dark:text-red-400' : ''}`}>
                                                        {line.points > 0 ? '+' : line.points < 0 ? '−' : ''}{formatNumber(Math.abs(line.points))}
                                                    </span>
                                                </li>
                                            ))}
                                        </ul>
                                    )}
                                    <Link href={adminUrl(loyalty.url)} className="cm:font-medium cm:underline-offset-4 cm:hover:underline">{t('All points activity')} →</Link>
                                </div>
                            </AdminCard>
                        )}

                        <AdminCard id="addresses" collapsible title={t('Addresses')} summary={customer.addresses.length > 0 ? t(':count saved', { count: customer.addresses.length }) : t('None saved')}>
                            {customer.addresses.length === 0 ? <p className="cm:text-sm cm:text-muted-foreground">{t('No saved addresses.')}</p> : (
                                <div className="cm:grid cm:gap-3 cm:sm:grid-cols-2">
                                    {customer.addresses.map((a) => (
                                        <div key={a.id} className="cm:grid cm:content-start cm:gap-1.5 cm:rounded-md cm:border cm:p-3 cm:text-sm">
                                            {(a.label || a.default_shipping || a.default_billing) && (
                                                <div className="cm:flex cm:flex-wrap cm:items-center cm:gap-1.5">
                                                    {a.label && <span className="cm:mr-0.5 cm:font-medium">{a.label}</span>}
                                                    {a.default_shipping && <StatusBadge tone="info">{t('Default shipping')}</StatusBadge>}
                                                    {a.default_billing && <StatusBadge>{t('Default billing')}</StatusBadge>}
                                                </div>
                                            )}
                                            <p className="cm:whitespace-pre-line">{a.text}</p>
                                            {a.pin_url ? (
                                                <a href={a.pin_url} target="_blank" rel="noopener noreferrer" className="cm:inline-flex cm:w-fit cm:items-center cm:gap-1 cm:text-muted-foreground cm:underline-offset-4 cm:hover:text-foreground cm:hover:underline">
                                                    <PinIcon /> {t('Map pin')}
                                                </a>
                                            ) : <span className="cm:text-xs cm:text-muted-foreground">{t('No map pin')}</span>}
                                        </div>
                                    ))}
                                </div>
                            )}
                        </AdminCard>

                        {(saved.cart || saved.wishlist_count > 0) && (
                            <AdminCard id="saved" collapsible title={t('Cart and wishlist')}
                                summary={[saved.cart ? t(':count in the cart', { count: saved.cart.quantity }) : null, saved.wishlist_count > 0 ? t(':count saved', { count: saved.wishlist_count }) : null].filter(Boolean).join(' · ')}>
                                <div className="cm:grid cm:gap-5 cm:text-sm cm:sm:grid-cols-2">
                                    <div className="cm:grid cm:content-start cm:gap-1.5">
                                        <p className="cm:text-xs cm:font-medium cm:uppercase cm:text-muted-foreground">{t('In the cart')}</p>
                                        {saved.cart ? (
                                            <>
                                                <ul className="cm:grid cm:gap-1">{saved.cart.lines.map((line, i) => <li key={i}>{line.quantity} × {line.title}</li>)}</ul>
                                                {saved.cart.updated_at && <p className="cm:text-xs cm:text-muted-foreground">{t('Last changed :date', { date: formatDateTime(saved.cart.updated_at) })}</p>}
                                            </>
                                        ) : <p className="cm:text-muted-foreground">{t('Empty')}</p>}
                                    </div>
                                    <div className="cm:grid cm:content-start cm:gap-1.5">
                                        <p className="cm:text-xs cm:font-medium cm:uppercase cm:text-muted-foreground">{t('Wishlist')}</p>
                                        {saved.wishlist.length > 0 ? (
                                            <ul className="cm:grid cm:gap-1">
                                                {saved.wishlist.map((item, i) => <li key={i}>{item.href ? <Link href={adminUrl(item.href)} className="cm:underline-offset-4 cm:hover:underline">{item.title}</Link> : item.title}</li>)}
                                                {saved.wishlist_count > saved.wishlist.length && <li className="cm:text-muted-foreground">{t('and :count more', { count: saved.wishlist_count - saved.wishlist.length })}</li>}
                                            </ul>
                                        ) : <p className="cm:text-muted-foreground">{t('Empty')}</p>}
                                    </div>
                                </div>
                            </AdminCard>
                        )}
                    </div>

                    <div className="cm:grid cm:min-w-0 cm:content-start cm:gap-6">
                        <form className="cm:grid cm:gap-6" onSubmit={(e) => { e.preventDefault(); save(); }}>
                            {edit.notice(save)}
                            <AdminCard id="profile" collapsible title={t('Profile')} summary={[form.data.name, form.data.phone].filter(Boolean).join(' · ')}>
                                <div className="cm:grid cm:gap-4">
                                    <div className="cm:grid cm:gap-1.5"><Label htmlFor="c-name">{t('Name')}</Label><Input id="c-name" disabled={!can.edit} value={form.data.name} onChange={(e: React.ChangeEvent<HTMLInputElement>) => form.setData('name', e.target.value)} />{form.errors.name && <p className="cm:text-sm cm:text-destructive">{form.errors.name}</p>}</div>
                                    <div className="cm:grid cm:gap-1.5"><Label htmlFor="c-phone">{t('Phone')}</Label><Input id="c-phone" type="tel" disabled={!can.edit} value={form.data.phone} onChange={(e: React.ChangeEvent<HTMLInputElement>) => form.setData('phone', e.target.value)} />{form.errors.phone && <p className="cm:text-sm cm:text-destructive">{form.errors.phone}</p>}</div>
                                    <div className="cm:flex cm:items-start cm:justify-between cm:gap-3">
                                        <span className="cm:grid cm:gap-0.5">
                                            <Label htmlFor="c-marketing">{t('Accepts marketing')}</Label>
                                            {customer.accepts_marketing && customer.marketing_consent_at && <span className="cm:text-xs cm:text-muted-foreground">{t('Since :date', { date: formatDate(customer.marketing_consent_at) })}</span>}
                                        </span>
                                        <Switch id="c-marketing" disabled={!can.edit} checked={form.data.accepts_marketing} onCheckedChange={(v: boolean) => form.setData('accepts_marketing', v)} />
                                    </div>
                                    <div className="cm:grid cm:gap-1.5"><Label htmlFor="c-note">{t('Note (staff only)')}</Label><Textarea id="c-note" rows={3} disabled={!can.edit} value={form.data.note} onChange={(e: React.ChangeEvent<HTMLTextAreaElement>) => form.setData('note', e.target.value)} />{form.errors.note && <p className="cm:text-sm cm:text-destructive">{form.errors.note}</p>}</div>
                                </div>
                            </AdminCard>

                            {account && (
                                <AdminCard id="roles" collapsible title={t('Customer roles')} summary={tiers.map(label).join(', ') || t('None')}>
                                    <fieldset className="cm:grid cm:gap-2.5">
                                        <legend className="cm:sr-only">{t('Customer roles')}</legend>
                                        {roleOptions.length === 0 && <p className="cm:text-sm cm:text-muted-foreground">{t('No customer roles yet.')}</p>}
                                        {roleOptions.map((role) => (
                                            <label key={role} className="cm:flex cm:items-center cm:gap-2 cm:text-sm">
                                                <Checkbox disabled={!can.edit} checked={form.data.roles.includes(role)}
                                                    onCheckedChange={(on: boolean) => form.setData('roles', on ? [...form.data.roles, role] : form.data.roles.filter((r) => r !== role))} />
                                                {label(role)}
                                            </label>
                                        ))}
                                        {account.other_roles.length > 0 && (
                                            <p className="cm:text-xs cm:text-muted-foreground">{t('Also has :roles, managed in Users.', { roles: account.other_roles.map(label).join(', ') })}</p>
                                        )}
                                        {Object.entries(form.errors).filter(([key]) => key.startsWith('roles')).map(([key, message]) => <p key={key} className="cm:text-sm cm:text-destructive">{String(message)}</p>)}
                                    </fieldset>
                                </AdminCard>
                            )}

                            {can.edit && (
                                <div className="cm:flex cm:items-center cm:gap-3">
                                    <Button type="submit" disabled={form.processing || !form.isDirty}>{t('Save')}</Button>
                                    {form.isDirty && <span className="cm:text-sm cm:text-muted-foreground">{t('Unsaved changes')}</span>}
                                </div>
                            )}
                        </form>

                        {account && (
                            <AdminCard id="account" collapsible title={t('Account')} summary={account.email_verified ? t('Email verified') : t('Email not verified')}>
                                <dl className="cm:grid cm:gap-3 cm:text-sm">
                                    <Fact label={t('Email')}>{account.email_verified ? (account.email_verified_at ? t('Verified :date', { date: formatDate(account.email_verified_at) }) : t('Verified')) : t('Not verified')}</Fact>
                                    <Fact label={t('Created')}>{formatDate(account.created_at ?? customer.created_at)}</Fact>
                                    <Fact label={t('Last sign-in')}>{account.last_sign_in ? `${formatDateTime(account.last_sign_in.at)}${account.last_sign_in.method ? ` · ${signInMethod(account.last_sign_in.method)}` : ''}` : <span className="cm:text-muted-foreground">{t('Not recorded yet')}</span>}</Fact>
                                    <Fact label={t('Signs in with')}>
                                        <span className="cm:flex cm:flex-wrap cm:justify-end cm:gap-1">
                                            {account.code && <StatusBadge>{t('Emailed code')}</StatusBadge>}
                                            {account.password && <StatusBadge>{t('Password')}</StatusBadge>}
                                            {account.google && <span title={account.google}><StatusBadge>{t('Google')}</StatusBadge></span>}
                                        </span>
                                    </Fact>
                                </dl>
                                {can.edit && (
                                    <div className="cm:mt-4 cm:flex cm:flex-wrap cm:gap-2">
                                        <Button type="button" variant="outline" size="sm" onClick={sendPasswordReset}>{t('Send a password reset link')}</Button>
                                        {!account.email_verified && <Button type="button" variant="outline" size="sm" onClick={markVerified}>{t('Mark email verified')}</Button>}
                                    </div>
                                )}
                            </AdminCard>
                        )}
                        {!account && <p className="cm:px-1 cm:text-sm cm:text-muted-foreground">{t('Customer since :date. No account yet: their orders join one when they sign up with this email.', { date: formatDate(customer.created_at) })}</p>}
                    </div>
                </div>
            </CardFolds>

            {confirmDialog}
        </div>
    );
}

/** A label and its value on one row (the account card). */
function Fact({ label, children }: { label: string; children: React.ReactNode }) {
    return (
        <div className="cm:flex cm:items-start cm:justify-between cm:gap-4">
            <dt className="cm:shrink-0 cm:text-muted-foreground">{label}</dt>
            <dd className="cm:min-w-0 cm:text-right">{children}</dd>
        </div>
    );
}

/** An email or phone as a link (mail / WhatsApp) with a small copy button. */
function Contact({ href, text, external, onCopy, copyLabel }: { href: string; text: string; external?: boolean; onCopy: (text: string) => void; copyLabel: string }) {
    return (
        <span className="cm:inline-flex cm:items-center cm:gap-0.5">
            <a href={href} {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})} className="cm:underline-offset-4 cm:hover:text-foreground cm:hover:underline">{text}</a>
            <button type="button" onClick={() => onCopy(text)} aria-label={copyLabel} title={copyLabel}
                className="cm:inline-flex cm:size-6 cm:items-center cm:justify-center cm:rounded cm:text-muted-foreground cm:hover:bg-accent cm:hover:text-foreground cm:focus-visible:ring-2 cm:focus-visible:ring-ring cm:outline-none">
                <svg aria-hidden="true" viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round"><rect x="9" y="9" width="13" height="13" rx="2" /><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" /></svg>
            </button>
        </span>
    );
}

function PinIcon() {
    return <svg aria-hidden="true" viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round"><path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z" /><circle cx="12" cy="10" r="3" /></svg>;
}
