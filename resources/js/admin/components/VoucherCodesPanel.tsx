import { React, adminUrl, inertia, ui, t } from '../lib/sunrice';

export interface VoucherCodesProps {
    enabled: boolean;
    total: number;
    used: number;
    generateUrl: string;
    exportUrl: string;
    prefix: string | null;
    max: number;
}

/** Shop → Vouchers → a code voucher: its single-use codes (VouchersController::form `codes`): Generate N, Download CSV. */
export function VoucherCodesPanel({ codes }: { codes: VoucherCodesProps }) {
    const { Card, CardHeader, CardTitle, CardDescription, CardContent, Button, Input, Label } = ui;
    const [count, setCount] = React.useState('100');
    const [prefix, setPrefix] = React.useState(codes.prefix ?? '');
    const [busy, setBusy] = React.useState(false);

    const generate = (event: React.FormEvent) => {
        event.preventDefault();
        setBusy(true);
        inertia.router.post(adminUrl(codes.generateUrl), { count: Number(count), prefix }, { preserveScroll: true, onFinish: () => setBusy(false) });
    };

    return (
        <Card>
            <CardHeader>
                <CardTitle>{t('Single-use codes')}</CardTitle>
                <CardDescription>
                    {codes.total > 0
                        ? (codes.enabled ? t(':total codes, :used used. Each works once; only these codes apply.', { total: codes.total, used: codes.used }) : t(':total codes, :used used. Each works once; only these codes apply once “Single-use codes only” is on.', { total: codes.total, used: codes.used }))
                        : t('Make a batch of unique codes (for example one per email or WhatsApp contact). Each works once, with this voucher’s discount and conditions.')}
                </CardDescription>
            </CardHeader>
            <CardContent>
                <form onSubmit={generate} className="cm:flex cm:flex-wrap cm:items-end cm:gap-3">
                    <div className="cm:grid cm:gap-1.5">
                        <Label htmlFor="voucher-codes-count">{t('How many')}</Label>
                        <Input id="voucher-codes-count" type="number" min={1} max={codes.max} value={count} onChange={(e: React.ChangeEvent<HTMLInputElement>) => setCount(e.target.value)} className="cm:w-28" />
                    </div>
                    <div className="cm:grid cm:gap-1.5">
                        <Label htmlFor="voucher-codes-prefix">{t('Prefix')}</Label>
                        <Input id="voucher-codes-prefix" value={prefix} onChange={(e: React.ChangeEvent<HTMLInputElement>) => setPrefix(e.target.value.toUpperCase())} className="cm:w-44" />
                    </div>
                    <Button type="submit" disabled={busy}>{t('Generate codes')}</Button>
                    {codes.total > 0 && (
                        <Button type="button" variant="outline" onClick={() => { window.location.href = adminUrl(codes.exportUrl); }}>{t('Download CSV')}</Button>
                    )}
                </form>
            </CardContent>
        </Card>
    );
}
