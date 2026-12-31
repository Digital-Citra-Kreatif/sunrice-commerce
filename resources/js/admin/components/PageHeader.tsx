import type { ReactNode } from 'react';
import { inertia, ui } from '../lib/sunrice';

export interface HeaderMenuItem {
    label: ReactNode;
    href?: string;
    onSelect?: () => void;
    icon?: ReactNode;
    external?: boolean;
    download?: boolean;
    group?: string;
    destructive?: boolean;
}

/**
 * The panel's page header (title in the display style, description, back
 * button) with commerce's actions: `primary`, the one prominent button,
 * `menu`, the secondary actions in a "⋮" menu, and `actions`, other
 * buttons before them. Also sets the document title.
 */
export function PageHeader({ title, description, actions, primary, menu, back, children, trashed }: {
    title: string;
    description?: ReactNode;
    actions?: ReactNode;
    primary?: ReactNode;
    menu?: HeaderMenuItem[];
    back?: { href: string; label: string };
    children?: ReactNode;
    /** The page shows its trash: the title says so. */
    trashed?: boolean;
}) {
    const { Head } = inertia;
    const { PageHeader: PanelHeader, TrashTitle } = ui;

    return (
        <>
            <Head title={title} />
            <PanelHeader title={trashed ? <TrashTitle>{title}</TrashTitle> : title} description={description} actions={actions} primary={primary} menu={menu?.length ? menu : undefined} back={back}>
                {children}
            </PanelHeader>
        </>
    );
}

/** The runtime doesn't export a spinner. Keep the action's label while saving. */
export function Saving() {
    return <span aria-hidden className="cm:size-4 cm:animate-spin cm:rounded-full cm:border-2 cm:border-current cm:border-r-transparent" />;
}
