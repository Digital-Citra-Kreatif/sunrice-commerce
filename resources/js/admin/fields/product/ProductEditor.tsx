import { React, adminUrl, fetchJson, inertia, t } from '../../lib/sunrice';
import { api } from '../../lib/api';
import { cn } from '../../lib/cn';
import { useCommerceShared } from '../../lib/store';
import { newId } from '../../lib/variants';
import type { FieldProps } from '../../sunrice';
import { BundleTab } from './BundleTab';
import { DigitalTab } from './DigitalTab';
import { GeneralTab } from './GeneralTab';
import { InventoryTab } from './InventoryTab';
import { PricingTab } from './PricingTab';
import { ShippingTab } from './ShippingTab';
import { emptyVariant, type EditorConfig, type LiveProduct, type ProductValue, type PurchaseDefaults, type TabProps, type Variant } from './types';
import { VariantsTab } from './VariantsTab';

function withDefaults(value: Partial<ProductValue> | null | undefined): ProductValue {
    const v = value ?? {};
    const variants = (v.variants?.length ? v.variants : [{ ...emptyVariant, id: newId() }]).map((x) => ({ ...emptyVariant, ...x, id: x.id ?? newId() })) as Variant[];

    return {
        type: v.type ?? 'simple', purchase_mode: v.purchase_mode ?? 'default', external_links: v.external_links ?? [],
        requires_shipping: !v.downloadable && !v.gift_card && (v.requires_shipping ?? true), downloadable: v.downloadable ?? false, gift_card: v.gift_card ?? false, featured: v.featured ?? false,
        tax_class: v.tax_class ?? null, options: v.options ?? [], variants, bundle: v.bundle ?? null,
        downloads: v.downloads ?? [], delivery: v.delivery ?? null, tiers: v.tiers ?? [],
    };
}

/** commerce_product: the product data editor in the CMS's entry editor (registerFieldInput()). */
export default function ProductEditor({ field, value: raw, onChange, errors, id = 'data-product' }: FieldProps<Partial<ProductValue> | null>) {
    useCommerceShared();
    const config = (field.config ?? {}) as unknown as EditorConfig;
    const value = withDefaults(raw);
    const { props } = inertia.usePage<{ entry?: { id: number } | null }>();
    const entryId = props.entry?.id ?? null;
    const [savedPurchaseDefault, setSavedPurchaseDefault] = React.useState<PurchaseDefaults>();
    const [live, setLive] = React.useState<LiveProduct | null>(null);

    React.useEffect(() => {
        if (!entryId) return;
        const request = new AbortController();
        fetchJson<{ data: LiveProduct | null; purchase_default?: PurchaseDefaults }>(adminUrl(`commerce/api/products/${entryId}`), { signal: request.signal })
            .then((result) => { if (!request.signal.aborted) { setLive(result.data); setSavedPurchaseDefault(result.purchase_default); } }).catch(() => undefined);
        return () => request.abort();
    }, [entryId, props.entry]); // refetch after saves (new page props)

    const update = (patch: Partial<ProductValue>) => {
        const next = { ...value, ...patch };
        if (next.downloadable) next.requires_shipping = false;
        if (patch.type && patch.type !== 'variable') {
            next.options = [];
            next.variants = [{ ...next.variants[0], options: {} }];
        }
        if (patch.type === 'bundle' && !next.bundle) next.bundle = { pricing: 'fixed', value: 0, items: [] };
        onChange(next);
    };
    const updateVariant = (index: number, patch: Partial<Variant>) => update({ variants: value.variants.map((v, i) => (i === index ? { ...v, ...patch } : v)) });

    const tabs: Array<{ key: string; label: string; render: (p: TabProps) => React.ReactNode }> = [{ key: 'general', label: t('General'), render: (p) => <GeneralTab {...p} /> }];
    if (value.type === 'variable') tabs.push({ key: 'variants', label: t('Variants'), render: (p) => <VariantsTab {...p} /> });
    if (value.type === 'bundle') tabs.push({ key: 'bundle', label: t('Bundle'), render: (p) => <BundleTab {...p} /> });
    if (value.type !== 'variable' && (config.features?.inventory ?? true)) tabs.push({ key: 'inventory', label: t('Inventory'), render: (p) => <InventoryTab {...p} /> });
    if (value.requires_shipping) tabs.push({ key: 'shipping', label: t('Shipping'), render: (p) => <ShippingTab {...p} /> });
    if (config.features?.pricing_rules !== false || value.tiers.length > 0) tabs.push({ key: 'pricing', label: t('Bulk pricing'), render: (p) => <PricingTab {...p} /> });
    if (value.downloadable) tabs.push({ key: 'digital', label: t('Digital'), render: (p) => <DigitalTab {...p} /> });
    for (const [key, Tab] of Object.entries(api.productTabs())) {
        tabs.push({ key: `ext-${key}`, label: (Tab as { label?: string }).label ?? key, render: (p) => <Tab {...p} /> });
    }

    const [current, setCurrent] = React.useState('general');
    const active = tabs.find((t) => t.key === current) ?? tabs[0];
    const error = errors?.[''];
    const updateLiveStock: TabProps['updateLiveStock'] = (key, variantId, quantity) => {
        setLive((product) => {
            const variant = product?.variants[key];
            if (!product || !variant || variant.id !== variantId) return product;

            return { ...product, variants: { ...product.variants, [key]: { ...variant, stock_quantity: quantity } } };
        });
    };
    const tabProps: TabProps = { value, update, updateVariant, config, live, purchaseDefault: savedPurchaseDefault ?? config.purchase_default, updateLiveStock, entryId, path: id };

    return (
        <div className="cm:grid cm:gap-5">
            {live?.sync_status === 'failed' && (
                <div role="alert" className="cm:rounded-md cm:border cm:border-destructive/40 cm:bg-destructive/5 cm:px-3 cm:py-2 cm:text-sm cm:text-destructive">
                    {t('The published version couldn\'t be applied to the store, so it can\'t be bought: :error. Fix it and publish again.', { error: live.sync_error ?? '' })}
                </div>
            )}
            {error && <p role="alert" className="cm:text-sm cm:text-destructive">{error}</p>}
            <div className="cm:flex cm:flex-wrap cm:items-end cm:gap-x-2 cm:border-b">
                <div role="tablist" aria-label={t('Product data')} className="cm:flex cm:flex-wrap cm:gap-x-2">
                    {tabs.map((tab) => (
                        <button key={tab.key} type="button" id={`${id}-tab-${tab.key}`} role="tab" aria-controls={`${id}-panel`} aria-selected={tab.key === active.key} onClick={() => setCurrent(tab.key)}
                            className={cn('cm:-mb-px cm:border-b-2 cm:px-3 cm:py-2 cm:text-sm', tab.key === active.key ? 'cm:border-primary cm:font-medium' : 'cm:border-transparent cm:text-muted-foreground cm:hover:text-foreground')}>
                            {tab.label}
                        </button>
                    ))}
                </div>
                {live && (live.reviews_count ?? 0) > 0 && (
                    <a href={adminUrl(`commerce/reviews?product=${live.id}`)} className="cm:ml-auto cm:px-1 cm:py-2 cm:text-sm cm:text-muted-foreground cm:underline-offset-4 cm:hover:text-foreground cm:hover:underline">
                        {t('Reviews (:count)', { count: live.reviews_count ?? 0 })}
                    </a>
                )}
            </div>
            <div id={`${id}-panel`} role="tabpanel" aria-labelledby={`${id}-tab-${active.key}`}>{active.render(tabProps)}</div>
        </div>
    );
}
