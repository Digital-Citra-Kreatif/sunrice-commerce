import { React, adminUrl, fetchJson, t, ui } from '../lib/sunrice';
import { cardsPreference, parseCollapsed, storedValue, withCollapsed } from '../lib/cards';

interface Folds {
    isOpen(id: string): boolean;
    toggle(id: string): void;
}

const FoldsContext = React.createContext<Folds | null>(null);

/**
 * Remembers which collapsible cards inside it this staff member folded, per
 * page (`page`: "orders" → the preference "commerce.cards.orders"). Pass the
 * saved list the controller read (`initial`) so the first paint is already
 * right; every toggle saves the new list for this user.
 */
export function CardFolds({ page, initial, children }: { page: string; initial?: unknown; children: React.ReactNode }) {
    const [collapsed, setCollapsed] = React.useState<string[]>(() => parseCollapsed(initial));
    const current = React.useRef(collapsed);
    const url = adminUrl(`preferences/${cardsPreference(page)}`);
    const folds = React.useMemo<Folds>(() => ({
        isOpen: (id) => !collapsed.includes(id),
        toggle: (id) => {
            const next = withCollapsed(current.current, id, !current.current.includes(id));
            current.current = next;
            setCollapsed(next);
            void fetchJson(url, { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ value: storedValue(next) }) }).catch(() => undefined);
        },
    }), [collapsed, url]);

    return <FoldsContext.Provider value={folds}>{children}</FoldsContext.Provider>;
}

/** A summary's own " · " separators get the same 8px either side as the one after the title. */
function summaryParts(summary: string): React.ReactNode {
    return summary.split(' · ').flatMap((part, i) => i === 0 ? [part] : [<span key={i} aria-hidden="true" className="cm:mx-2">·</span>, part]);
}

export interface AdminCardProps {
    /** The card's id on its page: names the folded state and the body's element id. */
    id: string;
    title: React.ReactNode;
    /**
     * A short line shown next to the title while the card is folded ("2 items · Rp1.000.815"). Set in
     * normal tracking: the title's tight tracking hid the thousands dots at 13px ("Rp26665374").
     */
    summary?: React.ReactNode;
    /** Buttons at the header's end (Edit…), outside the fold toggle. */
    actions?: React.ReactNode;
    /** Lets staff fold the card from its header; remembered per user inside a CardFolds, else for the visit. */
    collapsible?: boolean;
    className?: string;
    contentClassName?: string;
    children: React.ReactNode;
}

/**
 * SDK CollapsibleCard cannot use the server-backed CardFolds preferences.
 * An admin card (the panel's Card) with a header that can fold it: the title
 * is a button with aria-expanded/aria-controls, the chevron turns, the body
 * eases shut (none with reduced motion) and stays mounted but inert.
 * Shared with extension packages as window.SunriceCommerce.components.AdminCard.
 */
export function AdminCard({ id, title, summary, actions, collapsible = false, className, contentClassName, children }: AdminCardProps) {
    const { Card, CardHeader, CardTitle, CardContent } = ui;
    const folds = React.useContext(FoldsContext);
    const [openHere, setOpenHere] = React.useState(true);
    const open = !collapsible || (folds ? folds.isOpen(id) : openHere);
    const toggle = () => (folds ? folds.toggle(id) : setOpenHere((value) => !value));
    const bodyId = `card-${id}`;

    return (
        <Card className={className} style={{ rowGap: 0 }} data-card={id} data-state={open ? 'open' : 'closed'}>
            <CardHeader className="cm:flex cm:flex-row cm:items-center cm:justify-between cm:gap-3">
                <CardTitle className="cm:min-w-0 cm:flex-1">
                    {collapsible ? (
                        <button
                            type="button"
                            aria-expanded={open}
                            aria-controls={bodyId}
                            onClick={toggle}
                            title={open ? t('Collapse') : t('Expand')}
                            className="cm:group cm:-mx-1.5 cm:-my-1.5 cm:flex cm:w-[calc(100%+0.75rem)] cm:min-w-0 cm:cursor-pointer cm:items-center cm:gap-2 cm:rounded-md cm:px-1.5 cm:py-1.5 cm:text-left cm:outline-none cm:focus-visible:ring-2 cm:focus-visible:ring-ring"
                        >
                            <svg aria-hidden="true" viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round"
                                className={`cm:size-4 cm:shrink-0 cm:text-muted-foreground cm:transition-transform cm:duration-200 cm:ease-out cm:group-hover:text-foreground cm:motion-reduce:transition-none ${open ? '' : 'cm:-rotate-90'}`}>
                                <path d="m6 9 6 6 6-6" />
                            </svg>
                            <span className="cm:shrink-0">{title}</span>
                            {!open && summary ? <><span aria-hidden="true" className="cm:font-normal cm:text-muted-foreground">·</span><span className="cm:min-w-0 cm:truncate cm:text-[13px] cm:font-normal cm:tracking-normal cm:tabular-nums cm:text-muted-foreground">{typeof summary === 'string' ? summaryParts(summary) : summary}</span></> : null}
                        </button>
                    ) : title}
                </CardTitle>
                {actions ? <div className="cm:flex cm:shrink-0 cm:items-center cm:gap-1">{actions}</div> : null}
            </CardHeader>
            <div id={bodyId} data-state={open ? 'open' : 'closed'}
                className="cm:grid cm:transition-[grid-template-rows,opacity] cm:duration-200 cm:ease-out cm:motion-reduce:transition-none"
                style={{ gridTemplateRows: open ? '1fr' : '0fr', opacity: open ? 1 : 0 }}>
                <div className="cm:min-h-0 cm:overflow-hidden" inert={!open} aria-hidden={!open || undefined}>
                    <CardContent className={`cm:pt-5 ${contentClassName ?? ''}`}>{children}</CardContent>
                </div>
            </div>
        </Card>
    );
}
