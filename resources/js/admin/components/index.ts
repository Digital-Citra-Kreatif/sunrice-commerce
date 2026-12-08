import { api } from '../lib/api';
import { AdminCard, CardFolds } from './Card';
import { Chart } from './Chart';
import { EmptyState } from './EmptyState';
import { KpiCard } from './KpiCard';
import { MoneyInput } from './MoneyInput';
import { PageHeader } from './PageHeader';
import { SchemaFormView } from './SchemaFormView';
import { SectionNav } from './SectionNav';
import { SettingsLayout } from './SettingsLayout';
import { StatusBadge } from './StatusBadge';

/** Building blocks shared with extension packages (window.SunriceCommerce.components). */
export function installComponents(): void {
    Object.assign(api.components, { AdminCard, CardFolds, Chart, EmptyState, KpiCard, MoneyInput, PageHeader, SchemaFormView, SectionNav, SettingsLayout, StatusBadge });
}
