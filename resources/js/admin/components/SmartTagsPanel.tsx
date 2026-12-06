import { React, ui, t } from '../lib/sunrice';
import { groupTags } from '../lib/marketing';
import { CheckIcon } from './Icons';

export type SmartTagResult = 'inserted' | 'copied' | 'failed';

/**
 * The marketing editor's smart tags: grouped, one tag chip per row with its
 * description beside it (under it when it doesn't fit, never squeezed). Clicking a tag hands it to onPick (insert at the
 * cursor, or copy) and shows "Inserted"/"Copied" on that row for a moment.
 */
export function SmartTagsPanel({ tags, onPick }: { tags: Record<string, string>; onPick: (tag: string) => Promise<SmartTagResult> }) {
    const { Card, CardContent, CardHeader, CardTitle, CardDescription } = ui;
    const [done, setDone] = React.useState<{ tag: string; result: 'inserted' | 'copied' } | null>(null);
    const [said, setSaid] = React.useState('');
    const timer = React.useRef<ReturnType<typeof setTimeout> | null>(null);
    React.useEffect(() => () => { if (timer.current) clearTimeout(timer.current); }, []);

    const groupLabel: Record<string, string> = {
        customer: t('Customer'),
        orders: t('Orders'),
        cart: t('Cart and wishlist'),
        store: t('Store and links'),
        voucher: t('Voucher'),
        other: t('Other'),
    };

    // The word a greeting falls back to without a name, in the panel's language ("Kak" in Indonesian).
    const fallbackExample = `{first_name|${t('there')}}`;

    const pick = (tag: string) => {
        onPick(tag).then((result) => {
            if (result === 'failed') return;
            setDone({ tag, result });
            setSaid(result === 'inserted' ? t(':tag inserted.', { tag: `{${tag}}` }) : t('Copied :tag. Paste it into the text.', { tag: `{${tag}}` }));
            if (timer.current) clearTimeout(timer.current);
            timer.current = setTimeout(() => setDone(null), 1800);
        });
    };

    return (
        <Card data-smart-tags>
            <CardHeader>
                <CardTitle>{t('Smart tags')}</CardTitle>
                <CardDescription>{t('Replaced for each customer. Click one to insert it at the cursor, or to copy it for the email text.')}</CardDescription>
            </CardHeader>
            <CardContent className="cm:grid cm:gap-4">
                <div className="cm:grid cm:gap-4 cm:sm:grid-cols-2 cm:lg:grid-cols-1">
                    {groupTags(tags).map(([group, items]) => (
                        <section key={group} aria-labelledby={`smart-tags-${group}`} className="cm:grid cm:content-start cm:gap-1">
                            <h3 id={`smart-tags-${group}`} className="cm:text-xs cm:font-medium cm:uppercase cm:tracking-wide cm:text-muted-foreground">{groupLabel[group] ?? group}</h3>
                            <ul className="cm:-mx-2 cm:grid">
                                {items.map(([tag, description]) => {
                                    const shown = done?.tag === tag ? done.result : null;

                                    return (
                                        <li key={tag}>
                                            <button type="button" data-smart-tag={tag} onMouseDown={(e) => e.preventDefault()} onClick={() => pick(tag)}
                                                className="cm:relative cm:flex cm:w-full cm:flex-wrap cm:items-center cm:gap-x-2 cm:gap-y-0.5 cm:rounded-md cm:px-2 cm:py-1 cm:text-left cm:transition-colors cm:hover:bg-muted cm:focus-visible:outline-none cm:focus-visible:ring-2 cm:focus-visible:ring-ring">
                                                <code className="cm:whitespace-nowrap cm:rounded cm:border cm:bg-muted/60 cm:px-1.5 cm:py-px cm:font-mono cm:text-xs cm:leading-4 cm:text-foreground">{`{${tag}}`}</code>
                                                <span className="cm:text-xs cm:leading-4 cm:text-muted-foreground">{t(description)}</span>
                                                {shown && (
                                                    <span aria-hidden="true" className="cm:absolute cm:top-1 cm:right-1 cm:inline-flex cm:items-center cm:gap-1 cm:rounded cm:bg-card cm:px-1.5 cm:py-px cm:text-xs cm:leading-4 cm:font-medium cm:whitespace-nowrap cm:text-emerald-700 cm:shadow-sm cm:ring-1 cm:ring-emerald-600/20 cm:dark:text-emerald-400">
                                                        <CheckIcon className="cm:size-3.5" />{shown === 'inserted' ? t('Inserted') : t('Copied')}
                                                    </span>
                                                )}
                                            </button>
                                        </li>
                                    );
                                })}
                            </ul>
                        </section>
                    ))}
                </div>
                <p className="cm:rounded-md cm:bg-muted/60 cm:px-3 cm:py-2 cm:text-xs cm:leading-5 cm:text-muted-foreground">
                    {t('Tip: add a fallback for empty values after a bar:')}{' '}
                    <code className="cm:whitespace-nowrap cm:rounded cm:border cm:bg-background cm:px-1 cm:font-mono cm:text-foreground">{fallbackExample}</code>
                </p>
                <p className="cm:sr-only" aria-live="polite">{said}</p>
            </CardContent>
        </Card>
    );
}

/**
 * Whether an element fits in the viewport below a top offset, kept up to
 * date as either changes: a sticky side column only when it needs no
 * scrolling of its own.
 */
export function useFitsViewport(ref: React.RefObject<HTMLElement | null>, offset: number): boolean {
    const [fits, setFits] = React.useState(false);
    React.useEffect(() => {
        const element = ref.current;
        if (!element) return;
        const measure = () => setFits(element.offsetHeight + offset * 2 <= window.innerHeight);
        measure();
        const observer = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(measure);
        observer?.observe(element);
        window.addEventListener('resize', measure);

        return () => { observer?.disconnect(); window.removeEventListener('resize', measure); };
    }, [ref, offset]);

    return fits;
}
