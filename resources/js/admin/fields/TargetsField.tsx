import { React, fetchJson, ui, t } from '../lib/sunrice';
import type { FieldProps } from '../sunrice';

type Target = { type: 'product' | 'variant' | 'term'; id: number; label: string; group?: string; hint?: string };

/** commerce_targets: products, variants and categories/brands a promotion applies to. */
export default function TargetsField({ field, value, onChange, id }: FieldProps<Target[] | null>) {
    const { Input, Badge } = ui;
    const config = field.config ?? {};
    const single = config.single === true;
    const productsOnly = Array.isArray(config.types) && config.types.length === 1 && config.types[0] === 'product';
    const targets = Array.isArray(value) ? value : [];
    const [query, setQuery] = React.useState('');
    const [results, setResults] = React.useState<Target[]>([]);
    const [open, setOpen] = React.useState(false);
    const [answered, setAnswered] = React.useState<string | null>(null);

    React.useEffect(() => {
        if (!open) return;
        const params = new URLSearchParams({ q: query });
        ((config.types as string[]) ?? []).forEach((t) => params.append('types[]', t));
        ((config.taxonomies as string[]) ?? []).forEach((t) => params.append('taxonomies[]', t));
        const timer = setTimeout(() => fetchJson<{ data: Target[] }>(`${config.api}?${params}`).then((r) => { setResults(r.data); setAnswered(query); }).catch(() => { setResults([]); setAnswered(query); }), 200);

        return () => clearTimeout(timer);
    }, [query, open]); // eslint-disable-line react-hooks/exhaustive-deps

    const has = (t: Target) => targets.some((x) => x.type === t.type && x.id === t.id);
    const typeLabel: Record<string, string> = { product: t('Product'), variant: t('Variant'), term: t('Category/brand') };

    return (
        <div className="cm:grid cm:gap-2">
            {targets.length > 0 && (
                <div className="cm:flex cm:flex-wrap cm:gap-1.5">
                    {targets.map((target) => (
                        <Badge key={`${target.type}:${target.id}`} variant="secondary" className="cm:gap-1">
                            <span className="cm:text-muted-foreground">{typeLabel[target.type]}:</span> {target.label}
                            <button type="button" aria-label={t('Remove :name', { name: target.label })} onClick={() => onChange(targets.filter((x) => !(x.type === target.type && x.id === target.id)))}>×</button>
                        </Badge>
                    ))}
                </div>
            )}
            <div className="cm:relative">
                <Input id={id} value={query} placeholder={productsOnly ? t('Search products…') : config.types && (config.types as string[]).every((type) => type !== 'term')
                    ? t('Search products, variants or SKUs…') : t('Search products, SKUs, categories, brands…')} onFocus={() => setOpen(true)} onClick={() => setOpen(true)}
                    onKeyDown={(e: React.KeyboardEvent<HTMLInputElement>) => { if (e.key === 'Escape' && open) { e.preventDefault(); setOpen(false); } }}
                    onBlur={() => setTimeout(() => setOpen(false), 150)} onChange={(e: React.ChangeEvent<HTMLInputElement>) => { setQuery(e.target.value); setOpen(true); }} />
                {open && results.length === 0 && query.trim() !== '' && answered === query && (
                    <p role="status" className="cm:absolute cm:z-20 cm:mt-1 cm:w-full cm:rounded-md cm:border cm:bg-background cm:px-3 cm:py-2 cm:text-sm cm:text-muted-foreground cm:shadow">{t('No matches for “:query”.', { query: query.trim() })}</p>
                )}
                {open && results.length > 0 && (
                    <ul className="cm:absolute cm:z-20 cm:mt-1 cm:max-h-72 cm:w-full cm:overflow-auto cm:rounded-md cm:border cm:bg-background cm:shadow">
                        {results.map((r) => (
                            <li key={`${r.type}:${r.id}`}>
                                <button type="button" disabled={has(r)} className="cm:flex cm:w-full cm:justify-between cm:gap-3 cm:px-3 cm:py-2 cm:text-left cm:text-sm cm:hover:bg-muted cm:disabled:opacity-50"
                                    onMouseDown={(e) => e.preventDefault()} onClick={() => {
                                        const target = { type: r.type, id: r.id, label: r.label };
                                        onChange(single ? [target] : [...targets, target]);
                                        setQuery('');
                                        // Close after a pick (typing or a click opens it again): an open list over the
                                        // fields below took the next click as another pick.
                                        setOpen(false);
                                    }}>
                                    <span>{r.label}{r.hint && <span className="cm:ml-1.5 cm:text-xs cm:text-muted-foreground">{r.hint}</span>}</span><span className="cm:text-xs cm:text-muted-foreground">{r.group}</span>
                                </button>
                            </li>
                        ))}
                    </ul>
                )}
            </div>
        </div>
    );
}
