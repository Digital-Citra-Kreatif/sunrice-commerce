import type { ReactNode } from 'react';
import { adminUrl, ui, useBreadcrumbs, t } from '../lib/sunrice';
import { useCommerceShared, type MenuItem } from '../lib/store';
import { PageHeader } from './PageHeader';
import { SectionNav } from './SectionNav';

/**
 * Store settings with a section menu beside the current form on desktop.
 * With `parent` (a page inside a section, e.g. one payment method), the
 * breadcrumbs and the header's back button lead to it.
 */
export function SettingsLayout({ sections, current, title, description, primary, parent, children }: {
    sections: MenuItem[];
    current: string;
    title: string;
    description?: ReactNode;
    primary?: ReactNode;
    parent?: { label: string; href: string };
    children: ReactNode;
}) {
    useCommerceShared();
    const back = parent ? { label: parent.label, href: adminUrl(parent.href) } : undefined;
    useBreadcrumbs([{ label: t('Shop'), href: adminUrl('commerce') }, { label: t('Store settings'), href: adminUrl('commerce/settings') }, ...(back ? [back] : []), { label: title }]);

    return (
        <SettingsFrame settingsNavigation={{ sections, current }}>
            <PageHeader title={title} description={description} primary={primary} back={back} />
            {children}
        </SettingsFrame>
    );
}

export interface SettingsNavigation {
    sections: MenuItem[];
    current: string;
}

/** Shared lists and editors keep their own headers. The panel's narrow menu scrolls,
 * so use a disclosure on phones to keep the full list of store sections reachable. */
export function SettingsFrame({ settingsNavigation, children }: { settingsNavigation?: SettingsNavigation; children: ReactNode }) {
    if (!settingsNavigation) return <>{children}</>;
    const { sections, current } = settingsNavigation;
    const menu = <SectionNav items={sections} current={current} label={t('Store settings')} />;

    return (
        <div className="cm:grid cm:min-w-0 cm:gap-6 cm:lg:grid-cols-[12rem_minmax(0,1fr)] cm:lg:items-start">
            <div className="cm:hidden cm:lg:block">
                {/* SettingsNav hides a single section, even on a page nested under it. */}
                {sections.length === 1 ? menu : <ui.SettingsNav items={sections.map(({ key, label, href }) => ({ key, label, url: href }))} current={current} />}
            </div>
            <details key={current} className="cm:lg:hidden">
                <summary className="cm:cursor-pointer cm:py-2.5 cm:text-sm cm:font-medium">{t('Store settings')}</summary>
                {menu}
            </details>
            <div className="cm:flex cm:min-w-0 cm:max-w-5xl cm:flex-col cm:gap-6">{children}</div>
        </div>
    );
}
