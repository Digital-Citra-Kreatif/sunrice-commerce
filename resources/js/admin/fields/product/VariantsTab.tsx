import { LiveStock } from './LiveStock';
import { React, ui, t } from '../../lib/sunrice';
import { FieldRenderer } from '../../components/FieldRenderer';
import { formatMoney } from '../../lib/money';
import { generateVariants, newId, variantTitle, type ProductOption } from '../../lib/variants';
import { StatusBadge } from '../../components/StatusBadge';
import { formatNumber } from '../../lib/numbers';
import { stockStatusLabel } from '../../lib/stockStatus';
import { Grid, Money, NativeSelect, NumberInput, Row, Section, TextInput, Toggle, UnitInput } from './controls';
import { weightUnit } from '../../lib/units';
import { SkuInput } from './SkuInput';
import { emptyVariant, type TabProps, type Variant } from './types';

/** The prices set (variants without one are on request). */
const priced = (variants: Variant[]): number[] => variants.flatMap((v) => (v.price === null ? [] : [v.price]));

function OptionEditor({ option, onChange, onRemove, config, path }: { option: ProductOption; onChange: (o: ProductOption) => void; onRemove: () => void; config: TabProps['config']; path: string }) {
    const { Button, Input, Badge } = ui;
    const [draft, setDraft] = React.useState('');
    const addValue = () => {
        const labels = draft.split(',').map((s) => s.trim()).filter(Boolean)
            .filter((l) => !option.values.some((v) => (v.label ?? '').toLowerCase() === l.toLowerCase()));
        if (labels.length) onChange({ ...option, values: [...option.values, ...labels.map((label) => ({ id: newId(), label }))] });
        setDraft('');
    };
    const sourceTitle = config.attribute_taxonomies.find((source) => source.handle === option.taxonomy)?.title.slice(0, 60);
    const chooseSource = (taxonomy: string) => {
        const title = config.attribute_taxonomies.find((source) => source.handle === taxonomy)?.title.slice(0, 60);
        const useDefault = option.name.trim() === '' || option.name === sourceTitle;
        onChange({ ...option, name: useDefault ? (title ?? '') : option.name, taxonomy: taxonomy || null, values: [] });
    };
    const termIds = option.values.map((v) => v.term_id).filter((x): x is number => !!x);

    return (
        <div className="cm:grid cm:gap-3 cm:rounded-md cm:border cm:p-3">
            <div className="cm:grid cm:items-end cm:gap-3 cm:sm:grid-cols-[1fr_1fr_auto]">
                {config.attribute_taxonomies.length > 0 && (
                    <Row label={t('Values from')} htmlFor={`${path}-source`}>
                        <NativeSelect id={`${path}-source`} value={option.taxonomy ?? ''} onChange={chooseSource}
                            options={[[ '', t('Custom values') ], ...config.attribute_taxonomies.map((t) => [t.handle, t.title] as [string, string])]} />
                    </Row>
                )}
                <Row label={t('Option name')} htmlFor={`${path}-name`}>
                    <Input id={`${path}-name`} value={option.name} placeholder={sourceTitle ?? 'e.g. Size'}
                        onChange={(e: React.ChangeEvent<HTMLInputElement>) => onChange({ ...option, name: e.target.value })} />
                </Row>
                <Button type="button" variant="ghost" size="sm" onClick={onRemove}>{t('Remove option')}</Button>
            </div>
            {option.taxonomy ? (
                <FieldRenderer
                    fields={[{ handle: 'terms', type: 'terms', label: t('Values'), config: { multiple: true,
                        options: (config.attribute_taxonomies.find((t) => t.handle === option.taxonomy)?.terms ?? []).map((t) => ({ value: String(t.id), label: t.title })) } }]}
                    values={{ terms: termIds }}
                    pathPrefix={`${path}-terms`}
                    onChange={(values: { terms?: number[] }) => {
                        const ids = values.terms ?? [];
                        const kept = option.values.filter((v) => v.term_id && ids.includes(v.term_id));
                        const added = ids.filter((id) => !kept.some((v) => v.term_id === id)).map((term_id) => ({ id: newId(), term_id }));
                        onChange({ ...option, values: [...kept, ...added] });
                    }}
                />
            ) : (
                <div className="cm:grid cm:gap-2">
                    <div className="cm:flex cm:flex-wrap cm:gap-1.5">
                        {option.values.map((v) => (
                            <Badge key={v.id} variant="secondary" className="cm:gap-1">
                                {v.label}
                                <button type="button" aria-label={t('Remove :name', { name: v.label })} onClick={() => onChange({ ...option, values: option.values.filter((x) => x.id !== v.id) })}>×</button>
                            </Badge>
                        ))}
                    </div>
                    <div className="cm:flex cm:gap-2">
                        <Input value={draft} placeholder="S, M, L" aria-label={t('Add values to :option', { option: option.name || t('option') })}
                            onChange={(e: React.ChangeEvent<HTMLInputElement>) => setDraft(e.target.value)}
                            onKeyDown={(e: React.KeyboardEvent) => { if (e.key === 'Enter') { e.preventDefault(); addValue(); } }} />
                        <Button type="button" variant="outline" onClick={addValue}>{t('Add')}</Button>
                    </div>
                </div>
            )}
        </div>
    );
}

function VariantDetails({ variant, index, updateVariant, tab }: { variant: Variant; index: number; updateVariant: TabProps['updateVariant']; tab: TabProps }) {
    const { MediaPickerInput } = ui;
    const p = `${tab.path}-v${index}`;
    const live = tab.live?.variants[variant.id];

    return (
        <div className="cm:grid cm:gap-4 cm:bg-muted/40 cm:p-4">
            <Grid cols={4}>
                <Row label={t('Cost')} htmlFor={`${p}-cost`}><Money id={`${p}-cost`} value={variant.cost} onChange={(cost) => updateVariant(index, { cost })} /></Row>
                <Row label={t('Barcode')} htmlFor={`${p}-barcode`}><TextInput id={`${p}-barcode`} value={variant.barcode} onChange={(barcode) => updateVariant(index, { barcode })} /></Row>
                <Row label={t('Weight (:unit)', { unit: weightUnit() })} htmlFor={`${p}-weight`}><UnitInput id={`${p}-weight`} unit={weightUnit()} value={variant.weight} onChange={(weight) => updateVariant(index, { weight })} placeholder={t('Product\'s')} /></Row>
                <Row label={t('Min / max / step')} htmlFor={`${p}-min`}>
                    <div className="cm:grid cm:grid-cols-3 cm:gap-1">
                        <NumberInput id={`${p}-min`} min={1} value={variant.min_qty} onChange={(v) => updateVariant(index, { min_qty: v ?? 1 })} />
                        <NumberInput min={1} value={variant.max_qty} onChange={(v) => updateVariant(index, { max_qty: v })} placeholder="–" />
                        <NumberInput min={1} value={variant.qty_step} onChange={(v) => updateVariant(index, { qty_step: v ?? 1 })} />
                    </div>
                </Row>
            </Grid>
            {tab.config.features.inventory && (
                <Grid cols={4}>
                    <Toggle id={`${p}-track`} label={t('Track stock')} checked={variant.track_stock} onChange={(track_stock) => updateVariant(index, { track_stock })} />
                    {variant.track_stock && (live?.track_stock && live.stock_quantity !== null ? (
                        <LiveStock variantKey={variant.id} tab={tab} sku={variant.sku} />
                    ) : (
                        <Row label={t('Starting stock')} htmlFor={`${p}-initial`}><NumberInput id={`${p}-initial`} value={variant.initial_stock} onChange={(initial_stock) => updateVariant(index, { initial_stock })} /></Row>
                    ))}
                    {variant.track_stock ? (
                        <Row label={t('When sold out')} htmlFor={`${p}-backorders`}>
                            <NativeSelect id={`${p}-backorders`} value={variant.backorders} onChange={(backorders) => updateVariant(index, { backorders })}
                                options={[['no', t('Stop selling')], ['allow', t('Keep selling (backorder)')], ['notify', t('Keep selling, tell customers')]]} />
                        </Row>
                    ) : (
                        <Row label={t('Stock status')} htmlFor={`${p}-status`}>
                            <NativeSelect id={`${p}-status`} value={variant.stock_status} onChange={(stock_status) => updateVariant(index, { stock_status })}
                                options={[['in_stock', t('In stock')], ['out_of_stock', t('Out of stock')], ['backorder', t('On backorder')]]} />
                        </Row>
                    )}
                </Grid>
            )}
            <Row label={t('Image')} htmlFor={`${p}-image`}>
                <MediaPickerInput id={`${p}-image`} value={variant.image} types={['image']} onChange={(image: number | null) => updateVariant(index, { image })} />
            </Row>
        </div>
    );
}

export function VariantsTab(tab: TabProps) {
    const { value, update, updateVariant, config, entryId, live } = tab;
    const { Button, Table, TableBody, TableCell, TableHead, TableHeader, TableRow, Switch } = ui;
    const [open, setOpen] = React.useState<string | null>(null);
    const termTitles: Record<number, string> = Object.fromEntries(tab.config.attribute_taxonomies.flatMap((t) => t.terms.map((term) => [term.id, term.title])));
    const template = value.variants[0] ?? { ...emptyVariant, id: newId() };
    const generate = (options = value.options) => update({ options, variants: generateVariants(options, value.variants, { ...template, initial_stock: null, image: null }, config.max_variants) as Variant[] });

    return (
        <div className="cm:grid cm:gap-6">
            <Section title={t('Options')} description={t('Up to :max options, such as size and color. Variants are made for every combination.', { max: config.max_options })}
                actions={value.options.length < config.max_options && (
                    <Button type="button" variant="outline" size="sm" onClick={() => update({ options: [...value.options, { id: newId(), name: '', taxonomy: null, values: [] }] })}>{t('Add option')}</Button>
                )}>
                {value.options.map((option, i) => (
                    <OptionEditor key={option.id} option={option} config={config} path={`${tab.path}-o${i}`}
                        onChange={(o) => generate(value.options.map((x, j) => (j === i ? o : x)))}
                        onRemove={() => generate(value.options.filter((_, j) => j !== i))} />
                ))}
            </Section>

            <Section title={t('Variants (:count)', { count: value.variants.length })} description={t('Each has its own SKU, price and stock. Switch one off to stop selling it without losing it.')}
                actions={<Button type="button" variant="outline" size="sm" onClick={() => generate()}>{t('Regenerate')}</Button>}>
                {value.options.length === 0 ? (
                    <p className="cm:text-sm cm:text-muted-foreground">{t('Add an option with values to create variants.')}</p>
                ) : (
                    <div className="cm:overflow-x-auto cm:rounded-md cm:border">
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead>{t('Variant')}</TableHead><TableHead>{t('SKU')}</TableHead><TableHead>{t('Price')}</TableHead><TableHead>{t('Compare-at')}</TableHead>
                                    {config.features.inventory && <TableHead>{t('Stock')}</TableHead>}<TableHead>{t('On sale')}</TableHead><TableHead />
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {value.variants.map((variant, i) => {
                                    const stock = live?.variants[variant.id];
                                    const name = variantTitle(value.options, variant, termTitles);

                                    return (
                                        <React.Fragment key={variant.id}>
                                            <TableRow className={variant.active ? '' : 'cm:opacity-60'}>
                                                <TableCell className="cm:font-medium cm:whitespace-nowrap">{name}</TableCell>
                                                <TableCell className="cm:min-w-36"><SkuInput label={t('SKU of :name', { name })} value={variant.sku} entryId={entryId} onChange={(sku) => updateVariant(i, { sku })} /></TableCell>
                                                <TableCell className="cm:min-w-32"><Money label={t('Price of :name', { name })} value={variant.price} placeholder={t('On request')} onChange={(price) => updateVariant(i, { price })} /></TableCell>
                                                <TableCell className="cm:min-w-32"><Money label={t('Compare-at price of :name', { name })} value={variant.compare_at_price} onChange={(compare_at_price) => updateVariant(i, { compare_at_price })} /></TableCell>
                                                {config.features.inventory && (
                                                    <TableCell className="cm:whitespace-nowrap cm:text-sm">
                                                        {variant.track_stock ? formatNumber(stock?.stock_quantity ?? variant.initial_stock ?? 0) : <StatusBadge>{stockStatusLabel(variant.stock_status)}</StatusBadge>}
                                                    </TableCell>
                                                )}
                                                <TableCell><Switch checked={variant.active} aria-label={t('Sell :name', { name })} onCheckedChange={(active: boolean) => updateVariant(i, { active })} /></TableCell>
                                                <TableCell>
                                                    <Button type="button" variant="ghost" size="sm" aria-expanded={open === variant.id} aria-label={open === variant.id ? t('Close :name', { name }) : t('More about :name', { name })} onClick={() => setOpen(open === variant.id ? null : variant.id)}>
                                                        {open === variant.id ? t('Close') : t('More')}
                                                    </Button>
                                                </TableCell>
                                            </TableRow>
                                            {open === variant.id && (
                                                <TableRow><TableCell colSpan={7} className="cm:p-0"><VariantDetails variant={variant} index={i} updateVariant={updateVariant} tab={tab} /></TableCell></TableRow>
                                            )}
                                        </React.Fragment>
                                    );
                                })}
                            </TableBody>
                        </Table>
                    </div>
                )}
                {priced(value.variants).length > 0 && (
                    <p className="cm:text-xs cm:text-muted-foreground">
                        {t('Prices from :min to :max.', { min: formatMoney(Math.min(...priced(value.variants))), max: formatMoney(Math.max(...priced(value.variants))) })}
                        {priced(value.variants).length < value.variants.length && ' ' + t('Variants without a price are on request.')}
                    </p>
                )}
            </Section>
        </div>
    );
}
