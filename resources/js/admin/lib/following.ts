import { React } from './sunrice';

/**
 * A request that follows what is typed (an order's totals, how many customers
 * match), a moment after `key` changes, but never beside the form's save: both
 * write the session, where the save's messages wait for the page, and they
 * would be lost. Returns `before(save)`: it lets the requests under way
 * finish, then saves; what was typed meanwhile is asked for after the save.
 */
export function useFollowing(key: string, saving: boolean, delay: number, run: () => Promise<unknown>): (save: () => void) => void {
    const running = React.useRef(new Set<Promise<unknown>>());
    const waiting = React.useRef(false);
    const timer = React.useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
    React.useEffect(() => {
        if (saving) return;
        timer.current = setTimeout(() => {
            if (waiting.current) return;
            // On a slow line several can be under way at once.
            const request: Promise<unknown> = run().catch(() => {}).finally(() => running.current.delete(request));
            running.current.add(request);
        }, delay);

        return () => clearTimeout(timer.current);
    }, [key, saving]); // eslint-disable-line react-hooks/exhaustive-deps

    return (save) => {
        clearTimeout(timer.current);
        if (running.current.size === 0) return save();
        waiting.current = true;
        void Promise.all(running.current).then(() => { waiting.current = false; save(); });
    };
}
