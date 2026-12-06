import { t } from '../../lib/sunrice';
import { Grid, Row, Section, UnitInput } from './controls';
import { dimensionUnit, weightUnit } from '../../lib/units';
import type { TabProps, Variant } from './types';

/** Weight and dimensions (all variants at once for variable products; each can differ in its details). */
export function ShippingTab({ value, update, updateVariant, path }: TabProps) {
    const first = value.variants[0];
    if (!first) return null;
    const set = (patch: Partial<Variant>) => (value.type === 'variable'
        ? update({ variants: value.variants.map((v) => ({ ...v, ...patch })) })
        : updateVariant(0, patch));

    return (
        <Section title={t('Package')} description={value.type === 'variable' ? t('Applies to every variant; a variant can have its own weight under More.') : t('Used for shipping rates.')}>
            <Grid cols={4}>
                <Row label={t('Weight (:unit)', { unit: weightUnit() })} htmlFor={`${path}-weight`}><UnitInput id={`${path}-weight`} unit={weightUnit()} value={first.weight} onChange={(weight) => set({ weight })} /></Row>
                <Row label={t('Length (:unit)', { unit: dimensionUnit() })} htmlFor={`${path}-length`}><UnitInput id={`${path}-length`} unit={dimensionUnit()} value={first.length} onChange={(length) => set({ length })} /></Row>
                <Row label={t('Width (:unit)', { unit: dimensionUnit() })} htmlFor={`${path}-width`}><UnitInput id={`${path}-width`} unit={dimensionUnit()} value={first.width} onChange={(width) => set({ width })} /></Row>
                <Row label={t('Height (:unit)', { unit: dimensionUnit() })} htmlFor={`${path}-height`}><UnitInput id={`${path}-height`} unit={dimensionUnit()} value={first.height} onChange={(height) => set({ height })} /></Row>
            </Grid>
        </Section>
    );
}
