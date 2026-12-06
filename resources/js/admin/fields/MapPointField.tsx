import { React, ui, t } from '../lib/sunrice';
import type { FieldProps } from '../sunrice';

type MapOptions = { provider?: string; script?: string; leaflet?: { js: string; css: string }; tiles?: string; attribution?: string; google_key?: string };
type Picker = { point(): [number, number]; moved(): boolean; destroy(): void };
type CommerceMap = { create(element: HTMLElement, options: Record<string, unknown>): Promise<Picker> };

const PATTERN = /^\s*(-?\d{1,2}(?:\.\d+)?)\s*,\s*(-?\d{1,3}(?:\.\d+)?)\s*$/;

/** "-6.2297, 106.8166" → [lat, lng], or null. */
export function parsePoint(value: unknown): [number, number] | null {
    const match = typeof value === 'string' ? PATTERN.exec(value) : null;
    if (!match) return null;
    const lat = Number(match[1]);
    const lng = Number(match[2]);

    return Math.abs(lat) <= 90 && Math.abs(lng) <= 180 && !(lat === 0 && lng === 0) ? [lat, lng] : null;
}

export function formatPoint(point: [number, number]): string {
    return point.map((n) => String(Math.round(n * 1e7) / 1e7)).join(', ');
}

let loading: Promise<CommerceMap> | null = null;
function loadMap(src: string): Promise<CommerceMap> {
    const w = window as unknown as { CommerceMap?: CommerceMap };
    if (w.CommerceMap) return Promise.resolve(w.CommerceMap);
    loading ??= new Promise<CommerceMap>((resolve, reject) => {
        const script = document.createElement('script');
        script.src = src;
        script.async = true;
        script.onload = () => (w.CommerceMap ? resolve(w.CommerceMap) : reject(new Error('map')));
        script.onerror = () => { loading = null; reject(new Error('map')); };
        document.head.append(script);
    });

    return loading;
}

/** commerce_map_point: "latitude, longitude", typed or picked on a map (the store's pin). */
export default function MapPointField({ field, value, onChange, errors, id }: FieldProps<string | null>) {
    const { Button, Input } = ui as unknown as Record<string, React.ComponentType<Record<string, unknown>>>;
    const map = ((field.config ?? {}) as { map?: MapOptions }).map ?? {};
    const [open, setOpen] = React.useState(false);
    const [failed, setFailed] = React.useState(false);
    const [ready, setReady] = React.useState(false);
    const box = React.useRef<HTMLDivElement | null>(null);
    const picker = React.useRef<Picker | null>(null);
    const point = parsePoint(value);

    React.useEffect(() => {
        if (!open || !box.current || !map.script) return undefined;
        let cancelled = false;
        setFailed(false);
        setReady(false);
        loadMap(map.script).then((api) => api.create(box.current as HTMLElement, {
            provider: map.provider, leaflet: map.leaflet, tiles: map.tiles, attribution: map.attribution, googleKey: map.google_key,
            centre: point ?? [-2.5, 118], zoom: point ? 17 : 5, markerLabel: t('Store pin'),
        })).then((created) => {
            if (cancelled) { created.destroy(); return; }
            picker.current = created;
            setReady(true);
        }).catch(() => { if (!cancelled) setFailed(true); });

        return () => { cancelled = true; picker.current?.destroy(); picker.current = null; };
    }, [open]); // eslint-disable-line react-hooks/exhaustive-deps

    return (
        <div className="cm:space-y-2">
            <div className="cm:flex cm:flex-wrap cm:items-center cm:gap-2">
                <Input id={id} className="cm:max-w-xs" value={value ?? ''} placeholder={String(field.config?.placeholder ?? '-6.2297, 106.8166')} aria-invalid={errors?.[''] ? true : undefined}
                    onChange={(e: React.ChangeEvent<HTMLInputElement>) => onChange(e.target.value === '' ? null : e.target.value)} />
                {map.script && <Button type="button" variant="outline" size="sm" aria-expanded={open} onClick={() => setOpen(!open)}>{open ? t('Close map') : t('Pick on map')}</Button>}
                {point && <a className="cm:text-sm cm:underline cm:underline-offset-4" href={`https://www.google.com/maps/search/?api=1&query=${point.join(',')}`} target="_blank" rel="noopener noreferrer">{t('Open in Google Maps')}</a>}
            </div>
            {open && (
                <div className="cm:space-y-2">
                    <p className="cm:text-xs cm:text-muted-foreground">{failed ? t('The map couldn\'t load. Type the point instead.') : t('Drag the pin or click the map. Keyboard: focus the map and move the pin with the arrow keys.')}</p>
                    <div ref={box} role="region" aria-label={t('Map')} className="cm:h-80 cm:overflow-hidden cm:rounded-md cm:border" />
                    <div className="cm:flex cm:gap-2">
                        <Button type="button" size="sm" disabled={!ready} onClick={() => {
                            if (picker.current) onChange(formatPoint(picker.current.point()));
                            setOpen(false);
                        }}>{t('Use this pin')}</Button>
                        <Button type="button" variant="ghost" size="sm" onClick={() => setOpen(false)}>{t('Cancel')}</Button>
                    </div>
                </div>
            )}
        </div>
    );
}
