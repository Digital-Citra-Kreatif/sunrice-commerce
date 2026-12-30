import { React } from './sunrice';

/**
 * A request that follows what is typed (an order's totals, how many customers
 * match), a moment after `key` changes, but never beside the form's save: both
 * write the session, where the save's messages wait for the page, and they
 * would be lost. Returns `before(save)`: it lets a request under way finish,
 * then saves; what was typed meanwhile is asked for after the save.
 */
export function useFollowing(key: string, saving: boolean, delay: number, run: () => Promise<unknown>): (save: () => void) => void {
    const running = React.useRef<Promise<unknown> | null>(null);
    const timer = React.useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
    React.useEffect(() => {
        if (saving) return;
        timer.current = setTimeout(() => { running.current = run().finally(() => { running.current = null; }); }, delay);

        return () => clearTimeout(timer.current);
    }, [key, saving]); // eslint-disable-line react-hooks/exhaustive-deps

    return (save) => {
        clearTimeout(timer.current);
        if (running.current) void running.current.then(save);
        else save();
    };
}
