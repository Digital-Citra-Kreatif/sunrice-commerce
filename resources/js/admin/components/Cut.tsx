import type { ReactNode } from 'react';
import { cn } from '../lib/cn';

/** Longer than a date, a phone number or an order number: text that may be cut so the rest of the row fits. */
const LONG = 20;

/**
 * A cell's text on one line of a table: cut with "…" (whole in its tooltip)
 * when it is long, and more so when the table has little room, so amounts,
 * statuses and buttons stay in view in every language. Short text, and
 * anything else (`text` left out), keeps its width. In a stacked row all of
 * it shows. The row's name gets more room than the rest.
 */
export function Cut({ text, name = false, children }: { text?: string | null; name?: boolean; children: ReactNode }) {
    return (
        <div className={text && text.length > LONG ? cn('cm:lg:grid cm:lg:grid-cols-[minmax(0,max-content)]', name ? 'cm:lg:min-w-28' : 'cm:lg:min-w-20') : undefined}>
            <div className={cn('cm:truncate cm:max-lg:whitespace-normal cm:max-lg:[overflow-wrap:anywhere]', name ? 'cm:lg:max-w-80' : 'cm:lg:max-w-56')} title={text ?? undefined}>{children}</div>
        </div>
    );
}
