import { Saving } from '../../components/PageHeader';
import { api } from '../../lib/api';
import { React, ui, t } from '../../lib/sunrice';
import { SchemaFormView, type SchemaFormProps } from '../../components/SchemaFormView';
import { SettingsLayout } from '../../components/SettingsLayout';
import type { MenuItem } from '../../lib/store';

/**
 * A store settings section. Extensions render their own section with
 * window.SunriceCommerce.registerSettingsSection(key, Component): the
 * component gets the schema form (values, action) and replaces the form.
 */
export default function Section({ section, sections, form, parent }: { section: { key: string; label: string }; sections: MenuItem[]; form: SchemaFormProps; parent?: { label: string; href: string } }) {
    const Custom = api.settingsSections()[section.key];
    const [saving, setSaving] = React.useState(false);

    return (
        <SettingsLayout sections={sections} current={section.key} title={section.label} parent={parent}
            primary={Custom ? undefined : <ui.Button type="submit" form="commerce-settings-form" disabled={saving}>{saving && <Saving />}{t('Save')}</ui.Button>}>
            {/* A fresh form per section: values don't carry over between sections. */}
            {Custom ? <Custom key={section.key} section={section} form={form} />
                : <SchemaFormView key={section.key} form={form} id="commerce-settings-form" onProcessing={setSaving} storageKey={`commerce:settings:${section.key}`} />}
        </SettingsLayout>
    );
}
