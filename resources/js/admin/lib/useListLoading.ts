import * as React from 'react';
import { inertia } from './sunrice';

/**
 * Whether the list is being fetched again (search, filters, sorting, pages),
 * after 150ms so a quick answer never flashes placeholders. `only`: the
 * list's own props, on a page with more than the list.
 */
export function useListLoading(only?: string[]): boolean {
    const [loading, setLoading] = React.useState(false);
    const prop = only?.[0];

    React.useEffect(() => {
        let timer: number | undefined;
        const offStart = inertia.router.on('start', (event) => {
            const { method, url, only: asked } = event.detail.visit;
            if (method !== 'get' || url.pathname !== window.location.pathname || (prop !== undefined && !asked.includes(prop))) return;
            window.clearTimeout(timer);
            timer = window.setTimeout(() => setLoading(true), 150);
        });
        const offFinish = inertia.router.on('finish', () => { window.clearTimeout(timer); setLoading(false); });

        return () => { window.clearTimeout(timer); offStart(); offFinish(); };
    }, [prop]);

    return loading;
}
