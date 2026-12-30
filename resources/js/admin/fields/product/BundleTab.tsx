import { React, adminUrl, fetchJson, ui, t } from '../../lib/sunrice';
import { formatMoney } from '../../lib/money';
import { Money, NativeSelect, NumberInput, Row, Section, Toggle } from './controls';
import type { TabProps } from './types';
import { RemoveButton } from '../../components/RemoveButton';

type Option = { id: number; label: string; sku: string | null; price: number; available: boolean };

/** The products a bundle is made of, and how it is priced. */
export function BundleTab({ value, update, path }: TabProps) {
    const { Button, Input } = ui;
    const bundle = value.bundle ?? { pricing: 'fixed' as const, value: 0, items: [] };
    const [known, setKnown] = React.useState<Record<number, Option | null>>({});
    const [query, setQuery] = React.useState('');
    const [results, setResults] = React.useState<Option[]>([]);
    const ids = bundle.items.map((i) => i.variant_id).filter((x): x is number => !!x);

    React.useEffect(() => {
        const missing = ids.filter((id) => !(id in known));
        if (missing.length === 0) return;
        const unresolved = Object.fromEntries(missing.map((id) => [id, null]));
        fetchJson<{ data: Option[] }>(adminUrl(`commerce/api/variants?bundle_components=1&${missing.map((id) => `ids[]=${id}`).join('&')}`))
            .then((r) => setKnown((k) => ({ ...k, ...unresolved, ...Object.fromEntries(r.data.map((o) => [o.id, o])) })))
            .catch(() => setKnown((k) => ({ ...k, ...unresolved })));
    }, [ids.join(',')]); // eslint-disable-line react-hooks/exhaustive-deps
    React.useEffect(() => {
        if (query.trim().length < 2) return setResults([]);
        const timer = setTimeout(() => fetchJson<{ data: Option[] }>(adminUrl(`commerce/api/variants?q=${encodeURIComponent(query)}`)).then((r) => setResults(r.data)).catch(() => undefined), 250);

        return () => clearTimeout(timer);
    }, [query]);

    const setBundle = (patch: Partial<typeof bundle>) => update({ bundle: { ...bundle, ...patch } });
    const sum = bundle.items.reduce((total, item) => total + (known[item.variant_id ?? 0]?.price ?? 0) * item.quantity, 0);
    const complete = bundle.items.length > 0 && bundle.items.every((item) => known[item.variant_id ?? 0]?.available);
    // What shoppers pay, as Bundles::priceFromSum() works it out (Money::percentOf rounds half up).
    const off = bundle.pricing === 'percent_off' ? Math.floor((sum * bundle.value + 5000) / 10000) : bundle.pricing === 'amount_off' ? bundle.value : 0;
    const pays = Math.max(0, sum - off);

    return (
        <div className="cm:grid cm:gap-6">
            <Section title={t('Products in the bundle')} description={t('Bundles take their stock from these products.')}>
                {bundle.items.map((item, i) => {
                    const product = item.variant_id ? known[item.variant_id] : null;
                    return (
                    <div key={i} className="cm:flex cm:flex-wrap cm:items-center cm:gap-3">
                        <div className="cm:flex-1 cm:text-sm">
                            <span>{product?.label || (product === undefined ? t('Loading product…') : t('Unavailable product'))}</span>
                            {product?.available === false && !item.choose && <p className="cm:text-xs cm:text-destructive">{t('Replace this unavailable variant to sell the bundle.')}</p>}
                            <div className="cm:mt-2">
                                <Toggle id={`${path}-bundle-choose-${i}`} label={t('Shopper picks the variant')} checked={!!item.choose}
                                    hint={t('They choose another variant of this product (a finish, a size); this one is picked when they don\'t.')}
                                    onChange={(choose) => setBundle({ items: bundle.items.map((x, j) => (j === i ? { ...x, choose } : x)) })} />
                            </div>
                        </div>
                        <div className="cm:grid cm:w-24 cm:gap-1">
                            <label htmlFor={`${path}-bundle-qty-${i}`} className="cm:text-xs cm:text-muted-foreground">{t('Quantity')}</label>
                            <NumberInput id={`${path}-bundle-qty-${i}`} min={1} value={item.quantity} onChange={(q) => setBundle({ items: bundle.items.map((x, j) => (j === i ? { ...x, quantity: q ?? 1 } : x)) })} />
                        </div>
                        <RemoveButton name={product?.label || t('Unavailable product')} onClick={() => setBundle({ items: bundle.items.filter((_, j) => j !== i) })} />
                    </div>
                    );
                })}
                <div className="cm:relative">
                    <Input value={query} placeholder={t('Search products or SKUs to add…')} aria-label={t('Add a product to the bundle')} onChange={(e: React.ChangeEvent<HTMLInputElement>) => setQuery(e.target.value)} />
                    {results.length > 0 && (
                        <ul className="cm:absolute cm:z-10 cm:mt-1 cm:max-h-64 cm:w-full cm:overflow-auto cm:rounded-md cm:border cm:bg-background cm:shadow">
                            {results.map((r) => (
                                <li key={r.id}>
                                    <button type="button" className="cm:flex cm:w-full cm:justify-between cm:px-3 cm:py-2 cm:text-left cm:text-sm cm:hover:bg-muted"
                                        onClick={() => { setKnown((k) => ({ ...k, [r.id]: r })); setBundle({ items: [...bundle.items, { variant_id: r.id, quantity: 1 }] }); setQuery(''); }}>
                                        <span>{r.label}{r.sku && <span className="cm:text-muted-foreground"> · {r.sku}</span>}</span><span>{formatMoney(r.price)}</span>
                                    </button>
                                </li>
                            ))}
                        </ul>
                    )}
                </div>
            </Section>
            <Section title={t('Bundle price')} description={complete ? t('The products cost :amount together.', { amount: formatMoney(sum) }) : t('Add available products to see the combined price.')}>
                <div className="cm:grid cm:gap-3 cm:sm:grid-cols-2">
                    <Row label={t('Price')} htmlFor={`${path}-bundle-pricing`}>
                        <NativeSelect id={`${path}-bundle-pricing`} value={bundle.pricing} onChange={(pricing) => setBundle({ pricing, value: 0 })}
                            options={[['fixed', t('Its own price (General tab)')], ['percent_off', t('Total minus a percentage')], ['amount_off', t('Total minus an amount')]]} />
                    </Row>
                    {bundle.pricing === 'percent_off' && <Row label={t('Percent off')} htmlFor={`${path}-bundle-value`}><NumberInput id={`${path}-bundle-value`} value={bundle.value / 100} onChange={(v) => setBundle({ value: Math.round((v ?? 0) * 100) })} /></Row>}
                    {bundle.pricing === 'amount_off' && <Row label={t('Amount off')} htmlFor={`${path}-bundle-value`}><Money id={`${path}-bundle-value`} value={bundle.value} nullable={false} onChange={(v) => setBundle({ value: v ?? 0 })} /></Row>}
                </div>
                {complete && bundle.pricing !== 'fixed' && (
                    <p className="cm:text-sm" data-bundle-result>
                        {sum - pays > 0 ? t('Shoppers pay :amount and save :saving.', { amount: formatMoney(pays), saving: formatMoney(sum - pays) }) : t('Shoppers pay :amount.', { amount: formatMoney(pays) })}
                    </p>
                )}
            </Section>
        </div>
    );
}
